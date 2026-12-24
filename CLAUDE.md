# Ghostreader

A web app that shows guides to books. What it does: `README.md`.

- `docs/development.md` gives the commands, the common changes and the deploy.
- `docs/architecture.md` gives the technology, the layers, the files and the code conventions.
- `docs/design.md` gives the colours and the themes.
- `docs/content-format.md` gives the format of the book files.

## The same pattern as Trackula

The repository `matheusmartin/trackula` is organised in the same way. Keep it so:

- **The documentation:** the logo, the sections and the pictures of the README, `docs/development.md` for the developer
  detail, `docs/architecture.md` for the code, one more file in `docs/` for each other subject, and the pictures in
  `docs/images/`. This file has the same sections in both.
- **The code:** Preact, a strict type check, a `Platform` with a fake for the UI tests, and four layers: `model`,
  `data`, `services` and `app`. `src/app/` has `pages/`, `components/` and `charts/`, one CSS file for each component,
  and `tokens.css`, `themes.css` and `base.css`.
- **The tools:** the names of the npm scripts, the versions of the packages, the rules of ESLint and Prettier, the tests
  next to the code, `ci.yml`, and `deploy.yml` with the Content Security Policy.
- **The text:** British spelling and Simplified Technical English.

These differences are on purpose:

- Only the README of Ghostreader has a section "How it does it".
- Ghostreader has `src/app/screens/`, one component for each type of screen in a book.
- Each app has its own files in `docs/` for its subjects, and its own scripts for its content.

If you change this pattern here, make the same change in Trackula if the session has that repository. If not, say in your
last message that Trackula needs it.

## Keep the documentation true

A change is not finished until the documentation agrees with it. Update the documentation in the same
commit or pull request as the change, without being asked. Before you finish, go through this table:

| You changed | Update |
|---|---|
| Something a reader sees or does: a screen, a gesture, the menu, a theme, the PDF | `README.md` and its pictures (below) |
| A command, the build or the deploy | `docs/development.md` |
| A file's purpose, a layer, a package, a route or a convention | `docs/architecture.md` |
| A field, a screen type, a chart type or a limit of the book files | `docs/content-format.md`, and the skill's `references/` |
| A colour, a colour rule or a theme | `docs/design.md` |
| The app icon or its colours | the icon files, and the logo of `README.md` (below) |
| The skill: inputs, effort levels, prompts, steps | its `SKILL.md` and `references/`, and "Add a book" in `README.md` |
| The books in the library | the sentence about the library in the opening text, `README.md` |

Check each statement against the code. Remove what is no longer true; do not only add. In your last
message, say which documents and pictures you changed, or that none needed a change.

## README.md

It is for a person who wants to use the app, not for a developer. Keep these sections, in this order:

1. **Logo, title, then what the app does.** The logo is `docs/images/logo.png`, 120 pixels high, above the title.
   After the title, start directly with the text: no introduction, heading, other picture or table of contents
   before it. Do not link to the deployed app or mention it in the README.
2. **How it does it**: short text and one diagram.
3. **Use the app**: mostly screenshots. No tables, labels or subheadings: a short paragraph, two to four lines,
   then its pictures in a centred `<p>`, each with `width="150"`. Put two or four pictures in a `<p>`, never
   more: a phone then shows two in a row, and a computer four. Every picture is 724 × 1324 pixels, the PDF
   too. The paragraph leads the reader from one part to the next. Do not describe each picture.
4. **Add a book**: how to use the ghostreader-book skill.

Developer detail goes in `docs/development.md`, never in the README. Write in short, simple sentences.

## Pictures

The README's pictures are in `docs/images/`. `scripts/build-screenshots.js` makes all of them from the app,
except the logo. Never make or edit one by hand.

- **A screen in a picture looks different now**: make that picture again, for example
  `npm run build:screenshots -- menu theme`. A change to a style or a shared part (the strip at the top, the
  menu, the default theme) can change many pictures: then make all of them, `npm run build:screenshots`.
- **A new feature that a reader sees**: add an entry to `STILLS` in the script, make the picture,
  and show it in "Use the app".
- **A feature that is gone**: delete its entry, its picture and its place in the README.
- **The logo**: `npm run build:icons` makes it from the drawing of the app icon. Its word must be readable on
  GitHub's light and dark pages.
- **Still pictures only**: no GIF or other moving picture. On a phone, GitHub showed GIFs much larger than the
  other pictures. Describe a gesture in the text.
- **Fiction**: the story pictures in "Use the app" come from one chapter of a Fiction guide,
  `STORY` and `STORY_CHAPTER` in the script. If that chapter changes, make them again.
- **The PDF looks different**: run `npm run build`, then `npm run build:screenshots -- pdf`.

Look at every new picture before you commit it. Check that it shows what its paragraph and its `alt` text say,
and that no menu or animation is half open. Commit only the pictures that needed a change. The script also
reports pictures that the README does not show, and pictures that are missing.

## Standards

No tool checks all of these rules. Before you finish, read your diff against "Standards", "Accessibility and speed" and
"Commits", and correct what does not agree. In your last message, name each rule that you could not follow.

- Follow *Clean Code* by Robert C. Martin.
- Follow the style guides of Google: the
  [TypeScript guide](https://github.com/google/styleguide/blob/gh-pages/tsguide.md), then the
  [JavaScript guide](https://github.com/google/styleguide/blob/gh-pages/jsguide.md) where the first has no rule. Where
  this file says something different, this file wins. Example: Google recommends `.ts` files, but these apps have none.
- Prettier gives the format: the maximum line length is 120, with single quotes. See `.prettierrc.json`. Run
  `npm run format`; do not format by hand. Google's limit is 80, but 120 stays until a
  separate change sets the limit for all files.
- Write all JSDoc, comments and commit messages in ASD-STE100 Simplified Technical English, as in `README.md`.
  - The JSDoc of a boolean starts with "True if", "True while" or a similar phrase, not with "Whether".
    Example: "True if a released drag moves to the neighbour screen."
  - A JSDoc can have more than one short sentence before its first blank line, as STE text does.
- Use British spelling in the text for the user, the documentation, the comments and the names in the code. The words of
  CSS, HTML and the browser keep their own spelling. Examples: `style={{ color: colour }}`, `align="center"`.
- A new file in `src/` has a name in `snake_case`, as Google asks. Example: `scene_layout.js`. The older files are in
  PascalCase, as in `SceneLayout.js`: keep their names until a separate change renames all of them. A test or a CSS file
  has the name of its component, also when that name is in PascalCase.
- Do not use default exports in `src/`.
- Each exported function, class and component has a JSDoc with the types of its parameters and of its return value. A
  private function has the types that TypeScript cannot find itself. TypeScript checks them (`npm run typecheck`). Do
  not write `.ts` files.
- `npm run check` must pass: ESLint, Prettier, the type check, the tests and the build. Without Chromium, use
  `SKIP_PDF=1 npm run check`.
- Text for the user never uses `toString()` of a number when the format matters. Use `toLocaleString('en-GB')`.
  Example: 12500 is "12,500".
- Use `null` for "no value", not `undefined`. Only an optional field, prop or parameter that is missing is `undefined`.

## Accessibility and speed

- Follow WCAG 2.2, level AA. For each screen that you change:
  - The accessible name of a control contains its visible text. Example: a button that shows "1W" cannot have only the
    name "1 week", because a person who uses voice control says what they see.
  - Text has a contrast of 4.5:1 or more, and large text, the border of a control and a chart mark 3:1 or more.
  - A touch target is 24 × 24 CSS pixels or more, or has that much space around it.
  - Each action works with the keyboard, and nothing hides the element that has the focus.
- Keep the limits of the Core Web Vitals: the main content shows in 2.5 s or less, the app reacts in 200 ms or less, and
  the layout shift is 0.1 or less. Give each image a size, load large data only when a screen needs it, and compare the
  sizes that `npm run build` prints before you add a package.
- If a screen that you change breaks one of these rules already, correct it in the same change, or say it in your last
  message.

## Dependencies between layers

ESLint checks these rules (`no-restricted-imports` in `eslint.config.js`).

- `src/model/` uses no other layer, no package and no browser API. You can test it in Node.js. Put logic here when you
  can.
- `src/data/` can use `model`.
- `src/services/` can use `model` and `data`, and the browser APIs.
- `src/app/` can use all the layers above and Preact. It gets the browser parts through `Platform`, so the UI tests
  can use a fake.
- If you add a layer or a package, add it to this list and to `docs/architecture.md`. Preact is the only package that
  the app uses at run time.
- Give each package an exact version in `package.json`, and commit `package-lock.json`.

## UI

- Use Preact function components and hooks. Follow `docs/design.md`: use the tokens of `tokens.css` and `themes.css`,
  not fixed colours. `base.css` gives the base look of the HTML elements; a component sets the rest in the CSS file with
  its name, next to it.
- Each icon button has a `title` (a tooltip) and an `aria-label`.
- The app works with a mouse, with touch and with the keyboard. The keyboard focus is visible.

## Tests

- The tests of `<Name>.js` are in `<Name>.test.js` in the same folder. Example: `src/model/Lint.test.js` tests
  `src/model/Lint.js`. A UI test is in `src/app/` and ends with `.test.jsx`.
- The UI tests use Testing Library (`@testing-library/preact`) and `FakePlatform`. Find elements by their role and their
  name.
- A new service and a new component have tests.
- When you change code that has tests, change or add tests in the same commit.

## Commits

- Use Conventional Commits: `type(scope): summary`. Types: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`.
  Scopes: `ui`, `books`, `skill`. Example: `feat(ui): show the chapter in the menu`.
- Write the summary in lowercase, in the imperative.
- This applies to each commit and to the title of a pull request. Before you push, read the titles with
  `git log --oneline origin/main..` and correct the ones that you have not pushed.
