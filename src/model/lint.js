// Content checks for a valid book (run validate.js first). Each problem is
// "<path>: <message>". They enforce the writing rules of the ghostreader-book
// skill that a program can check:
//
//   limits      words per field and items per block, strict for phone screens
//               (one screen must fit without scrolling) and looser for blocks
//               marked only: "pdf"
//   style       sentence-case labels without a full stop; Mr, Mrs, Dr, St
//               without points; British spelling (-ise, colour, centre…); no
//               quotations from the book
//   spoilers    with "upTo": no words that look past the limit ("eventually",
//               "in the end")
//   charts      scene text with the {when} and [where] the book gives; ring
//               links between neighbours
//   structure   only the book's own chapters: no guide-made overview chapter
//               (S, B, K, W, T, M)
//   resume      every written chapter ends with "Where it stands" (four fixed
//               parts) and, optionally, "Still open": the screens a reader
//               returns to
//   causes      events are linked by cause ("because", "so"), not by time alone
//               ("and then")
//   sections    chapters have five sections, in order: Before this chapter (not
//               in the first chapter), Recap, In short, Key moments (diagrams
//               only, and the list of places of a map; in Fiction and True
//               story, with a scenes chart or a timeline; in How-to, with a
//               flow or a cycle), Where it stands
//
// `npm run validate` fails on any problem in a bundled book.

import { LintReport, words } from './lint_report.js';
import { limitScreen } from './lint_screen.js';

/**
 * @import { Book, BookType, Chapter, Only, Screen, Section } from './format.js'
 */

/**
 * Numbers of the overview chapters earlier skill versions added (Where you
 * stopped, The book in one page, Key concepts, Who's who, Story threads, map).
 * A guide has only the book's chapters.
 */
const GUIDE_MADE = new Set(['S', 'B', 'K', 'W', 'T', 'M']);

/**
 * The resume screens at the end of every written chapter (skill:
 * references/resume.md). "Where it stands" has these four parts, in this order.
 */
const WHERE_IT_STANDS = 'Where it stands';
const STILL_OPEN = 'Still open';
const STORY_STANDS = [
  'When and where',
  'Who is there',
  'What they want',
  'What just happened',
];
/** @type {Record<BookType, string[]>} */
const STANDS_TITLES = {
  fiction: STORY_STANDS,
  'true-story': STORY_STANDS,
  ideas: [
    'The question',
    'Established so far',
    'This chapter adds',
    'Where it stops',
  ],
  'how-to': ['The goal', 'Steps so far', 'This chapter adds', 'What to try'],
};
const STILL_OPEN_ROWS = 3;
/** A text in quotation marks with this number of words is a quotation. */
const QUOTATION_WORDS = 6;
/**
 * The sections of every chapter, in this order (skill: references/guides.md).
 */
const FIVE_SECTIONS = [
  'Before this chapter',
  'Recap',
  'In short',
  'Key moments',
  'Where it stands',
];
const DIAGRAMS = new Set(['chart', 'figure', 'scenes']);
/**
 * "and then", or a sentence or item that starts with "Then": order without a
 * cause.
 */
const THEN = /\band then\b|(?:^|[.!?;:]\s+)then\b/i;

// British spelling: whole words.
/** @type {Record<string, string>} */
const SPELLING = {
  color: 'colour',
  colors: 'colours',
  colored: 'coloured',
  colorful: 'colourful',
  favor: 'favour',
  favors: 'favours',
  favorite: 'favourite',
  favorites: 'favourites',
  favored: 'favoured',
  honor: 'honour',
  honors: 'honours',
  honored: 'honoured',
  honorable: 'honourable',
  behavior: 'behaviour',
  behaviors: 'behaviours',
  neighbor: 'neighbour',
  neighbors: 'neighbours',
  neighborhood: 'neighbourhood',
  labor: 'labour',
  harbor: 'harbour',
  humor: 'humour',
  rumor: 'rumour',
  rumors: 'rumours',
  vigor: 'vigour',
  valor: 'valour',
  center: 'centre',
  centers: 'centres',
  centered: 'centred',
  theater: 'theatre',
  theaters: 'theatres',
  meter: 'metre',
  meters: 'metres',
  defense: 'defence',
  offense: 'offence',
  gray: 'grey',
  traveled: 'travelled',
  traveling: 'travelling',
  traveler: 'traveller',
  canceled: 'cancelled',
  modeling: 'modelling',
  jewelry: 'jewellery',
  catalog: 'catalogue',
  dialog: 'dialogue',
  aging: 'ageing',
  fulfill: 'fulfil',
  enroll: 'enrol',
  skeptic: 'sceptic',
  skeptical: 'sceptical',
  skepticism: 'scepticism',
  mold: 'mould',
  plow: 'plough',
  amongst: 'among',
  whilst: 'while',
  analyze: 'analyse',
  analyzed: 'analysed',
  paralyze: 'paralyse',
  paralyzed: 'paralysed',
  program: 'programme (but "program" for computer code)',
  programs: 'programmes',
};
const IZE = /\b([a-z]{2,})iz(e|es|ed|ing|ation|ations|er|ers)\b/gi;
const IZE_OK = new Set([
  'maize',
  'baize',
  'capsize',
  'capsized',
  'belize',
  'seize',
  'seizes',
  'seized',
  'seizing',
  'prize',
  'prizes',
  'prized',
  'assize',
  'assizes',
]);
const SPOILER =
  /\b(eventually|ultimately|will turn out|turns out later|in the end|will later|later in the book|will prove)\b/i;
/** Keys whose strings are not prose: names, ids and settings. */
const NOT_PROSE = new Set([
  'type',
  'chart',
  'only',
  'style',
  'tag',
  'svg',
  'from',
  'to',
  'with',
  'off',
  'appears',
  'major',
  'columns',
  'mode',
  'unit',
  'side',
]);

/**
 * @param {Book} book
 * @returns {string[]}
 */
export function lintBook(book) {
  /** @type {string[]} */
  const problems = [];
  const first = book.parts.flatMap((p) => p.chapters).find(isWritten);
  book.parts.forEach((part, i) =>
    part.chapters.forEach((chapter, k) =>
      lintChapter(problems, {
        book,
        chapter,
        path: `parts[${i}].chapters[${k}]`,
        first: chapter === first,
      }),
    ),
  );
  return problems;
}

/**
 * A chapter and what its checks need.
 * @typedef {object} ChapterPlace
 * @property {Book} book
 * @property {Chapter} chapter
 * @property {string} path
 * @property {boolean} first True for the first written chapter of the book.
 */

/**
 * The screens of a chapter, with or without sections.
 * @param {Chapter} chapter
 * @returns {Screen[]}
 */
function screensOf({ screens, sections }) {
  return screens ?? sections?.flatMap((section) => section.screens) ?? [];
}

/**
 * True if the phone shows the screen.
 * @param {Screen} s
 * @returns {boolean}
 */
function isInApp(s) {
  return s.only !== 'pdf';
}

/**
 * True if the chapter has a screen for the phone.
 * @param {Chapter} chapter
 * @returns {boolean}
 */
function isWritten(chapter) {
  return screensOf(chapter).some(isInApp);
}

/**
 * @param {string[]} problems
 * @param {ChapterPlace} place
 */
function lintChapter(problems, place) {
  const { book, chapter, path } = place;
  const report = new LintReport(problems, 'app');
  if (GUIDE_MADE.has(chapter.number)) {
    report.say(
      path,
      `number "${chapter.number}" marks a guide-made overview chapter ("${chapter.title}"): a guide holds only the book's own chapters, so remove it`,
    );
  }
  /** @type {(s: Screen, p: string, target: Only) => void} */
  const lintScreen = (s, p, target) => {
    limitScreen(new LintReport(problems, s.only ?? target), s, p);
    walkStrings(s, p, (at, text) => lintStyle(report, at, text, book.upTo));
  };
  chapter.screens?.forEach((s, i) =>
    lintScreen(s, `${path}.screens[${i}]`, 'app'),
  );
  chapter.sections?.forEach((section, k) => {
    const sp = `${path}.sections[${k}]`;
    report.label(sp, 'title', section.title);
    section.screens.forEach((s, i) =>
      lintScreen(s, `${sp}.screens[${i}]`, section.only ?? 'app'),
    );
  });
  if (!isWritten(chapter)) return;
  lintResume(report, screensOf(chapter), path, STANDS_TITLES[book.type]);
  lintSections(report, place);
}

/**
 * The names in quotes, with commas.
 * @param {string[]} titles
 * @returns {string}
 */
function quoted(titles) {
  return titles.map((t) => `"${t}"`).join(', ');
}

/**
 * The five sections of a chapter in order, each with the screens it is made of.
 * @param {LintReport} report
 * @param {ChapterPlace} place
 */
function lintSections(report, { book, chapter, path, first }) {
  const want = FIVE_SECTIONS.filter(
    (t) => !(first && t === 'Before this chapter'),
  );
  const sections = chapter.sections ?? [];
  const got = sections.map((section) => section.title);
  if (got.join('|') !== want.join('|')) {
    const exception = first
      ? ' (no "Before this chapter" in the first chapter)'
      : '';
    report.say(
      path,
      `a chapter has the sections ${quoted(want)}, in this order${exception} (has ${got.length ? quoted(got) : 'none'})`,
    );
    return;
  }
  sections.forEach((section, i) => {
    const p = `${path}.sections[${i}]`;
    lintKinds(report, section, p);
    if (section.title === 'In short') lintInShort(report, section, p);
    if (section.title === 'Key moments') {
      lintKeyMoments(report, section, p, book.type);
    }
  });
}

/**
 * The screens that a section can hold. The other sections have no rule.
 * @type {Map<string, { what: string, ok: (s: Screen, before?: Screen) =>
 *     boolean }>}
 */
const SECTION_KINDS = new Map([
  [
    'Before this chapter',
    {
      what: 'a list: one row per earlier part, then per earlier chapter of this part',
      ok: (s) => s.type === 'list',
    },
  ],
  ['Recap', { what: 'text', ok: (s) => s.type === 'text' }],
  ['In short', { what: 'points', ok: (s) => s.type === 'points' }],
  [
    'Key moments',
    {
      what: 'diagrams (charts, figures, scenes)',
      // The numbered places of a map can be in a list just after it.
      ok: (s, before) =>
        DIAGRAMS.has(s.type) ||
        (s.type === 'list' && before?.type === 'figure'),
    },
  ],
]);

/**
 * @param {LintReport} report
 * @param {Section} section
 * @param {string} p
 */
function lintKinds(report, { title, screens }, p) {
  const kinds = SECTION_KINDS.get(title);
  if (kinds && !screens.every((s, i) => kinds.ok(s, screens[i - 1]))) {
    report.say(p, `"${title}" holds ${kinds.what} only`);
  }
}

/**
 * @param {LintReport} report
 * @param {Section} section
 * @param {string} p
 */
function lintInShort(report, section, p) {
  const last = section.screens.filter(isInApp).at(-1);
  if (last?.type === 'points' && last.items.at(-1)?.title !== 'Takeaway') {
    report.say(p, '"In short" ends with an item titled "Takeaway"');
  }
}

/**
 * @param {LintReport} report
 * @param {Section} section
 * @param {string} p
 * @param {BookType} type
 */
function lintKeyMoments(report, section, p, type) {
  const screens = section.screens.filter(isInApp);
  /** @type {(...kinds: string[]) => boolean} */
  const hasChart = (...kinds) =>
    screens.some((s) => s.type === 'chart' && kinds.includes(s.chart));
  const diagrams = screens.filter((s) => DIAGRAMS.has(s.type)).length;
  if (diagrams < 2) {
    report.say(
      p,
      `"Key moments" needs at least two diagrams on the phone (has ${diagrams})`,
    );
  }
  const hasScenes = screens.some((s) => s.type === 'scenes');
  if (
    STANDS_TITLES[type] === STORY_STANDS &&
    !hasScenes &&
    !hasChart('timeline')
  ) {
    report.say(
      p,
      '"Key moments" of a story needs a scenes chart or a timeline on the phone',
    );
  }
  if (type === 'how-to' && !hasChart('flow', 'cycle')) {
    report.say(
      p,
      '"Key moments" of a How-to book needs the steps as a flow or a cycle on the phone',
    );
  }
}

/**
 * A written chapter ends with "Where it stands", then optionally "Still open",
 * in the app and the PDF.
 * @param {LintReport} report
 * @param {Screen[]} screens
 * @param {string} path
 * @param {string[]} titles The items of "Where it stands".
 */
function lintResume(report, screens, path, titles) {
  const n = screens.length;
  const last = screens[n - 1];
  const open = last.label === STILL_OPEN ? last : null;
  lintStands(report, screens[open ? n - 2 : n - 1], path, titles);
  if (open) lintStillOpen(report, open, path);
  for (const { label } of screens.slice(0, Math.max(0, n - 2))) {
    if (label === WHERE_IT_STANDS || label === STILL_OPEN) {
      report.say(path, `"${label}" must be at the end of the chapter`);
    }
  }
}

/**
 * @param {LintReport} report
 * @param {Screen | undefined} stands
 * @param {string} path
 * @param {string[]} titles
 */
function lintStands(report, stands, path, titles) {
  if (stands?.label !== WHERE_IT_STANDS) {
    report.say(
      path,
      `the last screens must be "${WHERE_IT_STANDS}" (points: ${quoted(titles)}), then optionally "${STILL_OPEN}"`,
    );
    return;
  }
  if (stands.type !== 'points' || stands.only) {
    report.say(
      path,
      `"${WHERE_IT_STANDS}" must be a points screen in both the app and the PDF (no "only")`,
    );
    return;
  }
  const got = stands.items.map((it) => it.title);
  if (got.join('|') !== titles.join('|')) {
    report.say(
      path,
      `"${WHERE_IT_STANDS}" needs the items ${quoted(titles)}, in this order (has ${quoted(got)})`,
    );
  }
}

/**
 * @param {LintReport} report
 * @param {Screen} open
 * @param {string} path
 */
function lintStillOpen(report, open, path) {
  if (open.type !== 'list' || open.only) {
    report.say(
      path,
      `"${STILL_OPEN}" must be a list screen in both the app and the PDF (no "only")`,
    );
  } else if (open.rows.length < 1 || open.rows.length > STILL_OPEN_ROWS) {
    report.say(
      path,
      `"${STILL_OPEN}" needs 1–${STILL_OPEN_ROWS} rows (has ${open.rows.length})`,
    );
  }
}

/**
 * The writing style of a text.
 * @param {LintReport} report
 * @param {string} path
 * @param {string} text
 * @param {string} [upTo] The last chapter that the guide covers.
 */
function lintStyle(report, path, text, upTo) {
  const abbreviation = text.match(/\b(Mr|Mrs|Ms|Dr|St)\./);
  if (abbreviation) {
    report.say(path, `write "${abbreviation[1]}" without a full stop`);
  }
  lintSpelling(report, path, text);
  for (const [, quote] of text.matchAll(/["“]([^"”]+)["”]/g)) {
    if (words(quote) >= QUOTATION_WORDS) {
      report.say(
        path,
        `possible quotation ("${quote.slice(0, 30)}…"): paraphrase the book instead`,
      );
    }
  }
  const prose = text.replace(/\{[^{}]*\}/g, '');
  const spoiler = upTo ? prose.match(SPOILER) : null;
  if (spoiler) {
    report.say(
      path,
      `"${spoiler[0]}" looks past the limit (upTo ${upTo}): leave it out`,
    );
  }
  // Time marks ({Then}) and timeline "when" fields may order events; prose must
  // say why.
  if (!/\.when$/.test(path) && THEN.test(prose.trim())) {
    report.say(
      path,
      `"then" orders events without a cause: say why ("because", "so"), or cut it`,
    );
  }
}

/**
 * @param {LintReport} report
 * @param {string} path
 * @param {string} text
 */
function lintSpelling(report, path, text) {
  for (const w of text.match(/\b[a-z]+\b/gi) ?? []) {
    const british = SPELLING[w.toLowerCase()];
    if (british) report.say(path, `British spelling: "${w}" → ${british}`);
  }
  for (const [w] of text.matchAll(IZE)) {
    if (!IZE_OK.has(w.toLowerCase())) {
      report.say(
        path,
        `British spelling: "${w}" → -ise ("${w.replace(/iz/i, 'is')}")`,
      );
    }
  }
}
/**
 * Every prose string in a screen, with its path.
 * @param {unknown} v
 * @param {string} path
 * @param {(path: string, text: string) => void} f
 * @param {string} [key]
 */
function walkStrings(v, path, f, key = '') {
  if (NOT_PROSE.has(key)) return;
  if (typeof v === 'string') f(path, v);
  else if (Array.isArray(v)) {
    v.forEach((x, i) => walkStrings(x, `${path}[${i}]`, f, key));
  } else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      // Network names are names, not prose; their notes and link labels are
      // prose.
      if (k === 'centre' && Array.isArray(x)) continue;
      if (k === 'name' && path.includes('.nodes[')) continue;
      walkStrings(x, `${path}.${k}`, f, k);
    }
  }
}
