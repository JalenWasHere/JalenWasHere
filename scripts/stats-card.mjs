// Redraws the "This year on GitHub" card (assets/stats-light.svg and assets/stats-dark.svg) with today's numbers.
// Run daily by .github/workflows/stats.yml. Needs GH_TOKEN: a token of the profile's owner,
// so private repositories and private contributions count too.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const W = 860;

/* ---------------- Data ---------------- */

const query = `{viewer{
  pullRequests{totalCount}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}
  repositories(ownerAffiliations:OWNER,first:100,isFork:false){nodes{languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}
}}`;

async function fetchStats() {
    const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { Authorization: `bearer ${process.env.GH_TOKEN}`, "User-Agent": "profile-readme" },
        body: JSON.stringify({ query }),
    });
    const json = await res.json();
    if (!json.data) throw new Error(JSON.stringify(json));
    const v = json.data.viewer;
    const calendar = v.contributionsCollection.contributionCalendar;
    const weeks = calendar.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, weekday: d.weekday, count: d.contributionCount })));

    let streak = 0;
    let bestStreak = 0;
    for (const d of weeks.flat()) {
        streak = d.count ? streak + 1 : 0;
        bestStreak = Math.max(bestStreak, streak);
    }

    // Languages by the amount of code in every repository the owner has, private ones included.
    const sizes = {};
    for (const repo of v.repositories.nodes) {
        for (const e of repo.languages.edges) {
            sizes[e.node.name] ??= { size: 0, colour: e.node.color ?? "#8b949e" };
            sizes[e.node.name].size += e.size;
        }
    }
    const total = Object.values(sizes).reduce((a, b) => a + b.size, 0);
    const languages = Object.entries(sizes).sort((a, b) => b[1].size - a[1].size).slice(0, 5)
        .map(([name, l]) => ({ name, colour: l.colour, share: l.size / total }));
    languages.push({ name: "Other", colour: "#8b949e", share: 1 - languages.reduce((a, l) => a + l.share, 0) });

    return {
        updated: new Date().toISOString().slice(0, 10),
        contributions: calendar.totalContributions,
        pullRequests: v.pullRequests.totalCount,
        bestStreak,
        weeks,
        languages,
    };
}

/* ---------------- Drawing ---------------- */

const THEMES = {
    dark: { card: ["#171d26", "#10141a"], ink: "#f0f6fc", muted: "#9198a1", line: "#2a313c", edge: 0.8,
        heat: ["#1b222b", "#033a16", "#196c2e", "#2ea043", "#56d364"] },
    light: { card: ["#ffffff", "#fbfcfd"], ink: "#1f2328", muted: "#59636e", line: "#e1e6ec", edge: 0.9,
        heat: ["#eef1f4", "#aceebb", "#4ac26b", "#2da44e", "#116329"] },
};
// The banner's orange and blue, for the glow on the card's top edge.
const EDGE = ["#ff9f43", "#48dbfb"];
// The heatmap uses GitHub's own green scale: the more contributions, the brighter.
const STAT_COLOURS = [["#3a7bfd", "#48c6fb"], ["#11b886", "#38d9c5"], ["#f5500a", "#ffae1f"]];
const ICONS = {
    commit: `<circle cx="12" cy="12" r="3"/><path d="M3 12h6M15 12h6"/>`,
    pr: `<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6M13 6h3a2 2 0 0 1 2 2v7"/>`,
    flame: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.4 1.3 1.4 2.2 2.5 2.7z"/>`,
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (s) => `${Math.round(s * 100)}%`;
const fmtDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
/** Rough width of a line of Inter at `size` px, good enough to space the legend. */
const textWidth = (s, size) => [...s].reduce((w, c) => w + (/[il.,:'| ]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.85 : /[A-Z0-9%]/.test(c) ? 0.66 : 0.55), 0) * size;

// Fonts are embedded: an SVG shown as an image may not load anything from outside.
const font = (family, file, weight) => `@font-face{font-family:'${family}';font-weight:${weight};`
    + `src:url(data:font/woff2;base64,${readFileSync(new URL(`vendor/fonts/${file}.woff2`, root)).toString("base64")}) format('woff2')}`;
const FONTS = font("D", "inter-tight-latin-700-normal", 700) + font("D", "inter-tight-latin-500-normal", 500)
    + font("B", "inter-latin-400-normal", 400) + font("B", "inter-latin-500-normal", 500) + font("B", "inter-latin-600-normal", 600);
const ANIM = `@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`
    + `.up{animation:up .9s cubic-bezier(.2,.7,.2,1) both}@keyframes fi{from{opacity:0}}.c{animation:fi .6s both}`;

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
        + `<g transform="translate(${x + w - 49} ${y + 27}) scale(${22 / 24})" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[iconId]}</g>`
        + `<text x="${x + 22}" y="${y + 62}" font-family="D" font-weight="700" font-size="46" letter-spacing="-1.5" fill="#fff">${value}</text>`
        + `<text x="${x + 22}" y="${y + 92}" font-family="B" font-weight="600" font-size="15" fill="#fff" fill-opacity=".92">${label}</text></g>`;
}

function heatmap(weeks, x, y, width, gap, colours) {
    const cell = (width - gap * (weeks.length - 1)) / weeks.length;
    // Like GitHub: the active days split into four equal groups (quartiles), quietest to busiest.
    const active = weeks.flat().map((d) => d.count).filter(Boolean).sort((a, b) => a - b);
    const quartile = (q) => active[Math.floor((active.length - 1) * q)] ?? 0;
    const limits = [quartile(0.25), quartile(0.5), quartile(0.75)];
    return weeks.map((week, wi) => week.map((d) => {
        const level = d.count === 0 ? 0 : 1 + limits.filter((limit) => d.count > limit).length;
        return `<rect class="c" style="animation-delay:${(wi * 18) + 200}ms" x="${(x + wi * (cell + gap)).toFixed(1)}" y="${(y + d.weekday * (cell + gap)).toFixed(1)}" `
            + `width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="${cell / 2}" fill="${colours[level]}"/>`;
    }).join("")).join("");
}

function draw(t, s) {
    const pad = 32, cw = (W - pad * 2 - 32) / 3, ch = 116, heatY = 252, heatW = W - pad * 2;
    const cell = (heatW - 3 * (s.weeks.length - 1)) / s.weeks.length, heatH = 7 * cell + 18;
    const barY = heatY + heatH + 34, h = barY + 82;

    let seen = -1;
    const months = s.weeks.map((wk, wi) => {
        const date = new Date(`${wk[0].date}T12:00:00Z`);
        if (date.getUTCMonth() === seen || wi > s.weeks.length - 3) return "";
        seen = date.getUTCMonth();
        return wi === 0 ? "" : `<text x="${(pad + wi * (cell + 3)).toFixed(1)}" y="${heatY - 10}" font-family="B" font-size="12" fill="${t.muted}">${date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</text>`;
    }).join("");

    let x = pad;
    const bar = s.languages.map((l, i) => {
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

    const cards = [[s.contributions, "contributions this year", "commit"], [s.pullRequests, "pull requests", "pr"], [`${s.bestStreak} days`, "longest streak", "flame"]]
        .map(([v, label, ic], i) => statCard(pad + i * (cw + 16), 84, cw, ch, STAT_COLOURS[i], i, v, label, ic)).join("");

    const title = `${s.contributions} contributions and ${s.pullRequests} pull requests in the last year`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>`
        + `<style>${FONTS}${ANIM}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>`
        + `<defs><linearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0.000" stop-color="${t.card[0]}"/><stop offset="1.000" stop-color="${t.card[1]}"/></linearGradient>`
        + `<linearGradient id="edge" x1="120" y1="0" x2="${W - 120}" y2="0" gradientUnits="userSpaceOnUse">`
        + `<stop offset="0" stop-color="${EDGE[0]}" stop-opacity="0"/><stop offset=".35" stop-color="${EDGE[0]}" stop-opacity="${t.edge}"/>`
        + `<stop offset=".65" stop-color="${EDGE[1]}" stop-opacity="${t.edge}"/><stop offset="1" stop-color="${EDGE[1]}" stop-opacity="0"/></linearGradient></defs>`
        + `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="22" fill="url(#cardBg)" stroke="${t.line}"/>`
        + `<path d="M120 .5H${W - 120}" stroke="url(#edge)" stroke-width="1.5" stroke-linecap="round"/>`
        + `<text x="32" y="56" font-family="D" font-weight="700" font-size="26" letter-spacing="-.5" fill="${t.ink}">This year on GitHub</text>`
        + `<text x="${W - 32}" y="56" text-anchor="end" font-family="B" font-size="13" fill="${t.muted}">Updated ${fmtDate(s.updated)}</text>`
        + cards + months + `<g>${heatmap(s.weeks, pad, heatY, heatW, 3, t.heat)}</g>` + bar + legend
        + `</svg>\n`;
}

const stats = await fetchStats();
for (const [mode, theme] of Object.entries(THEMES)) writeFileSync(new URL(`assets/stats-${mode}.svg`, root), draw(theme, stats));
console.log(`stats card: ${stats.contributions} contributions, ${stats.pullRequests} pull requests, ${stats.bestStreak}-day streak`);
