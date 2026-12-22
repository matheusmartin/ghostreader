# Main session steps: 1 to 4 and 7 to 9

The detail of each step that the main session does. Steps 5 and 6 are in `references/writing-steps.md`;
the chapter agents do them.

## What a guide is

Every book has one type: **Fiction**, **True story**, **Ideas** or **How-to** (`docs/content-format.md`, Book
types). A **True story**, **Ideas** or **How-to** guide is one JSON file, `src/books/<guide>.json`, with no
styles: every chapter has the same five sections, in this order (`references/guides.md`): **Before
this chapter** (a list), **Recap** (text), **In short** (points ending with the takeaway), **Key
moments** (diagrams only: for a True story, scenes, relations and timelines; for Ideas, mind maps,
flows, concept maps with arrows, x/y charts and the other charts; for How-to, the steps and when to
use them) and **Where it stands**. A **Fiction** guide
is four files, one per style: `src/books/<guide>-map.json`, `-recap.json`, `-recall.json` and `-layers.json` (`references/styles.md`); the library shows them as one tile, and
the menu chooses the style. The app shows each file as screens (one idea per swipe); the build
prints each as an A4 PDF, with the extra detail marked `"only": "pdf"`.

The app's job: a reader comes back after a pause of days or months, **opens the last chapter they
read**, remembers it, and continues the book with the same line of thought. So every chapter, in
every style, ends with the state of play ("Where it stands") and the questions the book has left
open ("Still open"), and no screen tells the reader about a chapter after it.

Principles:
- **Book content only.** Everything comes from the book. Nothing from outside it
  (`references/content-rules.md`).
- **The book's structure only.** The guide's contents list is the book's contents list: the same
  parts and chapters, in the same order, under the book's names. The guide adds no chapter, part,
  section or label of its own: no overview, key concepts, who's who, story threads, map, "the book
  in one page" or "where you stopped" chapter. Each chapter's screens summarise that chapter.
- **Built for coming back.** Causes, not sequences; a role with every name; the same name for the
  same thing everywhere; the state of play and the open questions at the end of every chapter
  (`references/styles.md`, "The resume rule").
- **Read for relations, then draw them.** Read each chapter twice (once at effort `light`), as a student who must explain
  it tomorrow: first for its claims, concepts and examples, then for what each passage does and
  how the book links its ideas, by what the text means, not by key words
  (`references/concepts.md`). Draw each group of links that is hard to hold in words: who is with
  whom, what causes what, what feeds back. Text carries the rest (`references/visuals.md`).
- **Every claim is traceable.** Facts come from the extracted text with an anchor (section and
  paragraph), and every chapter is checked against its anchors before it ships
  (`references/verify.md`).
- **Checked by scripts.** `check_guide.py` (anchors, must-carry coverage, names and numbers in the
  book, the blind recall test), `npm run validate` (format and writing rules), `npm run
  check:screens` (every screen fits a phone), `npm run build` (the PDF).

| Term | Meaning |
|---|---|
| type | `fiction`, `true-story`, `ideas` or `how-to`: what the reader comes back for |
| style | Fiction only: how a file summarises, `map`, `recap`, `recall` or `layers`; such a guide has all four (`references/styles.md`). The other types have no styles |
| guide | the guide's id: a True story, Ideas or How-to file is `<guide>.json`; Fiction files are `<guide>-<style>.json` |
| sections | the five parts of a True story, Ideas or How-to chapter: Before this chapter, Recap, In short, Key moments, Where it stands |
| screen / block | one item of a chapter's `screens`: one swipe in the app, one block in the PDF |
| app screen | a screen without `only`, or with `only: "app"`: must fit a phone screen |
| PDF-only block | `only: "pdf"`: detail for the PDF, with looser limits |
| resume screens | "Where it stands" and "Still open", the last two screens of every chapter |
| effort | the "Effort" input, `light`, `standard` or `full`: reads, diagrams, PDF detail and thinking for each chapter (`references/effort.md`) |
| anchor | where a fact is in the extracted text: `005 p12` = file 005, paragraph 12 |
| must carry | the 5–8 facts of a chapter a returning reader needs most, each with a test question |
| ledger | the state at each chapter's end: people's places, goals, relations and knowledge (Fiction, True story); what is established, open, answered or promised (Ideas, How-to), and the goal and steps (How-to) |

## 1 · Inputs

- **No book file**, only a title: ask for the file. Never write a guide from summaries, from the web
  or from memory. This holds for an existing guide too: its text is not kept in the repository.
- **Type**: a novel is Fiction, a memoir or biography is True story, a book with a thesis is Ideas,
  a book of advice or method is How-to. For a book that fits two, use `docs/content-format.md`
  (Books that fit two types).
- **Effort in other words**: "quick" or "cheap" is `light`; "thorough" or "in depth" is `full`. The
  user's own setting wins over the level's. Never drop the claim check or the recall test.
- **"Up to Chapter 6"** is not an input: say that the guide covers the whole book, and that no
  chapter tells what happens after it. To write only some chapters now, see "Try, stop and
  continue" in `references/example-prompts.md`.
- **An existing guide** ("update", "regenerate", "add chapters 7–12"): read its frame first and keep
  its ids, so links to screens keep working. Keep its effort (`source.effort`; none: `full`) unless
  the user names another. An older guide with `upTo` keeps it until its last chapter is written; then
  remove it.
- **Highlights or notes**: the app holds the book's content only, no personal data. Say so in one
  line and continue without them.

## 2 · Extract the text

**2 · Text.** Put the book file in `work/<guide>/`, named after the book for now; step 4 sets
the id, so rename the folder then. The folder is in `.gitignore`: book text must never be committed,
the repository is public. Then run, from the repository root:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/extract_book.py work/<guide>/book.epub --out work/<guide>/source
```

It writes one numbered text file per section of the book's table of contents, `toc.json` (title,
level, words, paragraphs, kind) and `meta.json`, and prints the list. Read `toc.json` first: check
the kinds (front, part, body, back), merge or skip what is not the author's own text (a later
editor's preface, the licence, illustration lists), and note each chapter's word count for
`length`. PDF without bookmarks: find the heading pattern (`grep -n "CHAPTER"
work/<guide>/source/*.txt`), then run again with `--split '^CHAPTER [0-9IVXLC]+'`. A DRM-protected
EPUB or a scanned PDF stops with a message: ask for another copy.

**Title, subtitle, author, edition.** Read `meta.json`, then the front matter (the files of kind
`front`: title page, copyright page; a PDF or text without sections: its first paragraphs). A file's
metadata is often wrong or untidy, so when they differ, the title page wins for the title, the
subtitle and the author, and the copyright page for the edition (publisher and year, "Penguin Classics, 2003") and
the year of first publication (`year`). Use the title as the book prints it, without "(Kindle Edition)" or a series
name. Leave out a subtitle, an edition or a year the file does not give. Only when the file gives
no title or no author, ask the user for that one thing; never guess it from the file's name.

**Type.** The user's, or else what the front matter and the contents list show (step 1).

## 3 · Load the rules

**3 · Rules.** Load only the rules this step and this type need. The chapter agents load theirs
(`rules.py chapter`), so do not read the reference files here as well:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/rules.py main --type <type>
```

## 4 · Plan

**4 · Plan.** Decide before writing:
- **guide id**: title and type in lower case with hyphens: `pride-and-prejudice-fiction`,
  `educated-true-story`, `sapiens-ideas`, `atomic-habits-how-to`. An existing guide keeps its id (`nexus-summary`), so its links work.
  A True story, Ideas or How-to guide is `<guide>.json`, with no `"guide"` or
  `"style"`. A Fiction guide is `<guide>-map.json`, `<guide>-recap.json`,
  `<guide>-recall.json` and `<guide>-layers.json`, each with `"guide"` and `"style"`.
- **Parts and chapters** from `toc.json`: every chapter of the book, in order, with its real
  title (untitled: "Chapter 7"), number and `length` (its word count; all chapters or none). Part
  titles are kickers, not pages.
- **Only the book's own parts, chapters and sections.** A prologue, preface, introduction,
  epilogue, conclusion or appendix is in the guide only if the book's contents list has it, under
  the book's name for it. Never add one, never turn the first chapter into an "Introduction", and
  never add a chapter of the guide's own (overview, key concepts, who's who, story threads, map,
  the book in one page, where you stopped).
- **Part labels from the book.** Use the book's own part labels and titles ("Part I", "Human
  Networks"). A prologue or epilogue outside the book's parts goes in a part with no `label` and
  no `title` (the app shows the book's title as its kicker). Never invent a label such as
  "Overview", "Opening" or "Closing". There is no colour field: the whole book uses one colour
  scheme.
- **The book file's frame**: write the book file now, with every part and chapter and no screens;
  each chapter agent adds the screens of its chapter. `npm run validate` needs one written chapter.
- **`work/<guide>/plan.md`**: these decisions and the effort line (`references/effort.md`), for the chapter agents (`references/chapter-agents.md`).
- **Concept inventory** (`references/concepts.md`), filled chapter by chapter in step 5: every concept the book defines and every
  distinction it draws, directly or indirectly, with the chapter that introduces it.
- **The book's goal** (How-to): what the reader will be able to do, in the book's terms (≤ 12
  words). It opens every "Where it stands", in the same words.
- **The book's question** (Ideas): the question the book sets out to answer, in the book's
  terms (≤ 12 words). It opens every "Where it stands" and every "argument so far" chart.
- Fiction and True story: the cast (who is main, groups, one role each in the book's words), and whether real
  places matter (a map in the chapters where the story moves between them). Ideas and How-to: the
  book's own terms. The diagrams are chosen later, from each chapter's relations (step 6).

## 5–7 · One chapter at a time

**One chapter, one agent.** Do steps 5 to 7 for one chapter, then for the next, as
`references/chapter-agents.md` says: a chapter agent does steps 5 and 6, a fresh agent checks,
the chapter agent fixes. The main session never reads a chapter's text: every later request would
pay for it again. Stop only between chapters.

## 7 · Verify

**7 · Verify** (`references/verify.md`). Run `check_guide.py names <guide>` and fix each line.
In the loop, each chapter gets a fresh subagent with its text, fact sheet and ledger,
and its screens in every file of the guide (`check_guide.py text <guide> --only <chapter-id>`), for a claim-by-claim check and a
must-carry check. Fix or remove each claim that does not hold; add each missing must-carry item;
never "improve" a claim from memory; every link a chart draws is checked against its relation line
and that line's passages. When all chapters are done, run `check_guide.py facts` and `names` for the whole guide
and go through the concept inventory: every concept and distinction
must appear in a diagram of the chapter that introduces it (a minor item: a mind map leaf, a key
point or a row in the PDF-only "Terms" list). Last,
compare the guide's contents with the book's contents list: remove any chapter, part or label the
book does not have.

## 8 · Check the whole book

**8 · Check.** Run, and fix until all are clean:

```bash
npm run validate
```

```bash
npm run check:screens -- <guide>-map <guide>-recap <guide>-recall <guide>-layers
```

(True story, Ideas, How-to: `npm run check:screens -- <guide>`)

```bash
npm run build
```

- `validate`: the format (`src/model/validate.js`) and the writing rules (`src/model/lint.js`):
  word and item limits, sentence case, British spelling, Mr without a point, no quotations, no
  spoiler words, scene marks, ring links, the resume screens, no "and then". Every line names the
  field to fix.
- `check:screens`: renders every app screen at 360, 390 and 820 px wide. `FIX too full`: shorten
  or split the screen; `FIX chart too small` or `chart overlap`: fewer nodes, rows or links, or
  reorder them (`references/visuals.md`); `FIX clipped chart text`: a word in a matrix heading,
  bar label or other HTML chart part is too long for its column: use a shorter word or fewer
  columns.
- `build`: writes `dist/pdf/<id>.pdf`. Look at it: `pdftoppm -r 60 -png dist/pdf/<id>.pdf
  work/<guide>/pdf` and open the images. No Chromium: `npx playwright install chromium`.
- To see the app: `npm run dev`, then `http://localhost:5173/#/read/<id>` (and `#/print/<id>`).

Then the blind recall test (`references/verify.md`, step 5): a True story, Ideas or How-to guide at the last chapter
of each part and at the end; a Fiction guide's Map file at the last chapter of each part, every
other style at the last written chapter. At effort `light` and `standard`, only at the end. A fresh subagent answers the
must-carry questions from the guide alone; 80% or more passes. Carry each missed fact and test
again.

## 9 · Deliver

**9 · Deliver.** Commit only the guide's files in `src/books/` (`<guide>.json`, or the four
`<guide>-<style>.json`) and app changes the user asked for; never `work/`. Then write:
1. One line: the guide, its type, its effort level, what it covers, how many chapters and screens.
2. The book file's format; the title, author and edition taken from it; chapters skipped and why; maps.
3. Checks: validate, screen check, PDF, names check and the blind recall scores.
