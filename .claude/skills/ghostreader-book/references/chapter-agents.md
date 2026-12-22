# Chapter agents

Every request sends the whole conversation again. A session that holds the book pays for the book
at each small edit. So the main session keeps the plan and the status only, and each chapter gets
its own agents: one reads and writes it, a fresh one checks it.

| Who | Reads | Writes |
|---|---|---|
| Main session | `toc.json`, the plan, the agents' short reports, the scripts' results | `plan.md`, `progress.md`, the book file's frame |
| Chapter agent (one per chapter) | the rules (`rules.py chapter`), its chapter's text (as often as the effort says), the plan, the ledger, the concept inventory, the chapter before it in the guide | its fact sheet, its ledger section, its concepts, its screens |
| Checker (a fresh one per chapter) | the chapter's text, fact sheet, ledger and screens | `checks/<chapter-id>.md` |

The main session never opens a chapter's text, a full fact sheet or the whole book file. When it
needs a detail, it searches for that line or asks the chapter's agent.

- **Same model** for every agent as for the main session. **Thinking:** the chapter agent gets the
  level of the effort line in `plan.md` (the agent's effort setting), never above the session's; the
  checker always gets the session's. A small checker misses real faults.
- **One chapter at a time, in the book's order.** A chapter needs the final ledger and concept
  names of the chapters before it. Start the next one only when this one is checked and fixed.
- **Summaries mode** (no book file): give the agent the summaries of its chapter in place of the
  source files, and leave out `facts` and `names`, which need the book's text.
- **No agents available:** do the same steps in the main session, chapter by chapter.

## Files that carry the book between agents

All in `work/<guide>/`. They keep names, concepts and the argument the same from chapter to chapter.

- `plan.md` (main session, step 4): the type; the effort line (`references/effort.md`); the book's question or goal, word for word; the
  parts and chapters with their ids and source files; for Fiction, the point of each part (also in
  `styles.json`, with the book's question); the cast with one role each; the limit; the
  `--split` pattern when one was used.
- `concepts.md` (each chapter agent adds to it): the concept inventory, with the exact name, the
  chapter that introduces it, its weight, and for a core concept the chart kind and labels that
  show it.
- `ledger.md` (each chapter agent adds its section).
- `progress.md` (main session): one line per chapter: `ch3 · written · checked · fixed`.

## The loop, for each chapter

1. **Write.** Start the chapter agent with this prompt:

   > Write chapter `<id>` of the guide `<guide>` (type `<type>`). Work in the repository root.
   > First run `python3 -I .claude/skills/ghostreader-book/scripts/rules.py chapter --type <type>
   > --out work/<guide>/rules-chapter.md` and read that file in full: its rules apply.
   > Then read `work/<guide>/plan.md`, `concepts.md` and `ledger.md`, and, unless this is the first
   > chapter, `check_guide.py text <guide> --only <previous id>`.
   > Your source files: `<NNN, …>`. Read them in full, as often as the effort line in
   > `plan.md` says ("Read twice"; for one read, "How to apply the settings"). Open no other
   > chapter's text. Do steps 5 and 6 for this chapter only: the fact sheet, its ledger section,
   > its new concepts in `concepts.md`, and its screens in `<book file>`. Use the names in
   > `concepts.md` and the roles in `plan.md` exactly. Change no other chapter; if an earlier one
   > looks wrong, report it. (Fiction: also its entry in `styles.json`; then
   > run `build_styles.py`, because `validate` needs all four files.)
   > Run `check_guide.py facts <guide> --only <id>` (with `--max-diagrams <N>` when the effort
   > line has a limit), `check_guide.py names <guide> --only <id>`,
   > `npm run validate` and `npm run check:screens -- <file id>`. Collect all the problems, fix
   > them in one edit, and run them again until this chapter is clean.
   > Report in ten lines at most: what is done, the number of screens and diagrams, new core
   > concepts, doubts. Do not paste the text or the screens.

2. **Check.** Start a fresh agent, never the writer, with this prompt:

   > Check chapter `<id>` of the guide `<guide>`. Run `python3 -I
   > .claude/skills/ghostreader-book/scripts/rules.py check --type <type>` and follow it.
   > Read only: the effort line of `work/<guide>/plan.md`, the source files `<NNN, …>`, `work/<guide>/facts/<id>.md`, `work/<guide>/ledger.md`
   > and `check_guide.py text <guide> --only <id>` (Fiction: once per `--style`).
   > Check every claim, link and must-carry item; skip none. Change nothing in the guide. Write
   > each fault with its screen, the paragraph and the correction to
   > `work/<guide>/checks/<id>.md`. Report the counts only: claims, unsupported, inferred, must-carry
   > items missing, relations missing.

3. **Fix.** Send the chapter agent the path of the report: "Fix every fault in it, in one edit; fix
   the fact sheet, the ledger and the concepts too; run the checks again." It still has the text.
   If it is gone, start a new one with the write prompt and the report's path.
4. **Record.** Add the line to `progress.md`, commit the book file, start the next chapter.

## Stop and continue

Stop only after step 4 of a chapter. Then nothing is lost and a new session needs only the files.

- **To stop:** make a zip of `plan.md`, `concepts.md`, `ledger.md`, `progress.md`, `names-ok.txt`,
  `styles.json`, `facts/` and `checks/`, and give it to the user: `work/` is lost with a cloud
  container. Never commit it. Leave out the book file and `source/`.
- **To continue, use a new session**, not the old one: after about an hour the old conversation is
  no longer cached, and its first request pays for all of it again. The user gives the zip and the
  same book file. Extract the book again (with the same `--split`), run `check_guide.py facts
  <guide>` to see that the anchors still fit, read `plan.md` and `progress.md`, and go on with the
  first chapter that is not fixed.
