# Architecture

The technology of the app, its layers, its files and the conventions of the code.
[development.md](development.md) gives the commands, the common changes and the deploy. [design.md](design.md) gives the
colours, and [content-format.md](content-format.md) the book files.

- [Stack](#stack)
- [Layers](#layers)
- [From a book to a screen](#from-a-book-to-a-screen)
- [Project structure](#project-structure)
- [Code conventions](#code-conventions)
- [Tests](#tests)
- [Open items](#open-items)

## Stack

- **Language: JavaScript** (ES modules). JSDoc comments give the types, and TypeScript checks them
  (`npm run typecheck`, with `checkJs` and `strict`).
- **UI: the DOM, with no framework.** `h()` in `src/lib/dom.js` makes an element. The app uses no package at run time.
- **Styles: plain CSS**, with tokens ([design.md](design.md)).
- **Charts: HTML and SVG**, drawn by `src/charts/`.
- **Build: Vite.**
- **Tests: Vitest**; a UI test uses happy-dom and Testing Library.
- **Checks: ESLint, Prettier and the type check.**
- **PDFs, icons and README pictures: Playwright and sharp**, only in `scripts/`.
- **Hosting: static files** on GitHub Pages.

## Layers

Each folder of `src/` can use only the folders in this table. ESLint checks it (`LAYERS` in `eslint.config.js`).

| Folder | Can use | Has |
|---|---|---|
| `model/` | nothing: no other folder, no browser API | The book format, its checks, and the plan of the screens |
| `input/` | browser APIs | Swipe, long press, keys and wheel |
| `data/` | `model` | Finds and loads the book files |
| `lib/` | `model`, `router.js`, browser APIs | Helpers: DOM, theme, storage, PDF |
| `charts/` | `model`, `lib` | One function for each chart type |
| `screens/` | `model`, `lib`, `charts` | One renderer for each screen type |
| `ui/` | all the folders above, `router.js` | The library, the reader, the menu |
| `print/` | all the folders above, except `data` and `input` | The A4 pages |

Only `src/main.js` can use all of them. Put logic in `model/` when you can: there, a test needs no browser.
For example, `lib/pdf.js` needs the name of a book type. The name is in `model/format.js`, because `lib/` cannot use
`screens/`.

## From a book to a screen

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
- **Always from the network.** The app has no service worker and keeps no files, so it does not open offline. If the
  books do not load, the library says so. You can still install it: `public/manifest.webmanifest`. Earlier versions had
  a service worker: `public/sw.js` removes it from the browsers that still have it. Do not delete that file.
- **A PDF in every theme.** The build makes one PDF for each book, in Paper's colours. "Download PDF" gets that
  file, and `lib/pdf-colours.js` changes its colours to the theme in use, in the browser. If that fails (an old
  browser), the reader gets the file in Paper's colours.
- **No personal data.** `lib/storage.js` keeps one setting: the theme. Do not add a reading place, highlights or notes.

In development, "Download PDF" opens the print view (`#/print/<id>`), because the PDF file does not exist
yet. The print view shows the theme in use.

## Project structure

The test of a file is next to it. Example: `src/model/lint.test.js` tests `src/model/lint.js`.
Two tests have the name of their subject: `model/plan-expand.test.js` (how one block becomes many screens) and
`model/chart-rules.test.js` (the rules of the charts, in `validate.js` and `lint.js`).

```
src/
  main.js              start, and the change of route
  router.js            the addresses
  books/               the book files (docs/content-format.md)
  data/books.js        finds and loads the book files; opens old links to style files
  model/
    format.js          the book format: JSDoc types, and the lists of types, screens and charts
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
    book-menu.js       the reader's part of the menu: library, contents, PDF
    icons.js           the menu's icons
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
  lib/                 DOM helpers, SVG sanitiser, PDF link and its colours, full screen and wake lock,
                       settings storage, theme choice (scheme.js)
  styles/              tokens.css and themes.css (docs/design.md), and one file per area of the app
public/
  icons/               the app icons (scripts/build-icons.js)
  manifest.webmanifest the name and the icons of the installed app
  sw.js                removes the service worker of earlier versions
scripts/
  build-pdfs.js        dist/ → dist/pdf/<book>.pdf with Chromium
  check-screens.js     every screen of every book at three sizes
  build-icons.js       one drawing → public/icons/ (SVG and PNG), and the logo → docs/images/logo.png
  build-screenshots.js the README's pictures → docs/images/ (PNG)
.claude/skills/ghostreader-book/   the skill that writes the books
```

## Code conventions

- Prettier gives the format: 120 characters, single quotes.
- Each exported function has a JSDoc with the types of its parameters and of its result.
- Use a type cast only where TypeScript cannot know the type. Example: the element that `querySelector` finds.
- Prettier does not change `index.html`, `src/styles/themes.css` (their theme lists), the book files and the Markdown
  files.

## Tests

- A test of logic runs in Node.js.
- A UI test starts with `// @vitest-environment happy-dom`. It finds elements by their role and their name. Example:
  `src/ui/reader.test.js` presses keys and picks a chapter in the menu.
- happy-dom does no layout. `npm run check:screens` checks in Chromium that every screen fits.

## Open items

- `noImplicitAny` is off in `tsconfig.json`: about 500 parameters of private functions have no type. Give them types
  when you change a file; when none is left, turn it on.
- The type check does not read the tests and `scripts/`.
