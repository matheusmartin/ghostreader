# The resume rule

The app's main job is to help a reader **go back to a book after a long pause**: remember what
happened or what was argued, remember the concepts, and continue with the same line of thought. Every
guide is one file, and every chapter has the same five sections (`references/guides.md`). This page
says what the reader needs at the chapter's end, and the research behind the sections.

## The resume rule: open the last chapter you read

After a pause, the reader opens **the last chapter they read** and swipes through it: first the
frame ("Before this chapter"), then the Recap, the main points and the diagrams, and **the chapter
ends with the state of play** just before they go back to the book. Every screen of a chapter holds only that chapter and the
chapters before it, so nothing tells the reader about a chapter they have not read.

Every written chapter ends with these two screens (`npm run validate` checks them):

| Screen | Content |
|---|---|
| `points` "Where it stands" | Exactly four items, with these titles in this order (the validator checks them). Fiction and True story: **When and where** (story time and place at the chapter's end) · **Who is there** (the people present at the end, each with a role: "Mr Collins, the cousin who will inherit Longbourn") · **What they want** (goals the book states, as known now) · **What just happened** (the chapter's last turn, as cause and effect). Ideas: **The question** (the book's question, in the same words in every chapter) · **Established so far** (one short clause per earlier part, then the earlier chapters of this part) · **This chapter adds** (the chapter's claim, with its because or so) · **Where it stops** (the chapter's last step, or the bridge the author gives to what comes next). How-to: **The goal** · **Steps so far** · **This chapter adds** · **What to try** (`references/guides.md`, How-to). Each text ≤ 25 words |
| `list` "Still open" | 1–3 rows: questions the book itself has raised by the end of this chapter and not yet answered. `name` ≤ 5 words, `text` the question ≤ 16 words. Fiction and True story: the stakes the people face ("Will Jane see Bingley again?"), never a hint of what happens. Ideas and How-to: open questions, and what the author says a later chapter will show ("Can computer networks correct their own errors?"). Leave the screen out only when nothing is open (often the last chapter) |

Both screens show in the app and in the PDF (no `only`) and stand after the PDF-only blocks, so
they are the chapter's last block in the PDF too. They come from the ledger (`references/writing-steps.md` step 5):
the state of each person or of the argument at the chapter's end, with anchors.

## Research basis

| Section or screen | In one line | Research it rests on |
|---|---|---|
| **Before this chapter, Recap** | The story or the argument so far, in short | Reading a summary of the main points kept them as well as reading the full text, at tests from 20 minutes to 6–12 months (Reder and Anderson 1980); spoiler-free recaps to the reading position (Kindle "Story So Far", 2026) |
| **In short** | The main points, before the detail | Readers preferred a hierarchy of summaries to a flat one and learned about as much (Christensen et al. 2014: a preference, not a memory gain); headings and summaries help readers keep the structure of a text the author signals (Lorch and Lorch) |
| **Key moments** | Each group of relations as a diagram | Words with pictures beat words alone, in short lessons tested soon after (Mayer, multimedia principle); studying concept maps helps a little more than studying text (Nesbit and Adesope 2006, g ≈ 0.37, mostly science content) |
| **Where it stands** | The state of play at the chapter's end | Readers link events by time, place, protagonist, cause and goal (event-indexing model: Zwaan et al. 1995, Zwaan and Radvansky 1998); after an interruption, restating the last lines read (Glanzer et al. 1984) or the topic (Lorch 1993) speeds reading again, so give both the frame and the last step; names fade before roles (Stanhope et al. 1993), so every name has a role; events on the causal chain are remembered best (Trabasso and van den Broek 1985) |
| **Still open** | The questions the book has raised and not answered yet | An unfinished task draws people back to it (Ovsiankina effect, supported; the Zeigarnik memory effect is not: Ghibellini and Meier 2025, meta-analysis); after an interruption, a preview of what comes next helped comprehension more than a review (Srivastava et al. 2021) |

No study has tested book recaps after a pause of days or months: the evidence comes from short
interruptions, studies of how memory for texts fades, and learning science. Fresh evidence goes
here only after the source is checked.
