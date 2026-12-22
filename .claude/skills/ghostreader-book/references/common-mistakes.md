# Common mistakes

For the chapter agent. Each line gives the mistake, then what to do. `rules.py chapter` prints this file.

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
- A cast role or relation label that gives away the ending, or a word that hints at it ("eventually").
- Committing `work/` or quoting the book: the repository and the site are public.
