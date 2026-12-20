import {
    siDocker, siLaravel, siMysql, siNextdotjs, siNodedotjs, siPhp, siReact,
    siSymfony, siTailwindcss, siTraefikproxy, siTypescript, siVuedotjs,
} from "simple-icons";

/** Everything the profile says. Change the content here; the cards follow. */
export const profile = {
    name: "Jalen",
    role: "Fullstack developer",

    /** The banner shows these one after another. Its timing is made for three lines. */
    rotatingLines: ["I build polished frontends", "I build APIs", "I automate deployments"],

    /** The technology tiles, in reading order: six per row. */
    technologies: [
        siPhp, siSymfony, siTypescript, siNodedotjs, siMysql, siLaravel,
        siReact, siNextdotjs, siDocker, siVuedotjs, siTraefikproxy, siTailwindcss,
    ],

    contacts: [
        { icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/jalen-muller/", colours: ["#0a66c2", "#3b8eea"] },
        { icon: "email", label: "Email", href: "mailto:jalen.muller@protonmail.com", colours: ["#ff5e62", "#ff9966"] },
        { icon: "website", label: "Website", href: "https://jalenmuller.com", colours: ["#11b886", "#38d9c5"] },
    ],
} as const;

export type Contact = (typeof profile.contacts)[number];
