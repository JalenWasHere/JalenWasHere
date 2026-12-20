# How this profile is built

GitHub shows `README.md` in the root of this repository on my profile. A README can't hold CSS or JavaScript, so every card on it is an SVG image with its own styles and animations inside. These images are React components in this folder, rendered to plain SVG by `npm run build`: no JavaScript ends up in them.

| Where | What |
| --- | --- |
| `profile.ts` | Everything the profile says: name, role, the rotating lines, the technologies, the contact links |
| `theme.ts` | The colours of the light and dark versions |
| `cards/` | One component per card, each with its stylesheet next to it |
| `svg/` | What the cards share: the SVG wrapper that embeds the fonts, the section card, the icons |
| `github.ts` | Reads the numbers for the activity card from GitHub's API |
| `build.tsx` | Renders every card in both themes to `assets/` and writes `README.md` |

`assets/` and `README.md` are output: change the source here and build.

## Building

```bash
npm ci
GH_TOKEN=$(gh auth token) npm run build
```

The activity card needs a token to read private contributions and repositories. Every morning the `Update stats` workflow builds with the `STATS_TOKEN` secret (a fine-grained token with read-only access to repository metadata and pull requests) and commits the result when it changed.

Images and fonts come from npm: logos from [Simple Icons](https://simpleicons.org), the fonts Inter and Inter Tight from [Fontsource](https://fontsource.org). Fonts are embedded in each image, because an SVG shown as an image may not load anything from outside.
