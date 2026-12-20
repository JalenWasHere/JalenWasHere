import { siLinkedin } from "simple-icons";
import type { Contact } from "../profile.ts";
import { BrandIcon, LineIcon } from "../svg/icons.tsx";
import { css, Svg } from "../svg/Svg.tsx";
import { textWidth } from "../svg/text.ts";
import { WIDTH } from "../theme.ts";

export const BUTTON_ROW_HEIGHT = 96;
const GAP = 16;
const HEIGHT = 56;
const TOP = 18;
const RADIUS = 16;

/**
 * One contact button. The buttons are separate images (each its own link) that sit side by side,
 * each exactly 1/count of the width. Inside its image, a button is shifted so that the row lines up
 * with the cards above and the gaps between the buttons are equal.
 */
export function ContactButton({ contact, index, count }: { contact: Contact; index: number; count: number }) {
    const [from, to] = contact.colours;
    const imageWidth = WIDTH / count;
    const width = (WIDTH - GAP * (count - 1)) / count;
    const x = index * (width + GAP) - index * imageWidth;
    const middle = TOP + HEIGHT / 2;

    // Icon and label are centred together; the arrow sits at the right.
    const labelWidth = textWidth(contact.label, 17) * 1.08;
    const groupX = x + (width - (20 + 10 + labelWidth)) / 2;
    const icon = contact.icon === "linkedin"
        ? <BrandIcon path={siLinkedin.path} x={groupX} y={middle - 10} size={20} colour="#fff" />
        : <LineIcon name={contact.icon} x={groupX} y={middle - 10} size={20} colour="#fff" strokeWidth={2.2} />;

    return (
        <Svg width={+imageWidth.toFixed(3)} height={BUTTON_ROW_HEIGHT} title={contact.label} fonts={["Inter Tight 700"]} style={css("./ContactButton.css", import.meta.url)}>
            <defs>
                <linearGradient id="fill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={from} />
                    <stop offset="1" stopColor={to} />
                </linearGradient>
                <filter id="glow" x="-10%" y="-30%" width="120%" height="190%">
                    <feDropShadow dy="8" stdDeviation="7" floodColor={from} floodOpacity=".3" />
                </filter>
            </defs>

            <rect x={x} y={TOP} width={width} height={HEIGHT} rx={RADIUS} fill="url(#fill)" filter="url(#glow)" />
            <rect x={x + 0.75} y={TOP + 0.75} width={width - 1.5} height={HEIGHT - 1.5} rx={RADIUS - 0.75} fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.5" />
            {icon}
            <text x={groupX + 30} y={middle + 6} className="label" fill="#fff">{contact.label}</text>
            <path d={`M${x + width - 38} ${middle}h13m-5-5 5 5-5 5`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
    );
}
