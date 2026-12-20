import { profile } from "../profile.ts";
import { css, Svg } from "../svg/Svg.tsx";
import { RAINBOW, WIDTH, type Theme } from "../theme.ts";

const HEIGHT = 300;
const CENTRE = WIDTH / 2;

/** Bubbles rising through the banner: horizontal position, radius, start delay in seconds. */
const BUBBLES = [[90, 7, 0], [230, 4, 2], [400, 6, 5], [560, 5, 1], [700, 8, 3], [790, 4, 6]];

/** A wave along the bottom, twice the banner's width so it can slide sideways without an end. */
function wave(top: number, height: number): string {
    let d = `M0 ${top}`;
    for (let x = 0; x < WIDTH * 2; x += 215) d += ` q107.5 ${-height} 215 0`;
    return `${d} V${HEIGHT} H0Z`;
}

/** The rainbow header: a greeting, a rotating line about what I do, and waves melting into the page. */
export function Banner({ theme }: { theme: Theme }) {
    const colours = [...RAINBOW, RAINBOW[0]];

    return (
        <Svg height={HEIGHT} title={`Hi, I'm ${profile.name}. ${profile.role}`} fonts={["Inter Tight 700", "Inter 500", "Inter 600"]} style={css("./Banner.css", import.meta.url)}>
            <defs>
                <clipPath id="banner">
                    <rect width={WIDTH} height={HEIGHT} rx="22" />
                </clipPath>
                <linearGradient id="rainbow" x1="0" x2={WIDTH * 2} gradientUnits="userSpaceOnUse" spreadMethod="repeat">
                    {colours.map((colour, i) => <stop key={i} offset={(i / (colours.length - 1)).toFixed(3)} stopColor={colour} />)}
                </linearGradient>
            </defs>

            <g clipPath="url(#banner)">
                <rect className="rainbow" width={WIDTH * 4} height={HEIGHT} fill="url(#rainbow)" />
                {BUBBLES.map(([x, r, delay]) => (
                    <circle key={x} className="bubble" style={{ animationDelay: `${delay}s` }} cx={x} cy={HEIGHT - 40} r={r} fill="#fff" />
                ))}
                {/* The waves take the page's colour, so the banner seems to melt into GitHub. */}
                <path className="wave-back" d={wave(250, 22)} fill={theme.page} opacity=".35" />
                <path className="wave-front" d={wave(266, 16)} fill={theme.page} />
            </g>

            <text className="greeting rise" x={CENTRE} y="120" textAnchor="middle" fill="#fff">Hi, I’m {profile.name}</text>
            {profile.rotatingLines.map((line, i) => (
                <text key={line} className="rotating-line" style={{ animationDelay: `${i * 3}s` }} x={CENTRE} y="176" textAnchor="middle" fill="#fff">{line}</text>
            ))}
            <text className="role rise" style={{ animationDelay: ".2s" }} x={CENTRE} y="212" textAnchor="middle" fill="#fff" opacity=".9">{profile.role}</text>
        </Svg>
    );
}
