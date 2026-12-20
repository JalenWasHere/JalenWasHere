import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { WIDTH } from "../theme.ts";

/** The fonts a card can use. Each is embedded: an SVG shown as an image may not load anything from outside. */
const FONTS = {
    "Inter 400": ["inter", "inter-latin-400-normal"],
    "Inter 500": ["inter", "inter-latin-500-normal"],
    "Inter 600": ["inter", "inter-latin-600-normal"],
    "Inter Tight 500": ["inter-tight", "inter-tight-latin-500-normal"],
    "Inter Tight 700": ["inter-tight", "inter-tight-latin-700-normal"],
} as const;

export type Font = keyof typeof FONTS;

function fontFace(font: Font): string {
    const [pkg, file] = FONTS[font];
    const data = readFileSync(new URL(`../../node_modules/@fontsource/${pkg}/files/${file}.woff2`, import.meta.url));
    const [family, weight] = [font.slice(0, font.lastIndexOf(" ")), font.slice(font.lastIndexOf(" ") + 1)];
    return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${data.toString("base64")}) format("woff2")}`;
}

/** Reads a stylesheet that sits next to a card. */
export const css = (file: string, from: string): string => readFileSync(new URL(file, from), "utf8");

const shared = css("./shared.css", import.meta.url);

type SvgProps = {
    width?: number;
    height: number;
    /** What a screen reader says about the image. */
    title: string;
    fonts: Font[];
    style: string;
    children: ReactNode;
};

export function Svg({ width = WIDTH, height, title, fonts, style, children }: SvgProps) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
            <title>{title}</title>
            <style dangerouslySetInnerHTML={{ __html: fonts.map(fontFace).join("") + shared + style }} />
            {children}
        </svg>
    );
}
