# Ghostreader

Ghostreader brings a book back to you after a pause. It shows each chapter as a short series of
screens: a recap, the main points and diagrams. You swipe through them, then you go back to the book.

**[Open the app](https://matheusmartin.github.io/ghostreader/)** · works on a phone, a tablet and a
computer, and offline

<p align="center">
  <img src="docs/images/reading.gif" width="300" alt="Swiping up through Chapter 5 of the Nexus guide, swiping left to Chapter 6, then holding a finger still to open the menu">
</p>

- [Overview](#overview)
- [Use the app](#use-the-app)
- [Add a book](#add-a-book)
- [Documentation](#documentation)

## Overview

### What it does

You stop reading a book for some weeks. When you open it again, you do not remember who did what, or
what the author has shown so far. Ghostreader has a **guide** for the book. Open the last chapter you
read, swipe through it, and continue the book.

- **It follows the book.** A guide has the book's own parts and chapters, in the book's order.
- **It has no spoilers.** No screen tells you what happens after its chapter.
- **It has only the book's content.** A guide has no opinions, no quotations and nothing from other sources.
- **It keeps no personal data.** The app does not record what you read. It stores three settings on your
  device: the theme, the style, and whether you saw the gesture hint.

Each book has one of four types. The type is what you come back to the book for:

| Type | You come back for | Example |
|---|---|---|
| **Fiction** | What happened, in an invented story | *Pride and Prejudice* |
| **True story** | What happened, and to whom | *Long Walk to Freedom* |
| **Ideas** | What the author claims, and why | *Sapiens* |
| **How-to** | What to do, and when | *Atomic Habits* |

The books in this table are examples of the types. The library has one book now: *Nexus* by Yuval Noah
Harari, an Ideas guide to every chapter.

### How it does it

```mermaid
flowchart LR
    A["Book file<br/>EPUB, PDF, text"] --> B["ghostreader-book skill<br/>in Claude Code"]
    B --> C["Guide<br/>src/books/&lt;id&gt;.json"]
    C --> D["App<br/>swipe screens"]
    C --> E["PDF<br/>A4 pages"]
```

1. **Claude writes the guide.** A Claude Code skill reads the book file, writes each chapter, and checks
   every claim against the book's text.
2. **The guide is data.** It is a JSON file with text and chart data. It has no page design. (A Fiction
   guide is four files, one for each style.)
3. **The app draws the screens** from that file. The same file also makes the PDF.
4. **GitHub Pages publishes the app.** It is a static site: it has no server, no account and no AI at
   reading time.

## Use the app

### 1. Open a book

The library shows every book. Tap **Read** to open one at its cover. The cover has a map of the book's
parts and chapters.

| Library | Cover | Start of a chapter |
|:---:|:---:|:---:|
| <img src="docs/images/library.png" width="240" alt="The library with one book, Nexus, and its Read and Download PDF buttons"> | <img src="docs/images/cover.png" width="240" alt="The cover of the Nexus guide, with the book map below it"> | <img src="docs/images/opener.png" width="240" alt="The first screen of Chapter 5, with its five sections"> |

### 2. Move with your finger

| Gesture | Keyboard | Move |
|---|---|---|
| Swipe up / down | ↓ ↑, Space, Page Down / Up | Next / previous screen |
| Swipe left / right | → ← | Next / previous chapter |
| Hold still, anywhere (0.6 s) | Esc | Menu |

A mouse wheel or a trackpad also moves the screens. The strip at the top shows your place: one segment
for each chapter. Below it are the chapter, the section and the screen number, for example 5/20.

### 3. Get the chapter back

A True story, Ideas or How-to chapter has the same five sections each time. These are from Chapter 5 of
*Nexus*:

| Before this chapter | Recap | In short |
|:---:|:---:|:---:|
| <img src="docs/images/before.png" width="240" alt="Before this chapter: one line for each earlier chapter"> | <img src="docs/images/recap.png" width="240" alt="Recap: the chapter in two paragraphs"> | <img src="docs/images/in-short.png" width="240" alt="In short: three main points and the takeaway"> |
| The earlier chapters, one line each | The chapter in short prose | The main points and the takeaway |

**Key moments** shows the chapter as diagrams. The type of diagram depends on the idea:

| A mind map | A timeline | A comparison |
|:---:|:---:|:---:|
| <img src="docs/images/mind-map.png" width="240" alt="A mind map of the chapter's concepts and examples"> | <img src="docs/images/timeline.png" width="240" alt="A timeline from the Stone Age to 1960"> | <img src="docs/images/compare.png" width="240" alt="Chernobyl and Three Mile Island compared, row by row"> |

**Where it stands** ends the chapter. It tells you what the book has established so far and which
questions are still open. Then go back to the book.

<p align="center">
  <img src="docs/images/where-it-stands.png" width="240" alt="Where it stands: the question, established so far, this chapter adds, where it stops">
</p>

**Fiction** works differently. Each novel comes in four styles, and you choose one in the menu:

| Style | What you get |
|---|---|
| **Map** | Diagrams first: who is where, and how people relate |
| **Recap** | The story so far, in words |
| **Recall** | Questions first; tap to see the answer |
| **Layers** | One line, then three points, then the detail |

### 4. Use the menu

Hold a finger still on any screen. The menu has the contents, the theme, full screen, **Share this
screen** (a link that opens the same screen) and the PDF.

There are 156 themes. Before you choose one, the app uses Paper, or Dusk if your device is in dark mode.

| Menu | Themes | One theme: Dusk |
|:---:|:---:|:---:|
| <img src="docs/images/menu.png" width="240" alt="The menu of a book: actions, theme and contents"> | <img src="docs/images/themes.png" width="240" alt="The theme screen, with a colour strip and small sample pages"> | <img src="docs/images/theme-dusk.png" width="240" alt="The argument of Chapter 5 in the Dusk theme"> |

### 5. Print it, or read it offline

**Download PDF** gives you the guide on A4 pages. The PDF can have more detail than the screens, for
example a longer recap.

<p align="center">
  <img src="docs/images/pdf.png" width="760" alt="Three pages of the Nexus PDF: the cover with the contents, and two pages of Chapter 1">
</p>

To use the app offline and in full screen, install it: use **Install app** in the menu, or your browser's
"Add to Home Screen". The app and every guide then work without a connection. A PDF works offline after
you download it one time.

## Add a book

You do not write a guide by hand. The **ghostreader-book** skill in this repository writes it for you.

### What you need

- **The book file**: EPUB, PDF, TXT, Markdown or HTML. The skill does not work from a title only. It
  cannot read a DRM-protected EPUB or a scanned PDF.
- **[Claude Code](https://code.claude.com/docs)**, opened in your copy of this repository.
- On your own computer: Node 22.13 or later with `npm install` done, and Python 3.9 or later. PDF books
  also need `poppler-utils` or `pypdf`.

### Steps

1. **Start the skill.** Attach the book file, or give its path, and write what you want:

   ```
   Add this book, standard.
   ```

   The title, the author, the edition and the chapters come from the file. The skill tells you in one line
   what it found, and starts.

2. **Let it work.** For each chapter, one agent reads and writes, and a second agent checks every claim
   against the text. At the end, the skill checks the whole guide. A long book takes many tokens, so test
   one chapter first if you are not sure:

   ```
   Add this book, standard. Do Chapter 1 only, then stop and show me.
   ```

3. **Look at the result.** Run the app and open the new book:

   ```bash
   npm run dev
   ```

4. **Publish it.** Merge the new files in `src/books/` into `main`. GitHub then builds the app and the
   PDF, and publishes them ([one-time setup](docs/development.md#deploy)).

### Choose the detail and the cost

| Effort | Use it for | Diagrams in a chapter |
|---|---|---|
| `light` | A book you want to recall in outline | 3 at most |
| `standard` | Most books | 6 at most |
| `full` (default) | A book whose argument or plot you need in detail | No limit |

Every level checks every claim. You can change one setting, for example "Add this book, light with 5
diagrams."

### More prompts

| You want to | Write |
|---|---|
| Set the type yourself | "Add this book as How-to, standard." |
| Write one chapter again | "Write Chapter 5 of Nexus again, with 6 diagrams at most." (attach the book) |
| Stop a long job | "Stop after this chapter." The skill gives you a zip of its notes |
| Continue it in a new session | "Continue Sapiens." (attach the zip and the same book) |

All the prompts:
[example-prompts.md](.claude/skills/ghostreader-book/references/example-prompts.md). How the skill
works: [SKILL.md](.claude/skills/ghostreader-book/SKILL.md).

**Copyright.** The repository and the site are public. A guide uses its own words. The book file and its
text stay in `work/`, which git ignores. Never commit them.

## Documentation

| Read this | To |
|---|---|
| [docs/development.md](docs/development.md) | Run, test, change and deploy the app |
| [docs/content-format.md](docs/content-format.md) | Know the format of a guide file: types, screens and charts |
| [docs/design.md](docs/design.md) | Know the colour rules and the themes, or add a theme |
| [The skill](.claude/skills/ghostreader-book/SKILL.md) | Know how a guide is written and checked |
