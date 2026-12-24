import { describe, expect, it } from 'vitest';
import { validateBook } from './validate.js';

/**
 * The content of a book file, with some of its fields different.
 * @param {Record<string, unknown>} [fields]
 * @param {unknown[]} [screens] The screens of its one chapter.
 * @returns {Record<string, unknown>}
 */
function file(
  fields = {},
  screens = [{ type: 'text', paragraphs: ['Text.'] }],
) {
  return {
    format: 1,
    id: 'nexus',
    type: 'ideas',
    title: 'Nexus',
    author: 'A Writer',
    parts: [
      {
        id: 'p1',
        chapters: [{ id: 'ch1', number: '1', title: 'One', screens }],
      },
    ],
    ...fields,
  };
}

/**
 * @param {unknown[]} screens
 * @returns {string[]}
 */
function screenErrors(...screens) {
  return validateBook(file({}, screens)).errors;
}

describe('validateBook', () => {
  it('gives the book when the file has no mistake', () => {
    const raw = file();
    expect(validateBook(raw)).toEqual({ book: raw, errors: [] });
  });

  it('gives no book for something else', () => {
    expect(validateBook([])).toEqual({
      book: null,
      errors: ['the book must be a JSON object'],
    });
  });

  it('finds all the mistakes in one pass', () => {
    const { book, errors } = validateBook(
      file({
        format: 2,
        id: 'a b',
        type: 'poem',
        title: '',
        author: undefined,
      }),
    );
    expect(book).toBeNull();
    expect(errors).toEqual([
      '"format" must be 1',
      '"id" may use only letters, digits and hyphens',
      '"type" must be one of fiction, true-story, ideas, how-to',
      '"title" must be a non-empty string',
      'missing "author"',
    ]);
  });

  it('gives the path of a mistake', () => {
    expect(
      screenErrors({ type: 'quiz', label: 'Test', questions: [{ q: 'Who?' }] }),
    ).toEqual(['parts[0].chapters[0].screens[0].questions[0]: missing "a"']);
    expect(screenErrors({ type: 'song' })[0]).toMatch(
      /^parts\[0\]\.chapters\[0\]\.screens\[0\]: "type" must be one of/,
    );
  });

  it('allows each id one time', () => {
    const chapter = {
      id: 'p1',
      number: '1',
      title: 'One',
      screens: [{ type: 'text', paragraphs: ['Text.'] }],
    };
    expect(
      validateBook(file({ parts: [{ id: 'p1', chapters: [chapter] }] })).errors,
    ).toEqual(['parts[0].chapters[0]: id "p1" is used twice']);
  });

  it('needs one chapter that is written', () => {
    const chapters = [{ id: 'ch1', number: '1', title: 'One' }];
    expect(
      validateBook(file({ parts: [{ id: 'p1', chapters }] })).errors,
    ).toEqual(['the book has no screens: write at least one chapter']);
  });

  it('needs each person of a scene in the list of the people, and one turning point', () => {
    const scenes = {
      type: 'scenes',
      people: [{ name: 'Henry' }],
      scenes: [{ text: 'They meet.', with: ['Henry', 'Mona'] }],
    };
    expect(screenErrors(scenes)).toEqual([
      'parts[0].chapters[0].screens[0].scenes[0]: "Mona" is not in "people"',
      'parts[0].chapters[0].screens[0]: mark one item as "key" (the turning point)',
    ]);
  });
});
