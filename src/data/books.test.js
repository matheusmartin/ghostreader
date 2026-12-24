// `npm run validate` runs this file: every book in src/books must pass the
// format check.

import { describe, expect, it } from 'vitest';
import { validateBook } from '../model/validate.js';
import { lintBook } from '../model/lint.js';
import { resolveBookId } from './books.js';
import { CHART_KINDS, SCREEN_TYPES } from '../model/format.js';

const files = import.meta.glob('../books/*.json', {
  eager: true,
  import: 'default',
});

describe('bundled books', () => {
  it('has at least one book', () => {
    expect(Object.keys(files).length).toBeGreaterThan(0);
  });

  for (const [path, raw] of Object.entries(files)) {
    const file = path.replace(/^.*\//, '');
    it(`${file} is a valid book`, () => {
      const { errors } = validateBook(raw);
      expect(errors, errors.join('\n')).toEqual([]);
      expect(
        /** @type {{ id: string }} */ (raw).id,
        'the id must match the file name',
      ).toBe(file.replace(/\.json$/, ''));
    });
    it(`${file} follows the content rules`, () => {
      const { book } = validateBook(raw);
      const problems = book ? lintBook(book) : [];
      expect(problems, problems.join('\n')).toEqual([]);
    });
  }
});

describe('validateBook', () => {
  it('rejects personal data: there is no highlights or notes screen', () => {
    const { errors } = validateBook({
      format: 1,
      id: 'x',
      type: 'ideas',
      title: 'X',
      author: 'Y',
      parts: [
        {
          id: 'p',
          chapters: [
            {
              id: 'c',
              number: '1',
              title: 'One',
              screens: [
                { type: 'highlights', label: 'Your highlights', items: [] },
              ],
            },
          ],
        },
      ],
    });
    expect(errors).toEqual([
      'parts[0].chapters[0].screens[0]: "type" must be one of summary, points, steps, list, quiz, text, scenes, chart, figure',
    ]);
  });

  it('has four types only: the old names are errors', () => {
    const base = {
      format: 1,
      id: 'x',
      title: 'X',
      author: 'Y',
      parts: [
        {
          id: 'p',
          chapters: [
            {
              id: 'c',
              number: '1',
              title: 'One',
              screens: [{ type: 'text', paragraphs: ['Text.'] }],
            },
          ],
        },
      ],
    };
    for (const type of ['fiction', 'true-story', 'ideas', 'how-to']) {
      expect(validateBook({ ...base, type }).errors).toEqual([]);
    }
    for (const type of ['reading', 'done', 'non-fiction']) {
      expect(validateBook({ ...base, type }).errors).toEqual([
        '"type" must be one of fiction, true-story, ideas, how-to',
      ]);
    }
  });

  it('has a check for every screen type and chart kind', () => {
    /**
     * @param {object} screen
     * @returns {string[]}
     */
    const errorsOf = (screen) =>
      validateBook({
        format: 1,
        id: 'x',
        type: 'ideas',
        title: 'X',
        author: 'Y',
        parts: [
          {
            id: 'p',
            chapters: [
              { id: 'c', number: '1', title: 'One', screens: [screen] },
            ],
          },
        ],
      }).errors;
    // A screen with no content has missing fields; a type without a check
    // throws.
    for (const type of SCREEN_TYPES) {
      expect(errorsOf({ type }), type).not.toEqual([]);
    }
    for (const chart of CHART_KINDS) {
      expect(errorsOf({ type: 'chart', chart }), chart).not.toEqual([]);
    }
  });

  it('reports every problem with its path', () => {
    const { book, errors } = validateBook({
      format: 1,
      id: 'x',
      type: 'novel',
      title: 'X',
      author: 'Y',

      parts: [
        {
          id: 'p',
          theme: 'blue',
          chapters: [
            {
              id: 'c',
              number: '1',
              title: 'One',
              screens: [
                { type: 'summary', label: 'In short' },
                { type: 'chart', chart: 'pie' },
              ],
            },
            { id: 'c', number: '2', title: 'Two', screens: [], sections: [] },
          ],
        },
      ],
    });
    expect(book).toBeNull();
    expect(errors).toEqual([
      '"type" must be one of fiction, true-story, ideas, how-to',
      'parts[0]: "theme" is no longer used (one colour for the whole book): remove it',
      'parts[0].chapters[0].screens[0]: missing "text"',
      'parts[0].chapters[0].screens[1]: "chart" must be one of bars, compare, flow, timeline, network, threads, cycle, matrix, branches, layers, mindmap, xy',
      'parts[0].chapters[1]: id "c" is used twice',
      'parts[0].chapters[1]: use "screens" or "sections", not both',
      'parts[0].chapters[1]: "screens" needs at least 1 item',
      'parts[0].chapters[1]: "sections" needs at least 1 item',
    ]);
  });
});

describe('one file per guide', () => {
  it('has no styles: "style" and "guide" are errors in every type', () => {
    const base = {
      format: 1,
      id: 'x',
      title: 'T',
      author: 'A',
      parts: [
        {
          id: 'p',
          chapters: [
            {
              id: 'c',
              number: '1',
              title: 'One',
              screens: [{ type: 'summary', label: 'In short', text: 'Text.' }],
            },
          ],
        },
      ],
    };
    for (const type of ['fiction', 'true-story', 'ideas', 'how-to']) {
      expect(
        validateBook({ ...base, type, guide: 'x', style: 'recap' }).errors,
      ).toEqual([
        '"style" is no longer used (every guide is one file): remove it',
        '"guide" is no longer used (every guide is one file): remove it',
      ]);
    }
  });

  it('opens the book from a link to one of its old style files', () => {
    expect(resolveBookId('plexus-fiction-recap')).toBe('plexus-fiction');
    expect(resolveBookId('nexus-summary-map')).toBe('nexus-summary');
    expect(resolveBookId('plexus-fiction')).toBe('plexus-fiction');
    expect(resolveBookId('no-such-book-map')).toBeNull();
  });
});
