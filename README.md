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

The books in this table are examples of the types. The library has five books now, each with a guide to
every chapter: *Sexus*, *Plexus* and *Nexus* by Henry Miller (Fiction), and *Nexus* by Yuval Noah Harari and
*Christmas: A Biography* by Judith Flanders (Ideas).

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

### Open a book and move

| Tap a book, then swipe up | Swipe up: next screen | Swipe left: next chapter |
|:---:|:---:|:---:|
| <img src="docs/images/open.gif" width="240" alt="A tap on Nexus by Yuval Noah Harari in the library opens its cover; a swipe up goes to the Prologue"> | <img src="docs/images/screen.gif" width="240" alt="Three swipes up, through a mind map, an argument and an x/y chart"> | <img src="docs/images/chapter.gif" width="240" alt="Three swipes left, from Chapter 4 to Chapter 7"> |

Swipe down or right to go back. On a computer, use the arrow keys or the mouse wheel.

### Get a chapter back

| 1. The sections | 2. Before this chapter | 3. Recap |
|:---:|:---:|:---:|
| <img src="docs/images/opener.png" width="240" alt="The first screen of Chapter 5, with its five sections"> | <img src="docs/images/before.png" width="240" alt="One line for each earlier chapter"> | <img src="docs/images/recap.png" width="240" alt="The chapter in two paragraphs"> |

| 4. In short | 5. Key moments | 6. Where it stands |
|:---:|:---:|:---:|
| <img src="docs/images/in-short.png" width="240" alt="Three main points and the takeaway"> | <img src="docs/images/mind-map.png" width="240" alt="A mind map of the chapter, the first of its diagrams"> | <img src="docs/images/where-it-stands.png" width="240" alt="The question, established so far, this chapter adds, where it stops"> |

### See the ideas as diagrams

| Timeline | Comparison | Loop |
|:---:|:---:|:---:|
| <img src="docs/images/timeline.png" width="240" alt="A timeline from the Stone Age to 1960"> | <img src="docs/images/compare.png" width="240" alt="Chernobyl and Three Mile Island compared, row by row"> | <img src="docs/images/cycle.png" width="240" alt="A loop of four steps: outrage promoted, YouTubers rewarded, more extreme videos, more engagement"> |

| Matrix | Choices | Numbers |
|:---:|:---:|:---:|
| <img src="docs/images/matrix.png" width="240" alt="Six examples in a table of three kinds of reality"> | <img src="docs/images/branches.png" width="240" alt="Three ways to tell a founding story"> | <img src="docs/images/bars.png" width="240" alt="A bar chart of child survival, from Goethe's family to Germany in 2020"> |

### Follow a story

| Who is where | What happens |
|:---:|:---:|
| <img src="docs/images/scenes.png" width="240" alt="Chapter 14 of Plexus: one line for each person; the lines meet in a numbered band when the people share a scene"> | <img src="docs/images/what-happens.png" width="240" alt="The text of the next scenes, with the same numbers as the bands"> |

| Relations now | Places on a map |
|:---:|:---:|
| <img src="docs/images/relations.png" width="240" alt="Henry in the centre, with labelled links to the people round him; an arrow from Mr Rawlins says Feeds the writer"> | <img src="docs/images/story-map.png" width="240" alt="A map of the American East Coast with seven numbered places, from Asheville to New York"> |

### Choose a style for a story

| Map: diagrams | Recap: words |
|:---:|:---:|
| <img src="docs/images/style-map.png" width="240" alt="The Map style: a diagram of what holds Henry back from writing"> | <img src="docs/images/style-recap.png" width="240" alt="The Recap style: the key moments of the chapter, one line or two each"> |

| Recall: questions | Layers: short, then detailed |
|:---:|:---:|
| <img src="docs/images/style-recall.png" width="240" alt="The Recall style: three questions; a tap shows the answer"> | <img src="docs/images/style-layers.png" width="240" alt="The Layers style: the chapter in three points, before the detail"> |

The same chapter in each style. You choose the style in the menu.

### Hold a finger still for the menu

| Go to any section | Choose one of 156 themes |
|:---:|:---:|
| <img src="docs/images/menu.gif" width="240" alt="A long press opens the menu; a tap in the contents goes to Key moments in Chapter 2"> | <img src="docs/images/theme.gif" width="240" alt="The theme screen scrolls through the colours; a tap on Nord, then on Use this theme, changes the app"> |

On a computer, press Esc. The menu also has full screen, **Install app** (for offline use) and **Share
this screen**.

### Download the PDF in your theme

<p align="center">
  <img src="docs/images/pdf.png" width="760" alt="Three pages of the Nexus PDF, each in another theme: the cover with the contents, and two pages of Chapter 1">
</p>

The PDF has the colours of the theme you use. For a light page to print, pick a light theme first.

The pictures of a story show *Plexus* by Henry Miller. The others show *Nexus* by Yuval Noah Harari.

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
| Write one chapter again | "Write Chapter 5 of Nexus by Harari again, with 6 diagrams at most." (attach the book) |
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
