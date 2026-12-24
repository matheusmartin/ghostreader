import { expect, it } from 'vitest';
import { BOOK_TYPES, guideLabel, TYPE_NAMES } from './format.js';

/** @import { Book } from './format.js' */

/** @type {Book} */
const BOOK = {
  format: 1,
  id: 'b',
  type: 'true-story',
  title: 'The Book',
  author: 'A Writer',
  parts: [],
};

it('names the type of a guide, and the chapter where it stops', () => {
  expect(guideLabel(BOOK)).toBe('True story');
  expect(guideLabel({ ...BOOK, upTo: 'Chapter 3' })).toBe(
    'True story · to Chapter 3',
  );
});

it('has a name for each type', () => {
  expect(Object.keys(TYPE_NAMES)).toEqual(BOOK_TYPES);
});
