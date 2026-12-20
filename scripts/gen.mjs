// node scripts/gen.mjs            → every direction into directions/<name>/ (drafts)
// node scripts/gen.mjs <name>     → that direction as the profile: README.md and assets/ at the root
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { DIRECTIONS } from "./directions.mjs";

const root = new URL("..", import.meta.url);
const stats = JSON.parse(readFileSync(new URL("data/stats.json", root), "utf8"));
const only = process.argv[2];

for (const [name, build] of Object.entries(DIRECTIONS)) {
    if (only && only !== name) continue;
    const out = only ? root : new URL(`directions/${name}/`, root);
    const { files, readme } = build(stats);
    rmSync(new URL("assets", out), { recursive: true, force: true });
    mkdirSync(new URL("assets", out), { recursive: true });
    for (const [file, content] of Object.entries(files)) writeFileSync(new URL(`assets/${file}`, out), content);
    writeFileSync(new URL("README.md", out), readme);
    console.log(`${name}: ${Object.keys(files).length} images`);
}
