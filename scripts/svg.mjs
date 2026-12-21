/* Hand-built SVG cards.
 *
 * Two variants of every card, light and dark, selected in the README with a
 * <picture> element. A single dark card is the usual shortcut and it looks
 * broken for anyone browsing GitHub in light mode. */

export const THEMES = {
  dark: {
    surface: "#161b22", border: "#30363d", fg: "#e6edf3", muted: "#8b949e",
    accent: "#a78bfa", accent2: "#f472b6", accent3: "#22d3ee", track: "#21262d"
  },
  light: {
    surface: "#f6f8fa", border: "#d0d7de", fg: "#1f2328", muted: "#656d76",
    accent: "#8250df", accent2: "#bf3989", accent3: "#0969da", track: "#eaeef2"
  }
};

/* GitHub's own language colours, so the chart matches the bars people already
 * know from the repo list. */
const LANG_COLOUR = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", HTML: "#e34c26",
  CSS: "#563d7c", Shell: "#89e051", Kotlin: "#A97BFF", Java: "#b07219",
  C: "#555555", "C++": "#f34b7d", Rust: "#dea584", Go: "#00ADD8", Dart: "#00B4AB",
  Swift: "#F05138", Ruby: "#701516", PHP: "#4F5D95", HLSL: "#aace60",
  Vue: "#41b883", Svelte: "#ff3e00", Makefile: "#427819", Dockerfile: "#384d54"
};
const colourFor = (name, i, t) =>
  LANG_COLOUR[name] || [t.accent, t.accent2, t.accent3, "#7ee787", "#ffa657"][i % 5];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const FONT = `font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif"`;
const MONO = `font-family="ui-monospace,SFMono-Regular,SF Mono,Menlo,monospace"`;

function frame(w, h, t, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="10" fill="${t.surface}" stroke="${t.border}"/>
${body}
</svg>`;
}

const title = (x, y, text, t) =>
  `<text x="${x}" y="${y}" ${FONT} font-size="13" font-weight="600" fill="${t.muted}" letter-spacing="0.6">${esc(text.toUpperCase())}</text>`;

const fmt = (n) => n.toLocaleString("en-US");

/** Contributions, current streak and longest streak. */
export function statsCard(s, theme) {
  const t = THEMES[theme];
  const w = 860, h = 200;
  const cols = [w / 6, w / 2, (w * 5) / 6];

  const nice = (d) => d
    ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
    : "—";
  const niceYear = (d) => d
    ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : "—";

  const panel = (cx, big, label, sub, colour) => `
  <text x="${cx}" y="92" ${MONO} font-size="42" font-weight="700" fill="${colour}" text-anchor="middle">${esc(big)}</text>
  <text x="${cx}" y="124" ${FONT} font-size="14" font-weight="600" fill="${t.fg}" text-anchor="middle">${esc(label)}</text>
  <text x="${cx}" y="146" ${FONT} font-size="11.5" fill="${t.muted}" text-anchor="middle">${esc(sub)}</text>`;

  const divider = (x) => `<line x1="${x}" y1="56" x2="${x}" y2="158" stroke="${t.border}"/>`;

  return frame(w, h, t, [
    title(24, 34, "Contribution activity", t),
    divider(w / 3), divider((w * 2) / 3),
    panel(cols[0], fmt(s.total), "Total contributions", `since ${niceYear(s.firstDate)}`, t.fg),
    panel(cols[1], fmt(s.current), "Current streak",
      s.current ? `${nice(s.currentStart)} – ${nice(s.currentEnd)}` : "no streak today", t.accent),
    panel(cols[2], fmt(s.longest), "Longest streak",
      s.longest ? `${nice(s.longestStart)} – ${nice(s.longestEnd)}` : "—", t.accent2),
    `<text x="${w - 24}" y="182" ${FONT} font-size="10" fill="${t.muted}" text-anchor="end">measured from the public contribution calendar</text>`
  ].join("\n"));
}

/** Languages by bytes actually committed — not a self-rating. */
export function languageCard(languages, theme) {
  const t = THEMES[theme];
  const w = 420, h = 260;
  const total = languages.reduce((a, [, n]) => a + n, 0) || 1;
  // A language that rounds to 0.0% is noise in the legend and a 2px sliver in
  // the bar; it goes into "other" with everything else small.
  const top = languages.filter(([, n]) => n / total >= 0.001).slice(0, 6);
  const shownTotal = top.reduce((a, [, n]) => a + n, 0);
  const other = total - shownTotal;

  // A single stacked bar reads faster than six separate ones.
  let x = 24;
  const barW = w - 48;
  const segments = top.map(([name, n], i) => {
    const seg = Math.max(2, (n / total) * barW);
    const r = `<rect x="${x.toFixed(1)}" y="56" width="${seg.toFixed(1)}" height="14" rx="3" fill="${colourFor(name, i, t)}"/>`;
    x += seg + 2;
    return r;
  });
  if (other > 0) {
    segments.push(`<rect x="${x.toFixed(1)}" y="56" width="${Math.max(2, (other / total) * barW - 2).toFixed(1)}" height="14" rx="3" fill="${t.track}"/>`);
  }

  const rows = top.map(([name, n], i) => {
    const y = 102 + i * 24;
    const pct = ((n / total) * 100).toFixed(1);
    return `
  <circle cx="30" cy="${y - 4}" r="5" fill="${colourFor(name, i, t)}"/>
  <text x="44" y="${y}" ${FONT} font-size="13" fill="${t.fg}">${esc(name)}</text>
  <text x="${w - 24}" y="${y}" ${MONO} font-size="12.5" fill="${t.muted}" text-anchor="end">${pct}%</text>`;
  });

  return frame(w, h, t, [
    title(24, 34, "Languages by bytes committed", t),
    segments.join("\n"),
    rows.join("\n"),
    `<text x="24" y="${h - 16}" ${FONT} font-size="10" fill="${t.muted}">top ${top.length} of ${languages.length} languages, measured across public repositories</text>`
  ].join("\n"));
}

/** Progress through the 365-day run, with a square per day shipped. */
export function challengeCard(days, target, theme) {
  const t = THEMES[theme];
  const w = 420, h = 260;
  const shipped = days.length;
  const pct = shipped / target;

  // Progress ring.
  const cx = 92, cy = 132, r = 46;
  const circ = 2 * Math.PI * r;

  // A 30-day strip: filled where a day has shipped, hollow ahead of it.
  const cell = 11, gap = 3, perRow = 10;
  const squares = [];
  for (let i = 0; i < 30; i++) {
    const dayNo = i + 1;
    const done = days.some((d) => d.day === dayNo);
    const gx = 196 + (i % perRow) * (cell + gap);
    const gy = 104 + Math.floor(i / perRow) * (cell + gap);
    squares.push(`<rect x="${gx}" y="${gy}" width="${cell}" height="${cell}" rx="2.5" fill="${done ? t.accent : t.track}"/>`);
  }

  return frame(w, h, t, [
    title(24, 34, "365-day build streak", t),
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.track}" stroke-width="9"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${t.accent}" stroke-width="9" stroke-linecap="round"
       stroke-dasharray="${(circ * pct).toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`,
    `<text x="${cx}" y="${cy + 4}" ${MONO} font-size="28" font-weight="700" fill="${t.fg}" text-anchor="middle">${shipped}</text>`,
    `<text x="${cx}" y="${cy + 24}" ${FONT} font-size="11" fill="${t.muted}" text-anchor="middle">of ${target}</text>`,
    `<text x="196" y="78" ${FONT} font-size="12.5" fill="${t.fg}">One new public repository</text>`,
    `<text x="196" y="95" ${FONT} font-size="12.5" fill="${t.muted}">every single day.</text>`,
    squares.join("\n"),
    `<text x="196" y="160" ${FONT} font-size="11" fill="${t.muted}">first 30 days</text>`,
    `<text x="24" y="${h - 16}" ${FONT} font-size="10" fill="${t.muted}">counted from repositories tagged with their day number</text>`
  ].join("\n"));
}

/**
 * The header banner.
 *
 * Most profiles pull this from capsule-render, which is one more hosted
 * service that can go down and take the top of the page with it. It is a
 * gradient and two lines of text; generating it here costs nothing and the
 * profile ends up depending on no image host but shields.io.
 */
export function bannerCard(name, tagline, theme) {
  const t = THEMES[theme];
  const w = 1000, h = 210;
  const dark = theme === "dark";

  const stops = dark
    ? ["#4c1d95", "#6d28d9", "#9333ea", "#c026d3"]
    : ["#6d28d9", "#8b5cf6", "#a855f7", "#d946ef"];

  // Two offset waves, the back one dimmed, which reads as depth without
  // needing a filter or a blur.
  const wave = (yShift, opacity) =>
    `<path opacity="${opacity}" fill="${dark ? "#0d1117" : "#ffffff"}"
       d="M0 ${150 + yShift} C 180 ${110 + yShift} 320 ${190 + yShift} 500 ${160 + yShift}
          S 820 ${110 + yShift} 1000 ${146 + yShift} L1000 ${h} L0 ${h} Z"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    ${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("\n    ")}
  </linearGradient>
</defs>
<rect width="${w}" height="${h}" rx="12" fill="url(#g)"/>
${wave(26, 0.28)}
${wave(46, 1)}
<text x="${w / 2}" y="86" ${FONT} font-size="46" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="-0.5">${esc(name)}</text>
<text x="${w / 2}" y="118" ${FONT} font-size="16" fill="#ffffff" fill-opacity="0.82" text-anchor="middle" letter-spacing="2.4">${esc(tagline.toUpperCase())}</text>
</svg>`;
}
