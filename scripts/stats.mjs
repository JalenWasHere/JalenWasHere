// Fetches the numbers the stats card shows and writes data/stats.json.
// Needs GH_TOKEN: a token of the profile's owner, so private contributions count too.
import { writeFileSync, mkdirSync } from "node:fs";

const query = `{viewer{
  pullRequests{totalCount}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}
  repositories(ownerAffiliations:OWNER,first:100,isFork:false){nodes{languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}
}}`;

const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${process.env.GH_TOKEN}`, "User-Agent": "profile-readme" },
    body: JSON.stringify({ query }),
});
const json = await res.json();
if (!json.data) throw new Error(JSON.stringify(json));
const v = json.data.viewer;
const calendar = v.contributionsCollection.contributionCalendar;
const weeks = calendar.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, weekday: d.weekday, count: d.contributionCount })));

let streak = 0;
let best = 0;
for (const d of weeks.flat()) {
    streak = d.count ? streak + 1 : 0;
    best = Math.max(best, streak);
}

const sizes = {};
for (const repo of v.repositories.nodes) {
    for (const e of repo.languages.edges) {
        sizes[e.node.name] ??= { size: 0, colour: e.node.color ?? "#8b949e" };
        sizes[e.node.name].size += e.size;
    }
}
const total = Object.values(sizes).reduce((a, b) => a + b.size, 0);
const sorted = Object.entries(sizes).sort((a, b) => b[1].size - a[1].size);
const languages = sorted.slice(0, 5).map(([name, l]) => ({ name, colour: l.colour, share: l.size / total }));
languages.push({ name: "Other", colour: "#8b949e", share: 1 - languages.reduce((a, l) => a + l.share, 0) });

mkdirSync(new URL("../data", import.meta.url), { recursive: true });
writeFileSync(new URL("../data/stats.json", import.meta.url), JSON.stringify({
    updated: new Date().toISOString().slice(0, 10),
    contributions: calendar.totalContributions,
    pullRequests: v.pullRequests.totalCount,
    bestStreak: best,
    weeks,
    languages,
}, null, 1));
console.log(`stats: ${calendar.totalContributions} contributions, ${v.pullRequests.totalCount} PRs, streak ${best}`);
