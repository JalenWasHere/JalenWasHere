import type { ReactNode } from "react";
import { RAINBOW, WIDTH, type Theme } from "../theme.ts";

type CardProps = {
    theme: Theme;
    height: number;
    title: string;
    /** Small text at the top right, such as when the card was last updated. */
    note?: string;
    children: ReactNode;
};

/** The panel a section sits on: a soft gradient, a hairline border, and a hint of the banner's colours along the top. */
export function Card({ theme, height, title, note, children }: CardProps) {
    const { card } = theme;
    const glowFrom = 120, glowTo = WIDTH - 120;

    return (
        <>
            <defs>
                <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={card.top} />
                    <stop offset="1" stopColor={card.bottom} />
                </linearGradient>
                <linearGradient id="card-edge" x1={glowFrom} y1="0" x2={glowTo} y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor={RAINBOW[1]} stopOpacity="0" />
                    <stop offset=".35" stopColor={RAINBOW[1]} stopOpacity={card.edgeGlow} />
                    <stop offset=".65" stopColor={RAINBOW[4]} stopOpacity={card.edgeGlow} />
                    <stop offset="1" stopColor={RAINBOW[4]} stopOpacity="0" />
                </linearGradient>
            </defs>

            <rect x=".5" y=".5" width={WIDTH - 1} height={height - 1} rx="22" fill="url(#card)" stroke={card.border} />
            <path d={`M${glowFrom} .5H${glowTo}`} stroke="url(#card-edge)" strokeWidth="1.5" strokeLinecap="round" />

            <text x="32" y="56" className="card-title" fill={theme.ink}>{title}</text>
            {note && <text x={WIDTH - 32} y="56" textAnchor="end" className="card-note" fill={theme.muted}>{note}</text>}

            {children}
        </>
    );
}

/** The card's own text styles, for the stylesheet of any card that uses it. */
export const cardStyle = `
.card-title { font: 700 26px "Inter Tight"; letter-spacing: -.5px; }
.card-note { font: 400 13px "Inter"; }
`;
