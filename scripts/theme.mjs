/* The design system.
 *
 * Built on Apple's own system palette rather than invented colours. Two things
 * that matter and are easy to get wrong:
 *
 * - Apple's dark mode is near-black with *elevated* grey surfaces, not dark
 *   grey on darker grey. The card has to read as a raised layer.
 * - Accents are saturated but never neon, and only one leads at a time.
 *   Earlier versions of these cards used three bright accents at equal
 *   weight, which is what made them look like a dashboard instead of a page.
 */

export const THEMES = {
  dark: {
    name: "dark",
    surface: "#1C1C1E",      // secondarySystemBackground
    raised: "#2C2C2E",       // tertiary, for wells and tracks
    border: "#38383A",
    hairline: "#48484A",
    fg: "#F5F5F7",
    muted: "#98989D",        // secondaryLabel
    faint: "#636366",        // tertiaryLabel
    blue: "#0A84FF", purple: "#BF5AF2", pink: "#FF375F", teal: "#40C8E0",
    green: "#30D158", orange: "#FF9F0A", indigo: "#5E5CE6", yellow: "#FFD60A",
    pageBg: "#0D1117"        // what GitHub puts behind the card
  },
  light: {
    name: "light",
    surface: "#FFFFFF",
    raised: "#F2F2F7",
    border: "#D2D2D7",
    hairline: "#E5E5EA",
    fg: "#1D1D1F",
    muted: "#6E6E73",
    faint: "#AEAEB2",
    blue: "#007AFF", purple: "#AF52DE", pink: "#FF2D55", teal: "#30B0C7",
    green: "#34C759", orange: "#FF9500", indigo: "#5856D6", yellow: "#E6B400",
    pageBg: "#FFFFFF"
  }
};

/* One stack, used everywhere. SF Pro on Apple hardware, the platform UI font
 * elsewhere — the same thing GitHub's own interface resolves to. */
export const FONT =
  `font-family="-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif"`;

/* A type scale rather than ad-hoc sizes. Large numerals get negative tracking,
 * which is what stops big type looking loose. */
export const TYPE = {
  display: `${FONT} font-size="52" font-weight="600" letter-spacing="-1.4"`,
  figure:  `${FONT} font-size="40" font-weight="600" letter-spacing="-1.1"`,
  figureS: `${FONT} font-size="27" font-weight="600" letter-spacing="-0.6"`,
  title:   `${FONT} font-size="17" font-weight="600" letter-spacing="-0.2"`,
  body:    `${FONT} font-size="14" font-weight="400"`,
  bodyM:   `${FONT} font-size="14" font-weight="500"`,
  caption: `${FONT} font-size="12" font-weight="400"`,
  micro:   `${FONT} font-size="10.5" font-weight="400"`
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export const RADIUS = 18;

/**
 * A card. The hairline sits *inside* the edge at half-pixel offsets so it
 * renders as one crisp line rather than a soft two-pixel smear.
 */
export function card(w, h, t, body, opts = {}) {
  const defs = opts.defs || "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label || "")}">
<defs>${defs}</defs>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${RADIUS}" fill="${t.surface}" stroke="${t.border}"/>
${body}
</svg>`;
}

/** Section label. Sentence case and quiet — Apple does not shout headers. */
export const label = (x, y, text, t) =>
  `<text x="${x}" y="${y}" ${TYPE.title} fill="${t.fg}">${esc(text)}</text>`;

export const sub = (x, y, text, t, anchor = "start") =>
  `<text x="${x}" y="${y}" ${TYPE.caption} fill="${t.muted}" text-anchor="${anchor}">${esc(text)}</text>`;

export const fmt = (n) => Number(n).toLocaleString("en-US");

export const niceDate = (d, withYear = false) => d
  ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", {
      day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC"
    })
  : "—";

/** Mix a hex colour toward a background by alpha, so tints stay opaque. */
export function tint(hex, alpha, bg) {
  const parse = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = parse(hex);
  const [r2, g2, b2] = parse(bg);
  const mix = (a, b) => Math.round(a * alpha + b * (1 - alpha));
  return "#" + [mix(r1, r2), mix(g1, g2), mix(b1, b2)]
    .map((v) => v.toString(16).padStart(2, "0")).join("");
}
