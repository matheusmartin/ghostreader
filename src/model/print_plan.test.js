import { describe, expect, it } from 'vitest';
import { buildPrintPlan, contentsRows } from './print_plan.js';

/** @import { Book, Chapter, Screen } from './format.js' */

/** @type {(n: number, screens?: Screen[]) => Chapter} */
const chapter = (n, screens = []) => ({
  id: `c${n}`,
  number: String(n),
  title: `Title ${n}`,
  screens,
});

/** @type {(...questions: string[]) => Screen} */
const quiz = (...questions) => ({
  type: 'quiz',
  label: 'Test yourself',
  questions: questions.map((q) => ({ q, a: 'Yes.' })),
});

/** @type {Book} */
const book = {
  format: 1,
  id: 'b',
  type: 'ideas',
  title: 'B',
  author: 'A',
  parts: [
    {
      id: 'p',
      title: 'Start',
      chapters: [
        chapter(1, [
          quiz('One?', 'Two?'),
          { type: 'text', only: 'app', paragraphs: ['On a phone.'] },
          quiz('Three?'),
        ]),
        chapter(2, [
          { type: 'text', only: 'app', paragraphs: ['On a phone.'] },
        ]),
        chapter(3),
        chapter(4, [{ type: 'text', only: 'pdf', paragraphs: ['On paper.'] }]),
        chapter(5),
      ],
    },
  ],
};

describe('print plan', () => {
  const { plan, chapters } = buildPrintPlan(book);

  it('has the chapters with a block for the PDF, without the blocks of the app', () => {
    expect(chapters.map((c) => c.chapter.id)).toEqual(['c1', 'c4']);
    expect(chapters[0].kicker).toBe('Start');
    expect(chapters[0].sections[0].blocks.map((b) => b.screen.type)).toEqual([
      'quiz',
      'quiz',
    ]);
  });

  it('numbers the questions of a chapter from one quiz to the next', () => {
    expect(chapters[0].sections[0].blocks.map((b) => b.firstQuestion)).toEqual([
      1, 3,
    ]);
    expect(chapters[0].quizzes).toHaveLength(2);
  });

  it('puts the chapters that are not written in one row of the contents', () => {
    expect(contentsRows(plan.parts[0])).toEqual([
      { number: '1', title: 'Title 1', later: false },
      { number: '2–3', title: 'Not in this guide yet', later: true },
      { number: '4', title: 'Title 4', later: false },
      { number: '5', title: 'Not in this guide yet', later: true },
    ]);
  });
});
