import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const iconData = JSON.parse(readFileSync(join(root, "vendor/icons/_data.json"), "utf8"));
const iconList = Array.isArray(iconData) ? iconData : iconData.icons;

export const W = 860;

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const fontCache = {};
export function fontFace(family, file, weight) {
    fontCache[file] ??= readFileSync(join(root, "vendor/fonts", `${file}.woff2`)).toString("base64");
    return `@font-face{font-family:'${family}';font-weight:${weight};`
        + `src:url(data:font/woff2;base64,${fontCache[file]}) format('woff2')}`;
}

export const FONTS = {
    display: () => fontFace("D", "inter-tight-latin-700-normal", 700) + fontFace("D", "inter-tight-latin-500-normal", 500),
    body: () => fontFace("B", "inter-latin-400-normal", 400) + fontFace("B", "inter-latin-500-normal", 500) + fontFace("B", "inter-latin-600-normal", 600),
    mono: () => fontFace("M", "jetbrains-mono-latin-400-normal", 400) + fontFace("M", "jetbrains-mono-latin-700-normal", 700),
};

const SHORT_TITLES = { "Traefik Proxy": "Traefik" };
// Logos that read too small or thin at tile size: drawn larger, outlined in their own colour, lighter on dark.
const TWEAKS = { mysql: { scale: 1.3, stroke: 0.45, darkHex: "#6fa8dc" }, python: { crop: "12 12 104 104" } };

export function icon(slug) {
    const svg = readFileSync(join(root, "vendor/icons", `${slug}.svg`), "utf8");
    const path = svg.match(/ d="([^"]+)"/)[1];
    const title = svg.match(/<title>([^<]+)<\/title>/)[1];
    const meta = iconList.find((i) => i.title === title);
    // A full-colour version (vendor/icons/<slug>-color.svg, from Devicon) replaces the one-colour logo.
    const colourFile = join(root, "vendor/icons", `${slug}-color.svg`);
    const colour = existsSync(colourFile) ? readFileSync(colourFile, "utf8").match(/<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/) : null;
    return { path, title: SHORT_TITLES[title] ?? title, hex: `#${meta?.hex ?? "888888"}`, ...TWEAKS[slug],
        ...(colour && { viewBox: colour[1], raw: colour[2] }) };
}

function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Brand colour, or the ink colour when the brand colour would vanish into the background. */
export function iconColour(hex, dark, ink) {
    const l = luminance(hex);
    return (dark && l < 0.06) || (!dark && l > 0.75) ? ink : hex;
}

/** An icon path (24x24 viewBox) drawn at x,y with the given size. */
export const drawIcon = (ic, x, y, size, fill) => ic.raw
    ? `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${ic.crop ?? ic.viewBox}">${ic.raw}</svg>`
    : `<path transform="translate(${x} ${y}) scale(${size / 24})${ic.scale ? ` translate(12 12) scale(${ic.scale}) translate(-12 -12)` : ""}" `
    + `fill="${fill}"${ic.stroke ? ` stroke="${fill}" stroke-width="${ic.stroke}" stroke-linejoin="round"` : ""} d="${ic.path}"/>`;

export function svg(w, h, title, css, body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" `
        + `role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>`
        + `<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>\n`;
}

/** Cell size that makes the heatmap exactly `width` wide, and the heatmap's height. */
export function heatSize(weeks, width, gap) {
    const cell = (width - gap * (weeks.length - 1)) / weeks.length;
    return { cell, height: 7 * cell + 6 * gap };
}

/** Rough width of a line of Inter at `size` px, good enough to space a legend. */
export const textWidth = (s, size) => [...s].reduce((w, c) => w + (/[il.,:'| ]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.85 : /[A-Z0-9%]/.test(c) ? 0.66 : 0.55), 0) * size;

export function heatmapCells(weeks, { x, y, width, gap, colours, radius }) {
    const { cell } = heatSize(weeks, width, gap);
    const max = Math.max(1, ...weeks.flat().map((d) => d.count));
    return weeks.map((week, wi) => week.map((d) => {
        const level = d.count === 0 ? 0 : Math.min(4, Math.ceil((d.count / max) * 4));
        const cx = (x + wi * (cell + gap)).toFixed(1);
        const cy = (y + d.weekday * (cell + gap)).toFixed(1);
        return `<rect class="c" style="animation-delay:${(wi * 18) + 200}ms" x="${cx}" y="${cy}" `
            + `width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="${radius}" fill="${colours[level]}"/>`;
    }).join("")).join("");
}
