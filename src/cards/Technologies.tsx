import type { SimpleIcon } from "simple-icons";
import { profile } from "../profile.ts";
import { Card, cardStyle } from "../svg/Card.tsx";
import { BrandIcon } from "../svg/icons.tsx";
import { css, Svg } from "../svg/Svg.tsx";
import { TextShape } from "../svg/TextShape.tsx";
import { WIDTH, type Theme } from "../theme.ts";

const COLUMNS = 6;
const GAP = 16;
const PADDING = 32;
const TOP = 86;
const TILE = (WIDTH - PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

/** Logos that need a hand at tile size. */
const ADJUSTMENTS: Record<string, { label?: string; scale?: number; outline?: number; darkColour?: string }> = {
    "Traefik Proxy": { label: "Traefik" },
    // A thin wordmark: larger, thicker, and a lighter blue on dark.
    MySQL: { scale: 1.3, outline: 0.45, darkColour: "#6fa8dc" },
};

/** The name under a tile. */
export const technologyName = (logo: SimpleIcon) => ADJUSTMENTS[logo.title]?.label ?? logo.title;

/** Black logos (Symfony, Next.js) are white on dark, and their tile glows silver instead of grey. */
const isBlack = (logo: SimpleIcon) => logo.hex === "000000";
const SILVER = "#8c9bb0";

function Tile({ logo, index, theme }: { logo: SimpleIcon; index: number; theme: Theme }) {
    const { tile } = theme;
    const adjust = ADJUSTMENTS[logo.title] ?? {};
    const dark = theme.name === "dark";
    const logoColour = dark && isBlack(logo) ? theme.ink : dark && adjust.darkColour ? adjust.darkColour : `#${logo.hex}`;
    const tint = isBlack(logo) ? SILVER : logoColour;

    const column = index % COLUMNS, row = Math.floor(index / COLUMNS);
    const x = PADDING + column * (TILE + GAP), y = TOP + row * (TILE + GAP), centre = x + TILE / 2;
    const border = tile.borderWidth;
    const id = (name: string) => `${name}-${index}`;

    return (
        // The tiles float in a slow wave from left to right, top to bottom.
        <g className="float" style={{ animationDelay: `${-(column * 0.9 + row * 0.45).toFixed(2)}s` }}>
            <defs>
                <linearGradient id={id("fill")} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={tint} stopOpacity={tile.fill} />
                    <stop offset="1" stopColor={tint} stopOpacity={tile.fillFade} />
                </linearGradient>
                <linearGradient id={id("border")} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={tint} stopOpacity=".9" />
                    <stop offset=".6" stopColor={tint} stopOpacity={tile.borderMiddle} />
                    <stop offset="1" stopColor={tint} stopOpacity={tile.borderEnd} />
                </linearGradient>
                <filter id={id("shadow")} x="-30%" y="-30%" width="160%" height="170%">
                    <feDropShadow dy="5" stdDeviation="6" floodColor={tint} floodOpacity={tile.shadow} />
                </filter>
            </defs>

            <rect x={x} y={y} width={TILE} height={TILE} rx="22" fill={theme.card.top} filter={`url(#${id("shadow")})`} />
            <rect x={x} y={y} width={TILE} height={TILE} rx="22" fill={`url(#${id("fill")})`} />
            {tile.glow && <circle cx={centre} cy={y + 46} r="30" fill={tint} opacity=".3" filter="url(#blur)" />}
            <rect x={x + border / 2} y={y + border / 2} width={TILE - border} height={TILE - border} rx={22 - border / 2} fill="none" stroke={`url(#${id("border")})`} strokeWidth={border} />
            {/* Light catching the top edge; on white it would only make the border look thinner. */}
            {dark && <path d={`M${x + 22} ${y + 1.5}H${x + TILE - 22}`} stroke="#fff" strokeOpacity=".18" strokeWidth="1.5" strokeLinecap="round" />}

            <BrandIcon path={logo.path} x={centre - 20} y={y + 26} size={40} colour={logoColour} scale={adjust.scale} outline={adjust.outline} />
            <TextShape text={technologyName(logo)} x={centre} y={y + TILE - 20} size={14} colour={theme.ink} />
        </g>
    );
}

/** "My technologies": a tile per technology, each glowing in its brand's colour. */
export function Technologies({ theme }: { theme: Theme }) {
    const rows = Math.ceil(profile.technologies.length / COLUMNS);
    const height = TOP + rows * TILE + (rows - 1) * GAP + 36;
    
    return (
        <Svg height={height} title={`Technologies: ${profile.technologies.map(technologyName).join(", ")}`} fonts={["Inter Tight 700"]} style={cardStyle + css("./Technologies.css", import.meta.url)}>
            <Card theme={theme} height={height} title="My technologies">
                <defs>
                    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="12" />
                    </filter>
                </defs>
                {profile.technologies.map((logo, i) => <Tile key={logo.slug} logo={logo} index={i} theme={theme} />)}
            </Card>
        </Svg>
    );
}
