// npm run build: renders every card in both themes to assets/, and writes README.md (the profile page) around them.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Activity } from "./cards/Activity.tsx";
import { Banner } from "./cards/Banner.tsx";
import { ContactButton } from "./cards/ContactButton.tsx";
import { Technologies, technologyName } from "./cards/Technologies.tsx";
import { fetchActivity } from "./github.ts";
import { profile } from "./profile.ts";
import { themes, type Theme } from "./theme.ts";

const root = new URL("../", import.meta.url);
const activity = await fetchActivity();

const cards: Record<string, (theme: Theme) => ReactElement> = {
    banner: (theme) => <Banner theme={theme} />,
    technologies: (theme) => <Technologies theme={theme} />,
    activity: (theme) => <Activity activity={activity} theme={theme} />,
    ...Object.fromEntries(profile.contacts.map((contact, i) => [
        `contact-${contact.icon}`,
        () => <ContactButton contact={contact} index={i} count={profile.contacts.length} />,
    ])),
};

rmSync(new URL("assets", root), { recursive: true, force: true });
mkdirSync(new URL("assets", root));
for (const [name, card] of Object.entries(cards)) {
    for (const theme of Object.values(themes)) {
        writeFileSync(new URL(`assets/${name}-${theme.name}.svg`, root), `${renderToStaticMarkup(card(theme))}\n`);
    }
}

/* ---------- README.md: the page GitHub shows on the profile ---------- */

/**
 * GitHub shows the dark or the light image, matching the visitor's theme. A card's picture is written
 * over several lines: GitHub renders those line breaks as the space between the cards.
 */
const picture = (name: string, alt: string, width: string, lineBreaks = true) => {
    const br = lineBreaks ? "\n  " : "";
    return `<picture>${br}<source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg">`
        + `${br}<img alt="${alt}" src="./assets/${name}-light.svg" width="${width}">${lineBreaks ? "\n" : ""}</picture>`;
};

const technologies = profile.technologies.map(technologyName).join(", ");
// The buttons stay on one line without spaces: a space between the images would push the last one onto a new line.
const buttonWidth = `${(100 / profile.contacts.length).toFixed(3)}%`;
const buttons = profile.contacts.map((contact) => `<a href="${contact.href}">${picture(`contact-${contact.icon}`, contact.label, buttonWidth, false)}</a>`).join("");

writeFileSync(new URL("README.md", root), `${[
    picture("banner", `Hi, I'm ${profile.name}. ${profile.role}`, "100%"),
    picture("technologies", `My technologies: ${technologies}`, "100%"),
    picture("activity", `${activity.contributions} contributions and ${activity.pullRequests} pull requests on GitHub this year`, "100%"),
    `<p>\n${buttons}\n</p>`,
].join("\n\n")}\n`);

console.log(`Built ${Object.keys(cards).length * 2} images and README.md (${activity.contributions} contributions, ${activity.pullRequests} pull requests)`);
