// Turns a book into a reading plan: one flat list of screens, each one knowing
// its part, chapter and section. The reader moves through this list; the
// indicator reads its labels.
//
//   swipe up / down     → next / previous screen (flows across chapters)
//   swipe left / right  → start of the next / previous chapter
//
// The plan adds screens the author does not write: the cover (first), a chapter
// opener (first screen of each chapter, unless `opener: false`) and the end
// (last). Some blocks become more than one screen, so that each screen holds
// one piece of information:
//   scenes          → the "who is where" chart, then the scenes as a numbered
//                   list (2–4 per screen)
//   threads chart   → one chart per 18 chapters, then the thread list when
//                   threads have a text
// Screens and sections marked `only: "pdf"` are left out.

/**
 * @import { Book, Chapter, ListScreen, Only, ScenesScreen, Screen, Section,
 *     ThreadsChart } from './format.js'
 */

/**
 * A part of a scenes block, shown as a numbered list: scenes[from] to scenes[to
 * - 1].
 * @typedef {object} SceneListScreen
 * @property {'scene-list'} type
 * @property {ScenesScreen} source
 * @property {number} from
 * @property {number} to
 */

/**
 * @typedef {{ type: 'cover' } | { type: 'opener' } | { type: 'end' } |
 *     SceneListScreen} AutoScreen
 */

/** @typedef {Screen | AutoScreen} AnyScreen */

/** @typedef {'app' | 'pdf'} Target */

/** @type {(only: Only | undefined, target: Target) => boolean} */
const shows = (only, target) => only === undefined || only === target;

/**
 * The authored screens of a chapter for one target, by section (`null`: the
 * chapter has no sections).
 * @param {Chapter} ch
 * @param {Target} target
 * @returns {{ section: Section | null; screens: Screen[] }[]}
 */
export function chapterBlocks(ch, target) {
  if (ch.screens) {
    return [
      {
        section: null,
        screens: ch.screens.filter((s) => shows(s.only, target)),
      },
    ];
  }
  return (ch.sections ?? [])
    .filter((sec) => shows(sec.only, target))
    .map((sec) => ({
      section: sec,
      screens: sec.screens.filter((s) => shows(s.only, target)),
    }))
    .filter((b) => b.screens.length > 0);
}

/**
 * @param {Chapter} ch
 * @param {Target} target
 * @returns {boolean}
 */
export function hasBlocks(ch, target) {
  return chapterBlocks(ch, target).some((b) => b.screens.length > 0);
}

/** Most words of scene text on one list screen, and most scenes. */
const SCENE_WORDS = 90;
const SCENES_PER_SCREEN = 4;
/** Most chapter columns in one thread chart on a phone. */
export const THREAD_COLUMNS = 18;

/**
 * @param {string} s
 * @returns {number}
 */
function words(s) {
  return s
    .replace(/[{}[\]*]/g, '')
    .split(/\s+/)
    .filter(Boolean).length;
}

/**
 * Splits n items into balanced runs so no run exceeds the limits. Returns
 * [from, to) pairs.
 * @param {{ text: string }[]} scenes
 * @returns {[number, number][]}
 */
export function sceneRuns(scenes) {
  const total = scenes.reduce((sum, s) => sum + words(s.text), 0);
  const parts = Math.max(
    Math.ceil(total / SCENE_WORDS),
    Math.ceil(scenes.length / SCENES_PER_SCREEN),
    1,
  );
  const target = total / parts;
  /** @type {[number, number][]} */
  const runs = [];
  let from = 0;
  let acc = 0;
  scenes.forEach((s, i) => {
    const w = words(s.text);
    const left = scenes.length - i;
    const runsLeft = parts - runs.length;
    const full = i - from >= SCENES_PER_SCREEN;
    const long =
      acc + w > target * 1.15 && runsLeft > 1 && left >= runsLeft - 1;
    if (i > from && (full || long)) {
      runs.push([from, i]);
      from = i;
      acc = 0;
    }
    acc += w;
  });
  runs.push([from, scenes.length]);
  return runs;
}

/**
 * A thread chart with more columns than a phone can show becomes several
 * charts.
 * @param {ThreadsChart} c
 * @returns {ThreadsChart[]}
 */
export function threadRanges(c) {
  const n = c.columns.length;
  if (n <= THREAD_COLUMNS) return [c];
  const parts = Math.ceil(n / THREAD_COLUMNS);
  const size = Math.ceil(n / parts);
  const out = [];
  for (let a = 0; a < n; a += size) {
    const cols = c.columns.slice(a, a + size);
    /**
     * @param {string} x
     * @returns {boolean}
     */
    const inRange = (x) => cols.includes(x);
    out.push({
      ...c,
      label: `${c.label ?? 'Story threads'} · ${cols[0]}–${cols[cols.length - 1]}`,
      columns: cols,
      threads: c.threads.map((t) => ({
        ...t,
        appears: t.appears.filter(inRange),
        major: t.major?.filter(inRange),
      })),
    });
  }
  return out;
}

/**
 * The thread list that follows a thread chart, when the threads have a text.
 * @param {ThreadsChart} c
 * @returns {ListScreen | null}
 */
export function threadList(c) {
  const rows = c.threads.flatMap((t) =>
    t.text ? [{ name: t.name, text: t.text }] : [],
  );
  return rows.length > 0
    ? { type: 'list', label: c.label ?? 'Story threads', rows }
    : null;
}

/**
 * @typedef {object} PlanPart
 * @property {string} id
 * @property {string} [label]
 * @property {string} [title]
 * @property {string} kicker "Part I · Human Networks": the label and title
 *     together; empty for a part with neither.
 * @property {PlanChapter[]} chapters Every chapter of the part, also the ones
 *     not written yet.
 */

/**
 * @typedef {object} PlanChapter
 * @property {string} id
 * @property {'cover' | 'chapter' | 'end'} kind
 * @property {string} number
 * @property {string} title
 * @property {number} [length]
 * @property {PlanPart} part
 * @property {number} first Index of the first screen in `plan.screens`; -1 when
 *     the chapter has no screens yet.
 * @property {number} count
 * @property {PlanSection[]} sections
 * @property {number} order Position in `plan.chapters` (navigable chapters
 *     only); -1 when not written yet.
 */

/**
 * @typedef {object} PlanSection
 * @property {string} id
 * @property {string} title
 * @property {number} first
 * @property {number} count
 */

/**
 * @typedef {object} PlanScreen
 * @property {number} index
 * @property {string} key Stable address for links and saved positions:
 *     "<chapter id>/<n>".
 * @property {AnyScreen} content
 * @property {PlanChapter} chapter
 * @property {PlanSection | null} section
 * @property {number} inChapter 0-based position inside the chapter.
 */

/**
 * @typedef {object} Plan
 * @property {Book} book
 * @property {PlanPart[]} parts The book's own parts (without the cover and
 *     end).
 * @property {PlanChapter[]} chapters
 *   Chapters you can land on, in reading order: cover, written chapters, end.
 * @property {PlanScreen[]} screens
 */

/**
 * @param {Book} book
 * @returns {Plan}
 */
export function buildPlan(book) {
  /** @type {PlanScreen[]} */
  const screens = [];
  /** @type {PlanChapter[]} */
  const chapters = [];

  /**
   * @type {(chapter: PlanChapter, content: AnyScreen, section: PlanSection |
   *     null) => void}
   */
  const add = (chapter, content, section) => {
    const inChapter = chapter.count++;
    if (chapter.first < 0) chapter.first = screens.length;
    if (section) {
      if (section.first < 0) section.first = screens.length;
      section.count++;
    }
    screens.push({
      index: screens.length,
      key: `${chapter.id}/${inChapter}`,
      content,
      chapter,
      section,
      inChapter,
    });
  };

  /** @type {(id: string) => PlanPart} */
  const pseudoPart = (id) => ({ id, kicker: '', chapters: [] });
  /** @type {(kind: 'cover' | 'end', part: PlanPart) => PlanChapter} */
  const pseudoChapter = (kind, part) => {
    /** @type {PlanChapter} */
    const ch = {
      id: `_${kind}`,
      kind,
      number: '',
      title: book.title,
      part,
      first: -1,
      count: 0,
      sections: [],
      order: chapters.length,
    };
    part.chapters.push(ch);
    chapters.push(ch);
    return ch;
  };

  add(pseudoChapter('cover', pseudoPart('_cover')), { type: 'cover' }, null);

  const parts = book.parts.map((part) => {
    const kicker = [part.label, part.title].filter(Boolean).join(' · ');
    /** @type {PlanPart} */
    const planPart = {
      id: part.id,
      label: part.label,
      title: part.title,
      kicker,
      chapters: [],
    };
    for (const ch of part.chapters) {
      planPart.chapters.push(planChapter(ch, planPart));
    }
    return planPart;
  });

  /**
   * @param {Chapter} ch
   * @param {PlanPart} part
   * @returns {PlanChapter}
   */
  function planChapter(ch, part) {
    /** @type {PlanChapter} */
    const pc = {
      id: ch.id,
      kind: 'chapter',
      number: ch.number,
      title: ch.title,
      length: ch.length,
      part,
      first: -1,
      count: 0,
      sections: [],
      order: -1,
    };
    const blocks = chapterBlocks(ch, 'app');
    if (!blocks.some((b) => b.screens.length > 0)) return pc;

    pc.order = chapters.length;
    chapters.push(pc);
    if (ch.opener !== false) add(pc, { type: 'opener' }, null);
    for (const { section, screens } of blocks) {
      /** @type {PlanSection | null} */
      let ps = null;
      if (section) {
        const i = (ch.sections ?? []).indexOf(section);
        ps = {
          id: section.id ?? `${ch.id}-s${i + 1}`,
          title: section.title,
          first: -1,
          count: 0,
        };
        pc.sections.push(ps);
      }
      for (const s of screens) {
        for (const view of expand(s)) {
          add(pc, view, ps);
        }
      }
    }
    return pc;
  }

  add(pseudoChapter('end', pseudoPart('_end')), { type: 'end' }, null);

  return { book, parts, chapters, screens };
}

/**
 * The screens one authored block becomes in the app.
 * @param {Screen} s
 * @returns {AnyScreen[]}
 */
function expand(s) {
  if (s.type === 'scenes') {
    return [
      s,
      ...sceneRuns(s.scenes).map(
        ([from, to]) =>
          /** @type {const} */ ({ type: 'scene-list', source: s, from, to }),
      ),
    ];
  }
  if (s.type === 'chart' && s.chart === 'threads') {
    const list = threadList(s);
    return [...threadRanges(s), ...(list ? [list] : [])];
  }
  return [s];
}

// ---- navigation -------------------------------------------------------------

/**
 * @param {Plan} plan
 * @param {number} i
 * @returns {number | null}
 */
export function nextScreen(plan, i) {
  return i + 1 < plan.screens.length ? i + 1 : null;
}

/**
 * @param {Plan} _plan
 * @param {number} i
 * @returns {number | null}
 */
export function prevScreen(_plan, i) {
  return i > 0 ? i - 1 : null;
}

/**
 * First screen of the next chapter (the end screen after the last chapter).
 * @param {Plan} plan
 * @param {number} i
 * @returns {number | null}
 */
export function nextChapter(plan, i) {
  const ch = plan.chapters[plan.screens[i].chapter.order + 1];
  return ch ? ch.first : null;
}

/**
 * First screen of the previous chapter (the cover before the first chapter).
 * @param {Plan} plan
 * @param {number} i
 * @returns {number | null}
 */
export function prevChapter(plan, i) {
  const ch = plan.chapters[plan.screens[i].chapter.order - 1];
  return ch ? ch.first : null;
}

/**
 * Index of screen `n` of a chapter, clamped to the chapter; null if the chapter
 * is unknown or empty.
 * @param {Plan} plan
 * @param {string} chapterId
 * @param {number} [n=0]
 * @returns {number | null}
 */
export function locate(plan, chapterId, n = 0) {
  const ch = plan.chapters.find((c) => c.id === chapterId);
  if (!ch || ch.count === 0) return null;
  return ch.first + Math.min(Math.max(0, Math.floor(n)), ch.count - 1);
}

/**
 * Chapters with content, without the cover and end: what the progress strip and
 * contents show.
 * @param {Plan} plan
 * @returns {PlanChapter[]}
 */
export function contentChapters(plan) {
  return plan.chapters.filter((c) => c.kind === 'chapter');
}
