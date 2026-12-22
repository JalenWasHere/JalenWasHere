import { readFileSync } from "node:fs";
import opentype from "opentype.js";

const file = readFileSync(new URL("../../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff", import.meta.url));
const inter600 = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));

/**
 * A centred line of Inter 600, drawn as a shape instead of text. For text that moves slowly: browsers snap
 * text to whole pixels, so it would hop while the shapes around it glide.
 */
export function TextShape({ text, x, y, size, colour }: { text: string; x: number; y: number; size: number; colour: string }) {
    const left = x - inter600.getAdvanceWidth(text, size) / 2;
    return <path d={inter600.getPath(text, left, y, size).toPathData(2)} fill={colour} />;
}
