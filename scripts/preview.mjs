// Builds preview/index.html: every draft README rendered by GitHub's own Markdown API
// (`gh api markdown`), inside a copy of the profile page, with a light/dark and desktop/phone switch.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { DIRECTIONS } from "./directions.mjs";

const root = new URL("..", import.meta.url);
const out = new URL("preview/", root);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const user = JSON.parse(execFileSync("gh", ["api", "user"], { encoding: "utf8" }));
writeFileSync(new URL("avatar.png", out), execFileSync("curl", ["-sfL", `${user.avatar_url}&s=600`]));

const LABELS = { editorial: "Editorial", playful: "Playful" };
const rendered = Object.keys(DIRECTIONS).map((name) => {
    cpSync(new URL(`directions/${name}/assets`, root), new URL(`${name}/assets`, out), { recursive: true });
    const md = readFileSync(new URL(`directions/${name}/README.md`, root), "utf8");
    const html = execFileSync("gh", ["api", "markdown", "-f", "mode=gfm", "-f", `context=${user.login}/${user.login}`, "-f", `text=${md}`], { encoding: "utf8" });
    return `<template id="t-${name}">${html.replaceAll("./assets/", `${name}/assets/`)}</template>`;
});

const page = readFileSync(new URL("scripts/preview.html", root), "utf8")
    .replace("{{TEMPLATES}}", rendered.join("\n"))
    .replace("{{TABS}}", Object.keys(DIRECTIONS).map((n) => `<button data-d="${n}">${LABELS[n] ?? n}</button>`).join(""))
    .replaceAll("{{NAME}}", user.name ?? user.login)
    .replaceAll("{{LOGIN}}", user.login)
    .replaceAll("{{FOLLOWERS}}", String(user.followers))
    .replaceAll("{{FOLLOWING}}", String(user.following))
    .replaceAll("{{REPOS}}", String(user.public_repos));
writeFileSync(new URL("index.html", out), page);
console.log("preview/index.html written");
