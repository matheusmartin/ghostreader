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

/**
 * @import { Book, BookType, Chapter, NetworkChart, Only, ScenesScreen, Screen }
 *     from './format.js'
 */

/** @typedef {[app: number, pdf: number]} Limit */

/**
 * Numbers of the overview chapters earlier skill versions added (Where you
 * stopped, The book in one page, Key concepts, Who's who, Story threads, map).
 * A guide has only the book's chapters.
 */
const GUIDE_MADE = new Set(['S', 'B', 'K', 'W', 'T', 'M']);

/**
 * Most words or items: one number, or [on a phone screen, in a PDF-only block].
 */
const L = /** @type {const} */ ({
  label: 5,
  caption: 16,
  summary: [50, 80],
  takeaway: [22, 30],
  pointsItems: [4, 10],
  pointTitle: [6, 8],
  pointText: [30, 45],
  steps: [6, 10],
  step: [18, 28],
  rows: [8, 30],
  rowName: [6, 8],
  rowText: [18, 30],
  questions: [3, 6],
  question: [24, 30],
  answer: [30, 40],
  textTotal: [120, 450],
  bars: [8, 16],
  barLabel: [5, 6],
  cmpRows: [5, 8],
  cmpCell: [10, 14],
  cmpKey: [12, 14],
  flowGroups: [3, 3],
  flowItems: [4, 6],
  flowItem: [7, 9],
  flowStart: [12, 14],
  flowKey: [10, 12],
  flowGroupLabel: [6, 6],
  tlItems: [6, 12],
  tlWhen: [4, 4],
  tlTitle: [6, 8],
  tlText: [22, 35],
  netNodes: [10, 16],
  netLinks: [10, 18],
  netName: [4, 4],
  netNote: [3, 3],
  netLabel: [4, 4],
  people: [8, 12],
  scenes: [8, 12],
  sceneText: [35, 35],
  person: [3, 3],
  threads: [8, 10],
  threadName: [3, 3],
  threadText: [15, 15],
  cycleTitle: [4, 4],
  cycleText: [6, 8],
  cycleCentre: [6, 6],
  mxCols: [4, 6],
  mxRows: [6, 10],
  mxCol: [2, 2],
  mxLabel: [4, 5],
  mxKey: [12, 14],
  brStart: [6, 8],
  brTitle: [5, 6],
  brText: [8, 12],
  layerTitle: [3, 3],
  layerText: [5, 6],
  mmBranches: [6, 8],
  mmTitle: [4, 5],
  mmNote: [5, 6],
  mmLeaves: [3, 4],
  mmLeaf: [5, 6],
  mmCentre: [8, 10],
  xyPoints: [8, 12],
  xyLabel: [4, 5],
  xyNote: [4, 5],
  xyAxis: [4, 5],
  xyEnd: [3, 3],
  xyQuad: [3, 3],
  xyArrows: [3, 5],
  xyArrow: [3, 3],
});

const NAME_CHARS = 22;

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
 * @param {string} s
 * @returns {number}
 */
function words(s) {
  return s
    .replace(/[{}[\]*]/g, '')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/**
 * @param {Book} book
 * @returns {string[]}
 */
export function lintBook(book) {
  /** @type {string[]} */
  const out = [];
  /** @type {(path: string, msg: string) => void} */
  const say = (path, msg) => {
    out.push(path ? `${path}: ${msg}` : msg);
  };
  /**
   * @type {(path: string, field: string, text: string | undefined, max: number)
   *     => void}
   */
  const limit = (path, field, text, max) => {
    if (text !== undefined && words(text) > max) {
      say(path, `"${field}" has ${words(text)} words; at most ${max}`);
    }
  };
  /** @type {(path: string, what: string, n: number, max: number) => void} */
  const count = (path, what, n, max) => {
    if (n > max) {
      say(
        path,
        `${n} ${what}; at most ${max} (split it into two screens, or mark the fuller one only: "pdf")`,
      );
    }
  };
  /** @type {(path: string, field: string, text: string | undefined) => void} */
  const lab = (path, field, text) => {
    if (text === undefined) return;
    limit(path, field, text, L.label);
    if (/\.\s*$/.test(text)) {
      say(path, `"${field}" ends with a full stop: labels have none`);
    }
    if (!/^[\p{Lu}\p{N}"'‘“(]/u.test(text)) {
      say(path, `"${field}" must start with a capital letter`);
    }
    const ws = text
      .split(/\s+/)
      .filter(
        (w) =>
          /\p{L}/u.test(w) && !/^(I|II|III|IV|V|VI|Mr|Mrs|Ms|Dr|St|·)$/.test(w),
      );
    if (ws.length >= 2 && ws.every((w) => /^[\p{Lu}]/u.test(w))) {
      say(
        path,
        `"${field}" is in title case: use sentence case ("${sentenceCase(text)}")`,
      );
    }
  };

  const firstWritten = book.parts
    .flatMap((p) => p.chapters)
    .find((c) =>
      (c.screens ?? c.sections?.flatMap((sec) => sec.screens) ?? []).some(
        (s) => s.only !== 'pdf',
      ),
    );
  book.parts.forEach((part, pi) =>
    part.chapters.forEach((ch, ci) => {
      const cp = `parts[${pi}].chapters[${ci}]`;
      if (GUIDE_MADE.has(ch.number)) {
        say(
          cp,
          `number "${ch.number}" marks a guide-made overview chapter ("${ch.title}"): a guide holds only the book's own chapters, so remove it`,
        );
      }
      /** @type {(s: Screen, path: string, target: Only) => void} */
      const visit = (s, path, target) => {
        screen(s, path, s.only ?? target);
        walkStrings(s, path, (p, text) => style(p, text));
      };
      ch.screens?.forEach((s, i) => visit(s, `${cp}.screens[${i}]`, 'app'));
      ch.sections?.forEach((sec, si) => {
        const sp = `${cp}.sections[${si}]`;
        lab(sp, 'title', sec.title);
        sec.screens.forEach((s, i) =>
          visit(s, `${sp}.screens[${i}]`, sec.only === 'pdf' ? 'pdf' : 'app'),
        );
      });
      resume(
        ch.screens ?? ch.sections?.flatMap((sec) => sec.screens) ?? [],
        cp,
      );
      fiveSections(ch, cp, firstWritten === ch);
    }),
  );
  return out;

  /**
   * The five sections of a chapter in order, each with the screens it is made
   * of.
   * @param {Chapter} ch
   * @param {string} cp
   * @param {boolean} first True for the first written chapter of the book.
   */
  function fiveSections(ch, cp, first) {
    const written = (
      ch.screens ??
      ch.sections?.flatMap((sec) => sec.screens) ??
      []
    ).some((s) => s.only !== 'pdf');
    if (!written) return;
    const want = FIVE_SECTIONS.filter(
      (t) => !(first && t === 'Before this chapter'),
    );
    const got = (ch.sections ?? []).map((sec) => sec.title);
    if (got.join('|') !== want.join('|')) {
      say(
        cp,
        `a chapter has the sections ${want.map((t) => `"${t}"`).join(', ')}, in this order${first ? ' (no "Before this chapter" in the first chapter)' : ''} (has ${got.length ? got.map((t) => `"${t}"`).join(', ') : 'none'})`,
      );
      return;
    }
    ch.sections?.forEach((sec, si) => {
      const sp = `${cp}.sections[${si}]`;
      const app = sec.screens.filter((s) => s.only !== 'pdf');
      /**
       * @type {(ok: (s: Screen, before?: Screen) => boolean, what: string) =>
       *     void}
       */
      const kinds = (ok, what) => {
        if (!sec.screens.every((s, i) => ok(s, sec.screens[i - 1]))) {
          say(sp, `"${sec.title}" holds ${what} only`);
        }
      };
      switch (sec.title) {
        case 'Before this chapter':
          kinds(
            (s) => s.type === 'list',
            'a list: one row per earlier part, then per earlier chapter of this part',
          );
          break;
        case 'Recap':
          kinds((s) => s.type === 'text', 'text');
          break;
        case 'In short': {
          kinds((s) => s.type === 'points', 'points');
          const last = app.at(-1);
          if (
            last?.type === 'points' &&
            last.items.at(-1)?.title !== 'Takeaway'
          ) {
            say(sp, '"In short" ends with an item titled "Takeaway"');
          }
          break;
        }
        case 'Key moments': {
          // A map's numbered places may stand in a list right after it.
          kinds(
            (s, before) =>
              DIAGRAMS.has(s.type) ||
              (s.type === 'list' && before?.type === 'figure'),
            'diagrams (charts, figures, scenes)',
          );
          const diagrams = app.filter((s) => DIAGRAMS.has(s.type)).length;
          if (diagrams < 2) {
            say(
              sp,
              `"Key moments" needs at least two diagrams on the phone (has ${diagrams})`,
            );
          }
          if (
            STANDS_TITLES[book.type] === STORY_STANDS &&
            !app.some(
              (s) =>
                s.type === 'scenes' ||
                (s.type === 'chart' && s.chart === 'timeline'),
            )
          ) {
            say(
              sp,
              '"Key moments" of a story needs a scenes chart or a timeline on the phone',
            );
          }
          if (
            book.type === 'how-to' &&
            !app.some(
              (s) =>
                s.type === 'chart' &&
                (s.chart === 'flow' || s.chart === 'cycle'),
            )
          ) {
            say(
              sp,
              '"Key moments" of a How-to book needs the steps as a flow or a cycle on the phone',
            );
          }
          break;
        }
        default:
        // The other sections have no rule for their screens.
      }
    });
  }

  /**
   * A written chapter ends with "Where it stands", then optionally "Still
   * open", in app and PDF.
   * @param {Screen[]} screens
   * @param {string} cp
   */
  function resume(screens, cp) {
    if (!screens.some((s) => s.only !== 'pdf')) return;
    const titles = STANDS_TITLES[book.type];
    const n = screens.length;
    const last = screens[n - 1];
    const open = last.label === STILL_OPEN ? last : null;
    const stands = screens[open ? n - 2 : n - 1];
    if (stands?.label !== WHERE_IT_STANDS) {
      say(
        cp,
        `the last screens must be "${WHERE_IT_STANDS}" (points: ${titles.map((t) => `"${t}"`).join(', ')}), then optionally "${STILL_OPEN}"`,
      );
    } else if (stands.type !== 'points' || stands.only) {
      say(
        cp,
        `"${WHERE_IT_STANDS}" must be a points screen in both the app and the PDF (no "only")`,
      );
    } else {
      const got = stands.items.map((it) => it.title);
      if (got.join('|') !== titles.join('|')) {
        say(
          cp,
          `"${WHERE_IT_STANDS}" needs the items ${titles.map((t) => `"${t}"`).join(', ')}, in this order (has ${got.map((t) => `"${t}"`).join(', ')})`,
        );
      }
    }
    if (open) {
      if (open.type !== 'list' || open.only) {
        say(
          cp,
          `"${STILL_OPEN}" must be a list screen in both the app and the PDF (no "only")`,
        );
      } else if (open.rows.length < 1 || open.rows.length > STILL_OPEN_ROWS) {
        say(
          cp,
          `"${STILL_OPEN}" needs 1–${STILL_OPEN_ROWS} rows (has ${open.rows.length})`,
        );
      }
    }
    screens.forEach((s, i) => {
      if (
        i < n - 2 &&
        (s.label === WHERE_IT_STANDS || s.label === STILL_OPEN)
      ) {
        say(cp, `"${s.label}" must be at the end of the chapter`);
      }
    });
  }

  /**
   * @param {string} path
   * @param {string} text
   */
  function style(path, text) {
    const abbr = text.match(/\b(Mr|Mrs|Ms|Dr|St)\./);
    if (abbr) say(path, `write "${abbr[1]}" without a full stop`);
    for (const w of text.match(/\b[a-z]+\b/gi) ?? []) {
      const br = SPELLING[w.toLowerCase()];
      if (br) say(path, `British spelling: "${w}" → ${br}`);
    }
    for (const m of text.matchAll(IZE)) {
      if (!IZE_OK.has(m[0].toLowerCase())) {
        say(
          path,
          `British spelling: "${m[0]}" → -ise ("${m[0].replace(/iz/i, 'is')}")`,
        );
      }
    }
    for (const m of text.matchAll(/["“]([^"”]+)["”]/g)) {
      if (words(m[1]) >= 6) {
        say(
          path,
          `possible quotation ("${m[1].slice(0, 30)}…"): paraphrase the book instead`,
        );
      }
    }
    if (book.upTo) {
      const sp = text.replace(/\{[^{}]*\}/g, '').match(SPOILER);
      if (sp) {
        say(
          path,
          `"${sp[0]}" looks past the limit (upTo ${book.upTo}): leave it out`,
        );
      }
    }
    // Time marks ({Then}) and timeline "when" fields may order events; prose
    // must say why.
    if (
      !/\.when$/.test(path) &&
      THEN.test(text.replace(/\{[^{}]*\}/g, '').trim())
    ) {
      say(
        path,
        `"then" orders events without a cause: say why ("because", "so"), or cut it`,
      );
    }
  }

  /**
   * @param {Screen} s
   * @param {string} p
   * @param {Only} target
   */
  function screen(s, p, target) {
    const t = target === 'app' ? 0 : 1;
    /**
     * @param {Readonly<Limit>} l
     * @returns {number}
     */
    const max = (l) => l[t];
    lab(p, 'label', s.label);
    limit(p, 'caption', 'caption' in s ? s.caption : undefined, L.caption);
    switch (s.type) {
      case 'summary':
        limit(p, 'text', s.text, max(L.summary));
        if (s.takeaway) {
          lab(`${p}.takeaway`, 'label', s.takeaway.label);
          limit(`${p}.takeaway`, 'text', s.takeaway.text, max(L.takeaway));
        }
        break;
      case 'points':
        count(p, 'items', s.items.length, max(L.pointsItems));
        s.items.forEach((it, i) => {
          limit(`${p}.items[${i}]`, 'title', it.title, max(L.pointTitle));
          limit(`${p}.items[${i}]`, 'text', it.text, max(L.pointText));
        });
        break;
      case 'steps':
        count(p, 'steps', s.steps.length, max(L.steps));
        s.steps.forEach((st, i) =>
          limit(`${p}.steps[${i}]`, 'step', st, max(L.step)),
        );
        break;
      case 'list':
        count(p, 'rows', s.rows.length, max(L.rows));
        s.rows.forEach((r, i) => {
          limit(`${p}.rows[${i}]`, 'name', r.name, max(L.rowName));
          limit(`${p}.rows[${i}]`, 'text', r.text, max(L.rowText));
        });
        break;
      case 'quiz':
        count(p, 'questions', s.questions.length, max(L.questions));
        s.questions.forEach((q, i) => {
          limit(`${p}.questions[${i}]`, 'q', q.q, max(L.question));
          limit(`${p}.questions[${i}]`, 'a', q.a, max(L.answer));
        });
        break;
      case 'text': {
        const total = s.paragraphs.reduce((n, para) => n + words(para), 0);
        if (total > max(L.textTotal)) {
          say(
            p,
            `${total} words; at most ${max(L.textTotal)}${t === 0 ? ' on a screen (mark a longer text only: "pdf")' : ''}`,
          );
        }
        break;
      }
      case 'scenes':
        scenes(s, p, max);
        break;
      case 'figure':
        break;
      case 'chart':
        switch (s.chart) {
          case 'bars':
            count(p, 'bars', s.data.length, max(L.bars));
            s.data.forEach((d, i) =>
              limit(`${p}.data[${i}]`, 'label', d.label, max(L.barLabel)),
            );
            break;
          case 'compare':
            count(p, 'rows', s.rows.length, max(L.cmpRows));
            s.rows.forEach((r, i) =>
              r.forEach((cell, k) =>
                limit(
                  `${p}.rows[${i}]`,
                  `column ${k + 1}`,
                  cell,
                  max(L.cmpCell),
                ),
              ),
            );
            limit(p, 'key', s.key, max(L.cmpKey));
            break;
          case 'flow':
            count(p, 'groups', s.groups.length, max(L.flowGroups));
            limit(p, 'start', s.start, max(L.flowStart));
            limit(p, 'key', s.key, max(L.flowKey));
            s.groups.forEach((g, i) => {
              count(
                `${p}.groups[${i}]`,
                'items',
                g.items.length,
                max(L.flowItems),
              );
              limit(
                `${p}.groups[${i}]`,
                'label',
                g.label,
                max(L.flowGroupLabel),
              );
              g.items.forEach((it, k) =>
                limit(
                  `${p}.groups[${i}].items[${k}]`,
                  'item',
                  it,
                  max(L.flowItem),
                ),
              );
            });
            break;
          case 'timeline':
            count(p, 'items', s.items.length, max(L.tlItems));
            s.items.forEach((it, i) => {
              limit(`${p}.items[${i}]`, 'when', it.when, max(L.tlWhen));
              limit(`${p}.items[${i}]`, 'title', it.title, max(L.tlTitle));
              limit(`${p}.items[${i}]`, 'text', it.text, max(L.tlText));
            });
            break;
          case 'network':
            network(s, p, max);
            break;
          case 'threads':
            count(p, 'threads', s.threads.length, max(L.threads));
            s.threads.forEach((th, i) => {
              limit(`${p}.threads[${i}]`, 'name', th.name, max(L.threadName));
              limit(`${p}.threads[${i}]`, 'text', th.text, max(L.threadText));
            });
            break;
          case 'cycle':
            limit(p, 'centre', s.centre, max(L.cycleCentre));
            s.nodes.forEach((n, i) => {
              limit(`${p}.nodes[${i}]`, 'title', n.title, max(L.cycleTitle));
              limit(`${p}.nodes[${i}]`, 'text', n.text, max(L.cycleText));
            });
            break;
          case 'matrix':
            count(p, 'columns', s.columns.length, max(L.mxCols));
            count(p, 'rows', s.rows.length, max(L.mxRows));
            s.columns.forEach((c, i) =>
              limit(p, `columns[${i}]`, c, max(L.mxCol)),
            );
            s.rows.forEach((r, i) =>
              limit(`${p}.rows[${i}]`, 'label', r.label, max(L.mxLabel)),
            );
            limit(p, 'key', s.key, max(L.mxKey));
            break;
          case 'branches':
            limit(p, 'start', s.start, max(L.brStart));
            s.options.forEach((o, i) => {
              limit(`${p}.options[${i}]`, 'title', o.title, max(L.brTitle));
              limit(`${p}.options[${i}]`, 'text', o.text, max(L.brText));
            });
            break;
          case 'layers':
            s.rings.forEach((r, i) => {
              limit(`${p}.rings[${i}]`, 'title', r.title, max(L.layerTitle));
              limit(`${p}.rings[${i}]`, 'text', r.text, max(L.layerText));
            });
            break;
          case 'mindmap':
            limit(p, 'centre', s.centre, max(L.mmCentre));
            count(p, 'branches', s.branches.length, max(L.mmBranches));
            s.branches.forEach((b, i) => {
              const bp = `${p}.branches[${i}]`;
              limit(bp, 'title', b.title, max(L.mmTitle));
              limit(bp, 'note', b.note, max(L.mmNote));
              count(bp, 'leaves', b.leaves?.length ?? 0, max(L.mmLeaves));
              b.leaves?.forEach((l, k) =>
                limit(bp, `leaves[${k}]`, l, max(L.mmLeaf)),
              );
            });
            break;
          case 'xy':
            count(p, 'points', s.points.length, max(L.xyPoints));
            for (const axis of /** @type {const} */ (['x', 'y'])) {
              limit(`${p}.${axis}`, 'label', s[axis].label, max(L.xyAxis));
              limit(`${p}.${axis}`, 'low', s[axis].low, max(L.xyEnd));
              limit(`${p}.${axis}`, 'high', s[axis].high, max(L.xyEnd));
            }
            s.points.forEach((pt, i) => {
              limit(`${p}.points[${i}]`, 'label', pt.label, max(L.xyLabel));
              limit(`${p}.points[${i}]`, 'note', pt.note, max(L.xyNote));
            });
            s.quadrants?.forEach((q, i) =>
              limit(p, `quadrants[${i}]`, q, max(L.xyQuad)),
            );
            count(p, 'arrows', s.arrows?.length ?? 0, max(L.xyArrows));
            s.arrows?.forEach((a, i) =>
              limit(`${p}.arrows[${i}]`, 'label', a.label, max(L.xyArrow)),
            );
            break;
          default:
            throw new Error(
              `No limits for chart "${/** @type {{ chart: string }} */ (s).chart}"`,
            );
        }
        break;
      default:
        throw new Error(
          `No limits for screen "${/** @type {{ type: string }} */ (s).type}"`,
        );
    }
  }

  /**
   * @param {ScenesScreen} s
   * @param {string} p
   * @param {(l: Readonly<Limit>) => number} max
   */
  function scenes(s, p, max) {
    count(p, 'people', s.people.length, max(L.people));
    count(p, 'scenes', s.scenes.length, max(L.scenes));
    if (s.scenes.length < 2) say(p, 'a scene chart needs at least two scenes');
    s.people.forEach((x, i) => {
      limit(`${p}.people[${i}]`, 'name', x.name, max(L.person));
      if (x.name.length > NAME_CHARS) {
        say(
          `${p}.people[${i}]`,
          `name over ${NAME_CHARS} characters: use the short form the book uses`,
        );
      }
    });
    s.scenes.forEach((sc, i) => {
      const sp = `${p}.scenes[${i}]`;
      limit(sp, 'text', sc.text, max(L.sceneText));
      const when = sc.text.match(/\{[^{}]+\}/g)?.length ?? 0;
      const where = sc.text.match(/\[[^[\]]+\]/g)?.length ?? 0;
      // The time and the place the book gives, one of each; the book may give
      // only one of them.
      if (when > 1 || where > 1 || when + where === 0) {
        say(
          sp,
          `scene text needs the {when} and [where] the book gives: one of each, at least one (has ${when} and ${where})`,
        );
      }
    });
  }

  /**
   * @param {NetworkChart} c
   * @param {string} p
   * @param {(l: Readonly<Limit>) => number} max
   */
  function network(c, p, max) {
    count(p, 'nodes', c.nodes.length, max(L.netNodes));
    count(p, 'links', c.links.length, max(L.netLinks));
    /** @type {NetworkChart['nodes']} */
    const named = [...c.centre.map((name) => ({ name })), ...c.nodes];
    for (const n of named) {
      limit(p, `name "${n.name}"`, n.name, max(L.netName));
      if (n.name.length > NAME_CHARS) {
        say(p, `name "${n.name}" is over ${NAME_CHARS} characters`);
      }
      limit(p, `note of "${n.name}"`, n.note, max(L.netNote));
    }
    const ring = c.nodes.map((n) => n.name);
    c.links.forEach((l, i) => {
      const lp = `${p}.links[${i}]`;
      limit(lp, 'label', l.label, max(L.netLabel));
      if (l.label && l.label.length > NAME_CHARS) {
        say(lp, `label over ${NAME_CHARS} characters`);
      }
      const a = ring.indexOf(l.from);
      const b = ring.indexOf(l.to);
      if (a >= 0 && b >= 0) {
        const d = Math.abs(a - b);
        if (d !== 1 && d !== ring.length - 1) {
          say(
            lp,
            `"${l.from}" and "${l.to}" are not next to each other on the ring: reorder "nodes" so linked names are neighbours, or link one of them to the centre`,
          );
        }
      }
    });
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

/**
 * @param {string} s
 * @returns {string}
 */
function sentenceCase(s) {
  return s.replace(
    /(\s)(\p{Lu})(\p{Ll})/gu,
    (_m, sp, a, b) => `${sp}${a.toLowerCase()}${b}`,
  );
}
