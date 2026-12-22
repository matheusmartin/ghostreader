# Example prompts

Write in plain words, in any order. A prompt has up to four parts; only the book file is required:

```
<what to do>   <the book file>   <which chapters>    <settings>
Add            sapiens.epub                          standard, 4 diagrams at most
Update Nexus   nexus.epub        chapters 5 and 6    full
```

`/ghostreader-book` before the prompt starts the skill by name; without it, the task and the file
are enough. Attach the book file to the same message; name the book if you like, but the title and
the author come from the file.

## A new guide

| Prompt | What the skill does |
|---|---|
| "Add this book." + `educated.epub` | Title, author, edition and chapters from the file; True story; `full` |
| "Add Sapiens, light." + the file | Ideas; one read and at most 3 diagrams for each chapter; no PDF-only detail |
| "Add Atomic Habits as How-to, standard." + the file | The type is given, so it is not worked out from the book |
| "Add Emma. I am still reading it." + the file | Fiction, four files; no chapter gives away what comes after it |

## Your own settings

Attach the file, name a level, then what to change (`references/effort.md`):

| Prompt | Effort line in the plan |
|---|---|
| "Add Sapiens, standard, but one read." | `standard · reads 1 · diagrams ≤ 6 · PDF detail yes · thinking high · recall test end` |
| "Add Sapiens, light with 5 diagrams." | `light · reads 1 · diagrams ≤ 5 · PDF detail no · thinking medium · recall test end` |
| "Add Emma, full, without the PDF detail." | `full · reads 2 · diagrams no limit · PDF detail no · thinking the session's · recall test parts` |

## An existing guide

| Prompt | What the skill does |
|---|---|
| "Add chapters 7–12 to Emma." + the file | Writes those chapters at the guide's own effort; the others stay as they are |
| "Write Chapter 5 of Nexus again, with 6 diagrams at most." + the file | That chapter only; the ids stay, so links keep working |
| "Regenerate Nexus at standard." + the file | Every chapter again, at `standard` |

## Try, stop and continue

| Prompt | What the skill does |
|---|---|
| "Add Sapiens, standard. Do Chapter 1 only, then stop and show me." + the file | One chapter, checked; then it waits. A cheap way to judge a level before the whole book |
| "Stop after this chapter." | Finishes and checks the chapter, then gives a zip of the working notes |
| "Continue Sapiens." + the zip + the same file, in a new session | Goes on with the first chapter that is not finished |

## A full prompt

```
Add this book to Ghostreader.
File:    thinking-fast-and-slow.epub (attached)
Type:    Ideas
Effort:  standard, 5 diagrams at most
```

## Prompts to avoid

| Prompt | Problem | Better |
|---|---|---|
| "Add Emma." with no file | The file is required, so the skill must ask | "Add Emma." + the file |
| "Add Emma up to Chapter 14." + the file | A guide covers the whole book | "Add Emma. Do chapters 1–14, then stop." + the file |
| "Add Sapiens and skip the checks to save cost." | The claim check always runs | "Add Sapiens, light." + the file |
| "Add Sapiens with what critics say about it." | A guide holds the book's content only | "Add Sapiens." + the file |
| "What is Emma about?" | A question for the chat: it makes no guide | "Add Emma, light." + the file |
