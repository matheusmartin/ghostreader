# Ghostreader

A web app that shows guides to books. What it does: `README.md`. How to change it: `docs/development.md`.

## Keep the documentation true

A change is not finished until the documentation agrees with it. Update the documentation in the same
commit or pull request as the change, without being asked. Before you finish, go through this table:

| You changed | Update |
|---|---|
| Something a reader sees or does: a screen, a gesture, the menu, a theme, the PDF | `README.md` and its pictures (below) |
| A command, a dependency, a file's purpose, a route, the build or the deploy | `docs/development.md` |
| A field, a screen type, a chart type or a limit of the book files | `docs/content-format.md`, and the skill's `references/` |
| A colour, a colour rule or a theme | `docs/design.md`; the number of themes is also in `README.md` |
| The skill: inputs, effort levels, prompts, steps | its `SKILL.md` and `references/`, and "Add a book" in `README.md` |
| The books in the library | the sentence about the library in "Overview", `README.md` |

Check each statement against the code. Remove what is no longer true; do not only add. In your last
message, say which documents and pictures you changed, or that none needed a change.

## README.md

It is for a person who wants to use the app, not for a developer. Keep these sections, in this order:

1. **Title, one short paragraph, the link to the app and `reading.gif`.**
2. **Overview**: what the app does, then how it does it. Short text and one diagram.
3. **Use the app**: mostly GIFs and screenshots, in tables of two or three, each with a heading of a few
   words. Use a GIF for an action (swipe, menu, theme) and a screenshot for a screen. Write text only for
   what a picture cannot show, one or two lines. Do not add paragraphs or tables that explain a picture.
4. **Add a book**: how to use the ghostreader-book skill.
5. **Documentation**: links to the other files.

Developer detail goes in `docs/development.md`, never in the README. Write in short, simple sentences.

## Pictures

The README's pictures are in `docs/images/`. `scripts/build-screenshots.js` makes all of them from the app.
Never make or edit one by hand.

- **A screen in a picture looks different now**: make that picture again, for example
  `npm run build:screenshots -- menu theme`. A change to a style or a shared part (the strip at the top, the
  menu, the default theme) can change many pictures: then make all of them, `npm run build:screenshots`.
- **A new feature that a reader sees**: add an entry to `STILLS` or `GIFS` in the script, make the picture,
  and show it in "Use the app".
- **A feature that is gone**: delete its entry, its picture and its place in the README.
- **Fiction**: the pictures in "Follow a story" come from `scripts/samples/pride-and-prejudice.json`, which is not in
  the library. When the library gets its first Fiction guide, make them from that guide, delete the sample, and
  add pictures of its styles; the README has only words for the styles.
- **The PDF looks different**: run `npm run build`, then `npm run build:screenshots -- pdf`.

Look at every new picture before you commit it. Check that it shows what its heading and its `alt` text say,
and that a GIF plays to its last action. Commit only the pictures that needed a change. The script also reports
pictures that the README does not show, and pictures that are missing.
