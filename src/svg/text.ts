/**
 * Roughly how wide a line of Inter is at `size` px. SVG cannot measure text before it is drawn,
 * so this estimate spaces things that sit after text, such as the next legend entry.
 */
export function textWidth(text: string, size: number): number {
    const em = [...text].reduce((width, c) => width + (/[il.,:'| ]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.85 : /[A-Z0-9%]/.test(c) ? 0.66 : 0.55), 0);
    return em * size;
}
