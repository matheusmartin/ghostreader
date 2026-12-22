# Ghostreader

A progressive web app that helps you read a book with charts, infographics and summaries.
A chapter is a series of screens, and you move through them with your finger. Every book also has
a downloadable A4 PDF with more detail, made from the same book file.

Every book has one of four types, named after what a reader comes back for:

| Type | You come back for | Examples |
|---|---|---|
| **Fiction** | What happened, in an invented story | *Pride and Prejudice*, *1984*, *The Great Gatsby*, *The Lord of the Rings* |
| **True story** | What happened, and to whom | *The Diary of a Young Girl*, *Long Walk to Freedom*, *Educated*, *Steve Jobs* |
| **Ideas** | What the author claims, and why | *Nexus*, *Sapiens*, *Thinking, Fast and Slow*, *A Brief History of Time* |
| **How-to** | What to do, and when | *Atomic Habits*, *The 7 Habits of Highly Effective People*, *Getting Things Done* |

What each type shows and how to choose:
[docs/content-format.md](docs/content-format.md#book-types). A guide holds only the book's own parts
and chapters, in the book's order: no overview or key concepts chapter of its own.

A **True story**, **Ideas** or **How-to** guide is one file, and every chapter has the same five sections:
**Before this chapter** (the earlier parts and chapters, one line each), **Recap** (the chapter in
short prose), **In short** (its main points and the takeaway), **Key moments** (the chapter as
diagrams) and **Where it stands**. In a True story, the diagrams show who is where, how people
relate and when things happen. In Ideas, they show a mind map of the concepts and the book's
examples, the argument as a flow, concept maps with arrows, x/y charts and more. In How-to, they
show the steps of the method and when to use it. The chapter opener lists the five
sections, so you can jump to the one you need.

**Fiction** comes in four styles: **Map** (diagrams first), **Recap**
(the story so far, in words), **Recall** (questions first, answers on a tap) and **Layers** (one
line, three points, then the detail). The library shows one tile per book; the style is in the
menu. Research and recipes: `.claude/skills/ghostreader-book/references/styles.md`.

**Coming back after a pause.** Open the last chapter you read and swipe through it.
Every chapter ends with **Where it stands** (Fiction and True story: when and where, who is there, what they
want, what just happened; Ideas: the book's question, what is established so far, what this
chapter adds, where it stops; How-to: the goal, the steps so far, what this chapter adds, what to
try) and **Still open** (the questions the book has raised and not yet answered). Then go back to the book. No screen tells you about a chapter after it.

## How it works

- **Library**: the main screen shows every book.
- **Menu**: hold a finger still anywhere, on every screen (library, book, PDF view), for the menu.
  It is the one way to everything else: style, theme, full screen, install, update, and in a
  book also the library, contents, PDF and share. Esc opens it on a keyboard.
- **Read mode**: tap a book. The app goes full screen and shows one screen at a time, from the cover.

| Gesture | Move |
|---|---|
| Swipe up / down | Next / previous screen (continues into the next chapter) |
| Swipe left / right | Start of the next / previous chapter |
| Hold anywhere, on every screen (0.6 s) | Menu: style, theme, contents, library, full screen |

Keyboard and mouse wheel do the same moves (arrows, Space, Page Up / Down, Enter, Esc).

**Where am I.** A chapter can take many screens, so the reader always shows its place:

- a strip at the top: one segment per chapter, filled up to the current screen;
- under it: number, part, chapter title and section, and screen *n* of *N* in the chapter.

The whole book uses one colour scheme. The only thing that changes between chapters is the small
break between segments in the strip.

**Links.** Every screen has its own address, `#/read/<book>/<chapter>/<n>`, and the address bar
follows the screen you are on. Bookmark it or send it: it opens on the same screen. In full
screen or in the installed app, where there is no address bar, the menu has **Share this screen**
(the phone's share sheet, or copy the link).

**PDF.** "Download PDF" on each book in the library and in the reader's menu. The PDF has the
book on A4 pages: a cover with the book map and contents, every chapter with all its charts
(larger, with the full scene lists and thread lists), the detail marked for the PDF only (longer
synopses, full casts), and an answers page for the test questions.

**Theme.** Paper (off-white) by day and Dusk (soft dark) when the device is in dark mode. The menu
opens a screen with 156 themes in rainbow order, each drawn as a small page; a colour strip at the
top goes to any colour. Use a theme always, only by day or only by night. Among them are well-known
palettes (One Dark, Solarized, Nord, Dracula, Catppuccin, Gruvbox), themes after paper and print
(Salmon Press, Blueprint, E-ink) and two with the most contrast. Each has one accent colour for the
whole book.
Colours, roles and contrast rules:
[docs/design.md](docs/design.md).

**Book only, no personal data.** The app shows the book's content and nothing else: no highlights,
notes or ratings, and it keeps no record of what or how far you read. It stores three settings on
the device: the theme, the style chosen in the menu and whether the gesture hint was shown.

**Full screen.** Installed to the home screen, the app opens full screen (`display: fullscreen`;
on iPhone and iPad, under the status bar). In a browser tab, it asks for full screen when you open
a book. It keeps the screen on while you read (Wake Lock), and it works offline: the service worker
keeps the app and every book.

## Develop

Plain JavaScript (ES modules) and CSS, with no framework; Vite builds it. Needs Node 22.13 or later.

```bash
npm install
```

```bash
npm run dev
```

| Command | Does |
|---|---|
| `npm run dev` | Development server, also on the local network (open it on your phone) |
| `npm run check` | ESLint: undefined names, unused code and similar mistakes |
| `npm run build` | `npm run check`, then the production build in `dist/`, and one PDF per book in `dist/pdf/` |
| `npm run build:pdf` | Only the PDFs (after a build); `node scripts/build-pdfs.js <id>` for one book |
| `npm run preview` | Serve the production build (service worker included) |
| `npm test` | Unit tests, including the colour contrast checks and every book's content checks |
| `npm run validate` | Check every book file in `src/books/`: format and writing rules |
| `npm run check:screens` | Render every screen of every book at 360, 390 and 820 px; report screens that do not fit |
| `npm run build:icons` | Draw the app icon and write every icon file in `public/icons/` (tab, app, Android, iPhone, one colour) |

The PDFs, the screen check and the icons use Playwright's Chromium. `npm install` installs Playwright; if no
Chromium is found, run `npx playwright install chromium`. To build without PDFs: `SKIP_PDF=1 npm run build`.
In development, "Download PDF" opens the print view (`#/print/<id>`) instead of a built file.

`.npmrc` sets `legacy-peer-deps`, because npm 10 fails to resolve Vitest's optional peer
dependencies.

The build uses relative paths, so `dist/` works from any folder.

## Deploy

`.github/workflows/pages.yml` installs Chromium, runs the tests, builds the app and the PDFs, and
publishes them to GitHub Pages on every push to `main`, and on demand from the Actions tab. One-time setup: in the repository, open
Settings → Pages → Build and deployment and set Source to **GitHub Actions**. The site is then at
`https://<owner>.github.io/<repository>/`.

## Add a book

Ask Claude Code in this repository, for example "Add this book" with the book file attached. The file is
required; the title, author, edition and chapters come from it. Add an effort level to choose detail against cost: `light`, `standard` or `full` (the
default), for example "Add Sapiens, light"; every level checks every claim. The **ghostreader-book** skill
(`.claude/skills/ghostreader-book/`) does the work. The main session keeps only the plan; each chapter gets its own agent to write it
and a fresh one to check it, so no session holds the whole book:

1. Extracts the book's text from an EPUB, PDF, TXT, Markdown or HTML file into `work/<id>/`
   (`scripts/extract_book.py`). `work/` is in `.gitignore`: book text is never committed.
2. Writes a fact sheet per chapter, every fact with its place in the text, the facts a returning
   reader must get back ("must carry"), and a ledger of the state at each chapter's end. It reads
   each chapter twice (once at effort `light`): first for its claims, concepts (for example Nexus's objective, subjective
   and intersubjective reality) and examples, then for what each passage does and how the book
   links its ideas, by what the text means, not by key words. Each group of links that is hard to
   hold in words becomes a diagram in the chapter that introduces it.
3. Writes the book file from the fact sheets. True story, Ideas and How-to: `src/books/<guide>.json`, the five
   sections. Fiction: the Map file `src/books/<guide>-map.json`, diagrams first, with PDF-only
   detail and the resume screens; then the texts of the other styles, from which
   `scripts/build_styles.py` builds the Recap, Recall and Layers files.
4. Checks every chapter against the text (`scripts/check_guide.py`: anchors, names and numbers in
   the book; fresh reviewers claim by claim; a blind recall test), then runs `npm run validate`,
   `npm run check:screens` and `npm run build`.

The skill holds the content rules (book content only, no quotations, no spoilers), the writing
style, the screen recipes of each book type and the guidance on which chart fits which idea. Maps of
real places come from its `scripts/map.py` (Natural Earth data, public domain).

To write a book file by hand, follow [docs/content-format.md](docs/content-format.md) and run
`npm run validate`.

The library has **Nexus** by Yuval Noah Harari: an Ideas guide to every chapter, written from the
EPUB, in the five sections. Fiction and True story use the same format: see the scenes and network charts in
[docs/content-format.md](docs/content-format.md).

## Code map

```
src/
  main.js            routes: library (#/) and reader (#/read/<book>/<chapter>/<n>)
  model/format.js    the book format: JSDoc types, and the lists of types, styles, screens and charts
  model/validate.js  checks a book file and lists every problem
  model/plan.js      book → flat list of screens with part, chapter and section; navigation
  input/gestures.js  swipe detection (pointer events): axis lock, drag, commit or spring back;
                     long press, on the whole window
  input/keys.js      keyboard and wheel
  ui/reader.js       read mode: the stage, drag-to-slide transitions, moves
  ui/hud.js          the "where am I" indicator
  ui/menu.js         the one menu for the whole app: hold anywhere; theme, full screen, install, update
  ui/book-menu.js    the reader's part of the menu: library, style, contents, PDF, share
  ui/style-picker.js the style buttons in the menu (library and book)
  ui/library.js      main screen
  model/lint.js      writing rules for book files: limits, style, spelling, spoilers
  screens/render.js  one renderer per screen type; fit-to-screen
  charts/            charts from data: bars, compare, flow, timeline, matrix, branches (HTML);
                     network, threads, scenes, cycle, layers (SVG, laid out at 340 or 640 wide);
                     the book map
  print/print.js     the PDF: the book on A4 pages (#/print/<book>)
  ui/check.js        the screen check (#/check/<book>), used by scripts/check-screens.js
  lib/               DOM helpers, SVG sanitiser, PDF link, full screen and wake lock, settings storage
  styles/            design tokens: themes and the accent (docs/design.md); print.css
  lib/scheme.js      theme choice; ui/theme-screen.js draws the theme screen
scripts/
  build-pdfs.js      dist/ → dist/pdf/<book>.pdf with Chromium
  check-screens.js   every screen of every book at three sizes
  build-icons.js     the app icon: one drawing → public/icons/ (SVG and PNGs)
```

JSDoc comments describe the data (`@typedef`) and the exported functions (`@param`, `@returns`).
Editors show them, but no tool checks them: change them together with the code. Book files are checked
when they load (`model/validate.js`).

To add a screen type: add it to `Screen` and `SCREEN_TYPES` in `model/format.js` (a chart: to
`ChartScreen` and `CHART_KINDS`), check it in `model/validate.js` and `model/lint.js`, render it in
`screens/render.js` (and in `print/print.js` if the PDF needs a different layout), style it in
`styles/screens.css`, describe it in `docs/content-format.md`, and tell the skill when to use it
(`references/visuals.md`). If you forget the check, the limits or the renderer, the code throws an
error that names the type.
