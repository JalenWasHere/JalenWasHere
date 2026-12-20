/** What the activity card shows, read from GitHub's API. */
export type Activity = {
    updated: string;
    contributions: number;
    pullRequests: number;
    longestStreak: number;
    /** The contribution calendar: weeks of days, Sunday first. */
    weeks: { date: string; weekday: number; count: number }[][];
    /** The five biggest languages by amount of code, and the rest as "Other". */
    languages: { name: string; colour: string; share: number }[];
};

const QUERY = `{
  viewer {
    pullRequests { totalCount }
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { date weekday contributionCount } } }
    }
    repositories(ownerAffiliations: OWNER, first: 100, isFork: false) {
      nodes { languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } }
    }
  }
}`;

type Response = {
    viewer: {
        pullRequests: { totalCount: number };
        contributionsCollection: {
            contributionCalendar: {
                totalContributions: number;
                weeks: { contributionDays: { date: string; weekday: number; contributionCount: number }[] }[];
            };
        };
        repositories: { nodes: { languages: { edges: { size: number; node: { name: string; color: string | null } }[] } }[] };
    };
};

/**
 * Needs GH_TOKEN: a token of the profile's owner, so private repositories and contributions count too.
 * Locally: GH_TOKEN=$(gh auth token) npm run build
 */
export async function fetchActivity(): Promise<Activity> {
    if (!process.env.GH_TOKEN) throw new Error("GH_TOKEN is not set: the activity card needs it to read your GitHub numbers.");
    const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { Authorization: `bearer ${process.env.GH_TOKEN}`, "User-Agent": "profile-readme" },
        body: JSON.stringify({ query: QUERY }),
    });
    const json = await res.json() as { data?: Response };
    if (!json.data) throw new Error(`GitHub refused the query: ${JSON.stringify(json)}`);
    const { viewer } = json.data;
    const calendar = viewer.contributionsCollection.contributionCalendar;

    const weeks = calendar.weeks.map((week) => week.contributionDays.map((day) => ({ date: day.date, weekday: day.weekday, count: day.contributionCount })));

    let streak = 0, longestStreak = 0;
    for (const day of weeks.flat()) {
        streak = day.count ? streak + 1 : 0;
        longestStreak = Math.max(longestStreak, streak);
    }

    const sizes = new Map<string, { size: number; colour: string }>();
    for (const repo of viewer.repositories.nodes) {
        for (const { size, node } of repo.languages.edges) {
            const language = sizes.get(node.name) ?? { size: 0, colour: node.color ?? "#8b949e" };
            language.size += size;
            sizes.set(node.name, language);
        }
    }
    const total = [...sizes.values()].reduce((sum, l) => sum + l.size, 0);
    const languages = [...sizes].sort(([, a], [, b]) => b.size - a.size).slice(0, 5)
        .map(([name, l]) => ({ name, colour: l.colour, share: l.size / total }));
    languages.push({ name: "Other", colour: "#8b949e", share: 1 - languages.reduce((sum, l) => sum + l.share, 0) });

    return {
        updated: new Date().toISOString().slice(0, 10),
        contributions: calendar.totalContributions,
        pullRequests: viewer.pullRequests.totalCount,
        longestStreak,
        weeks,
        languages,
    };
}
