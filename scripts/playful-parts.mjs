import { W, esc, FONTS, icon, iconColour, drawIcon, svg, heatmapCells, heatSize, textWidth } from "./lib.mjs";

export const RAINBOW = ["#ff6b6b", "#ff9f43", "#feca57", "#1dd1a1", "#48dbfb", "#54a0ff"];
const stops = (colours) => colours.map((c, i) => `<stop offset="${(i / (colours.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join("");
const pct = (s) => `${Math.round(s * 100)}%`;
const fmtDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const ANIM = `@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`
    + `.up{animation:up .9s cubic-bezier(.2,.7,.2,1) both}@keyframes fi{from{opacity:0}}.c{animation:fi .6s both}`;

/** Lucide-style stroke icons (24x24) for things simple-icons has no logo for. */
const STROKE = {
    email: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>`,
    website: `<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`,
    commit: `<circle cx="12" cy="12" r="3"/><path d="M3 12h6M15 12h6"/>`,
    pr: `<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6M13 6h3a2 2 0 0 1 2 2v7"/>`,
    flame: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.4 1.3 1.4 2.2 2.5 2.7z"/>`,
};
const strokeIcon = (id, x, y, size, colour, width = 2) => `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" `
    + `stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${STROKE[id]}</g>`;

export const PL = {
    dark: { page: "#0d1117", card: ["#171d26", "#10141a"], ink: "#f0f6fc", muted: "#9198a1", line: "#2a313c", edge: 0.8, tile: 0.2, tileLow: 0.04,
        shine: 0.18, heat: ["#232b36", "#1dd1a1", "#48dbfb", "#feca57", "#ff6b6b"], shadow: "#000", shadowOpacity: 0.55 },
    light: { page: "#ffffff", card: ["#ffffff", "#fbfcfd"], ink: "#1f2328", muted: "#59636e", line: "#e1e6ec", edge: 0.9, tile: 0.16, tileLow: 0.03,
        shine: 0.9, heat: ["#eef1f4", "#7ee8c8", "#7fd8f5", "#ffd36e", "#ff7b7b"], shadow: "#1f2328", shadowOpacity: 0.12 },
};

/** The card every section sits on: a soft gradient with the banner's rainbow as its border. */
function card(t, h, title, right = "") {
    return `<defs><linearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1">${stops(t.card)}</linearGradient>`
        + `<linearGradient id="edge" x1="120" y1="0" x2="${W - 120}" y2="0" gradientUnits="userSpaceOnUse">`
        + `<stop offset="0" stop-color="${RAINBOW[1]}" stop-opacity="0"/><stop offset=".35" stop-color="${RAINBOW[1]}" stop-opacity="${t.edge}"/>`
        + `<stop offset=".65" stop-color="${RAINBOW[4]}" stop-opacity="${t.edge}"/><stop offset="1" stop-color="${RAINBOW[4]}" stop-opacity="0"/></linearGradient></defs>`
        + `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="22" fill="url(#cardBg)" stroke="${t.line}"/>`
        // A faint touch of the banner's colours where light catches the top edge.
        + `<path d="M120 .5H${W - 120}" stroke="url(#edge)" stroke-width="1.5" stroke-linecap="round"/>`
        + `<text x="32" y="56" font-family="D" font-weight="700" font-size="26" letter-spacing="-.5" fill="${t.ink}">${esc(title)}</text>`
        + (right ? `<text x="${W - 32}" y="56" text-anchor="end" font-family="B" font-size="13" fill="${t.muted}">${esc(right)}</text>` : "");
}

export function plStack(t, dark, stack) {
    const cols = 6, gap = 16, pad = 32, tw = (W - pad * 2 - gap * (cols - 1)) / cols, top = 86;
    const rows = Math.ceil(stack.length / cols);
    const h = top + rows * tw + (rows - 1) * gap + 36;
    const defs = [];
    const tiles = stack.map((slug, i) => {
        const ic = icon(slug);
        const glyphColour = iconColour(dark && ic.darkHex ? ic.darkHex : ic.hex, dark, t.ink);
        // Black logos (Symfony, Next.js) would tint the tile grey: their tile gets a silver glow instead.
        const c = /^#(0|1)[0-9a-f](0|1)[0-9a-f](0|1)[0-9a-f]$/i.test(ic.hex) ? "#8c9bb0" : glyphColour;
        const x = pad + (i % cols) * (tw + gap), y = top + Math.floor(i / cols) * (tw + gap);
        defs.push(`<linearGradient id="f${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${t.tile}"/><stop offset="1" stop-color="${c}" stop-opacity="${t.tileLow}"/></linearGradient>`
            + `<linearGradient id="e${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".6" stop-color="${c}" stop-opacity="${dark ? 0.15 : 0.45}"/><stop offset="1" stop-color="${c}" stop-opacity="${dark ? 0.35 : 0.6}"/></linearGradient>`
            + `<filter id="s${i}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dy="5" stdDeviation="6" flood-color="${c}" flood-opacity="${dark ? 0.18 : 0.14}"/></filter>`);
        const cx = x + tw / 2, bw = dark ? 1.5 : 2.25; // border width: light mode needs a heavier line to read on white
        return `<g class="bob" style="animation-delay:${-((i % cols) * 0.9 + Math.floor(i / cols) * 0.45).toFixed(2)}s">`
            + `<rect x="${x}" y="${y}" width="${tw}" height="${tw}" rx="22" fill="${t.card[0]}" filter="url(#s${i})"/>`
            + `<rect x="${x}" y="${y}" width="${tw}" height="${tw}" rx="22" fill="url(#f${i})"/>`
            + (dark ? `<circle cx="${cx}" cy="${y + 46}" r="30" fill="${c}" opacity=".3" filter="url(#blur)"/>` : "")
            + `<rect x="${x + bw / 2}" y="${y + bw / 2}" width="${tw - bw}" height="${tw - bw}" rx="${22 - bw / 2}" fill="none" stroke="url(#e${i})" stroke-width="${bw}"/>`
            + (dark ? `<path d="M${x + 22} ${y + 1.5}H${x + tw - 22}" stroke="#fff" stroke-opacity="${t.shine}" stroke-width="1.5" stroke-linecap="round"/>` : "")
            + drawIcon(ic, cx - 20, y + 26, 40, glyphColour)
            + `<text x="${cx}" y="${y + tw - 20}" text-anchor="middle" font-family="B" font-weight="600" font-size="14" fill="${t.ink}">${esc(ic.title)}</text></g>`;
    }).join("");
    const css = FONTS.display() + FONTS.body() + `@keyframes bob{50%{transform:translateY(-3px)}}.bob{animation:bob 7s ease-in-out infinite}`;
    return svg(W, h, "Stack: " + stack.map((s) => icon(s).title).join(", "), css,
        card(t, h, "My technologies") + `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>${defs.join("")}</defs>` + tiles);
}

const STAT_COLOURS = [["#3a7bfd", "#48c6fb"], ["#11b886", "#38d9c5"], ["#f5500a", "#ffae1f"]];

function statCard(x, y, w, h, [c1, c2], i, value, label, iconId) {
    return `<defs><linearGradient id="sg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
        + `<filter id="ss${i}" x="-20%" y="-30%" width="140%" height="190%"><feDropShadow dy="10" stdDeviation="12" flood-color="${c1}" flood-opacity=".38"/></filter>`
        + `<clipPath id="sc${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20"/></clipPath>`
        + `<linearGradient id="sh${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`
        + `<g class="up" style="animation-delay:${i * 0.12}s">`
        + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="url(#sg${i})" filter="url(#ss${i})"/>`
        + `<g clip-path="url(#sc${i})"><circle cx="${x + w - 30}" cy="${y - 10}" r="90" fill="#fff" opacity=".13"/>`
        + `<circle cx="${x + w - 10}" cy="${y + h + 30}" r="60" fill="#fff" opacity=".08"/>`
        + `<rect x="${x}" y="${y}" width="${w}" height="${h / 2}" fill="url(#sh${i})" opacity=".6"/></g>`
        + `<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="19.25" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`
        + `<circle cx="${x + w - 38}" cy="${y + 38}" r="20" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".4"/>`
        + strokeIcon(iconId, x + w - 49, y + 27, 22, "#fff")
        + `<text x="${x + 22}" y="${y + 62}" font-family="D" font-weight="700" font-size="46" letter-spacing="-1.5" fill="#fff">${value}</text>`
        + `<text x="${x + 22}" y="${y + 92}" font-family="B" font-weight="600" font-size="15" fill="#fff" fill-opacity=".92">${label}</text></g>`;
}

export function plStats(t, s) {
    const pad = 32, cw = (W - pad * 2 - 32) / 3, ch = 116, heatY = 252;
    const heatW = W - pad * 2, { height: heatH, cell } = heatSize(s.weeks, heatW, 3);
    const barY = heatY + heatH + 34, h = barY + 82;
    let seen = -1;
    const months = s.weeks.map((wk, wi) => {
        const m = new Date(`${wk[0].date}T12:00:00Z`).getUTCMonth();
        if (m === seen || wi > s.weeks.length - 3) return "";
        seen = m;
        return wi === 0 ? "" : `<text x="${(pad + wi * (cell + 3)).toFixed(1)}" y="${heatY - 10}" font-family="B" font-size="12" fill="${t.muted}">${new Date(`${wk[0].date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</text>`;
    }).join("");
    let x = pad;
    const segs = s.languages.map((l, i) => {
        const w = l.share * (W - pad * 2);
        const r = `<rect class="c" style="animation-delay:${1 + i * 0.1}s" x="${x.toFixed(1)}" y="${barY}" width="${Math.max(2, w - 6).toFixed(1)}" height="14" rx="7" fill="${l.colour}"/>`;
        x += w;
        return r;
    }).join("");
    let lx = pad;
    const legend = s.languages.map((l) => {
        const out = `<circle cx="${lx + 5}" cy="${barY + 45}" r="5" fill="${l.colour}"/><text x="${lx + 16}" y="${barY + 50}" font-family="B" font-size="14" fill="${t.ink}">${esc(l.name)} <tspan fill="${t.muted}">${pct(l.share)}</tspan></text>`;
        lx += 16 + textWidth(`${l.name} ${pct(l.share)}`, 14) + 26;
        return out;
    }).join("");
    const stats = [[s.contributions, "contributions this year", "commit"], [s.pullRequests, "pull requests", "pr"], [`${s.bestStreak} days`, "longest streak", "flame"]]
        .map(([v, label, ic], i) => statCard(pad + i * (cw + 16), 84, cw, ch, STAT_COLOURS[i], i, v, label, ic)).join("");
    return svg(W, h, `${s.contributions} contributions and ${s.pullRequests} pull requests in the last year`, FONTS.display() + FONTS.body() + ANIM,
        card(t, h, "This year on GitHub", `Updated ${fmtDate(s.updated)}`) + stats + months
        + `<g>${heatmapCells(s.weeks, { x: pad, y: heatY, width: heatW, gap: 3, colours: t.heat, radius: cell / 2 })}</g>` + segs + legend);
}

const LINK_COLOURS = { linkedin: ["#0a66c2", "#3b8eea"], email: ["#ff5e62", "#ff9966"], website: ["#11b886", "#38d9c5"] };
export const LINK_HEIGHT = 96;

/**
 * One of the contact buttons that together span the full width: each image is exactly a third of it,
 * and the button inside is shifted so the outer buttons line up with the cards and the gaps are equal.
 */
export function plLink(l, index, count) {
    const [c1, c2] = LINK_COLOURS[l.id];
    const gap = 16, w = W / count, pw = (W - gap * (count - 1)) / count, ph = 56, h = LINK_HEIGHT, y = 18, r = 16, mid = y + ph / 2;
    const x = index * (pw + gap) - index * w;
    const labelW = textWidth(l.label, 17) * 1.08, groupX = x + (pw - (20 + 10 + labelW)) / 2;
    const glyph = l.id === "linkedin" ? drawIcon(icon("linkedin"), groupX, mid - 10, 20, "#fff") : strokeIcon(l.id, groupX, mid - 10, 20, "#fff", 2.2);
    const body = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
        + `<filter id="s" x="-10%" y="-30%" width="120%" height="190%"><feDropShadow dy="8" stdDeviation="7" flood-color="${c1}" flood-opacity=".3"/></filter></defs>`
        + `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="${r}" fill="url(#g)" filter="url(#s)"/>`
        + `<rect x="${x + 0.75}" y="${y + 0.75}" width="${pw - 1.5}" height="${ph - 1.5}" rx="${r - 0.75}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.5"/>`
        + glyph
        + `<text x="${groupX + 30}" y="${mid + 6}" font-family="D" font-weight="700" font-size="17" fill="#fff">${esc(l.label)}</text>`
        + `<path d="M${x + pw - 38} ${mid}h13m-5-5 5 5-5 5" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    return svg(+w.toFixed(3), h, l.label, FONTS.display(), body);
}
