# Ghostreader

A web app that shows guides to books. What it does: `README.md`. How to change it: `docs/development.md`.

## The same pattern as Trackula

The repository `matheusmartin/trackula` is organised in the same way: the README's logo, sections and pictures,
`docs/development.md` for the developer detail, one more file in `docs/` for each other subject, the pictures in
`docs/images/`, `scripts/build-screenshots.js`, and the sections "Keep the documentation true", "README.md" and
"Pictures" of this file. Keep it so. If you change this pattern here, make the same change in Trackula if the
session has that repository; if not, say in your last message that Trackula needs it.

## Keep the documentation true

A change is not finished until the documentation agrees with it. Update the documentation in the same
commit or pull request as the change, without being asked. Before you finish, go through this table:

| You changed | Update |
|---|---|
| Something a reader sees or does: a screen, a gesture, the menu, a theme, the PDF | `README.md` and its pictures (below) |
| A command, a dependency, a file's purpose, a route, the build or the deploy | `docs/development.md` |
| A field, a screen type, a chart type or a limit of the book files | `docs/content-format.md`, and the skill's `references/` |
| A colour, a colour rule or a theme | `docs/design.md`; the number of themes is also in `README.md` |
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
