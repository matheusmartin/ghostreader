// The library: every src/books/<id>.json file is a book. Drop a file in that
// folder and it appears in the library after the next build. Each file loads
// only when needed.

import { validateBook } from '../model/validate.js';

/** @import { Book } from '../model/format.js' */

const files = import.meta.glob('../books/*.json', { import: 'default' });

/**
 * @param {string} path
 * @returns {string}
 */
function idOf(path) {
  return path.replace(/^.*\/|\.json$/g, '');
}
const loaders = new Map(
  Object.entries(files).map(([path, load]) => [idOf(path), load]),
);

/**
 * @typedef {{ id: string; book: Book; errors: [] } | { id: string; book: null;
 *     errors: string[] }} LoadedBook
 */

const cache = new Map();

/** @returns {string[]} */
function bookIds() {
  return [...loaders.keys()].sort();
}

/**
 * @param {string} id
 * @returns {Promise<LoadedBook | null>}
 */
export function loadBook(id) {
  const load = loaders.get(id);
  if (!load) return Promise.resolve(null);
  let p = cache.get(id);
  if (!p) {
    p = load().then((raw) => {
      const { book, errors } = validateBook(raw);
      if (book && book.id !== id) {
        return {
          id,
          book: null,
          errors: [`"id" is "${book.id}" but the file is ${id}.json`],
        };
      }
      if (!book) {
        console.warn(`Book ${id}.json has errors:\n${errors.join('\n')}`);
        return { id, book: null, errors };
      }
      return { id, book, errors: [] };
    });
    cache.set(id, p);
  }
  return p;
}

/** @returns {Promise<LoadedBook[]>} */
export async function loadAllBooks() {
  const all = await Promise.all(bookIds().map(loadBook));
  return all.filter((b) => b !== null);
}

/**
 * Guides once had one file per style ("plexus-fiction-recap"): the end of those
 * ids.
 */
const OLD_STYLE = /-(map|recap|recall|layers)$/;

/**
 * The file to open for an id in a link. A link to an old style file opens the
 * book.
 * @param {string} id
 * @returns {string | null}
 */
export function resolveBookId(id) {
  if (loaders.has(id)) return id;
  const book = id.replace(OLD_STYLE, '');
  return loaders.has(book) ? book : null;
}
