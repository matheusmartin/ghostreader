# Writing steps: 5 and 6

For the chapter agent: how to read, record and write one chapter. `rules.py chapter` prints this file.

## 5 · Read and record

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

## 6 · Write the screens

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

## 6b · The other styles (Fiction only)

**6b · The other styles** (Fiction only). From the same fact sheets, write `work/<guide>/styles.json`: the
book's question, a point per part, and per chapter one line, the point it adds, a recap, key
moments, the concepts to remember, three questions, and "before this chapter". The format is in
`references/styles.md`. Then build the three files:

```bash
python3 -I .claude/skills/ghostreader-book/scripts/build_styles.py src/books/<guide>-map.json work/<guide>/styles.json
```

The script copies diagrams, key points, logic, PDF detail and the resume screens from the Map
file, so fix those in the Map file and run it again; never edit the generated files by hand.

## Rules in short

- Book content only; confirmed details only; when in doubt, leave it out
  (`references/content-rules.md`).
- No quotations from the book: paraphrase. No opinions, ratings or outside facts.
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
