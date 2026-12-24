# Development

How to run, test, change and deploy the app. For what the app does, see the [README](../README.md).

Ghostreader is plain JavaScript (ES modules) and CSS, with no framework. Vite builds it.

- [Start](#start)
- [Commands](#commands)
- [How the app is built](#how-the-app-is-built)
- [Code map](#code-map)
- [Common changes](#common-changes)
- [Deploy](#deploy)

## Start

You need Node 22.13 or later.

```bash
npm install
```

```bash
npm run dev
```

The server is also on your local network, so you can open the app on your phone.

The PDFs, the screen check, the icons and the README's pictures use Playwright's Chromium. `npm install` installs Playwright,
but not the browser. If a command finds no Chromium, run:

```bash
npx playwright install chromium
```

`.npmrc` sets `legacy-peer-deps`, because npm 10 fails to resolve Vitest's optional peer dependencies.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run check` | ESLint: undefined names, unused code and similar mistakes |
| `npm test` | Unit tests, including the colour contrast checks and every book's content checks |
| `npm run validate` | Only the book files in `src/books/` and `scripts/samples/`: format and writing rules |
| `npm run check:screens` | Render every screen of every book at 360, 390 and 820 px; report screens that do not fit. For one book: `npm run check:screens -- <id>` |
| `npm run build` | `npm run check`, then the production build in `dist/`, and one PDF per book in `dist/pdf/` |
| `npm run build:pdf` | Only the PDFs (after a build). For one book: `npm run build:pdf -- <id>` |
| `npm run preview` | Serve the production build, service worker included |
| `npm run build:icons` | Draw the app icon and write every icon file in `public/icons/` |
| `npm run build:screenshots` | Make the README's pictures in `docs/images/`. For some of them: `npm run build:screenshots -- menu theme` |

To build without PDFs:

```bash
SKIP_PDF=1 npm run build
```

Before you push, run `npm test` and `npm run build`: the deploy runs both. Run `npm run check:screens` too
if you changed a book, a chart or a screen style, because the deploy does not run it.

## How the app is built

```mermaid
flowchart LR
    J["src/books/*.json"] --> V["model/validate.js<br/>check the format"]
    V --> P["model/plan.js<br/>flat list of screens"]
    P --> R["screens/render.js<br/>+ charts/"]
    R --> A["ui/reader.js<br/>the app"]
    V --> PR["print/print.js<br/>+ charts/"]
    PR --> PDF["scripts/build-pdfs.js<br/>the PDF, in Paper's colours"]
    PDF --> T["lib/pdf-colours.js<br/>the PDF in the reader's theme"]
```

- **A book is data.** The app checks each file when it loads it. A broken file shows an error tile in the
  library, and the other books still work.
- **One flat list.** `model/plan.js` turns parts, chapters and sections into one list of screens. A swipe
  up is the next item in the list.
- **One screen, one address.** The routes are in `src/router.js`:

  | Address | Shows |
  |---|---|
  | `#/` | Library |
  | `#/read/<book>` | A book, at its cover |
  | `#/read/<book>/<chapter>/<n>` | Screen `n` of a chapter |
  | `#/print/<book>` | The book on A4 pages; `build-pdfs.js` prints it |
  | `#/check/<book>` | Every screen, for `check-screens.js` |

- **A screen must fit.** `fitScreen()` makes the type of a full screen up to 28% smaller. In development, a
  screen that still does not fit has a red line at the bottom.
- **Offline.** The service worker keeps the app and every book. PDFs are built after the app, so it keeps
  each PDF only after the first download. An update waits for the library screen, and never reloads the
  page in the middle of a chapter.
- **A PDF in every theme.** The build makes one PDF for each book, in Paper's colours. "Download PDF" gets that
  file, and `lib/pdf-colours.js` changes its colours to the theme in use, in the browser. If that fails (an old
  browser), the reader gets the file in Paper's colours.
- **No personal data.** `lib/storage.js` keeps three settings: the theme, the style and whether the gesture
  hint was shown. Do not add a reading place, highlights or notes.

In development, "Download PDF" opens the print view (`#/print/<id>`), because the PDF file does not exist
yet. The print view shows the theme in use.

## Code map

```
src/
  main.js              start, and the change of route
  router.js            the addresses
  pwa.js               service worker, update and install
  books/               the book files (docs/content-format.md)
  data/books.js        finds and loads the book files; groups the styles of a Fiction guide
  model/
    format.js          the book format: JSDoc types, and the lists of types, styles, screens and charts
    validate.js        checks a book file and lists every problem
    lint.js            writing rules for book files: limits, style, spelling, spoilers
    plan.js            book → flat list of screens with part, chapter and section; navigation
  input/
    gestures.js        swipe (axis lock, drag, commit or spring back) and long press
    keys.js            keyboard and wheel
  ui/
    library.js         main screen
    reader.js          read mode: the stage, the slide between screens, moves
    hud.js             the "where am I" indicator
    menu.js            the one menu for the whole app
    book-menu.js       the reader's part of the menu: library, style, contents, PDF, share
    style-picker.js    the style buttons in the menu
    theme-screen.js    the theme screen
    check.js           the screen check (#/check/<book>)
  screens/render.js    one renderer per screen type; fit to screen
  charts/
    charts.js          HTML charts: bars, compare, flow, timeline, matrix, branches
    network.js         cast maps and concept maps (SVG, like the ones below)
    scenes.js          scenes and story threads
    loops.js           cycle and layers
    maps.js            mind map and x/y chart
    svg.js             shared SVG helpers
    bookmap.js         the book map on the cover
  print/print.js       the PDF: the book on A4 pages
  lib/                 DOM helpers, SVG sanitiser, PDF link and its colours, share, full screen and wake lock,
                       settings storage, theme choice (scheme.js)
  styles/              tokens.css and themes.css (docs/design.md), and one file per area of the app
scripts/
  build-pdfs.js        dist/ → dist/pdf/<book>.pdf with Chromium
  check-screens.js     every screen of every book at three sizes
  build-icons.js       one drawing → public/icons/ (SVG and PNG)
  build-screenshots.js the README's pictures → docs/images/ (PNG and GIF)
tests/                 unit tests (Vitest)
.claude/skills/ghostreader-book/   the skill that writes the books
```

JSDoc comments describe the data (`@typedef`) and the exported functions (`@param`, `@returns`). Editors
show them, but no tool checks them: change them together with the code.

## Common changes

### Add a screen or chart type

For example, to add a chart type `pyramid`:

1. `src/model/format.js`: add it to `ChartScreen` and `CHART_KINDS` (a screen: `Screen` and
   `SCREEN_TYPES`).
2. `src/model/validate.js` and `src/model/lint.js`: check its fields and its limits.
3. `src/screens/render.js`: render it. Also `src/print/print.js`, if the PDF needs a different layout.
4. `src/styles/screens.css` or `src/styles/figures.css` (charts): style it.
5. [content-format.md](content-format.md): describe its fields.
6. `.claude/skills/ghostreader-book/references/visuals.md`: tell the skill when to use it.

If you forget the check, the limits or the renderer, the code throws an error that names the type.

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

The pictures are in `docs/images/`. `scripts/build-screenshots.js` makes them from the app. Make new ones when
a screen in them changes. For example, after a change to the menu:

```bash
npm run build:screenshots -- menu theme reading
```

To add a picture, add an entry to `STILLS` (one screen) or `GIFS` (a series of actions) in the script. The
`pdf` picture needs `npm run build` first, and `poppler-utils`. The Fiction pictures come from
one chapter of a Fiction guide: `STORY` and `STORY_CHAPTER` in the script. [CLAUDE.md](../CLAUDE.md) has the rules for
the README and for when to update each document.

## Deploy

`.github/workflows/pages.yml` runs the tests, builds the app and the PDFs, and publishes them to GitHub
Pages. It runs on every push to `main`, and on demand from the Actions tab.

One-time setup: in the repository, open Settings → Pages → Build and deployment, and set Source to
**GitHub Actions**. The site is then at `https://<owner>.github.io/<repository>/`.

The build uses relative paths, so `dist/` works from any folder on any static host.
