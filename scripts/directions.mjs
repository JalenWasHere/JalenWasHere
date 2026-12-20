import { PL, RAINBOW, plStack, plStats, plLink } from "./playful-parts.mjs";
import { W, esc, FONTS, icon, iconColour, drawIcon, svg, heatmapCells, heatSize, textWidth } from "./lib.mjs";

function legend(langs, x, y, ink, muted, size = 14) {
    return langs.map((l) => {
        const label = `${l.name} ${pct(l.share)}`;
        const out = `<circle cx="${x + 5}" cy="${y - 5}" r="5" fill="${l.colour}"/><text x="${x + 16}" y="${y}" font-family="B" font-size="${size}" fill="${ink}">${esc(l.name)} <tspan fill="${muted}">${pct(l.share)}</tspan></text>`;
        x += 16 + textWidth(label, size) + 26;
        return out;
    }).join("");
}

export const PROFILE = {
    name: "Jalen",
    role: "Fullstack developer",
    intro: ["I build payment APIs in PHP and Symfony at work,", "and a Solana trading system in TypeScript after hours."],
    now: "Now building: a Solana trading bot",
    stack: ["php", "symfony", "laravel", "mysql", "typescript", "nodedotjs", "react", "nextdotjs", "vuedotjs", "docker", "python", "traefikproxy"],
    links: [
        { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/jalen-muller/" },
        { id: "email", label: "Email", href: "mailto:jalen.muller@protonmail.com" },
        { id: "website", label: "Website", href: "https://jalenmuller.com" },
    ],
};

const STROKE_ICONS = {
    email: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>`,
    website: `<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`,
};
function linkIcon(id, x, y, size, colour) {
    if (STROKE_ICONS[id]) {
        return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${colour}" stroke-width="2" `
            + `stroke-linecap="round" stroke-linejoin="round">${STROKE_ICONS[id]}</g>`;
    }
    return drawIcon(icon(id), x, y, size, colour);
}

const ANIM = `@keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`
    + `.up{animation:up .9s cubic-bezier(.2,.7,.2,1) both}@keyframes fi{from{opacity:0}}.c{animation:fi .6s both}`;
const pct = (s) => `${Math.round(s * 100)}%`;
const fmtDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function picture(base, alt, width = "100%") {
    return `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="./assets/${base}-dark.svg">\n`
        + `  <img alt="${esc(alt)}" src="./assets/${base}-light.svg" width="${width}">\n</picture>`;
}
function linkRow(height) {
    return `<p align="center">\n${PROFILE.links.map((l) => `<a href="${l.href}">${picture(`link-${l.id}`, l.label, "").replace(' width=""', ` height="${height}"`)}</a>`).join("\n")}\n</p>`;
}
/** The buttons on one line without whitespace: a space between images would push the last one to a new line. */
function fullWidthLinkRow() {
    const share = `${(100 / PROFILE.links.length).toFixed(3)}%`;
    return `<p>\n${PROFILE.links.map((l) => `<a href="${l.href}"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/link-${l.id}-dark.svg">`
        + `<img alt="${esc(l.label)}" src="./assets/link-${l.id}-light.svg" width="${share}"></picture></a>`).join("")}\n</p>`;
}

function readme(sections) {
    return `${sections.map((s) => (s.startsWith("<p") ? s : `<p>\n${s}\n</p>`)).join("\n\n")}\n`;
}

/* ---------------- Editorial ---------------- */

const ED = {
    dark: { bg: "#0a0a0b", tile: "#141417", line: "#26262b", ink: "#f4f4f5", muted: "#a1a1aa", accent: "#ff5a36",
        glow: ["#ff5a36", "#ff2d6f", "#3d5afe"], glowOpacity: 0.55,
        heat: ["#1c1c20", "#5a2219", "#9b321e", "#d94526", "#ff5a36"] },
    light: { bg: "#ffffff", tile: "#fafafa", line: "#e4e4e7", ink: "#09090b", muted: "#52525b", accent: "#e8431f",
        glow: ["#ff8a6b", "#ff7aa2", "#8ea2ff"], glowOpacity: 0.45,
        heat: ["#f0f0f1", "#ffd3c7", "#ffa48c", "#ff7552", "#e8431f"] },
};

function edHero(t) {
    const h = 340;
    const css = FONTS.display() + FONTS.body() + ANIM
        + `@keyframes d1{to{transform:translate(-90px,40px) scale(1.15)}}@keyframes d2{to{transform:translate(80px,-50px)}}`
        + `@keyframes d3{to{transform:translate(-60px,-30px) scale(.85)}}`
        + `.g1{animation:d1 13s ease-in-out infinite alternate}.g2{animation:d2 17s ease-in-out infinite alternate}`
        + `.g3{animation:d3 11s ease-in-out infinite alternate}`
        + `@keyframes p{0%{r:5;opacity:1}100%{r:14;opacity:0}}.pulse{animation:p 1.8s ease-out infinite}`;
    const [c1, c2, c3] = t.glow;
    const body = `<defs><clipPath id="k"><rect width="${W}" height="${h}" rx="20"/></clipPath>`
        + `<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="55"/></filter></defs>`
        + `<g clip-path="url(#k)"><rect width="${W}" height="${h}" fill="${t.bg}"/>`
        + `<g filter="url(#b)" opacity="${t.glowOpacity}">`
        + `<circle class="g1" cx="720" cy="90" r="150" fill="${c1}"/><circle class="g2" cx="590" cy="300" r="120" fill="${c2}"/>`
        + `<circle class="g3" cx="840" cy="290" r="120" fill="${c3}"/></g></g>`
        + `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="${t.line}"/>`
        + `<text class="up" x="48" y="128" font-family="D" font-weight="700" font-size="96" letter-spacing="-3" fill="${t.ink}">${PROFILE.name}</text>`
        + `<text class="up" style="animation-delay:.12s" x="50" y="178" font-family="D" font-weight="500" font-size="28" letter-spacing="-.5" fill="${t.ink}">${esc(PROFILE.role)}</text>`
        + PROFILE.intro.map((line, i) => `<text class="up" style="animation-delay:${0.24 + i * 0.06}s" x="50" y="${226 + i * 27}" font-family="B" font-size="18" fill="${t.muted}">${esc(line)}</text>`).join("")
        + `<g class="up" style="animation-delay:.45s"><rect x="48" y="280" width="296" height="34" rx="17" fill="${t.tile}" stroke="${t.line}"/>`
        + `<circle class="pulse" cx="68" cy="297" r="5" fill="${t.accent}"/><circle cx="68" cy="297" r="5" fill="${t.accent}"/>`
        + `<text x="84" y="302" font-family="B" font-weight="600" font-size="14" fill="${t.ink}">${esc(PROFILE.now)}</text></g>`;
    return svg(W, h, `${PROFILE.name}, ${PROFILE.role}`, css, body);
}

function edStack(t, dark) {
    const cols = 4, gap = 12, pad = 40, tw = (W - pad * 2 - gap * (cols - 1)) / cols, th = 60, top = 110;
    const rows = Math.ceil(PROFILE.stack.length / cols);
    const h = top + rows * th + (rows - 1) * gap + pad;
    const tiles = PROFILE.stack.map((slug, i) => {
        const ic = icon(slug);
        const x = pad + (i % cols) * (tw + gap), y = top + Math.floor(i / cols) * (th + gap);
        return `<g class="up" style="animation-delay:${0.1 + i * 0.05}s"><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="12" fill="${t.tile}" stroke="${t.line}"/>`
            + drawIcon(ic, x + 18, y + 18, 24, iconColour(ic.hex, dark, t.ink))
            + `<text x="${x + 56}" y="${y + 36}" font-family="D" font-weight="500" font-size="17" fill="${t.ink}">${esc(ic.title)}</text></g>`;
    }).join("");
    const css = FONTS.display() + FONTS.body() + ANIM;
    const body = `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="19.5" fill="${t.bg}" stroke="${t.line}"/>`
        + `<text x="${pad}" y="58" font-family="D" font-weight="700" font-size="24" letter-spacing="-.4" fill="${t.ink}">Stack</text>`
        + `<text x="${pad}" y="84" font-family="B" font-size="15" fill="${t.muted}">PHP and Symfony at work, TypeScript for everything else.</text>`
        + tiles;
    return svg(W, h, "Stack: " + PROFILE.stack.map((s) => icon(s).title).join(", "), css, body);
}

function edStats(t, s) {
    const pad = 40, heatH = heatSize(s.weeks, W - pad * 2, 3).height, barY = 214 + heatH + 36, h = barY + 82;
    const nums = [[s.contributions, "contributions this year"], [s.pullRequests, "pull requests"], [`${s.bestStreak} days`, "longest streak"]];
    let x = pad;
    const bar = s.languages.map((l, i) => {
        const w = l.share * (W - pad * 2);
        const r = `<rect class="c" style="animation-delay:${1.2 + i * 0.08}s" x="${x}" y="${barY}" width="${Math.max(0, w - 3)}" height="12" fill="${l.colour}"/>`;
        x += w;
        return r;
    }).join("");
    const css = FONTS.display() + FONTS.body() + ANIM;
    const body = `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="19.5" fill="${t.bg}" stroke="${t.line}"/>`
        + `<text x="${pad}" y="58" font-family="D" font-weight="700" font-size="24" letter-spacing="-.4" fill="${t.ink}">Activity</text>`
        + `<text x="${pad}" y="84" font-family="B" font-size="15" fill="${t.muted}">The last twelve months on GitHub, private work included.</text>`
        + `<text x="${W - pad}" y="58" text-anchor="end" font-family="B" font-size="13" fill="${t.muted}">Updated ${fmtDate(s.updated)}</text>`
        + nums.map(([n, label], i) => `<g class="up" style="animation-delay:${0.1 + i * 0.1}s"><text x="${pad + i * 260}" y="152" font-family="D" font-weight="700" font-size="48" letter-spacing="-1.5" fill="${t.ink}">${n}</text>`
            + `<text x="${pad + i * 260}" y="180" font-family="B" font-size="15" fill="${t.muted}">${label}</text></g>`).join("")
        + `<g>${heatmapCells(s.weeks, { x: pad, y: 214, width: W - pad * 2, gap: 3, colours: t.heat, radius: 2.5 })}</g>`
        + `<clipPath id="bar"><rect x="${pad}" y="${barY}" width="${W - pad * 2}" height="12" rx="6"/></clipPath><g clip-path="url(#bar)">${bar}</g>`
        + legend(s.languages, pad, barY + 46, t.ink, t.muted);
    return svg(W, h, `${s.contributions} contributions and ${s.pullRequests} pull requests in the last year`, css, body);
}

function edLink(t, l, primary) {
    const w = 168, h = 48;
    const fill = primary ? t.ink : t.bg, ink = primary ? t.bg : t.ink;
    const css = FONTS.display();
    const body = `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${h / 2}" fill="${fill}" stroke="${primary ? t.ink : t.line}"/>`
        + linkIcon(l.id, 26, 14, 20, ink)
        + `<text x="58" y="30" font-family="D" font-weight="500" font-size="17" fill="${ink}">${l.label}</text>`;
    return svg(w, h, l.label, css, body);
}

function editorial(stats) {
    const files = {};
    for (const [mode, t] of Object.entries(ED)) {
        const dark = mode === "dark";
        files[`hero-${mode}.svg`] = edHero(t);
        files[`stack-${mode}.svg`] = edStack(t, dark);
        files[`stats-${mode}.svg`] = edStats(t, stats);
        PROFILE.links.forEach((l, i) => { files[`link-${l.id}-${mode}.svg`] = edLink(t, l, i === 0); });
    }
    return { files, readme: readme([picture("hero", `${PROFILE.name}, ${PROFILE.role}`), picture("stack", "Stack"), picture("stats", "Activity"), linkRow(48)]) };
}

/* ---------------- Playful ---------------- */

function plHero(t) {
    const h = 300;
    const stops = [...RAINBOW, RAINBOW[0]].map((c, i, a) => `<stop offset="${(i / (a.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join("");
    const lines = ["I build polished frontends", "I build APIs", "I automate deployments"];
    const cycle = lines.length * 3;
    const css = FONTS.display() + FONTS.body() + ANIM
        + `@keyframes slide{to{transform:translateX(-${W * 2}px)}}.grad{animation:slide 14s linear infinite}`
        + `@keyframes wave{to{transform:translateX(-${W}px)}}.w1{animation:wave 9s linear infinite}.w2{animation:wave 14s linear infinite reverse}`
        + `@keyframes word{0%{opacity:0;transform:translateY(14px)}4%,30%{opacity:1;transform:none}34%,100%{opacity:0;transform:translateY(-14px)}}`
        + `.word{opacity:0;animation:word ${cycle}s ease-in-out infinite}`
        + `@media (prefers-reduced-motion:reduce){.word{opacity:1}.word~.word{display:none}}`
        + `@keyframes rise{from{transform:translateY(0);opacity:0}20%{opacity:.5}to{transform:translateY(-220px);opacity:0}}`;
    const wave = (y, amp) => {
        let d = `M0 ${y}`;
        for (let x = 0; x < W * 2; x += 215) d += ` q${107.5} ${-amp} 215 0`;
        return `${d} V${h} H0Z`;
    };
    const bubbles = [[90, 7, 0], [230, 4, 2], [400, 6, 5], [560, 5, 1], [700, 8, 3], [790, 4, 6]]
        .map(([x, r, d]) => `<circle cx="${x}" cy="${h - 40}" r="${r}" fill="#fff" style="animation:rise 7s ease-in ${d}s infinite"/>`).join("");
    const body = `<defs><clipPath id="k"><rect width="${W}" height="${h}" rx="22"/></clipPath>`
        + `<linearGradient id="rg" x1="0" x2="${W * 2}" gradientUnits="userSpaceOnUse" spreadMethod="repeat">${stops}</linearGradient></defs>`
        + `<g clip-path="url(#k)"><rect class="grad" width="${W * 4}" height="${h}" fill="url(#rg)"/>${bubbles}`
        + `<path class="w1" d="${wave(250, 22)}" fill="${t.page}" opacity=".35"/><path class="w2" d="${wave(266, 16)}" fill="${t.page}"/></g>`
        + `<text class="up" x="${W / 2}" y="120" text-anchor="middle" font-family="D" font-weight="700" font-size="64" letter-spacing="-2" fill="#fff">Hi, I’m ${PROFILE.name}</text>`
        + lines.map((l, i) => `<text class="word" style="animation-delay:${i * 3}s" x="${W / 2}" y="176" text-anchor="middle" font-family="B" font-weight="600" font-size="26" fill="#fff">${esc(l)}</text>`).join("")
        + `<text class="up" style="animation-delay:.2s" x="${W / 2}" y="212" text-anchor="middle" font-family="B" font-weight="500" font-size="16" fill="#fff" opacity=".9">${esc(PROFILE.role)}</text>`;
    return svg(W, h, `Hi, I'm ${PROFILE.name}. ${PROFILE.role}`, css, body);
}

function playful(stats) {
    const files = {};
    for (const [mode, t] of Object.entries(PL)) {
        const dark = mode === "dark";
        files[`hero-${mode}.svg`] = plHero(t);
        files[`stack-${mode}.svg`] = plStack(t, dark, PROFILE.stack);
        files[`stats-${mode}.svg`] = plStats(t, stats);
        PROFILE.links.forEach((l, i) => { files[`link-${l.id}-${mode}.svg`] = plLink(l, i, PROFILE.links.length); });
    }
    return { files, readme: readme([picture("hero", `Hi, I'm ${PROFILE.name}`), picture("stack", "Stack"), picture("stats", "Activity"), fullWidthLinkRow()]) };
}

export const DIRECTIONS = { playful, editorial };
