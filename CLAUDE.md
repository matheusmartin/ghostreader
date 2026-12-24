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
| The books in the library | the sentence about the library in the opening text, `README.md` |

Check each statement against the code. Remove what is no longer true; do not only add. In your last
message, say which documents and pictures you changed, or that none needed a change.

## README.md

It is for a person who wants to use the app, not for a developer. Keep these sections, in this order:

1. **Title, then what the app does.** Start directly with the text: no introduction, heading, picture or table of
   contents before it. Do not link to the deployed app or mention it in the README.
2. **How it does it**: short text and one diagram.
3. **Use the app**: mostly moving pictures and screenshots, each with a heading of a few words. All have one layout:
   an HTML table with two columns of `width="50%"`, an even number of pictures, and `width="240"` on each
   picture. Every picture is 724 × 1324 pixels, the PDF too. Use a moving picture for an action (swipe,
   menu, theme) and a screenshot for a screen. Write text only for what a picture cannot show, one or two lines.
   Do not add paragraphs or tables that explain a picture.
4. **Add a book**: how to use the ghostreader-book skill.

Developer detail goes in `docs/development.md`, never in the README. Write in short, simple sentences.

## Pictures

The README's pictures are in `docs/images/`. `scripts/build-screenshots.js` makes all of them from the app.
Never make or edit one by hand.

- **A screen in a picture looks different now**: make that picture again, for example
  `npm run build:screenshots -- menu theme`. A change to a style or a shared part (the strip at the top, the
  menu, the default theme) can change many pictures: then make all of them, `npm run build:screenshots`.
- **A new feature that a reader sees**: add an entry to `STILLS` or `MOVING` in the script, make the picture,
  and show it in "Use the app".
- **A feature that is gone**: delete its entry, its picture and its place in the README.
- **No GIF files**: moving pictures are animated WebP. GitHub puts a GIF in its own player, which does not
  shrink to the width of a phone.
- **Fiction**: the pictures in "Follow a story" come from one chapter of a Fiction guide,
  `STORY` and `STORY_CHAPTER` in the script. If that chapter changes, make them again.
- **The PDF looks different**: run `npm run build`, then `npm run build:screenshots -- pdf`.

Look at every new picture before you commit it. Check that it shows what its heading and its `alt` text say,
and that a moving picture plays to its last action. Commit only the pictures that needed a change. The script also reports
pictures that the README does not show, and pictures that are missing.
