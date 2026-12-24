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
- **UI: Preact**, with function components and hooks. It is the only package that the app uses at run time.
- **Styles: plain CSS**, with one file for each component, and tokens ([design.md](design.md)).
- **Charts: HTML and SVG**, drawn by the components in `src/app/charts/`.
- **Build: Vite**, with the Preact preset. The preset needs `@babel/core`.
- **Tests: Vitest**; a UI test uses happy-dom and Testing Library (`@testing-library/preact`).
- **Checks: ESLint, Prettier and the type check.**
- **PDFs, icons and README pictures: Playwright and sharp**, only in `scripts/`.
- **Hosting: static files** on GitHub Pages. The deploy (`.github/workflows/deploy.yml`) adds the Content Security Policy
  to `index.html`. It lets the page load code and data only from its own origin. The development server and a local build
  do not have it. If you add a script, a font or an API from another origin, add the origin to the policy in
  `deploy.yml`.

## Layers

`src/` has four layers. Each layer can use only the layers in this table. ESLint checks it (`onlyImports` in
`eslint.config.js`).

| Folder | Can use | Has |
|---|---|---|
| `model/` | nothing: no other layer, no package, no browser API | The book format, its checks, the plan of the screens, the layout of the charts, the list of the themes |
| `data/` | `model` | Finds and loads the book files |
| `services/` | `model`, `data`, browser APIs | Swipe and long press, keys, the address, the theme in use, storage, the PDF download, full screen |
| `app/` | all the layers above, and Preact | The components, their CSS, and the start of the app |

Put logic in `model/` when you can: there, a test needs no browser. For example, `model/scene_layout.js` finds the place
of each line and name of a scenes chart, and `app/charts/scene_chart.jsx` only draws them.

**The platform.** The app gets the browser through one object, `Platform` (`src/app/platform.js`): the address, the
books, the theme, the PDF download, the print dialog, full screen and the clock. `browser_platform.js` is the real one.
The UI tests use `testing/fake_platform.js`. For example, a test sets `platform.books.offline = true` to see the message
"The books did not load." The input stays outside of it: the components call `attachSwipe`, `attachHold` and
`attachKeys` directly, because a test can send those events.

## From a book to a screen

```mermaid
flowchart LR
    J["src/books/*.json"] --> V["model/validate.js<br/>check the format"]
    V --> P["model/plan.js<br/>flat list of screens"]
    P --> R["app/screens/<br/>+ app/charts/"]
    R --> A["app/pages/reader_page.jsx<br/>the app"]
    V --> PP["model/print_plan.js<br/>chapters and blocks of the PDF"]
    PP --> PR["app/pages/print_page.jsx<br/>+ app/screens/ and app/charts/"]
    PR --> PDF["scripts/build-pdfs.js<br/>the PDF, in Paper's colours"]
    PDF --> T["services/pdf_colours.js<br/>the PDF in the reader's theme"]
```

- **A book is data.** The app checks each file when it loads it. A broken file shows an error tile in the
  library, and the other books still work.
- **One flat list.** `model/plan.js` turns parts, chapters and sections into one list of screens. A swipe
  up is the next item in the list.
- **One screen, one address.** The routes are in `src/model/route.js`, and `src/app/app.jsx` shows the page:

  | Address | Shows |
  |---|---|
  | `#/` | Library |
  | `#/read/<book>` | A book, at its cover |
  | `#/read/<book>/<chapter>/<n>` | Screen `n` of a chapter |
  | `#/print/<book>` | The book on A4 pages; `build-pdfs.js` prints it |
  | `#/check/<book>` | Every screen, for `check-screens.js` |

- **The reader moves the screens itself.** `app/pages/screen_slider.js` places the screens and runs the animations. It
  knows nothing of Preact: `reader_page.jsx` renders the screens that it names, and gives it their elements.
- **A screen must fit.** `fitScreen()` (`app/screens/fit.js`) makes the type of a full screen up to 28% smaller. In development, a
  screen that still does not fit has a red line at the bottom.
- **Always from the network.** The app has no service worker and keeps no files, so it does not open offline. If the
  books do not load, the library says so. You can still install it: `public/manifest.webmanifest`. Earlier versions had
  a service worker: `public/sw.js` removes it from the browsers that still have it. Do not delete that file.
- **A PDF in every theme.** The build makes one PDF for each book, in Paper's colours. "Download PDF" gets that
  file, and `services/pdf_colours.js` changes its colours to the theme in use, in the browser. If that fails (an old
  browser), the reader gets the file in Paper's colours.
- **No personal data.** `services/storage.js` keeps one setting: the theme. Do not add a reading place, highlights or notes.

In development, "Download PDF" opens the print view (`#/print/<id>`), because the PDF file does not exist
yet. The print view shows the theme in use.

## Project structure

The test of a file is next to it. Example: `src/model/lint.test.js` tests `src/model/lint.js`.
Two tests have the name of their subject: `model/plan_expand.test.js` (how one block becomes many screens) and
`model/chart_rules.test.js` (the rules of the charts, in `validate_chart.js` and `lint_chart.js`).

```
src/
  books/               the book files (docs/content-format.md)
  model/
    format.js          the book format: JSDoc types, and the lists of types, screens and charts
    validate.js        checks a book file and lists every problem; validate_screen.js and validate_chart.js check the
                       screens and the charts, with the checks of field_checks.js
    lint.js            writing rules for book files: sections, style, spelling, spoilers; lint_screen.js and
                       lint_chart.js check the limits of lint_report.js
    plan.js            book → flat list of screens with part, chapter and section; navigation
    print_plan.js      book → chapters and blocks of the PDF
    route.js           the addresses
    text.js            the marks in a text: **bold**, {when}, [where]; typographic quotes
    schemes.js         the list of the themes, and the theme for a saved choice
    scene_layout.js    the places of the lines and names of a scenes chart
    network_layout.js  the places of the names and links of a cast map or a concept map
    svg_text.js        text width, line breaks and boxes for the SVG charts
    book_map.js        the sizes of the chapters on the book map
    pdf_file.js        the address and the name of a book's PDF
  data/books.js        finds and loads the book files; opens old links to style files
  services/
    gestures.js        swipe (axis lock, drag, commit or spring back) and long press
    keys.js            keyboard and wheel
    address.js         the address of the browser tab
    device.js          full screen, wake lock, vibration, reduced motion
    storage.js         the settings on the device
    scheme.js          the theme in use
    pdf.js             the PDF download, and pdf_colours.js its colours
    sanitise.js        removes scripts from the SVG of a figure
  app/
    main.jsx           start
    app.jsx            the page of the address, the hold ring and the menu
    platform.js        what the app needs from the browser; browser_platform.js gives it
    menu_host.js       the state of the menu, and usePageMenu: the part of a page
    tokens.css themes.css base.css   the tokens, the themes (docs/design.md), the base look of the HTML elements
    pages/             the library, the reader (and screen_slider.js), the PDF pages, the screen check
    screens/           one component per screen type; screen.jsx is the frame, block.jsx chooses the component
    charts/            one component per chart type; chart.jsx chooses it
    components/        the shared parts: menu, theme screen, HUD, book card, book map, labels, buttons
    testing/           fake_platform.js and a small book, for the UI tests
public/
  icons/               the app icons (scripts/build-icons.js)
  manifest.webmanifest the name and the icons of the installed app
  theme.js             sets the theme before the first paint; index.html loads it as it is
  sw.js                removes the service worker of earlier versions
scripts/
  build-pdfs.js        dist/ → dist/pdf/<book>.pdf with Chromium
  check-screens.js     every screen of every book at three sizes
  build-icons.js       one drawing → public/icons/ (SVG and PNG), and the logo → docs/images/logo.png
  build-screenshots.js the README's pictures → docs/images/ (PNG)
.claude/skills/ghostreader-book/   the skill that writes the books
```

## Code conventions

- Prettier gives the format: 80 characters, single quotes.
- [CLAUDE.md](../CLAUDE.md) gives the rules for the text, the names and the types.
- Each exported function has a JSDoc with the types of its parameters and of its result.
- The names of the files in `src/` are in `snake_case`, as in `scene_layout.js`.
- A component is a function in a file with its name. `menu.jsx` has the component `Menu`, and small parts that only it
  uses.
- The look of a component is in the CSS file with its name, next to it. The component imports it as its last import, so
  its rules come after the rules of the components in it. `main.jsx` imports the tokens, the themes and the base first.
- A component gets the browser from `platform`, not from a service. The exceptions are the input (`gestures.js`,
  `keys.js`) and `sanitise.js`.
- Use a type cast only where TypeScript cannot know the type. Example: the element that `querySelector` finds.
- Prettier does not change `src/app/themes.css` (its theme lists), the files in `public/`, the book files and the
  Markdown files.

## Tests

- `vite.config.js` has two groups of tests. `logic` (`model/`, `data/`, `services/`) runs in Node.js. `ui` (`app/`) runs
  in happy-dom. `npx vitest run --project ui` runs one group.
- Each file with code has a test file next to it. The exceptions are `main.jsx`, the types in `platform.js`,
  the constants in `charts/widths.js`, and `testing/`.
- A test of a service that needs the DOM starts with `// @vitest-environment happy-dom`.
- A UI test renders a component with a `FakePlatform`. It finds elements by their role and their name. Example:
  `src/app/pages/reader_page.test.jsx` presses keys and picks a chapter in the menu.
- `src/app/screens/block.test.jsx` draws one screen of each type in the books, for the app and for the PDF.
- happy-dom does no layout. `npm run check:screens` checks in Chromium that every screen fits.

## Open items

- The type check does not read `scripts/`.
