/* The cards.
 *
 * Each is a standalone SVG in a light and a dark variant, chosen in the README
 * with <picture>. Nothing here is a self-rating: every figure traces back to
 * something measured in github.mjs. */

import { THEMES, FONT, TYPE, esc, card, label, sub, fmt, niceDate, tint } from "./theme.mjs";

export { THEMES };

/* The profile README column is 846px at its widest — narrower than a repo
 * page, because the profile has a sidebar. Two 430px cards plus the whitespace
 * between two inline images came to more than that, so every pair wrapped and
 * the layout was a single column no matter how wide the window. */
const W_WIDE = 820;
const W_HALF = 400;

/* GitHub's language colours, so the bar matches the one people already know
 * from the repository list. */
const LANG_COLOUR = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", HTML: "#e34c26",
  CSS: "#563d7c", Shell: "#89e051", Kotlin: "#A97BFF", Java: "#b07219",
  C: "#555555", "C++": "#f34b7d", Rust: "#dea584", Go: "#00ADD8", Dart: "#00B4AB",
  Swift: "#F05138", Ruby: "#701516", PHP: "#4F5D95", HLSL: "#aace60",
  Vue: "#41b883", Svelte: "#ff3e00", Batchfile: "#C1F12E", Makefile: "#427819"
};
const langColour = (name, i, t) =>
  LANG_COLOUR[name] || [t.purple, t.blue, t.pink, t.teal, t.orange][i % 5];

/* ───────────────────────── banner ───────────────────────── */

/**
 * The header.
 *
 * Deliberately not the usual capsule-render wave: that reads as a template.
 * This is a deep mesh gradient with two soft radial highlights, which is the
 * shape of Apple's own hero sections — colour doing the work, type centred and
 * given room, nothing decorative competing with the name.
 */
export function bannerCard(name, tagline, theme) {
  const t = THEMES[theme];
  const w = 1000, h = 260;
  const dark = theme === "dark";

  const base = dark
    ? { a: "#1B1035", b: "#3B1A6B", c: "#6D28D9" }
    : { a: "#4C1D95", b: "#6D28D9", c: "#9333EA" };

  const defs = `
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${base.a}"/>
    <stop offset="0.55" stop-color="${base.b}"/>
    <stop offset="1" stop-color="${base.c}"/>
  </linearGradient>
  <radialGradient id="glowA" cx="0.22" cy="0.18" r="0.62">
    <stop offset="0" stop-color="#C084FC" stop-opacity="${dark ? 0.5 : 0.62}"/>
    <stop offset="1" stop-color="#C084FC" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowB" cx="0.86" cy="0.92" r="0.66">
    <stop offset="0" stop-color="#F472B6" stop-opacity="${dark ? 0.38 : 0.46}"/>
    <stop offset="1" stop-color="#F472B6" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.14"/>
    <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"/>
  </linearGradient>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(name)} — ${esc(tagline)}">
<defs>${defs}</defs>
<rect width="${w}" height="${h}" rx="22" fill="url(#bg)"/>
<rect width="${w}" height="${h}" rx="22" fill="url(#glowA)"/>
<rect width="${w}" height="${h}" rx="22" fill="url(#glowB)"/>
<rect width="${w}" height="${h}" rx="22" fill="url(#sheen)"/>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="22" fill="none" stroke="#FFFFFF" stroke-opacity="0.16"/>
<text x="${w / 2}" y="132" ${TYPE.display} fill="#FFFFFF" text-anchor="middle">${esc(name)}</text>
<text x="${w / 2}" y="166" ${FONT} font-size="17" font-weight="400" fill="#FFFFFF" fill-opacity="0.78" text-anchor="middle">${esc(tagline)}</text>
<line x1="${w / 2 - 34}" y1="192" x2="${w / 2 + 34}" y2="192" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

/* ───────────────────────── stats ───────────────────────── */

export function statsCard(s, theme) {
  const t = THEMES[theme];
  const w = W_WIDE, h = 184;
  const cols = [w / 6, w / 2, (w * 5) / 6];

  /* One accent leads (the current streak, the number that moves); the other
   * two sit in the neutral label colour. Three equal accents was the problem
   * with the first pass. */
  const panel = (cx, big, name, detail, colour) => `
  <text x="${cx}" y="94" ${TYPE.figure} fill="${colour}" text-anchor="middle">${esc(big)}</text>
  <text x="${cx}" y="122" ${TYPE.bodyM} fill="${t.fg}" text-anchor="middle">${esc(name)}</text>
  <text x="${cx}" y="142" ${TYPE.caption} fill="${t.muted}" text-anchor="middle">${esc(detail)}</text>`;

  const rule = (x) => `<line x1="${x}" y1="52" x2="${x}" y2="152" stroke="${t.hairline}" stroke-opacity="0.8"/>`;

  return card(w, h, t, [
    label(28, 38, "Contribution activity", t),
    rule(w / 3), rule((w * 2) / 3),
    panel(cols[0], fmt(s.total), "Contributions", `since ${niceDate(s.firstDate, true)}`, t.fg),
    panel(cols[1], fmt(s.current), "Current streak",
      s.current ? `${niceDate(s.currentStart)} – ${niceDate(s.currentEnd)}` : "nothing today yet", t.purple),
    panel(cols[2], fmt(s.longest), "Longest streak",
      s.longest ? `${niceDate(s.longestStart)} – ${niceDate(s.longestEnd)}` : "—", t.fg),
    sub(w - 28, 170, "measured from the public contribution calendar", t, "end")
  ].join("\n"), { label: "Contribution activity" });
}

/* ───────────────────────── languages ───────────────────────── */

export function languageCard(languages, theme) {
  const t = THEMES[theme];
  const w = W_HALF, h = 268;
  const total = languages.reduce((a, [, n]) => a + n, 0) || 1;
  // A language rounding to 0.0% is a two-pixel sliver and a dead legend row.
  const top = languages.filter(([, n]) => n / total >= 0.001).slice(0, 6);
  const other = total - top.reduce((a, [, n]) => a + n, 0);

  const barX = 28, barW = w - 56, barY = 58, barH = 10;

  // Rounded ends on the whole bar, square joins between segments: a clipped
  // rounded rect gives that without faking it per-segment.
  let x = barX;
  const segs = top.map(([name, n], i) => {
    const sw = Math.max(3, (n / total) * barW);
    const rect = `<rect x="${x.toFixed(1)}" y="${barY}" width="${sw.toFixed(1)}" height="${barH}" fill="${langColour(name, i, t)}"/>`;
    x += sw;
    return rect;
  });
  if (other > 0) segs.push(`<rect x="${x.toFixed(1)}" y="${barY}" width="${Math.max(0, barX + barW - x).toFixed(1)}" height="${barH}" fill="${t.faint}"/>`);

  const rows = top.map(([name, n], i) => {
    const y = 108 + i * 25;
    return `
  <rect x="28" y="${y - 9}" width="10" height="10" rx="3" fill="${langColour(name, i, t)}"/>
  <text x="46" y="${y}" ${TYPE.body} fill="${t.fg}">${esc(name)}</text>
  <text x="${w - 28}" y="${y}" ${TYPE.body} fill="${t.muted}" text-anchor="end">${((n / total) * 100).toFixed(1)}%</text>`;
  });

  return card(w, h, t, [
    label(28, 38, "Languages", t),
    `<clipPath id="barclip"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="5"/></clipPath>`,
    `<g clip-path="url(#barclip)"><rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="${t.raised}"/>${segs.join("")}</g>`,
    rows.join("\n"),
    sub(28, h - 22, `by bytes committed · top ${top.length} of ${languages.length}`, t)
  ].join("\n"), { label: "Languages by bytes committed" });
}

/* ───────────────────────── 365 challenge ───────────────────────── */

export function challengeCard(days, target, theme) {
  const t = THEMES[theme];
  const w = W_HALF, h = 268;
  const shipped = days.length;
  const pct = Math.min(1, shipped / target);

  const cx = 108, cy = 150, r = 54, sw = 11;
  const circ = 2 * Math.PI * r;

  /* A 28-day strip beside the ring: the ring carries the year, the squares
   * carry the last few weeks, which is the part that feels real day to day. */
  const cell = 12, gap = 4, perRow = 7;
  const squares = [];
  for (let i = 0; i < 28; i++) {
    const done = days.some((d) => d.day === i + 1);
    squares.push(`<rect x="${214 + (i % perRow) * (cell + gap)}" y="${118 + Math.floor(i / perRow) * (cell + gap)}" width="${cell}" height="${cell}" rx="3.5" fill="${done ? t.purple : t.raised}"/>`);
  }

  return card(w, h, t, [
    label(28, 38, "365-day build streak", t),
    sub(28, 58, "One new public repository, every day", t),
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.raised}" stroke-width="${sw}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.purple}" stroke-width="${sw}" stroke-linecap="round"
       stroke-dasharray="${(circ * pct).toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`,
    `<text x="${cx}" y="${cy + 6}" ${TYPE.figureS} fill="${t.fg}" text-anchor="middle">${shipped}</text>`,
    `<text x="${cx}" y="${cy + 26}" ${TYPE.caption} fill="${t.muted}" text-anchor="middle">of ${target}</text>`,
    `<text x="214" y="104" ${TYPE.caption} fill="${t.muted}">First four weeks</text>`,
    squares.join("\n"),
    `<text x="214" y="212" ${TYPE.caption} fill="${t.muted}">${target - shipped} days to go</text>`,
    sub(28, h - 22, "counted from repositories tagged with a day number", t)
  ].join("\n"), { label: `${shipped} of ${target} days shipped` });
}

/* ───────────────────────── contribution calendar ───────────────────────── */

/**
 * The year as a heatmap.
 *
 * Levels are drawn as tints of a single accent mixed toward the card surface,
 * rather than opacity. Opacity would let the card edge and the page behind it
 * show through differently in light and dark, so the same square would read as
 * two different colours depending on where it sat.
 */
export function calendarCard(days, theme) {
  const t = THEMES[theme];
  const w = W_WIDE, h = 236;

  const recent = days.slice(-371);
  if (recent.length === 0) return card(w, h, t, label(28, 38, "No activity yet", t));

  const cell = 11, gap = 3.2;
  const originX = 30, originY = 90;

  // Columns are weeks; align the first column to the week its first day falls in.
  const first = new Date(recent[0].date + "T00:00:00Z");
  const lead = first.getUTCDay();

  const squares = [];
  const monthMarks = [];
  let lastMonth = -1;
  // Months whose first week sits next to the previous label would overprint
  // it — at the start of the window Dec and Jan are two columns apart.
  let lastLabelCol = -99;

  recent.forEach((d, i) => {
    const idx = i + lead;
    const col = Math.floor(idx / 7);
    const row = idx % 7;
    const x = originX + col * (cell + gap);
    const y = originY + row * (cell + gap);

    const fill = d.count === 0
      ? t.raised
      : tint(t.purple, [0, 0.3, 0.55, 0.8, 1][d.level] || 1, t.surface);

    squares.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"/>`);

    const m = Number(d.date.slice(5, 7));
    if (row === 0 && m !== lastMonth) {
      lastMonth = m;
      // The window opens mid-month, so labelling column 0 costs the real
      // first month its label. Let the partial month go unnamed.
      if (col >= 2 && col - lastLabelCol >= 3) {
        lastLabelCol = col;
        const name = new Date(d.date + "T00:00:00Z").toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
        monthMarks.push(`<text x="${x.toFixed(1)}" y="${originY - 12}" ${TYPE.micro} fill="${t.muted}">${name}</text>`);
      }
    }
  });

  // Legend: the same ramp, so the reader can decode the grid.
  const legend = [0, 1, 2, 3, 4].map((lv, i) =>
    `<rect x="${w - 148 + i * 15}" y="${h - 30}" width="11" height="11" rx="2.5" fill="${lv === 0 ? t.raised : tint(t.purple, [0, 0.3, 0.55, 0.8, 1][lv], t.surface)}"/>`
  ).join("");

  const active = recent.filter((d) => d.count > 0).length;

  return card(w, h, t, [
    label(28, 38, "The past year", t),
    sub(28, 56, `${active} active days of ${recent.length}`, t),
    monthMarks.join("\n"),
    squares.join("\n"),
    `<text x="${w - 162}" y="${h - 21}" ${TYPE.micro} fill="${t.muted}" text-anchor="end">less</text>`,
    legend,
    `<text x="${w - 28}" y="${h - 21}" ${TYPE.micro} fill="${t.muted}" text-anchor="end">more</text>`
  ].join("\n"), { label: "Contribution calendar for the past year" });
}

/* ───────────────────────── weekday rhythm ───────────────────────── */

/** Which days of the week the work actually happens on. */
export function rhythmCard(days, theme) {
  const t = THEMES[theme];
  const w = W_HALF, h = 236;

  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // Appending "day" to the short form happens to work for Sunday and is wrong
  // for every midweek day ("Tueday"), so the full names are spelled out.
  const full = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const totals = new Array(7).fill(0);
  for (const d of days) totals[new Date(d.date + "T00:00:00Z").getUTCDay()] += d.count;

  const max = Math.max(1, ...totals);
  const best = totals.indexOf(max);

  const barW = 30, baseY = 174, maxH = 92;
  const startX = 36;
  const step = (w - startX * 2 - barW) / 6;

  const bars = totals.map((n, i) => {
    const bh = Math.max(3, (n / max) * maxH);
    const x = startX + i * step;
    // Only the peak takes the accent; the rest recede. Colouring all seven
    // the same bright shade removes the one thing the chart is for.
    const fill = i === best ? t.purple : t.raised;
    return `
  <rect x="${x.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="6" fill="${fill}"/>
  <text x="${(x + barW / 2).toFixed(1)}" y="${baseY + 18}" ${TYPE.micro} fill="${i === best ? t.fg : t.muted}" text-anchor="middle">${names[i]}</text>`;
  });

  return card(w, h, t, [
    label(28, 38, "Weekly rhythm", t),
    sub(28, 58, `Busiest on ${full[best]} · ${fmt(max)} contributions`, t),
    bars.join("\n"),
    sub(28, h - 18, "all contributions, grouped by day of week", t)
  ].join("\n"), { label: "Contributions by day of week" });
}

/* ───────────────────────── repositories ───────────────────────── */

/**
 * What was touched most recently.
 *
 * Sorting by stars was the first version and it is close to meaningless on a
 * young account — five rows of nought and one. Recency actually says
 * something, and on an account shipping daily it is the live edge of the work.
 */
export function reposCard(repos, theme) {
  const t = THEMES[theme];
  const w = W_HALF, h = 236;

  const ago = (iso) => {
    const mins = (Date.now() - new Date(iso)) / 60000;
    if (mins < 60) return `${Math.max(1, Math.round(mins))}m ago`;
    if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
    const d = Math.round(mins / 1440);
    if (d < 30) return `${d}d ago`;
    const mo = Math.round(d / 30);
    return mo < 12 ? `${mo}mo ago` : `${Math.round(mo / 12)}y ago`;
  };

  const top = [...repos]
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 5);

  const clip = (str, n) => (str && str.length > n ? str.slice(0, n - 1).trimEnd() + "\u2026" : str || "");

  const rows = top.map((r, i) => {
    const y = 90 + i * 29;
    const colour = LANG_COLOUR[r.language] || t.faint;
    return `
  <rect x="28" y="${y - 10}" width="9" height="9" rx="2.5" fill="${colour}"/>
  <text x="45" y="${y}" ${TYPE.bodyM} fill="${t.fg}">${esc(clip(r.name, 22))}</text>
  <text x="${w - 28}" y="${y}" ${TYPE.caption} fill="${t.muted}" text-anchor="end">${ago(r.pushed_at)}</text>
  ${i < top.length - 1 ? `<line x1="28" y1="${y + 9}" x2="${w - 28}" y2="${y + 9}" stroke="${t.hairline}" stroke-opacity="0.5"/>` : ""}`;
  });

  return card(w, h, t, [
    label(28, 38, "Recently pushed", t),
    sub(28, 58, `${repos.length} public repositories`, t),
    rows.join("\n")
  ].join("\n"), { label: "Most recently pushed repositories" });
}

