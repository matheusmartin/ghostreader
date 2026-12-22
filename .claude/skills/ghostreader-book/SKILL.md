---
name: ghostreader-book
description: Writes or updates a book guide for the Ghostreader app in this repository, built to help a reader recall earlier chapters after a pause and continue the book. A True story, Ideas or How-to guide is one file, src/books/<guide>.json, whose chapters each have five sections - Before this chapter, Recap, In short, Key moments (diagrams only - scenes, timelines, mind maps, flows, concept maps with arrows, x/y charts) and Where it stands; a Fiction guide is four files, one per style (Map, Recap, Recall, Layers). Takes an effort level (light, standard or full) for how much detail and cost. Each file makes the swipe screens and an A4 PDF. Only the book's own parts and chapters, in the book's order - no overview or other guide-made chapter. Four types - Fiction (an invented story), True story (memoir, biography, narrative history), Ideas (a book of claims, such as science, economics or philosophy) and How-to (self-help, methods, practical skills). Reads the book from an EPUB, PDF, text, Markdown or HTML file, or from summaries when no file is given. Reads for the book's claims, concepts, examples and the relations between them, and draws those relations; every claim anchored to the text and checked. Use when the user asks to add, write, summarise, update or regenerate a book, fiction or non-fiction guide, true story, memoir, biography, self-help or how-to book, story guide, book summary, infographic or PDF for the app, even if they only name the book. Do not use for a short summary in chat, book recommendations, reviews, or changes to the app's code.
metadata:
  version: "2.3.1"
compatibility: Node 22 with `npm install` done (Vitest; Playwright with Chromium for the screen check and the PDF). Python 3.9+ for the book extractor, the checks and maps; PDF books also need poppler-utils (pdftotext) or the pypdf package.
---

# Ghostreader book

## Inputs

**Required: the book.** Give its **title** or its **file**; everything else has a default.

| Input | Needed? | Values | When it is missing |
|---|---|---|---|
| **Title** | Required, unless the file gives it | the book's title | Take it from the file. No file: ask |
| **Book file** | Strongly recommended | EPUB, PDF, TXT, MD or HTML | Say that the guide will come from summaries: less exact, no recall test |
| **Type** | Optional | `Fiction`, `True story`, `Ideas`, `How-to` | Take it from the book; ask only when it is not plain |
| **Effort** | Optional | `light`, `standard`, `full` (below) | `full` |
| **Up to** | Optional | a chapter or part | The whole book |
| **Chapters** | Optional, for an existing guide | the chapters to add or write again: `7–12` | All of them |
| **Author** | Optional | the author's name | Take it from the file; ask when two books have the title |
| **Edition** | Optional | `Penguin Classics, 2003` | Take it from the file, or leave it out |

**Effort** in short (`references/effort.md` has every setting):

| | `light` | `standard` | `full` (default) |
|---|---|---|---|
| Reads of each chapter | 1 | 2 | 2 |
| Diagrams in a chapter, at most | 3 | 6 | no limit |
| PDF-only detail | no | yes | yes |
| Thinking of the chapter agent | medium | high | the session's |
| Check of every claim, recall test | yes | yes | yes |

The user can change one setting of a level: "standard, but one read".

More requests, from short to detailed: "Example prompts", below.

**Before the work starts**, say in one line which inputs you use and which are defaults, then go on
without waiting: "Sapiens · Ideas · effort full (default) · whole book · from the EPUB". Ask only when the book is
not known, its type is not plain, or two books match. Ask once, with this block (also when the user
asks how to use the skill):

```
Ghostreader book
Title:    Pride and Prejudice                    (required, or the book file)
File:     EPUB, PDF, TXT, MD or HTML             (strongly recommended)
Type:     Fiction | True story | Ideas | How-to  (optional: taken from the book)
Effort:   light | standard | full                (optional: full)
Up to:    Chapter 6                              (optional: the whole book)
Chapters: 7–12                                   (optional: for an existing guide)
Author:   Jane Austen                            (optional)
Edition:  Penguin Classics, 2003                 (optional: shown on the cover)
```

- **Type**: a novel is Fiction, a memoir or biography is True story, a book with a thesis is Ideas,
  a book of advice or method is How-to. For a book that fits two, use `docs/content-format.md`
  (Books that fit two types).
- **Effort in other words**: "quick" or "cheap" is `light`; "thorough" or "in depth" is `full`. The
  user's own setting wins over the level's. Never drop the claim check or the recall test.
- **Up to** takes a chapter or part name. For a page number or a percentage, ask which chapter.
- **An existing guide** ("update", "regenerate", "add chapters 7–12"): read its frame first and keep
  its ids, so links to screens keep working. Keep its effort (`source.effort`; none: `full`) unless
  the user names another.
- **Highlights or notes**: the app holds the book's content only, no personal data. Say so in one
  line and continue without them.

## Example prompts

Write in plain words, in any order. A prompt has up to four parts; only the book is required:

```
<what to do>   <the book>             <how much>             <settings>
Add            Sapiens (+ the file)   up to Chapter 6        standard, 4 diagrams at most
Update         the Nexus guide        chapters 5 and 6       full
```

`/ghostreader-book` before the prompt starts the skill by name; without it, naming the book and the
task is enough. Attach the book file to the same message.

### A new guide

| Prompt | What the skill does |
|---|---|
| "Add this book." + `educated.epub` | Title and author from the file; True story; `full`; the whole book |
| "Add Sapiens, light." + the file | Ideas; one read and at most 3 diagrams for each chapter; no PDF-only detail |
| "Add Atomic Habits as How-to, standard." + the file | The type is given, so it is not worked out from the book |
| "Add Emma up to Chapter 6. I have not read further." + the file | Fiction, four files; chapters after 6 are never read, so nothing is given away |
| "Add Part I of Thinking, Fast and Slow." + the file | Ideas; up to the last chapter of Part I |
| "Add Sapiens. I have no file." | From summaries: it says that this is less exact, and runs no recall test |

### Your own settings

Name a level, then what to change (`references/effort.md`):

| Prompt | Effort line in the plan |
|---|---|
| "Add Sapiens, standard, but one read." | `standard · reads 1 · diagrams ≤ 6 · PDF detail yes · thinking high · recall test end` |
| "Add Sapiens, light with 5 diagrams." | `light · reads 1 · diagrams ≤ 5 · PDF detail no · thinking medium · recall test end` |
| "Add Emma, full, without the PDF detail." | `full · reads 2 · diagrams no limit · PDF detail no · thinking the session's · recall test parts` |

### An existing guide

| Prompt | What the skill does |
|---|---|
| "Add chapters 7–12 to Emma." + the file | Writes those chapters at the guide's own effort; the others stay as they are |
| "Write Chapter 5 of Nexus again, with 6 diagrams at most." + the file | That chapter only; the ids stay, so links keep working |
| "Regenerate Nexus at standard." + the file | Every chapter again, at `standard` |

### Try, stop and continue

| Prompt | What the skill does |
|---|---|
| "Add Sapiens, standard. Do Chapter 1 only, then stop and show me." + the file | One chapter, checked; then it waits. A cheap way to judge a level before the whole book |
| "Stop after this chapter." | Finishes and checks the chapter, then gives a zip of the working notes |
| "Continue Sapiens." + the zip + the same file, in a new session | Goes on with the first chapter that is not finished |

### A full prompt

```
Add this book to Ghostreader.
Title:   Thinking, Fast and Slow
Type:    Ideas
Effort:  standard, 5 diagrams at most
Up to:   Chapter 9
```

### Prompts to avoid

| Prompt | Problem | Better |
|---|---|---|
| "Summarise my book." with no title and no file | The book is not known, so the skill must ask | "Add Emma, standard." + the file |
| "Add Emma up to page 120." | Page numbers differ between editions | "Add Emma up to Chapter 14." |
| "Add Sapiens and skip the checks to save cost." | The claim check always runs | "Add Sapiens, light." |
| "Add Sapiens with what critics say about it." | A guide holds the book's content only | "Add Sapiens." |
| "What is Emma about?" | A question for the chat: it makes no guide | "Add Emma, light." |

## Overview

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
| limit | the "Up to" input: the last chapter covered (`upTo`) |
| anchor | where a fact is in the extracted text: `005 p12` = file 005, paragraph 12 |
| must carry | the 5–8 facts of a chapter a returning reader needs most, each with a test question |
| ledger | the state at each chapter's end: people's places, goals, relations and knowledge (Fiction, True story); what is established, open, answered or promised (Ideas, How-to), and the goal and steps (How-to) |

## Workflow

The whole job. Steps 5 to 7 repeat for each chapter; a chapter starts only when the one before it is
finished.

```mermaid
flowchart TD
    A["1 · Inputs<br/>title or file, type, effort, up to"] --> R["2 · Rules<br/>rules.py main"]
    R --> F{"Book file?"}
    F -->|yes| X["3 · Extract the text<br/>extract_book.py"]
    F -->|no| U["3 · Gather summaries<br/>chapter by chapter"]
    X --> P["4 · Plan<br/>parts, chapters, effort settings"]
    U --> P
    P --> L["5–7 · One chapter<br/>read, write, check, fix"]
    L --> M{"More chapters?"}
    M -->|yes| L
    M -->|no| V["8 · Check the whole book<br/>names, validate, screens, PDF"]
    V --> T{"Recall test<br/>80% or more?<br/>(needs the book file)"}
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

Copy this checklist into the task list and tick it off:

```
- [ ] 1 Inputs: title or file, type, effort, up to, chapters; tell the user the inputs in one line
- [ ] 2 Read the rules for the main session: rules.py main --type <type>
- [ ] 3 Text: extract the book file into work/<guide>/source (or gather summaries); with a
        limit, move the files after it to work/<guide>/after-limit/
- [ ] 4 Plan: id, the book's own parts and chapters (real titles and word counts), concept
        inventory; Fiction, True story: the cast; work/<guide>/plan.md
        with the effort settings
- [ ] 5–7 One chapter at a time, each with its own agents (references/chapter-agents.md):
- [ ] 5 Fact sheets work/<guide>/facts/<chapter-id>.md, read as often as the effort says (every fact
        anchored; outline, claims, concepts, examples, relations; must carry) and the ledger
        work/<guide>/ledger.md; check_guide.py facts
- [ ] 6 True story, Ideas, How-to: write src/books/<guide>.json chapter by chapter, the five sections, Key
        moments as diagrams only. Fiction: the Map file
        src/books/<guide>-map.json: app screens, PDF-only detail, then the resume screens
- [ ] 6b Fiction only: work/<guide>/styles.json and scripts/build_styles.py, for
        the Recap, Recall and Layers files (references/styles.md)
- [ ] 7 Verify (references/verify.md): check_guide.py names; claims and must carry with fresh
        subagents; fix what does not hold
- [ ] 8 Check: npm run validate · npm run check:screens · npm run build, look at the PDF;
        the blind recall test (check_guide.py test), 80% or more
- [ ] 9 Deliver: commit the guide's src/books/ files only (one, or four with styles); final message
```

**2 · Rules.** Load only the rules this step and this type need. The chapter agents load theirs
(`rules.py chapter`), so do not read the reference files here as well:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/rules.py main --type <type>
```

**One chapter, one agent.** Do steps 5 to 7 for one chapter, then for the next, as
`references/chapter-agents.md` says: a chapter agent does steps 5 and 6, a fresh agent checks,
the chapter agent fixes. The main session never reads a chapter's text: every later request would
pay for it again. Stop only between chapters.

**3 · Text.** Put the book file in `work/<guide>/` (the folder is in `.gitignore`: book text must
never be committed, the repository is public). Then run, from the repository root:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/extract_book.py work/<guide>/book.epub --out work/<guide>/source
```

It writes one numbered text file per section of the book's table of contents, `toc.json` (title,
level, words, paragraphs, kind) and `meta.json`, and prints the list. Read `toc.json` first: check
the kinds (front, part, body, back), merge or skip what is not the author's own text (a later
editor's preface, the licence, illustration lists), and note each chapter's word count for
`length`. PDF without bookmarks: find the heading pattern (`grep -n "CHAPTER"
work/<guide>/source/*.txt`), then run again with `--split '^CHAPTER [0-9IVXLC]+'`. A DRM-protected
EPUB or a scanned PDF stops with a message: ask for another copy, or continue from summaries.

**With a limit**, the spoiler gate: move every text file after the limit into
`work/<guide>/after-limit/` now, before anyone reads the text (`references/content-rules.md`).

No book file: confirm the table of contents (names, order, parts) from a reliable source, then use
chapter-by-chapter summaries for the content, under the stricter rules of
`references/content-rules.md` (Summaries). Set `"source": {"kind": "summaries"}`. Tell the user
in the final message, and for Fiction and True story, tell them before you start: summaries miss and misplace
scenes. The fact-sheet, names and recall checks need the book's text, so they do not run.

**4 · Plan.** Decide before writing:
- **guide id**: title and type in lower case with hyphens: `pride-and-prejudice-fiction`,
  `educated-true-story`, `sapiens-ideas`, `atomic-habits-how-to`. An existing guide keeps its id (`nexus-summary`), so its links work.
  A True story, Ideas or How-to guide is `<guide>.json`, with no `"guide"` or
  `"style"`. A Fiction guide is `<guide>-map.json`, `<guide>-recap.json`,
  `<guide>-recall.json` and `<guide>-layers.json`, each with `"guide"` and `"style"`.
- **Parts and chapters** from `toc.json`: every chapter of the book, in order, with its real
  title (untitled: "Chapter 7"), number and `length` (its word count; all chapters or none). Part
  titles are kickers, not pages. Chapters after the limit are listed without screens.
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

**5 · Fact sheets and ledger.** Read each chapter's text file in full, twice (effort `light`: once,
`references/effort.md`)
(`references/concepts.md`, "Read twice"): first for what is there, then, with that list beside
you, for what each passage does and how the items relate. Decide each relation from what the text
means, not from linking words: most links in a book have none. Write
`work/<guide>/facts/<chapter-id>.md`: only what the text says or shows, each line with its anchor.
The first line names the chapter's text files (`source 005`, or `source 005–006`).

```
# 03 · Chapter 3 · source 005 · 1,722 words
## Scenes (Fiction, True story; in order; new scene = new place or time)
- S1 {Before the ball} [Longbourn] Mr Bennet will not describe Bingley; the women hear of him from Lady Lucas. With: Mr Bennet, Mrs Bennet, daughters. 005 p2
## People (Fiction, True story)
- Mr Darcy · first appearance · Bingley's friend · admired, then judged proud. 005 p5–p6
## Outline (Ideas, How-to; second read: each passage, its point and its job)
- 011 p7–p12 · claim C1 · personal bonds stop at a few hundred people
## Claims (Ideas, How-to; C0 is the chapter's thesis)
- C1 · personal bonds stop at a few hundred people · 011 p8
## Method (How-to; in the book's order: each step, when to use it, why it works)
- P1 · tie a new habit to one you already have · when: the old habit happens daily · why: it is the cue · 007 p12
## Concepts and distinctions
- {Three kinds of reality} typology · stated · objective (exists whatever people think: stones) /
  subjective (in one mind: pain) / intersubjective (between many minds: money, nations) · 011 p22–p25
## Examples (each with its job and the claim or concept it serves)
- {The bitcoin pizzas} evidence · for {Intersubjective reality} · the price changed, the calories did not · 011 p27
## Relations (between people, or between concepts and claims: stated, shown or joined)
- Darcy → Elizabeth: will not dance with her; she overhears. 005 p11
- {Human-to-story chains} · lift the limit of · {Personal bonds} · joined · 011 p8, 011 p12
## Must carry (5–8, ranked; from the whole chapter)
- M1 · state · Elizabeth dislikes Mr Darcy, because she overheard him slight her at the ball · 005 p11
  Q: How does Elizabeth feel about Mr Darcy after the ball, and why?
- M2 · cause · Bingley dances twice with Jane, so Mrs Bennet's hopes rise · 005 p8
  Q: Why are Mrs Bennet's hopes high after the assembly?
```

**Must carry**: what a reader coming back needs most from this chapter, chosen by these tests,
not by "importance": a change of state (who feels, wants, knows or has what), a cause of later
events, a concept or distinction the book builds on, the chapter's main claim, a question it
leaves open. Kinds: `state`, `cause`, `claim`, `concept`, `open`. At least one from the first and
one from the middle third of the chapter. Each has a cued test question (`Q:`), used by the blind
recall test.

Then write `work/<guide>/ledger.md`, one section per chapter, as changes with anchors. It is the
source of "Where it stands" and "Still open", and the verifier checks state claims against it:

```
## ch3
- Elizabeth · view of Mr Darcy: none → dislikes him (he slighted her at the ball) · 005 p11
- Mrs Bennet · goal: a daughter married to Bingley → hopes rise for Jane · 005 p8
- time · the night of the Meryton assembly · 005 p2
```

The ledger above fits Fiction and True story. Ideas and How-to
ledger lines start with `established`, `open`, `answered` or `promised`
("promised · the next part turns to computers · 014 p230"); How-to lines may also start with `goal` or `step`. Run:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/check_guide.py facts <guide> --only <chapter-id>
```

**6 · Write.** Work chapter by chapter from the fact sheets and the ledger, never from memory:
the type's recipe (`references/guides.md`).

- **True story:** the five sections in order. Key moments shows the events: open with the
  `scenes` chart (or a `timeline` when the chapter covers years in summary), then the relations,
  then other diagrams that pass the usefulness test (`references/guides.md`, True story).
  Every must-carry item is on a screen: In short, the Recap or a Key moments diagram.
- **Ideas:** the five sections in order. Key moments draws the chapter's structure, as
  diagrams only (`references/visuals.md`, "From relations to diagrams" and Key moments): open with
  the mind map, the chapter's outline (its claims and concepts in its order, with the examples and
  concepts that serve each under it), then the argument as a flow whose steps follow from each
  other, then one diagram for each group of relations that passes the usefulness test, in the
  chapter's order. No set number of any chart kind, and of diagrams only the effort's limit. Every must-carry item is on a
  screen: In short, the Recap or a Key moments diagram.
- **How-to:** the five sections in order. Key moments shows the method: open with the steps as a
  `flow` (or a `cycle` when the method repeats), then when to use it as `branches`, then other
  diagrams that pass the usefulness test (`references/guides.md`, How-to). Every must-carry item
  is on a screen: In short, the Recap or a Key moments diagram.
- **Fiction:** the app screens of the recipe, then the PDF-only blocks, then
  "Where it stands" and "Still open". Every must-carry item goes on a screen all four styles show:
  "Key points" first, then "In short", "The logic", the main chart or the resume screens
  (`references/styles.md`, "Must carry in every style").

**Write under the limit, fix in one edit.** Aim about 10% under each limit (110 words when it is
120), so a small change does not break it. Run `validate`, `check:screens` and `names` together,
collect every problem, count the words of the new text, and fix them all in one edit.

Write each chapter into the file as soon as it is done. For more than 30 chapters, send a short progress note after
each part.

**6b · The other styles** (Fiction only). From the same fact sheets, write `work/<guide>/styles.json`: the
book's question, a point per part, and per chapter one line, the point it adds, a recap, key
moments, the concepts to remember, three questions, and "before this chapter". The format is in
`references/styles.md`. Then build the three files:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/build_styles.py src/books/<guide>-map.json work/<guide>/styles.json
```

The script copies diagrams, key points, logic, PDF detail and the resume screens from the Map
file, so fix those in the Map file and run it again; never edit the generated files by hand.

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

**9 · Deliver.** Commit only the guide's files in `src/books/` (`<guide>.json`, or the four
`<guide>-<style>.json`) and app changes the user asked for; never `work/`. Then write:
1. One line: the guide, its type, its effort level, what it covers, how many chapters and screens.
2. Based on the book file (its format) or on summaries; chapters skipped and why; maps.
3. Checks: validate, screen check, PDF, names check and the blind recall scores.
4. Sources: "the book file", or the pages used to learn the book's content.

## Rules in short

- Book content only; confirmed details only; when in doubt, leave it out
  (`references/content-rules.md`).
- No quotations from the book: paraphrase. No opinions, ratings or outside facts.
- With a limit: nothing from after it, on any screen, in any name or label; the files after it
  are moved out before anyone reads.
- The resume rule: every chapter ends with "Where it stands" (four fixed parts) and "Still open";
  no screen tells the reader about a later chapter.
- Causes, not sequences ("because", "so"; never "and then"). A role with every name. The same name
  for the same thing in every chapter and style.
- The Economist style: sentence case, British -ise spelling, Mr without a point, words for one to
  ten (`references/writing-style.md`).
- Diagrams from relations: read twice, for the items and then for how they link, by meaning, not
  by key words; draw each group of relations that passes the usefulness test, in the chapter's
  order. No set number of any chart kind (`references/visuals.md`); of diagrams, only the limit of the
  effort settings in `plan.md` (`references/effort.md`).
- Concepts and distinctions the book introduces are shown, not just named: each in a diagram of
  the chapter that introduces it; each example with the claim it serves (`references/concepts.md`).
- True story, Ideas and How-to: the five sections in every chapter, Key moments as diagrams only, no quiz and no
  text screen in Key moments. Fiction: tests come last in Map (at most one quiz
  per chapter, after the visuals); Recall puts its quiz first.
- One idea per app screen, within the limits; more detail goes in PDF-only blocks.
- One colour scheme for the whole book. Only the book's own parts, chapters and sections: no
  overview or key concepts chapter, no invented prologue, introduction or part label.

## Common mistakes

- True story, Ideas or How-to in styles, or Fiction in one style → those three are one file with
  five sections; Fiction has all four files.
- A memoir or biography written as Ideas because it is true, with "The argument" and "The question"
  → True story: scenes, relations, and what the people want.
- How-to advice the book does not give, or a step made firmer than the book makes it → only the
  book's steps, with the limits it states.
- A text, points or list screen in Key moments → turn it into a diagram (a flow, a concept map
  with arrows, a mind map, a matrix) or move the words to the Recap or In short.
- A mind map whose examples are not the book's own, or hang under the wrong concept → only the
  book's examples, under the concept the book uses them for.
- A flat mind map: a concept that serves another (a means, a kind, a part) sits beside it as an
  equal → put it under that concept, as a leaf with its example ("Brands: Stalin, Cher Ami").
- "The argument" as topics that only "and" joins → steps that follow from each other, from the
  chapter's question to its conclusion.
- An example recorded or drawn without the claim it serves → find its point with the removal test
  (`references/concepts.md`, Examples).
- A relation found only because a linking word marks it, or missed because none does → decide
  each relation from what the passage means and where it stands (`references/concepts.md`,
  Relations).
- A link of a view the book only reports, drawn as the author's → mark the view, and draw it on
  the `negative` side.
- Two diagrams of a chapter that show the same links → keep the one where they fit best.
- A diagram that adds no relation to what the Recap says → it fails the usefulness test: put its
  content into words.
- A chapter without "Where it stands", or with other titles in it → the four titles of the type,
  in order, as the last screens (`npm run validate` reports it).
- "Still open" with a hint of the answer ("Will Wickham's lies be exposed?") → the stakes as the
  book raises them ("Is Wickham's account of Darcy true?").
- "Before this chapter" or the "argument so far" that loses the book's question and its first
  parts by the late chapters → the frame first, then the chapter before.
- A bare name ("Kramer", "Mr Collins") on a text screen → a role at its first mention.
- A must-carry fact only in a second Map chart or an example box → Recall and Layers never show
  it; put it in "Key points", "In short" or "The logic" too.
- Key moments all from the end of the chapter → from the start and the middle too.
- A concept the book defines, or a contrast it builds across chapters, only mentioned in a text
  block → show it in a diagram of the chapter that introduces it (`references/concepts.md`).
- A chapter, part or label the book's contents list does not have ("Key concepts", "The book in
  one page", "Who's who", "Warm-up", "Overview", "Opening", an invented "Prologue" or
  "Introduction") → remove it. The guide's contents are the book's contents; `npm run validate`
  reports the old overview chapter numbers (S, B, K, W, T, M).
- The main session reads a chapter's text, or one agent writes several chapters → one agent per
  chapter (`references/chapter-agents.md`).
- Writing from memory or a study guide when the book file is there → write from the fact sheet.
- A wall of points and steps with one chart → find the relations: who connects to whom, what
  leads to what, what loops back; then draw each group that passes the usefulness test.
- A relations network whose linked nodes sit on opposite sides of the ring → list linked nodes next to
  each other in `nodes`, or link them to the centre.
- Scene text without `{when}` or `[where]`, or a "when · where" heading in front of it → weave
  them into the sentence: "{That night} Maude waits in [the kitchen]." Mark only what the book
  gives: never invent a time or a place to fill a mark.
- A person in a scene's `with` who is only talked about → leave them out, or use `off` only when
  they are there at a distance (letter, phone, overheard).
- The same block in the app and in the PDF twice → an app version `only: "app"` and a fuller
  `only: "pdf"` version.
- Inventing a chapter title, a year, a place or a number → leave it out (`check_guide.py names`
  finds most of them).
- A cast role or relation label that gives away the ending, or "eventually" with a limit.
- Committing `work/` or quoting the book: the repository and the site are public.

## Reference files

| File | Read when |
|---|---|
| `scripts/rules.py` | step 2 (`--help`): prints the rules below for one step and one type |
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
| `references/content-rules.md` | step 2: book content only, accuracy, spoilers, summaries mode, copyright |
| `references/writing-style.md` | step 6: The Economist style, short form |
| `scripts/extract_book.py` | step 3 (`--help`) |
| `scripts/map.py` | a map of real places (`--help`; data in `assets/geo/`, Natural Earth, public domain) |
| `src/model/lint.js` | the exact limits the validator applies |
