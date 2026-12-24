// The book format: what a content author (person or Claude) writes in
// src/books/<id>.json. A book file holds the book's own content only: no reader
// highlights, notes or other personal data. docs/content-format.md describes
// every field with examples; model/validate.js checks a file.
//
// Hierarchy:  Book → Part → Chapter → Section (optional) → Screen
//   Part     a part or volume of the book ("Part I · Human Networks"); a book
//            without parts has one.
//   Chapter  any unit of the book's table of contents: prologue, chapter,
//            epilogue, appendix. Only the book's own: a guide adds no overview
//            chapter of its own.
//   Section  an optional group of screens inside a chapter ("Key concepts",
//            "Test yourself").
//   Screen   one piece of information: what one swipe shows. In the PDF, one
//            block.
//
// The same file makes the app and the PDF. `only: "pdf"` marks detail for the
// PDF alone (a longer synopsis, the full cast); `only: "app"` marks a screen
// the PDF leaves out.

/**
 * What a reader comes back to the book for (docs/content-format.md, Book
 * types). fiction: an invented story · true-story: what happened, and to whom ·
 * ideas: what the author claims · how-to: what to do. Every type is one file,
 * with the same five sections per chapter.
 * @typedef {'fiction' | 'true-story' | 'ideas' | 'how-to'} BookType
 */
export const BOOK_TYPES = ['fiction', 'true-story', 'ideas', 'how-to'];

/**
 * The name of each type, as the reader sees it.
 * @type {Record<BookType, string>}
 */
export const TYPE_NAMES = {
  fiction: 'Fiction',
  'true-story': 'True story',
  ideas: 'Ideas',
  'how-to': 'How-to',
};

/**
 * Where a screen or section shows: in the app only, or in the PDF only.
 * Default: both.
 * @typedef {'app' | 'pdf'} Only
 */

/**
 * @typedef {object} Book
 * @property {1} format
 * @property {string} id
 * @property {BookType} type
 * @property {string} title
 * @property {string} [subtitle]
 * @property {string} author
 * @property {number} [year] Year of first publication.
 * @property {string} [edition] Edition line for the cover, only when it matters
 *     ("Portuguese translation, 2025").
 * @property {string} [upTo] Last chapter covered ("Chapter 6"), for guides that
 *     stop before the end of the book.
 * @property {boolean} [sample] Demo content: the library marks it as a sample.
 * @property {Source} [source] Where the content comes from. Not shown to the
 *     reader.
 * @property {Part[]} parts
 */

/**
 * @typedef {object} Source
 * @property {'book-file' | 'summaries'} kind "book-file": written from the book
 *     itself (EPUB, PDF, text); "summaries": from summaries of the book.
 * @property {string} [file] "EPUB", "PDF", "Project Gutenberg text"…
 * @property {string} [written] Date the guide was written or last regenerated
 *     (YYYY-MM-DD).
 * @property {string} [skill] Version of the ghostreader-book skill that wrote
 *     it.
 * @property {'light' | 'standard' | 'full'} [effort] The skill's effort level
 *     for the guide.
 */

/**
 * @typedef {object} Part
 * @property {string} id
 * @property {string} [label] The book's short name for the part: "Part I",
 *     "Volume Two". Leave out for a prologue or epilogue outside the parts.
 * @property {string} [title] Name the book gives the part: "Human Networks".
 * @property {Chapter[]} chapters
 */

/**
 * @typedef {object} Chapter
 * @property {string} id
 * @property {string} number "05", "P" (prologue), "E" (epilogue), "A1"
 *     (appendix)…
 * @property {string} title The real title; an untitled chapter is "Chapter 7".
 * @property {number} [length] Real length (words or pages), only to size the
 *     chip on the book map.
 * @property {boolean} [opener] Set to false to skip the automatic chapter
 *     opener screen.
 * @property {Screen[]} [screens] Use either `screens` (no sections) or
 *     `sections`. A chapter with neither is listed but not written yet.
 * @property {Section[]} [sections]
 */

/**
 * @typedef {object} Section
 * @property {string} [id]
 * @property {string} title
 * @property {Only} [only]
 * @property {Screen[]} screens
 */

/**
 * "Fiction · to Chapter 3": the book type and the limit.
 * @param {Book} b
 * @returns {string}
 */
export function guideLabel(b) {
  return [TYPE_NAMES[b.type], b.upTo ? `to ${b.upTo}` : '']
    .filter(Boolean)
    .join(' · ');
}

/**
 * @typedef {SummaryScreen | PointsScreen | StepsScreen | ListScreen |
 *     QuizScreen | TextScreen | ScenesScreen | ChartScreen | FigureScreen}
 *     Screen
 */

/** Every screen `type`. */
export const SCREEN_TYPES = [
  'summary',
  'points',
  'steps',
  'list',
  'quiz',
  'text',
  'scenes',
  'chart',
  'figure',
];

/**
 * The point first: In short, Thesis, Story so far, with an optional takeaway.
 * @typedef {object} SummaryScreen
 * @property {Only} [only]
 * @property {'summary'} type
 * @property {string} label
 * @property {string} text
 * @property {{ label: string; text: string }} [takeaway]
 */

/**
 * Named items: key concepts, key points, examples, who they are.
 * @typedef {object} PointsScreen
 * @property {Only} [only]
 * @property {'points'} type
 * @property {string} label
 * @property {'bar' | 'box'} [style]
 *   'bar' (default): accent bar on the left · 'box': white boxes, for examples.
 * @property {{ title: string; text: string; tag?: string }[]} items
 */

/**
 * Numbered steps: the logic, main claims. The last step is the conclusion.
 * @typedef {object} StepsScreen
 * @property {Only} [only]
 * @property {'steps'} type
 * @property {string} label
 * @property {string[]} steps
 */

/**
 * Rows of name and text: cast list, places, threads, how the parts connect.
 * @typedef {object} ListScreen
 * @property {Only} [only]
 * @property {'list'} type
 * @property {string} label
 * @property {{ name: string; text: string; meta?: string }[]} rows
 */

/**
 * Test yourself / Recall: the reader taps a question to see its answer.
 * @typedef {object} QuizScreen
 * @property {Only} [only]
 * @property {'quiz'} type
 * @property {string} label
 * @property {{ q: string; a: string }[]} questions
 */

/**
 * @typedef {object} TextScreen
 * @property {Only} [only]
 * @property {'text'} type
 * @property {string} [label]
 * @property {string[]} paragraphs
 */

/**
 * Fiction and True story: the scenes of a chapter and who is in each one, as a
 * storyline chart: the scenes go down, each person is a line, and the lines
 * meet in a band when people share a scene. The app shows the chart with a
 * number at each band, then the scenes as a numbered list; the PDF shows the
 * scene text next to each band. Scene text weaves in the time and the place:
 * "{That night} Maude waits in [the kitchen]."
 * @typedef {object} ScenesScreen
 * @property {Only} [only]
 * @property {'scenes'} type
 * @property {string} [label]
 * @property {{ name: string; tag?: string }[]} people The lines of the chart,
 *     left to right. Put people who meet next to each other. `tag`: "New".
 * @property {string[]} [focus] The people the chapter follows, 1–2 names from
 *     `people`: the first is drawn in ink (the main character), the second in
 *     the accent colour, the others grey. Default: the first two people.
 * @property {Scene[]} scenes
 */

/**
 * @typedef {object} Scene
 * @property {string} text One or two sentences with one {when} and one [where].
 * @property {string[]} with People in the scene.
 * @property {string[]} [off] People there only at a distance: by letter or
 *     phone, overheard, asleep. Never just talked about.
 * @property {boolean} [key] The turning point of the chapter (one scene).
 */

/**
 * Data chart: horizontal bars with real numbers. `focus` marks the bar in the
 * accent colour.
 * @typedef {object} BarsChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'bars'} chart
 * @property {{ label: string; value: number; focus?: boolean }[]} data
 */

/**
 * Two columns side by side, row by row; `key` is the conclusion under both.
 * @typedef {object} CompareChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'compare'} chart
 * @property {[string, string]} columns
 * @property {[string, string][]} rows
 * @property {string} [key]
 * @property {0 | 1} [negative] Which column is the negative side, drawn grey:
 *     0, 1, or omitted for none.
 */

/**
 * From a start, through groups of points, to a key conclusion: flows and
 * argument maps.
 * @typedef {object} FlowChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'flow'} chart
 * @property {string} [start]
 * @property {{ label?: string; items: string[] }[]} groups
 * @property {string} [key]
 */

/**
 * Events or stages in order, with the time the book gives. One `key`: the
 * turning point.
 * @typedef {object} TimelineChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'timeline'} chart
 * @property {{ when: string; title?: string; text: string; key?: boolean }[]}
 *     items
 */

/**
 * Who or what connects to whom: a cast map (Fiction, True story) or a concept
 * map (Ideas, How-to). `centre` (1–2 names) sits in the middle; the first one
 * is the key element. `nodes` sit on a ring around it, in order (keep a group
 * together). Links join any two names.
 * @typedef {object} NetworkChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'network'} chart
 * @property {string[]} centre
 * @property {{ name: string; note?: string; tag?: string }[]} nodes
 * @property {{ from: string; to: string; label?: string; arrow?: boolean }[]}
 *     links
 */

/**
 * Fiction: where each story thread appears, chapter by chapter.
 * @typedef {object} ThreadsChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'threads'} chart
 * @property {string[]} columns Column labels: the chapter numbers covered ("1",
 *     "2"…, "P", "E").
 * @property
 *     {{ name: string; text?: string; appears: string[]; major?: string[] }[]}
 *     threads
 */

/**
 * A loop that feeds itself: 3–6 steps, the last leads back to the first. One
 * `key` node.
 * @typedef {object} CycleChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'cycle'} chart
 * @property {{ title: string; text?: string; key?: boolean }[]} nodes
 * @property {string} [centre] Short note in the middle of the loop.
 */

/**
 * Items compared on features: a dot for yes, a dash for no. `focus` tints a
 * row.
 * @typedef {object} MatrixChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'matrix'} chart
 * @property {string[]} columns
 * @property {{ label: string; cells: boolean[]; focus?: boolean }[]} rows
 * @property {string} [key]
 */

/**
 * One situation, 2–4 possible outcomes. `key`: the outcome the book argues for.
 * @typedef {object} BranchesChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'branches'} chart
 * @property {string} start
 * @property
 *     {{ title: string; text?: string; key?: boolean; negative?: boolean }[]}
 *     options
 */

/**
 * Nested levels, outer ring first; the innermost ring is the key element.
 * @typedef {object} LayersChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'layers'} chart
 * @property {{ title: string; text?: string }[]} rings
 */

/**
 * A topic and its concepts: the topic in the middle, 2–6 concepts in boxes
 * around it, and under each concept the book's examples of it, unboxed
 * (concepts are boxed, examples are not). One `key` concept in the accent
 * colour.
 * @typedef {object} MindmapChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'mindmap'} chart
 * @property {string} centre
 * @property
 *     {{ title: string; note?: string; leaves?: string[]; key?: boolean }[]}
 *     branches
 */

/**
 * Items placed on two axes. "scale" (default): the book's own two dimensions,
 * each from `low` to `high`, and positions 0–4 (none, little, some, much, most)
 * as the book describes them; optional names for the four `quadrants` (top
 * left, top right, bottom left, bottom right). "data": a scatter plot of the
 * book's real numbers, with each axis's `unit` ("%", "$bn", "km"; "year" prints
 * years plainly). `arrows` show a move the book describes, from one item to
 * another. One `key` item in the accent colour.
 * @typedef {object} XYChart
 * @property {Only} [only]
 * @property {'chart'} type
 * @property {string} [label]
 * @property {string} [caption] One line under the chart: what the marks mean.
 * @property {'xy'} chart
 * @property {'scale' | 'data'} [mode]
 * @property {{ label: string; low?: string; high?: string; unit?: string }} x
 * @property {{ label: string; low?: string; high?: string; unit?: string }} y
 * @property {{ label: string; x: number; y: number; note?: string; key?:
 *     boolean; side?: 'right' | 'left' | 'above' | 'below' }[]} points `side`:
 *     where the label goes when the automatic place collides (right, left,
 *     above, below).
 * @property {[string, string, string, string]} [quadrants]
 * @property {{ from: string; to: string; label?: string }[]} [arrows]
 */

/**
 * @typedef {MindmapChart | XYChart | BarsChart | CompareChart | FlowChart |
 *     TimelineChart | NetworkChart | ThreadsChart | CycleChart | MatrixChart |
 *     BranchesChart | LayersChart} ChartScreen
 */

/** Every `chart` of a chart screen. */
export const CHART_KINDS = [
  'bars',
  'compare',
  'flow',
  'timeline',
  'network',
  'threads',
  'cycle',
  'matrix',
  'branches',
  'layers',
  'mindmap',
  'xy',
];

/**
 * A hand-made diagram as inline SVG, in the app's diagram language (classes bx,
 * bt, bn, bi, k, ln, la, ar, ara, t1, t2, t3, tw, ta, c, e…). Maps come from
 * the skill's map script. Draw it for a phone: viewBox about 340 wide. Scripts
 * and event attributes are removed.
 * @typedef {object} FigureScreen
 * @property {Only} [only]
 * @property {'figure'} type
 * @property {string} [label]
 * @property {string} svg
 * @property {string} alt Text alternative for screen readers.
 * @property {string} [caption]
 */
