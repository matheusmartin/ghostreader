# Ghostreader

You stop reading a book for some weeks. When you open it again, you do not remember who did what, or
what the author has shown so far. Ghostreader has a **guide** for the book. Open the last chapter you
read, swipe through it, and continue the book.

- **It follows the book.** A guide has the book's own parts and chapters, in the book's order.
- **It has no spoilers.** No screen tells you what happens after its chapter.
- **It has only the book's content.** A guide has no opinions, no quotations and nothing from other sources.
- **It keeps no personal data.** The app does not record what you read. It stores one setting on your
  device: the theme.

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

## How it does it

```mermaid
flowchart LR
    A["Book file<br/>EPUB, PDF, text"] --> B["ghostreader-book skill<br/>in Claude Code"]
    B --> C["Guide<br/>src/books/&lt;id&gt;.json"]
    C --> D["App<br/>swipe screens"]
    C --> E["PDF<br/>A4 pages"]
```

1. **Claude writes the guide.** A Claude Code skill reads the book file, writes each chapter, and checks
   every claim against the book's text.
2. **The guide is data.** It is a JSON file with text and chart data. It has no page design.
3. **The app draws the screens** from that file. The same file also makes the PDF.
4. **The app needs only its files.** It has no server, no account and no AI at reading time.

## Use the app

### Open a book and move

<table>
  <tr>
    <th width="50%" align="center">Tap a book, then swipe up</th>
    <th width="50%" align="center">Swipe up: next screen</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/open.webp" width="240" alt="A tap on Nexus by Yuval Noah Harari in the library opens its cover; a swipe up goes to the Prologue"></td>
    <td width="50%" align="center"><img src="docs/images/screen.webp" width="240" alt="Three swipes up, through a mind map, an argument and an x/y chart"></td>
  </tr>
  <tr>
    <th width="50%" align="center">Swipe left: next chapter</th>
    <th width="50%" align="center">Hold a finger still: menu</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/chapter.webp" width="240" alt="Three swipes left, from Chapter 4 to Chapter 7"></td>
    <td width="50%" align="center"><img src="docs/images/menu.webp" width="240" alt="A long press opens the menu; a tap in the contents goes to Key moments in Chapter 2"></td>
  </tr>
</table>

Swipe down or right to go back. On a computer, use the arrow keys or the mouse wheel, and press Esc for
the menu.

To install the app, use your browser: **Install app** in Chrome's menu, or **Share**, then **Add to Home
Screen** in Safari on an iPhone or iPad.

### Get a chapter back

<table>
  <tr>
    <th width="50%" align="center">1. The sections</th>
    <th width="50%" align="center">2. Before this chapter</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/opener.png" width="240" alt="The first screen of Chapter 5, with its five sections"></td>
    <td width="50%" align="center"><img src="docs/images/before.png" width="240" alt="One line for each earlier chapter"></td>
  </tr>
  <tr>
    <th width="50%" align="center">3. Recap</th>
    <th width="50%" align="center">4. In short</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/recap.png" width="240" alt="The chapter in two paragraphs"></td>
    <td width="50%" align="center"><img src="docs/images/in-short.png" width="240" alt="Three main points and the takeaway"></td>
  </tr>
  <tr>
    <th width="50%" align="center">5. Key moments</th>
    <th width="50%" align="center">6. Where it stands</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/mind-map.png" width="240" alt="A mind map of the chapter, the first of its diagrams"></td>
    <td width="50%" align="center"><img src="docs/images/where-it-stands.png" width="240" alt="The question, established so far, this chapter adds, where it stops"></td>
  </tr>
</table>

### See the ideas as diagrams

<table>
  <tr>
    <th width="50%" align="center">Timeline</th>
    <th width="50%" align="center">Comparison</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/timeline.png" width="240" alt="A timeline from the Stone Age to 1960"></td>
    <td width="50%" align="center"><img src="docs/images/compare.png" width="240" alt="Chernobyl and Three Mile Island compared, row by row"></td>
  </tr>
  <tr>
    <th width="50%" align="center">Loop</th>
    <th width="50%" align="center">Matrix</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/cycle.png" width="240" alt="A loop of four steps: outrage promoted, YouTubers rewarded, more extreme videos, more engagement"></td>
    <td width="50%" align="center"><img src="docs/images/matrix.png" width="240" alt="Six examples in a table of three kinds of reality"></td>
  </tr>
  <tr>
    <th width="50%" align="center">Choices</th>
    <th width="50%" align="center">Numbers</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/branches.png" width="240" alt="Three ways to tell a founding story"></td>
    <td width="50%" align="center"><img src="docs/images/bars.png" width="240" alt="A bar chart of child survival, from Goethe's family to Germany in 2020"></td>
  </tr>
</table>

### Follow a story

<table>
  <tr>
    <th width="50%" align="center">Who is where</th>
    <th width="50%" align="center">What happens</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/scenes.png" width="240" alt="Chapter 14 of Plexus: one line for each person; the lines meet in a numbered band when the people share a scene"></td>
    <td width="50%" align="center"><img src="docs/images/what-happens.png" width="240" alt="The text of the next scenes, with the same numbers as the bands"></td>
  </tr>
  <tr>
    <th width="50%" align="center">Relations now</th>
    <th width="50%" align="center">Places on a map</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/relations.png" width="240" alt="Henry in the centre, with labelled links to the people round him; an arrow from Mr Rawlins says Feeds the writer"></td>
    <td width="50%" align="center"><img src="docs/images/story-map.png" width="240" alt="A map of the American East Coast with seven numbered places, from Asheville to New York"></td>
  </tr>
</table>

### Choose the colours and download the PDF

<table>
  <tr>
    <th width="50%" align="center">Choose one of 156 themes</th>
    <th width="50%" align="center">The PDF has the same colours</th>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/theme.webp" width="240" alt="The theme screen scrolls through the colours; a tap on Nord, then on Use this theme, changes the app"></td>
    <td width="50%" align="center"><img src="docs/images/pdf.png" width="240" alt="Two pages of the Nexus PDF, each in another theme: the cover with the contents, and the first page of Chapter 1"></td>
  </tr>
</table>

Both are in the menu. For the PDF, open a book first, then tap **Download PDF** in the menu. For a light
page to print, pick a light theme first.

The pictures of a story show *Plexus* by Henry Miller. The others show *Nexus* by Yuval Noah Harari.

## Add a book

You do not write a guide by hand. The **ghostreader-book** skill in this repository writes it for you.

### What you need

- **The book file**: EPUB, PDF, TXT, Markdown or HTML. The skill does not work from a title only. It
  cannot read a DRM-protected EPUB or a scanned PDF.
- **Claude Code**, opened in your copy of this repository.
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

4. **Add it to the library.** Merge the new file in `src/books/` into `main`.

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

**Copyright.** The repository is public. A guide uses its own words. The book file and its
text stay in `work/`, which git ignores. Never commit them.
