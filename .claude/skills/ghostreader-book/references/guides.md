# Book types

These are the recipes of the four book types (`docs/content-format.md`, Book types). For Fiction, the recipe is the Map style, the
file every Fiction guide starts with; Recap, Recall and Layers are built from it
(`references/styles.md`). The other types have no styles: their recipe below is the whole file.

Every guide has the same frame: the book's own parts and chapters, in the book's order, under the
book's names, and nothing else. A book without parts has one part without a label; a prologue or
epilogue outside the book's parts sits in a part without a label. Never add a chapter, part,
section or label of the guide's own: no overview, key concepts, who's who, story threads, map or
"the book in one page" chapter, no prologue, introduction or epilogue the book does not have, no
part labels such as "Overview", "Opening" or "Closing". Each chapter's screens summarise that
chapter. The whole book uses one colour scheme, so there is no colour field. The app adds the
cover, the chapter openers and the end screen; the PDF adds a cover with contents and an answers
page.

Each recipe lists the **app screens** in order, then the **PDF-only blocks**, then the two
**resume screens** that end every chapter: `points` "Where it stands" and `list` "Still open"
(`references/styles.md`, "The resume rule"; written from the ledger; `npm run validate` checks
them). App screens must fit a phone (`npm run check:screens`); PDF-only blocks carry the detail.
When the app and the PDF need two sizes of the same block, write both: the short one
`"only": "app"`, the full one `"only": "pdf"`.

### Rules for every recipe

- **Causes, not sequences.** "In short", key moments, the logic and scene texts say why one thing
  leads to the next: "Darcy's letter exposes Wickham, so Elizabeth sees her own prejudice", not
  "Darcy writes a letter, and then Elizabeth reads it". Events on the chain of causes are the ones
  readers keep; leave out what leads nowhere. `npm run validate` reports "and then".
- **A role with every name.** Names fade first, roles last. On every text screen (summary, recap,
  "Where it stands"), a person's or a work's first mention carries a short role: "Charlotte, Elizabeth's
  closest friend"; "Heinrich Kramer, author of a witch-hunting manual". Use the same role words
  each time, from the book.
- **The same name for the same thing.** A concept, person or group has one name in every chapter
  and every style, the book's own (`references/concepts.md`): the reader's cue must not change.
- **The whole chapter.** Key moments, scenes and examples come from the start and the middle of
  the chapter too, not only from its end.

Chapter numbers: `"01"`, `"02"`…; `P` prologue or preface, `I` introduction, `E` epilogue, `C`
conclusion, `A1` appendix, each only when the book has that section. The letters `S`, `B`, `K`,
`W`, `T` and `M` marked the guide-made overview chapters of earlier versions; `npm run validate`
reports them.

## Fiction

**Purpose:** follow the story while reading: who is who, who is where, what happens, chapter by
chapter. Charts first, little text.

### Across the chapters

There is no cast map, thread tracker or map chapter. What a reader needs to keep sits in the
chapter where the book gives it:
- **Who is who**: `points` "Who they are" in every chapter (new people first), and a `network`
  "Relations now" in the first chapter that brings the main cast together and in each chapter that
  changes many relations: as known at the end of that chapter.
- **Roles and relations as the reader knows them then.** A role or relation label says only what
  the book has shown by the end of that chapter, and changes only in the chapter where the book
  changes it: Wickham in Chapter 16 is "officer who says Darcy wronged him", not "liar". A changed
  relation shows the change with its cause, in the link label or the person's text: "Trusts →
  distrusts" (after Darcy's letter). Old facts stay in readers' minds unless the change is stated.
- **Last seen.** When a minor person comes back after several chapters, their "Who they are"
  entry says where they were last seen: "Mr Collins, last seen proposing to Elizabeth at
  Longbourn".
- **Where it stands** (end of every chapter): when and where the chapter ends, who is there, what
  they want, what just happened and why. **Still open**: the stakes the characters face now.
- **Real places**: when the story moves between real places that matter, a `figure` with the SVG
  from `scripts/map.py` (`--width 340`) in the chapter that moves, with only that chapter's places,
  alt text and the caption "Today's borders; places from outside the book". Invented places, or a
  story that stays in one town, get no map.
- **The story's own concepts** (ranks, laws, codes, invented words, a magic system;
  `references/concepts.md`): shown in a diagram in the chapter that introduces each.

### Chapter recipe

```json
{ "id": "ch3", "number": "03", "title": "Chapter 3", "length": 1719, "screens": [
  { "type": "summary", "label": "In short", "text": "…", "takeaway": { "label": "Why it matters", "text": "…" } },
  { "type": "scenes", "people": [ … ], "scenes": [ … ] },
  { "type": "points", "label": "Who they are", "items": [ { "title": "Mr Darcy", "text": "…", "tag": "New" } ] },
  { "type": "text", "label": "What happens in full", "paragraphs": [ "…" ], "only": "pdf" },
  { "type": "list", "label": "Everyone in this chapter", "rows": [ … ], "only": "pdf" },
  { "type": "points", "label": "Where it stands", "items": [
    { "title": "When and where", "text": "The night of the Meryton assembly; the Bennets are back at Longbourn." },
    { "title": "Who is there", "text": "Mrs Bennet, the girls' mother, tells Mr Bennet, her husband, all about the ball." },
    { "title": "What they want", "text": "Mrs Bennet wants Mr Bingley, the rich newcomer, to marry one of her daughters." },
    { "title": "What just happened", "text": "Mr Darcy, Bingley's friend, slighted Elizabeth and the room, so the town judges him proud." } ] },
  { "type": "list", "label": "Still open", "rows": [
    { "name": "Jane and Bingley", "text": "Will Bingley's admiration for Jane grow?" } ] }
] }
```

| Screen | Limit |
|---|---|
| In short | 1–2 sentences, ≤ 35 words; Why it matters: 1 sentence ≤ 20 words, nothing from later chapters |
| Scenes | 3–8 scenes in book order, one `key` (the turning point), ≤ 8 people; scene text one or two sentences ≤ 35 words with the time `{when}` and the place `[where]` woven in, as far as the book gives them (one of each, at least one) |
| Who they are | 2–4 people: new people first (`tag: "New"` on a first appearance in the book; none in the first chapter), then people whose role or relation changes here; ≤ 25 words each |
| Relations now | `network`: in the first chapter that brings the main cast together and when the chapter changes many relations (see above); centre the main character, up to 10 others in ring order, link labels ≤ 4 words |
| Optional | a `figure` map (see above); a `timeline` when it jumps in time; a `quiz` "Test yourself" (1–2 questions) last |
| PDF: What happens in full | 150–300 words, events in order, your own words |
| PDF: Everyone in this chapter | every named person who appears: who they are and what they do here (≤ 20 words) |
| Where it stands | When and where · Who is there · What they want · What just happened; each ≤ 25 words, from the ledger |
| Still open | 1–3 stakes the book has raised and not settled, ≤ 16 words each, no hint of the answer |

**Scenes.** A new scene starts when the place or the time changes; merge very short passages into
the nearest scene. Order `people` so that people who meet are next to each other (the chart joins
each scene's people with one line). One-scene extras stay in the scene text, not in `people`.
Short-story collections: one chapter per story. Plays: one chapter per act.

## True story, Ideas and How-to: the five sections

**Purpose:** a summary to come back to, during the book or after it: the same five sections in
every chapter, in the book's order. The whole book, or up to the limit (`upTo`). **One file, no styles:**
`src/books/<guide>.json`, without `"guide"` or `"style"`; the chapter opener lists the five
sections, so a reader can jump to the one they need.

No overview chapter: no "book in one page" and no key concepts chapter. Each concept is shown
in the chapter that introduces it (`references/concepts.md`). A map of real places, as for Fiction,
goes in the Key moments of the chapter whose story or argument moves across them.

### Chapter recipe: five sections

Every chapter uses `sections`, with exactly these titles in this order (`npm run validate` checks
them; the first chapter has no "Before this chapter"):

| Section | Screens | Content and limits |
|---|---|---|
| **Before this chapter** | `list` "Before this chapter" | The frame, then the recent past: one row per finished part (name: the part's label and title, "Part I · Human Networks", or "Prologue"), then one row per earlier chapter of this part (name: "Chapter 3"). Text ≤ 18 words, what happened there, as a cause (True story), the point it established (Ideas), or what it taught (How-to). ≤ 8 rows; the last row is the chapter just before |
| **Recap** | `text` "Recap" | The chapter retold as causes, two short paragraphs, ≤ 120 words, at most six names, each with a role. For the PDF, a fuller `text` "Recap" (200–400 words) marked `only: "pdf"`, with the short one marked `only: "app"` |
| **In short** | `points` "In short" | 2–3 bullets of the chapter's main events (True story), claims (Ideas) or advice (How-to) and must-carry facts (title ≤ 6 words, text ≤ 25 words), then a last item titled "Takeaway" (one sentence ≤ 20 words). The PDF may add `points` "All key points" (`only: "pdf"`) |
| **Key moments** | diagrams only | True story and How-to: see below. Ideas: the chapter's structure, drawn (`references/visuals.md`, Key moments): first a `mindmap` "The chapter at a glance" (the outline: the chapter's claims and concepts in its order, with the book's examples and the concepts that serve each under it), then the argument as a `flow` "The argument" (start = the chapter's question; each step follows from the one before; key = its conclusion), then one diagram for each group of relations that passes the usefulness test, in the chapter's order. No set number of diagrams. No text, points, list or quiz screens. PDF-only diagrams may add detail |
| **Where it stands** | `points` "Where it stands" + `list` "Still open" | True story: the four Fiction items (below). How-to: its own four items (below). Ideas: The question · Established so far · This chapter adds · Where it stops; each ≤ 25 words, from the ledger. Then 1–3 questions the book has raised and not answered yet, or what it says a later chapter will show; ≤ 16 words each. In the last chapter, "Still open" lists the questions the book leaves open, or is left out |

No quiz and no "Terms" list: in Ideas and How-to, concepts live in the mind map and the diagrams of their groups,
definitions in a branch note or a chart's labels. Every must-carry item (`SKILL.md` step 5) appears in In short,
the Recap or a Key moments diagram; the blind recall test checks it.

### True story

**Books:** memoir, biography, diary, narrative history, reportage. The reader comes back for what
happened and to whom, so Key moments and "Where it stands" follow Fiction. The rest is the table
above.

| Part | Content and limits |
|---|---|
| Key moments, first | `scenes` "Who is where": the chapter's scenes in book order, with the limits and rules of Fiction. A chapter that covers years in summary, with no scenes to tell apart, opens with a `timeline` instead, using only the times the book gives. `npm run validate` asks for one of the two |
| Key moments, second | `network` "Relations now", when the chapter brings people in or changes how they relate: centre the main person, link labels ≤ 4 words, as known at the end of the chapter. When nothing changes, another diagram that passes the usefulness test |
| Key moments, more | a map when people move between real places; a `flow` of causes; a diagram of an idea the author explains (`references/visuals.md`) |
| Where it stands | **When and where** · **Who is there** · **What they want** · **What just happened**; each ≤ 25 words, from the ledger. Example (*Educated*): "What they want: Tara, the narrator, wants to go to college, but her father distrusts schools." |
| Still open | 1–3 stakes the people face, ≤ 16 words each, with no hint of what happens, even when history is well known |

- **The narrator.** In a memoir, call the narrator by name with the
  role "the narrator" at the first mention, not "the author".
- **Real people.** State a feeling, motive or accusation only as the book gives it, and attribute
  what the author judges or remembers ("Westover recalls") (`references/content-rules.md`).
- **Spoilers.** A true story has them too: roles say only what the book has shown by then.
- **Reflection.** When the author stops the story to make a point, the point is a claim: put it in
  In short, or in a diagram when it has links.

### Ideas

**Books:** science, history with a thesis, economics, philosophy, essays. The
reader comes back for the claims, so Key moments draws the argument and "Where it stands" gives its
state. The table above is the whole recipe.

### How-to

**Books:** self-help, methods, practical skills. The reader comes back for what to do and when, so
Key moments draws the method and "Where it stands" ends with something to try. The rest is the
table above.

| Part | Content and limits |
|---|---|
| Key moments, first | "The steps": a `flow` from the problem the chapter solves (`start`), through its steps in order, to the result (`key`); or a `cycle` when the method repeats (cue, routine, reward). `npm run validate` asks for one of the two. Steps that are separate rules with no order: one flow group per rule, with its example |
| Key moments, second | "When to use it": `branches` from a situation to the advice for it, when the book gives conditions. When it gives none, another diagram that passes the usefulness test |
| Key moments, more | `compare` the usual way with the book's way, with the reason as a row; a `mindmap` of the chapter's rules and the book's examples; a `flow` of why the method works (`references/visuals.md`) |
| Where it stands | **The goal** (what the book will help the reader do, in the same words in every chapter) · **Steps so far** (one short clause per earlier part, then the earlier chapters of this part) · **This chapter adds** (its advice, with the because or so) · **What to try** (one action the chapter itself recommends); each ≤ 25 words, from the ledger. Example (*Atomic Habits*): "What to try: Attach a new habit to one you already have." |
| Still open | 1–3 problems the method has not solved yet, or what the book says a later chapter will teach; ≤ 16 words each |

- **The book's advice only.** Every step, condition and action has an anchor. Add no tip, warning
  or exercise of the guide's own, and keep the limits the book states ("only when the task is
  small").
- **Whose advice.** Say who recommends it where it could read as a fact ("Clear advises"),
  above all on health, money and law.
- **A chapter that only explains or motivates** still shows its reasoning as a flow, and "What to
  try" gives the question or exercise the chapter ends on. When the chapter asks for nothing yet,
  say so: "Nothing yet: the first step comes in the chapters on method."

## Limits the validator applies

`npm run validate` reports any app screen over these limits (PDF-only blocks: the second number).
They come from `src/model/lint.ts`; a recipe above may be stricter.

| Block | App · PDF-only |
|---|---|
| Labels | ≤ 5 words, sentence case, no full stop |
| summary | text 50 · 80 words; takeaway 22 · 30 |
| points | 4 · 10 items; title 6 words; text 30 · 45 |
| steps | 6 · 10 steps; 18 · 28 words each |
| list | 8 · 30 rows; name 6 words; text 18 · 30 |
| quiz | 3 · 6 questions; question 24 · 30; answer 30 · 40 |
| text | 120 · 450 words in all |
| scenes | 8 · 12 people; 8 · 12 scenes; text 35 words, one {when} and one [where] at most, at least one |
| network | 10 · 16 ring nodes; 10 · 18 links; names 4 words and 22 characters; link labels 4 words |
| threads | 8 · 10 threads; names 3 words; text 15 words |
| timeline | 6 · 12 items; text 22 · 35 words |
| flow | 3 groups; 4 · 6 items of 7 words |
| compare | 5 · 8 rows; cells 10 words |
| matrix | 4 · 6 columns; 6 · 10 rows |
| cycle | 3–6 nodes; titles 4 words; notes 6 words |
| branches | 2–4 options; titles 5 words; notes 8 words |
| layers | 2–5 rings; titles 3 words; notes 5 words |
| bars | 8 · 16 bars; real numbers only |
| mindmap | 6 · 8 branches; titles 4 words; notes 5 words; 3 · 4 leaves of 5 words; centre 8 words |
| xy | 8 · 12 points; labels 4 words; notes 4 words; axis names 4 words; axis ends 3 words; quadrant names 3 words; 3 · 5 arrows, labels 3 words |
| True story, Ideas, How-to | the five sections in order; Key moments: diagrams only, at least two on the phone, and in a True story a `scenes` chart or a `timeline`, in How-to a `flow` or a `cycle`; In short ends with "Takeaway" |
| Where it stands | `points`, exactly the four titles of the type, in order; the chapter's last screen or the one before "Still open" |
| Still open | `list`, 1–3 rows; the chapter's last screen |
| any prose | no "and then", no sentence or item that starts with "Then" (timeline times and `{when}` marks excepted) |
