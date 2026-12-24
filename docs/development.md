# Development

How to run, test, change and deploy the app. For what the app does, see the [README](../README.md).

[architecture.md](architecture.md) gives the technology, the layers, the files and the conventions of the code.

- [Start](#start)
- [Commands](#commands)
- [Common changes](#common-changes)
- [Deploy](#deploy)

## Start

You need Node.js 22.13 or later, with npm.

```bash
npm ci
```

```bash
npm run dev
```

The server is also on your local network, so you can open the app on your phone.

The PDFs, the screen check, the icons and the README's pictures use Playwright's Chromium. `npm ci` installs Playwright,
but not the browser. If a command finds no Chromium, run:

```bash
npx playwright install chromium
```

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run check` | Everything the deploy checks: `lint`, `typecheck`, `test` and `build` |
| `npm run lint` | ESLint (mistakes, the JSDoc, the [layers](architecture.md#layers)) and the format (Prettier) |
| `npm run format` | Correct the format, and what ESLint can correct |
| `npm run typecheck` | TypeScript checks the types in the JSDoc |
| `npm test` | All tests: the logic, the UI, the colour contrast and every book's content. `npm run test:watch` runs them again at each change |
| `npm run validate` | Only the book files in `src/books/`: format and writing rules |
| `npm run check:screens` | Render every screen of every book at 360, 390 and 820 px; report screens that do not fit. For one book: `npm run check:screens -- <id>` |
| `npm run build` | The production build in `dist/`, and one PDF per book in `dist/pdf/` |
| `npm run build:pdf` | Only the PDFs (after a build). For one book: `npm run build:pdf -- <id>` |
| `npm run preview` | Serve the production build |
| `npm run build:icons` | Draw the app icon and write every icon file in `public/icons/`, and the README's logo, `docs/images/logo.png` |
| `npm run build:screenshots` | Make the README's pictures in `docs/images/`. For some of them: `npm run build:screenshots -- menu theme` |

To check or build without the PDFs, which need Chromium:

```bash
SKIP_PDF=1 npm run check
```

Before you push, run `npm run check`. `.github/workflows/ci.yml` runs it on each pull request, without the PDFs. Run
`npm run check:screens` too if you changed a book, a chart or a screen style, because no workflow runs it.

## Common changes

### Add a screen or chart type

For example, to add a chart type `pyramid`:

1. `src/model/format.js`: add it to `ChartScreen` and `CHART_KINDS` (a screen: `Screen` and
   `SCREEN_TYPES`).
2. `src/model/validate_chart.js` and `src/model/lint_chart.js`: check its fields and its limits. A screen:
   `validate_screen.js` and `lint_screen.js`. The limits are in `lint_report.js`.
3. `src/app/charts/pyramid.jsx`: a component that draws it, with its look in `pyramid.css`. Add it to
   `src/app/charts/chart.jsx`. A screen: a component in `src/app/screens/`, and `src/app/screens/block.jsx`.
4. `src/app/pages/print_page.jsx`: only if the PDF needs a different layout.
5. [content-format.md](content-format.md): describe its fields.
6. `.claude/skills/ghostreader-book/references/visuals.md`: tell the skill when to use it.

If you forget the check, the limits or the component, the code throws an error that names the type.

### Add a theme

See [design.md](design.md#themes).

### Add or edit a book

Use the skill: [README, Add a book](../README.md#add-a-book). To edit a file by hand, follow
[content-format.md](content-format.md) and run `npm run validate`.

The skill reads `content-format.md` by its headings. If you rename a heading there or in the skill's
`references/`, correct the lists in the skill's `scripts/rules.py` too. This command reports a missing
heading:

```bash
for t in fiction true-story ideas how-to; do for r in main chapter check; do python3 -I .claude/skills/ghostreader-book/scripts/rules.py $r --type $t > /dev/null; done; done
```

### Update the README's pictures

The pictures are in `docs/images/`. `npm run build:icons` makes the logo, and `scripts/build-screenshots.js`
makes the others from the app. Make new ones when
a screen in them changes. For example, after a change to the menu:

```bash
npm run build:screenshots -- menu theme
```

To add a picture, add an entry to `STILLS` in the script. The
`pdf` picture needs `npm run build` first, and `poppler-utils`. The Fiction pictures come from
one chapter of a Fiction guide: `STORY` and `STORY_CHAPTER` in the script. [CLAUDE.md](../CLAUDE.md) has the rules for
the README and for when to update each document.

## Deploy

`.github/workflows/deploy.yml` runs `npm run check`, which also builds the app and the PDFs, adds the Content Security
Policy, and publishes the app to GitHub Pages. It runs on each push to `main`, and on demand from the Actions tab.

One-time setup: in the repository, open Settings → Pages → Build and deployment, and set Source to
**GitHub Actions**. The site is then at `https://<owner>.github.io/<repository>/`.

The build uses relative paths, so `dist/` works from any folder on any static host.
