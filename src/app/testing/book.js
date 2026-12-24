// A small book for the UI tests.

/** @import { Book, Chapter } from '../../model/format.js' */

/**
 * @param {number} n
 * @returns {Chapter}
 */
function chapter(n) {
  return {
    id: `ch${n}`,
    number: String(n),
    title: `Title ${n}`,
    sections: [
      {
        title: 'Recap',
        screens: [{ type: 'text', paragraphs: [`Text of chapter ${n}`] }],
      },
    ],
  };
}

/**
 * Two chapters. Each one has its opener and one screen of text.
 * @type {Book}
 */
export const BOOK = {
  format: 1,
  id: 'book',
  type: 'ideas',
  title: 'The Book',
  author: 'A Writer',
  parts: [{ id: 'p1', chapters: [chapter(1), chapter(2)] }],
};
