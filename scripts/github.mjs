/* Getting real numbers out of GitHub.
 *
 * The widely used profile widgets are hosted services that read the same
 * public data this file does. Reading it directly means the cards cannot go
 * blank because someone else's free Vercel instance is rate-limited, and the
 * numbers are ours to check. */

const UA = { "user-agent": "profile-card-generator" };

const api = async (path) => {
  const headers = { ...UA, accept: "application/vnd.github+json" };
  // In Actions this lifts the rate limit from 60/hour to 1000.
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(`https://api.github.com${path}`, { headers });

  if (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0") {
    const reset = Number(res.headers.get("x-ratelimit-reset") || 0) * 1000;
    const mins = reset ? Math.ceil((reset - Date.now()) / 60000) : null;
    throw new Error(
      "GitHub API rate limit reached" + (mins ? ` (resets in ~${mins} min)` : "") + ".\n" +
      "  Unauthenticated requests are capped at 60/hour, and this reads one\n" +
      "  endpoint per repository. Set a token to raise it to 5000/hour:\n" +
      "    GITHUB_TOKEN=$(gh auth token) npm run generate\n" +
      "  The workflow passes one automatically, so CI is unaffected."
    );
  }
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
};

/**
 * The contribution calendar, scraped from the page GitHub renders for it.
 *
 * The GraphQL contributionsCollection would be tidier, but it needs a personal
 * access token with read:user — the automatic GITHUB_TOKEN cannot reach it. The
 * HTML endpoint is public, needs no credentials at all, and carries the exact
 * per-day counts in its tooltips, so the workflow stays free of secrets.
 */
export async function contributionYear(user, from, to) {
  const url = `https://github.com/users/${encodeURIComponent(user)}/contributions` +
    (from ? `?from=${from}&to=${to}` : "");
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`contributions ${from ?? "latest"} -> ${res.status}`);
  const html = await res.text();

  // Each day cell carries its date and an id; the matching tooltip carries the
  // count as prose, which is the only place the exact number appears.
  const counts = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const text = m[2];
    const n = /^No contributions/i.test(text)
      ? 0
      : Number((text.match(/^([\d,]+)\s+contribution/) || [])[1]?.replace(/,/g, "") ?? 0);
    counts.set(m[1], n);
  }

  const days = [];
  for (const m of html.matchAll(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
    const tag = m[0];
    const date = (tag.match(/data-date="([^"]+)"/) || [])[1];
    const id = (tag.match(/\sid="([^"]+)"/) || [])[1];
    if (!date || !id) continue;            // the row-label cells have neither
    const level = Number((tag.match(/data-level="(\d)"/) || [])[1] ?? 0);
    days.push({ date, level, count: counts.get(id) ?? 0 });
  }

  return days;
}

/** Every day from the account's first year to today, deduplicated and sorted. */
export async function allContributions(user, createdAt) {
  const startYear = new Date(createdAt).getUTCFullYear();
  const thisYear = new Date().getUTCFullYear();
  const byDate = new Map();

  for (let y = startYear; y <= thisYear; y++) {
    const days = await contributionYear(user, `${y}-01-01`, `${y}-12-31`);
    for (const d of days) byDate.set(d.date, d);
  }
  // The windowed requests can stop short of today; the default view is current.
  for (const d of await contributionYear(user)) {
    if (!byDate.has(d.date) || d.count > byDate.get(d.date).count) byDate.set(d.date, d);
  }

  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function streaks(days) {
  const today = new Date().toISOString().slice(0, 10);
  const upToToday = days.filter((d) => d.date <= today);

  let longest = 0, longestEnd = null, run = 0, runStart = null;
  let longestStart = null;

  for (const d of upToToday) {
    if (d.count > 0) {
      if (run === 0) runStart = d.date;
      run++;
      if (run > longest) { longest = run; longestStart = runStart; longestEnd = d.date; }
    } else {
      run = 0;
    }
  }

  /* The current streak ends today, or yesterday when nothing has been pushed
   * yet today — otherwise the card would read zero every morning. */
  let current = 0, currentStart = null;
  for (let i = upToToday.length - 1; i >= 0; i--) {
    const d = upToToday[i];
    if (d.count > 0) { current++; currentStart = d.date; }
    else if (i === upToToday.length - 1) continue;   // today, still empty
    else break;
  }

  return {
    total: days.reduce((a, d) => a + d.count, 0),
    current, currentStart,
    currentEnd: current > 0 ? upToToday.filter((d) => d.count > 0).at(-1).date : null,
    longest, longestStart, longestEnd,
    // The first day anything was actually contributed, not the first cell of
    // the calendar — otherwise every card reads "since 1 January".
    firstDate: days.find((d) => d.count > 0)?.date ?? null
  };
}

export async function profile(user) {
  const [me, repos] = await Promise.all([
    api(`/users/${user}`),
    api(`/users/${user}/repos?per_page=100&sort=created`)
  ]);

  const own = repos.filter((r) => !r.fork && !r.archived);

  // Language bytes, summed across repos. Far more honest than a self-rating:
  // it is what is actually checked in.
  const bytes = new Map();
  for (const r of own) {
    const langs = await api(`/repos/${user}/${r.name}/languages`);
    for (const [name, n] of Object.entries(langs)) {
      bytes.set(name, (bytes.get(name) || 0) + n);
    }
  }

  return {
    user: me,
    repos: own,
    stars: own.reduce((a, r) => a + r.stargazers_count, 0),
    languages: [...bytes.entries()].sort((a, b) => b[1] - a[1])
  };
}

/** Repos tagged "Day N of a 365-day build streak" in their description. */
export function challengeDays(repos) {
  const found = [];
  for (const r of repos) {
    const m = (r.description || "").match(/Day\s+(\d+)\s+of\s+a\s+365/i);
    if (!m) continue;
    found.push({
      day: Number(m[1]),
      name: r.name,
      url: r.html_url,
      homepage: r.homepage || null,
      language: r.language,
      stars: r.stargazers_count,
      // The day marker is a sentence of its own; the rest is the real summary.
      blurb: (r.description || "").replace(/\s*Day\s+\d+\s+of\s+a\s+365[^.]*\.?\s*$/i, "").trim()
    });
  }
  return found.sort((a, b) => a.day - b.day);
}
