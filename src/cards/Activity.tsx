import type { Activity as ActivityData } from "../github.ts";
import { Card, cardStyle } from "../svg/Card.tsx";
import { LineIcon, type LineIconName } from "../svg/icons.tsx";
import { css, Svg } from "../svg/Svg.tsx";
import { textWidth } from "../svg/text.ts";
import { WIDTH, type Theme } from "../theme.ts";

const PADDING = 32;
const INNER = WIDTH - PADDING * 2;
const HEATMAP_TOP = 252;
const HEATMAP_GAP = 3;

/* ---------- The three big numbers ---------- */

type StatProps = { x: number; index: number; value: string | number; label: string; icon: LineIconName; colours: readonly [string, string] };

const STAT_TOP = 84;
const STAT_WIDTH = (INNER - 32) / 3;
const STAT_HEIGHT = 116;

function Stat({ x, index, value, label, icon, colours: [from, to] }: StatProps) {
    const id = (name: string) => `${name}-${index}`;
    const [y, w, h] = [STAT_TOP, STAT_WIDTH, STAT_HEIGHT];

    return (
        <>
            <defs>
                <linearGradient id={id("fill")} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={from} />
                    <stop offset="1" stopColor={to} />
                </linearGradient>
                <filter id={id("glow")} x="-20%" y="-30%" width="140%" height="190%">
                    <feDropShadow dy="10" stdDeviation="12" floodColor={from} floodOpacity=".38" />
                </filter>
                <clipPath id={id("shape")}>
                    <rect x={x} y={y} width={w} height={h} rx="20" />
                </clipPath>
                <linearGradient id={id("sheen")} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity=".32" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
            </defs>

            <g className="rise" style={{ animationDelay: `${index * 0.12}s` }}>
                <rect x={x} y={y} width={w} height={h} rx="20" fill={`url(#${id("fill")})`} filter={`url(#${id("glow")})`} />
                {/* Soft light: two big circles and a sheen on the top half. */}
                <g clipPath={`url(#${id("shape")})`}>
                    <circle cx={x + w - 30} cy={y - 10} r="90" fill="#fff" opacity=".13" />
                    <circle cx={x + w - 10} cy={y + h + 30} r="60" fill="#fff" opacity=".08" />
                    <rect x={x} y={y} width={w} height={h / 2} fill={`url(#${id("sheen")})`} opacity=".6" />
                </g>
                <rect x={x + 0.75} y={y + 0.75} width={w - 1.5} height={h - 1.5} rx="19.25" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" />

                <circle cx={x + w - 38} cy={y + 38} r="20" fill="#fff" fillOpacity=".22" stroke="#fff" strokeOpacity=".4" />
                <LineIcon name={icon} x={x + w - 49} y={y + 27} size={22} colour="#fff" />

                <text x={x + 22} y={y + 62} className="stat-value" fill="#fff">{value}</text>
                <text x={x + 22} y={y + 92} className="stat-label" fill="#fff" fillOpacity=".92">{label}</text>
            </g>
        </>
    );
}

/* ---------- The contribution calendar ---------- */

/** Like GitHub: the active days split into four equal groups (quartiles), and busier groups get stronger greens. */
function levels(weeks: ActivityData["weeks"]): (count: number) => number {
    const active = weeks.flat().map((day) => day.count).filter(Boolean).sort((a, b) => a - b);
    const quartile = (q: number) => active[Math.floor((active.length - 1) * q)] ?? 0;
    const limits = [quartile(0.25), quartile(0.5), quartile(0.75)];
    return (count) => (count === 0 ? 0 : 1 + limits.filter((limit) => count > limit).length);
}

function Heatmap({ weeks, theme }: { weeks: ActivityData["weeks"]; theme: Theme }) {
    const cell = (INNER - HEATMAP_GAP * (weeks.length - 1)) / weeks.length;
    const step = cell + HEATMAP_GAP;
    const level = levels(weeks);

    // A month's name above the first week that starts in it; not for the first week or the last two (no room).
    let previousMonth = -1;
    const months = weeks.flatMap((week, i) => {
        const date = new Date(`${week[0].date}T12:00:00Z`);
        if (date.getUTCMonth() === previousMonth || i > weeks.length - 3) return [];
        previousMonth = date.getUTCMonth();
        return i === 0 ? [] : [{ x: PADDING + i * step, name: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) }];
    });

    return (
        <>
            {months.map(({ x, name }) => (
                <text key={x} x={x.toFixed(1)} y={HEATMAP_TOP - 10} className="month" fill={theme.muted}>{name}</text>
            ))}
            <g>
                {weeks.map((week, i) => week.map((day) => (
                    <rect
                        key={day.date}
                        className="fade-in"
                        style={{ animationDelay: `${i * 18 + 200}ms` }}
                        x={(PADDING + i * step).toFixed(1)}
                        y={(HEATMAP_TOP + day.weekday * step).toFixed(1)}
                        width={cell.toFixed(1)}
                        height={cell.toFixed(1)}
                        rx={cell / 2}
                        fill={theme.heatmap[level(day.count)]}
                    />
                )))}
            </g>
        </>
    );
}

/* ---------- Languages ---------- */

const percent = (share: number) => `${Math.round(share * 100)}%`;

function Languages({ languages, top, theme }: { languages: ActivityData["languages"]; top: number; theme: Theme }) {
    let barX = PADDING, legendX = PADDING;
    const segments = languages.map((language) => {
        const segment = { x: barX, width: language.share * INNER };
        barX += segment.width;
        return segment;
    });
    const legend = languages.map((language) => {
        const x = legendX;
        legendX += 16 + textWidth(`${language.name} ${percent(language.share)}`, 14) + 26;
        return x;
    });

    return (
        <>
            {languages.map((language, i) => (
                <rect
                    key={language.name}
                    className="fade-in"
                    style={{ animationDelay: `${1 + i * 0.1}s` }}
                    x={segments[i].x.toFixed(1)}
                    y={top}
                    width={Math.max(2, segments[i].width - 6).toFixed(1)}
                    height="14"
                    rx="7"
                    fill={language.colour}
                />
            ))}
            {languages.map((language, i) => (
                <g key={language.name}>
                    <circle cx={legend[i] + 5} cy={top + 45} r="5" fill={language.colour} />
                    <text x={legend[i] + 16} y={top + 50} className="legend" fill={theme.ink}>
                        {language.name} <tspan fill={theme.muted}>{percent(language.share)}</tspan>
                    </text>
                </g>
            ))}
        </>
    );
}

/* ---------- The card ---------- */

const STATS = [
    { key: "contributions", label: "contributions this year", icon: "commit", colours: ["#3a7bfd", "#48c6fb"] },
    { key: "pullRequests", label: "pull requests", icon: "pullRequest", colours: ["#11b886", "#38d9c5"] },
    { key: "longestStreak", label: "longest streak", icon: "flame", colours: ["#f5500a", "#ffae1f"] },
] as const;

/** "This year on GitHub": three big numbers, the contribution calendar and the language mix. */
export function Activity({ activity, theme }: { activity: ActivityData; theme: Theme }) {
    const cell = (INNER - HEATMAP_GAP * (activity.weeks.length - 1)) / activity.weeks.length;
    const languagesTop = HEATMAP_TOP + 7 * cell + 6 * HEATMAP_GAP + 34;
    const height = languagesTop + 82;
    const updated = new Date(`${activity.updated}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

    return (
        <Svg
            height={height}
            title={`${activity.contributions} contributions and ${activity.pullRequests} pull requests in the last year`}
            fonts={["Inter Tight 700", "Inter 400", "Inter 600"]}
            style={cardStyle + css("./Activity.css", import.meta.url)}
        >
            <Card theme={theme} height={height} title="This year on GitHub" note={`Updated ${updated}`}>
                {STATS.map((stat, i) => (
                    <Stat
                        key={stat.key}
                        x={PADDING + i * (STAT_WIDTH + 16)}
                        index={i}
                        value={stat.key === "longestStreak" ? `${activity.longestStreak} days` : activity[stat.key]}
                        label={stat.label}
                        icon={stat.icon}
                        colours={stat.colours}
                    />
                ))}
                <Heatmap weeks={activity.weeks} theme={theme} />
                <Languages languages={activity.languages} top={languagesTop} theme={theme} />
            </Card>
        </Svg>
    );
}
