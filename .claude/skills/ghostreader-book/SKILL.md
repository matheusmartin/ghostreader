---
name: ghostreader-book
description: Writes or updates a book guide for the Ghostreader app in this repository, built to help a reader recall earlier chapters after a pause and continue the book. A True story, Ideas or How-to guide is one file, src/books/<guide>.json, whose chapters each have five sections - Before this chapter, Recap, In short, Key moments (diagrams only - scenes, timelines, mind maps, flows, concept maps with arrows, x/y charts) and Where it stands; a Fiction guide is four files, one per style (Map, Recap, Recall, Layers). Takes an effort level (light, standard or full) for how much detail and cost. Each file makes the swipe screens and an A4 PDF. Only the book's own parts and chapters, in the book's order - no overview or other guide-made chapter. Four types - Fiction (an invented story), True story (memoir, biography, narrative history), Ideas (a book of claims, such as science, economics or philosophy) and How-to (self-help, methods, practical skills). Reads the book from an EPUB, PDF, text, Markdown or HTML file, which is required; the title, author, edition and chapters come from it. Reads for the book's claims, concepts, examples and the relations between them, and draws those relations; every claim anchored to the text and checked. Use when the user asks to add, write, summarise, update or regenerate a book, fiction or non-fiction guide, true story, memoir, biography, self-help or how-to book, story guide, book summary, infographic or PDF for the app, even if they only name the book. Do not use for a short summary in chat, book recommendations, reviews, or changes to the app's code.
metadata:
  version: "3.1.1"
compatibility: Node 22 with `npm install` done (Vitest; Playwright with Chromium for the screen check and the PDF). Python 3.9+ for the book extractor, the checks and maps; PDF books also need poppler-utils (pdftotext) or the pypdf package.
---

# Ghostreader book

Makes a guide to one book: for each chapter, a few screens that bring the chapter back to a reader
who stopped days or months ago, so that they can continue the book. A **True story**, **Ideas** or
**How-to** guide is one file, `src/books/<guide>.json`; a **Fiction** guide is four files, one for each
style. The app shows each file as screens, and the build prints it as a PDF.

## Inputs

**Required: the book file.** Everything else is optional.

| Input | Needed? | Values | When it is missing |
|---|---|---|---|
| **Book file** | **Required** | EPUB, PDF, TXT, MD or HTML | Ask for it, and do not start |
| **Type** | Optional | `Fiction`, `True story`, `Ideas`, `How-to` | Take it from the book; ask only when it is not plain |
| **Effort** | Optional | `light`, `standard`, `full` (below) | `full` |
| **Chapters** | Optional, for an existing guide | the chapters to add or write again: `7–12` | All of them |

**Taken from the file, never asked for as inputs** (step 2): the title, the subtitle, the author,
the edition, and the parts and chapters. A guide covers the whole book.

**Effort** in short (`references/effort.md` has every setting):

| | `light` | `standard` | `full` (default) |
|---|---|---|---|
| Reads of each chapter | 1 | 2 | 2 |
| Diagrams in a chapter, at most | 3 | 6 | no limit |
| PDF-only detail | no | yes | yes |
| Thinking of the chapter agent | medium | high | the session's |
| Check of every claim, recall test | yes | yes | yes |

The user can change one setting of a level: "standard, but one read".

**Before the work starts**, extract the text (step 2), then say in one line what you found and which
inputs are defaults, and go on without waiting: "Sapiens, by Yuval Noah Harari · 20 chapters ·
Ideas · effort full (default)". Ask only when there is no book file or the type is not plain. Ask
once, with this block (also when the user asks how to use the skill):

```
Ghostreader book
File:     EPUB, PDF, TXT, MD or HTML             (required)
Type:     Fiction | True story | Ideas | How-to  (optional: taken from the book)
Effort:   light | standard | full                (optional: full)
Chapters: 7–12                                   (optional: for an existing guide)
```

**No book file**, only a title: ask for the file. Never write a guide from summaries, from the web or
from memory.

## Example prompts

Attach the book file, then write in plain words:

| Prompt | Result |
|---|---|
| "Add this book." | A guide to the whole book at `full` |
| "Add this book, light." | A cheaper guide with less detail |
| "Add this book as How-to, standard, but one read." | Your type, and one setting changed |
| "Add this book, standard. Do Chapter 1 only, then stop and show me." | A test of one chapter before you pay for the book |
| "Write Chapter 5 of Nexus again, with 6 diagrams at most." | One chapter of an existing guide |

More, and prompts to avoid: `references/example-prompts.md`.

## Workflow

The whole job. Steps 5 to 7 repeat for each chapter; a chapter starts only when the one before it is
finished.

```mermaid
flowchart TD
    A["1 · Inputs<br/>book file, type, effort"] --> F{"Book file?"}
    F -->|no| Q["Ask for the file"]
    Q --> F
    F -->|yes| X["2 · Extract the text, title,<br/>author, edition, chapters<br/>extract_book.py"]
    X --> R["3 · Rules for the type<br/>rules.py main"]
    R --> P["4 · Plan<br/>parts, chapters, effort settings"]
    P --> L["5–7 · One chapter<br/>read, write, check, fix"]
    L --> M{"More chapters?"}
    M -->|yes| L
    M -->|no| V["8 · Check the whole book<br/>names, validate, screens, PDF"]
    V --> T{"Recall test<br/>80% or more?"}
    T -->|no| G["Carry the missed facts"]
    G --> V
    T -->|yes| D["9 · Deliver<br/>commit the src/books/ files"]
```

Steps 5 to 7 for one chapter, and who does what (`references/chapter-agents.md`):

```mermaid
flowchart TD
    A["<b>Chapter agent</b><br/>5 · Read the chapter<br/>light: once; others: twice"] --> B["<b>Chapter agent</b><br/>5 · Fact sheet, ledger, concepts"]
    B --> C["<b>Chapter agent</b><br/>6 · Write the screens, diagrams<br/>up to the effort's limit"]
    C --> S{"Scripts clean?<br/>facts, names,<br/>validate, screens"}
    S -->|no| C
    S -->|yes| V["<b>Checker, a fresh agent</b><br/>7 · Check every claim, link<br/>and must-carry fact"]
    V -->|faults| X["<b>Chapter agent</b><br/>7 · Fix all in one edit,<br/>run the scripts again"]
    V -->|no faults| N["<b>Main session</b><br/>Record, commit,<br/>next chapter"]
    X --> N
```

## Steps

**First read `references/main-steps.md` in full**: it has the detail of the steps that the main
session does. Put the steps in the task list, with one task for each chapter.

1. **Inputs.** Find the book file, the type, the effort and the chapters. No file: ask, and stop.
2. **Extract the text** with `extract_book.py` into `work/<guide>/source`. Take the title, author and
   edition from the file. Tell the user what you found, in one line.
3. **Load the rules** for the type: `rules.py main --type <type>`.
4. **Plan.** Write `work/<guide>/plan.md` (with the effort line) and the book file's frame: the book's
   own parts and chapters, under their real names.
5. **Read and record** one chapter: the fact sheet, the ledger and the concepts, with an anchor for
   each fact. The chapter agent does this (`references/chapter-agents.md`).
6. **Write** the chapter's screens from the fact sheet. The same agent does this, runs the scripts and
   fixes what they report.
7. **Check** the chapter with a fresh agent: every claim, link and must-carry fact. The chapter agent
   fixes the faults. Then record, commit, and go to the next chapter.
8. **Check the whole book**: `check_guide.py facts` and `names`, `npm run validate`,
   `npm run check:screens`, the PDF, and the recall test (80% or more).
9. **Deliver.** Commit only the guide's files in `src/books/`, and report the results.

## Rules that always apply

- **The book only.** Nothing from outside it, no quotations, no opinions. In doubt, leave it out.
- **The book's own structure.** Never add a chapter, part or label.
- **Every claim has an anchor** in the text, and a fresh agent checks it, at every effort level.
- **No spoilers.** No screen tells what happens after its chapter.
- **Every chapter ends with** "Where it stands" and "Still open".
- **One chapter, one agent.** The main session never reads a chapter's text.
- **Never commit `work/`** or text from the book: the repository and the site are public.

## Reference files

| File | Read when |
|---|---|
| `scripts/rules.py` | step 3 (`--help`): prints the rules for one step and one type |
| `references/main-steps.md` | before step 1, in full: what a guide is, the terms, and the detail of steps 1–4 and 7–9 |
| `references/writing-steps.md` | steps 5 and 6: the fact sheet, the ledger, the screens, the Fiction styles |
| `references/common-mistakes.md` | steps 5 and 6: what goes wrong and how to correct it |
| `references/example-prompts.md` | when the user asks how to use the skill |
| `references/effort.md` | steps 1, 4, 5 and 6: the settings of each effort level and how to apply them |
| `references/chapter-agents.md` | steps 5–7: the agents for each chapter, their prompts, how to stop and continue |
| `docs/content-format.md` | steps 4 and 6: every screen and chart type, with its JSON fields |
| `references/guides.md` | step 6: the frame, the type's chapter recipe, PDF detail and limits |
| `references/visuals.md` | step 6: from relations to diagrams, the usefulness test, which chart for which shape; layout rules for each chart |
| `references/concepts.md` | steps 4–7: read twice; find and record claims, concepts, examples and the relations between them, by meaning |
| `references/styles.md` | steps 6 and 6b: the resume rule; for Fiction, the four styles, their research basis, recipes and the styles.json format |
| `references/verify.md` | steps 5, 7 and 8: the checks, the fresh-eyes review and the blind recall test |
| `scripts/build_styles.py` | step 6b (Fiction): builds the Recap, Recall and Layers files from the Map file and styles.json |
| `scripts/check_guide.py` | steps 5, 7 and 8 (`--help`): facts, names, text, test |
| `references/content-rules.md` | step 3: book content only, accuracy, spoilers, copyright |
| `references/writing-style.md` | step 6: The Economist style, short form |
| `scripts/extract_book.py` | step 2 (`--help`) |
| `scripts/map.py` | a map of real places (`--help`; data in `assets/geo/`, Natural Earth, public domain) |
| `src/model/lint.js` | the exact limits the validator applies |
