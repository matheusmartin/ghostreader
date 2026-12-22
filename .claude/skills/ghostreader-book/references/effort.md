# Effort levels

`Effort` says how much work each chapter gets. It changes the detail of the guide and its cost, not
its accuracy: every claim is checked at every level. The default is `full`.

| Setting | `light` | `standard` | `full` |
|---|---|---|---|
| **Use it for** | a book you want to recall in outline | most books | a book whose argument or plot you must get back in detail |
| **Reads** of each chapter | 1 | 2 | 2 |
| **Diagrams** in a chapter, at most (app and PDF together) | 3 | 6 | no limit: each group that passes the usefulness test |
| **PDF detail** (PDF-only blocks) | no | yes | yes |
| **Thinking** of the chapter agent | medium | high | the session's |
| **Recall test** | at the end | at the end | at the end of each part and at the end |
| **Cost** against `full` (estimate, not measured) | about 25–40% less | about 15–25% less | – |
| **What you can lose** | links the author never states; detail in the PDF; most secondary diagrams | secondary diagrams | nothing |

**The same at every level:** anchors for every fact; 5–8 must-carry facts a chapter; the ledger and
the concept inventory; the fresh check of every claim, link and must-carry fact; `names`, `validate`
and `check:screens`; the recall pass mark (80%, no chapter under 60%). The user can add to these,
never take them away: without the claim check, false links reach the reader.

**One setting changed.** The user can take a level and change a setting: "standard, but one read",
"light with 5 diagrams". Reads: 1 or 2. Diagrams: 2 or more (the validator needs two). PDF detail:
yes or no. Thinking: `low` to `max`. Recall test: `parts` or `end`.

## How to apply the settings

The main session writes them in `plan.md`, one line, and everyone follows that line:

```
Effort: standard · reads 2 · diagrams ≤ 6 · PDF detail yes · thinking high · recall test end
```

Where another rule of the skill says "twice", "no set number of diagrams" or asks for a PDF-only
block, this line wins.

- **Reads 1.** Read the chapter in full, once, and slowly. After each section, before the next,
  write its claims, concepts and examples and also each passage's job and the relations. The fact
  sheet has the same sections as with two reads. Go back to a passage to settle a doubt.
- **A limit on diagrams.** The type's opening diagrams come first (Ideas: the mind map and the
  argument; True story: the scenes or timeline and the relations; How-to: the steps and when to use
  them; Fiction: the scenes, then "Relations now" where its recipe asks for it). Then draw the
  groups that carry the most must-carry facts and core concepts. A group left out goes into words
  (the Recap, In short, a key point) or a mind map leaf: a must-carry fact, a core concept or a
  main relation is never dropped. `check_guide.py facts --max-diagrams 6` reports a chapter over
  the limit.
- **PDF detail no.** Leave out every block marked `only: "pdf"`; the app's Recap then needs no
  `only` mark.
- **Thinking.** Start the chapter agent at that level, but never above the session's own. The checker
  always gets the session's level and model. When agents cannot be given a level, leave it out.
- **The checker** reports a relation as missing only when no screen shows it, in a diagram or in
  words.
- **In the book file:** `"source": { …, "effort": "standard" }`. Leave `effort` out when the guide's
  chapters were written at different levels.
