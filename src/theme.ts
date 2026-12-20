/** Every card is this wide; GitHub scales it down to the README's column. */
export const WIDTH = 860;

/** The banner's colours, left to right. The cards borrow from them. */
export const RAINBOW = ["#ff6b6b", "#ff9f43", "#feca57", "#1dd1a1", "#48dbfb", "#54a0ff"];

/** Each card is drawn twice; GitHub shows the one that matches the visitor's theme. */
export const themes = {
    light: {
        name: "light",
        page: "#ffffff",
        card: { top: "#ffffff", bottom: "#fbfcfd", border: "#e1e6ec", edgeGlow: 0.9 },
        ink: "#1f2328",
        muted: "#59636e",
        tile: { fill: 0.16, fillFade: 0.03, borderWidth: 2.25, borderMiddle: 0.45, borderEnd: 0.6, shadow: 0.14, glow: false },
        // GitHub's own contribution colours: empty, then quiet to busy.
        heatmap: ["#eef1f4", "#aceebb", "#4ac26b", "#2da44e", "#116329"],
    },
    dark: {
        name: "dark",
        page: "#0d1117",
        card: { top: "#171d26", bottom: "#10141a", border: "#2a313c", edgeGlow: 0.8 },
        ink: "#f0f6fc",
        muted: "#9198a1",
        tile: { fill: 0.2, fillFade: 0.04, borderWidth: 1.5, borderMiddle: 0.15, borderEnd: 0.35, shadow: 0.18, glow: true },
        heatmap: ["#1b222b", "#033a16", "#196c2e", "#2ea043", "#56d364"],
    },
} as const;

export type Theme = (typeof themes)[keyof typeof themes];
