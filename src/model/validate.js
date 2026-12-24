// Checks a book file against the format in format.js. Returns every problem
// found, with its path, so an author can fix a whole file in one pass.
// `npm run validate` runs it on every bundled book, together with the content
// checks of lint.js.

import { FieldChecks, isObject } from './field_checks.js';
import { BOOK_TYPES } from './format.js';
import { checkScreen } from './validate_screen.js';

/**
 * @import { Raw } from './field_checks.js'
 * @import { Book } from './format.js'
 */

/**
 * @typedef {object} ValidationResult
 * @property {Book | null} book
 * @property {string[]} errors
 */

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {unknown} raw
 * @returns {ValidationResult}
 */
export function validateBook(raw) {
  if (!isObject(raw)) {
    return { book: null, errors: ['the book must be a JSON object'] };
  }
  const checks = new FieldChecks();
  checkBook(checks, raw);
  if (raw.source !== undefined) checkSource(checks, raw.source);
  checks.objects(raw, 'parts', '', (part, p) => checkPart(checks, part, p));
  if (checks.errors.length === 0 && !hasScreens(raw)) {
    checks.error('', 'the book has no screens: write at least one chapter');
  }
  if (checks.errors.length > 0) return { book: null, errors: checks.errors };
  const book = /** @type {Book} */ (/** @type {unknown} */ (raw));
  return { book, errors: [] };
}

/**
 * The fields of the book, without its source and its parts.
 * @param {FieldChecks} checks
 * @param {Raw} raw
 */
function checkBook(checks, raw) {
  if (raw.format !== 1) checks.error('', '"format" must be 1');
  checks.text(raw, 'id', '');
  if (typeof raw.id === 'string') checks.idForm(raw.id, '');
  if (!BOOK_TYPES.includes(raw.type)) {
    checks.error('', `"type" must be one of ${BOOK_TYPES.join(', ')}`);
  }
  for (const key of ['style', 'guide']) {
    if (raw[key] !== undefined) {
      checks.error(
        '',
        `"${key}" is no longer used (every guide is one file): remove it`,
      );
    }
  }
  checks.text(raw, 'title', '');
  checks.text(raw, 'author', '');
  for (const key of ['subtitle', 'edition', 'upTo']) {
    checks.text(raw, key, '', false);
  }
  if (raw.year !== undefined && !Number.isInteger(raw.year)) {
    checks.error('', '"year" must be a whole number');
  }
  checks.flag(raw, 'sample', '');
}

/**
 * @param {FieldChecks} checks
 * @param {unknown} source
 */
function checkSource(checks, source) {
  if (!isObject(source)) {
    checks.error('', '"source" must be an object');
    return;
  }
  if (source.kind !== 'book-file' && source.kind !== 'summaries') {
    checks.error('source', '"kind" must be "book-file" or "summaries"');
  }
  checks.text(source, 'file', 'source', false);
  checks.text(source, 'skill', 'source', false);
  if (
    source.effort !== undefined &&
    !['light', 'standard', 'full'].includes(source.effort)
  ) {
    checks.error('source', '"effort" must be light, standard or full');
  }
  if (
    source.written !== undefined &&
    !(typeof source.written === 'string' && DATE.test(source.written))
  ) {
    checks.error('source', '"written" must be a date, YYYY-MM-DD');
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} part
 * @param {string} p
 */
function checkPart(checks, part, p) {
  checks.uniqueId(part, p);
  checks.text(part, 'label', p, false);
  checks.text(part, 'title', p, false);
  checks.noTheme(part, p);
  checks.objects(part, 'chapters', p, (chapter, cp) =>
    checkChapter(checks, chapter, cp),
  );
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} chapter
 * @param {string} p
 */
function checkChapter(checks, chapter, p) {
  checks.uniqueId(chapter, p);
  checks.text(chapter, 'number', p);
  checks.text(chapter, 'title', p);
  const { length, screens, sections } = chapter;
  if (length !== undefined && !(typeof length === 'number' && length > 0)) {
    checks.error(p, '"length" must be a number > 0');
  }
  checks.flag(chapter, 'opener', p);
  if (screens !== undefined && sections !== undefined) {
    checks.error(p, 'use "screens" or "sections", not both');
  }
  if (screens !== undefined) checkScreens(checks, chapter, p);
  if (sections !== undefined) {
    checks.objects(chapter, 'sections', p, (section, sp) => {
      if (section.id !== undefined) checks.uniqueId(section, sp);
      checks.text(section, 'title', sp);
      checks.only(section, sp);
      checkScreens(checks, section, sp);
    });
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} parent A chapter or a section.
 * @param {string} p
 */
function checkScreens(checks, parent, p) {
  checks.objects(parent, 'screens', p, (screen, sp) =>
    checkScreen(checks, screen, sp),
  );
}

/**
 * True if a chapter of a book without errors has a screen.
 * @param {Raw} raw
 * @returns {boolean}
 */
function hasScreens(raw) {
  return raw.parts.some((/** @type {Raw} */ part) =>
    part.chapters.some(
      (/** @type {Raw} */ ch) =>
        ch.screens !== undefined || ch.sections !== undefined,
    ),
  );
}
