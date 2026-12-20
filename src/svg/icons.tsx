/** Line icons (24 × 24, drawn with a stroke) in the style of Lucide, for things that have no brand logo. */
const LINE_ICONS = {
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    website: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></>,
    commit: <><circle cx="12" cy="12" r="3" /><path d="M3 12h6M15 12h6" /></>,
    pullRequest: <><circle cx="6" cy="6" r="3" /><circle cx="18" cy="18" r="3" /><circle cx="6" cy="18" r="3" /><path d="M6 9v6M13 6h3a2 2 0 0 1 2 2v7" /></>,
    flame: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.4 1.3 1.4 2.2 2.5 2.7z" />,
};

export type LineIconName = keyof typeof LINE_ICONS;

type Placement = { x: number; y: number; size: number; colour: string };

export function LineIcon({ name, x, y, size, colour, strokeWidth = 2 }: Placement & { name: LineIconName; strokeWidth?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${size / 24})`} fill="none" stroke={colour} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
            {LINE_ICONS[name]}
        </g>
    );
}

/** A logo from Simple Icons (24 × 24, one colour). */
export function BrandIcon({ path, x, y, size, colour, scale, outline }: Placement & {
    path: string;
    /** Draw the logo larger inside its box, for logos that are small in their own drawing. */
    scale?: number;
    /** Thicken a thin logo with an outline in its own colour. */
    outline?: number;
}) {
    const grow = scale ? ` translate(12 12) scale(${scale}) translate(-12 -12)` : "";
    return (
        <path
            transform={`translate(${x} ${y}) scale(${size / 24})${grow}`}
            fill={colour}
            {...(outline && { stroke: colour, strokeWidth: outline, strokeLinejoin: "round" as const })}
            d={path}
        />
    );
}
