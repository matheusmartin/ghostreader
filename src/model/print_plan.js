// The content of the PDF: the chapters with a block for it, the rows of the
// contents, and the numbers of the quiz questions. app/pages/print_page.jsx
// shows it.

import { buildPlan, chapterBlocks } from './plan.js';

/**
 * @import { Book, Chapter, QuizScreen, Screen, Section } from './format.js'
 * @import { Plan, PlanPart } from './plan.js'
 */

/**
 * @typedef {object} PrintBlock
 * @property {Screen} screen
 * @property {number} firstQuestion The number of the first question of a quiz,
 *     which goes on from the quiz before.
 */

/**
 * @typedef {object} PrintChapter
 * @property {Chapter} chapter
 * @property {string} kicker The part of the chapter.
 * @property {{ section: Section | null; blocks: PrintBlock[] }[]} sections
 * @property {QuizScreen[]} quizzes
 */

/**
 * @typedef {object} PrintPlan
 * @property {Plan} plan The plan with "written" meaning "has content in the
 *     PDF", for the cover's book map.
 * @property {PrintChapter[]} chapters
 */

/**
 * @param {Book} book
 * @returns {PrintPlan}
 */
export function buildPrintPlan(book) {
  const plan = buildPlan(book);
  /** @type {Map<string, PrintChapter>} */
  const written = new Map();
  book.parts.forEach((part, i) => {
    for (const chapter of part.chapters) {
      const printed = printChapter(chapter, plan.parts[i].kicker);
      if (printed.sections.some((s) => s.blocks.length > 0)) {
        written.set(chapter.id, printed);
      }
    }
  });
  const parts = plan.parts.map((p) => {
    /** @type {PlanPart} */
    const part = { ...p, chapters: [] };
    part.chapters = p.chapters.map((c) => ({
      ...c,
      part,
      count: written.has(c.id) ? 1 : 0,
    }));
    return part;
  });
  return { plan: { ...plan, parts }, chapters: [...written.values()] };
}

/**
 * @param {Chapter} chapter
 * @param {string} kicker
 * @returns {PrintChapter}
 */
function printChapter(chapter, kicker) {
  /** @type {QuizScreen[]} */
  const quizzes = [];
  let firstQuestion = 1;
  const sections = chapterBlocks(chapter, 'pdf').map(
    ({ section, screens }) => ({
      section,
      blocks: screens.map((screen) => {
        const block = { screen, firstQuestion };
        if (screen.type === 'quiz') {
          quizzes.push(screen);
          firstQuestion += screen.questions.length;
        }
        return block;
      }),
    }),
  );
  return { chapter, kicker, sections, quizzes };
}

/**
 * @typedef {object} ContentsRow
 * @property {string} number
 * @property {string} title
 * @property {boolean} later True if the guide does not have these chapters yet.
 */

/**
 * Contents rows: written chapters one by one; a run of unwritten ones as one
 * row ("07–61").
 * @param {PlanPart} part
 * @returns {ContentsRow[]}
 */
export function contentsRows(part) {
  /** @type {ContentsRow[]} */
  const rows = [];
  /** @type {string[]} */
  let run = [];
  const flush = () => {
    if (run.length > 0) {
      const number =
        run.length === 1 ? run[0] : `${run[0]}–${run[run.length - 1]}`;
      rows.push({ number, title: 'Not in this guide yet', later: true });
    }
    run = [];
  };
  for (const chapter of part.chapters) {
    if (chapter.count > 0) {
      flush();
      rows.push({ number: chapter.number, title: chapter.title, later: false });
    } else run.push(chapter.number);
  }
  flush();
  return rows;
}
