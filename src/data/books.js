// The library: every src/books/<id>.json file is a book. Drop a file in that folder and it
// appears in the library after the next build. Each file loads only when needed.
// Fiction comes in four styles, one file each ("<guide>-<style>"); the library
// groups them. The other types are one file, with no styles.

import { validateBook } from '../model/validate.js';
import { STYLES } from '../model/format.js';

/** @import { Book, Style } from '../model/format.js' */

const files = import.meta.glob('../books/*.json', { import: 'default' });

const idOf = (path) => path.replace(/^.*\/|\.json$/g, '');
const loaders = new Map(Object.entries(files).map(([path, load]) => [idOf(path), load]));

/** @typedef {{ id: string; book: Book; errors: [] } | { id: string; book: null; errors: string[] }} LoadedBook */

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
      if (book && book.id !== id) return { id, book: null, errors: [`"id" is "${book.id}" but the file is ${id}.json`] };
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
 * One tile of the library: a guide and its files by style, or one file without a guide.
 * @typedef {object} GuideEntry
 * @property {string} id
 * @property {Partial<Record<Style, Book>>} styles
 * @property {LoadedBook} [broken] A file that did not validate: shown as its own broken tile.
 */

/**
 * @param {LoadedBook[]} books
 * @returns {GuideEntry[]}
 */
export function groupGuides(books) {
  const entries = new Map();
  for (const b of books) {
    if (!b.book) {
      entries.set(b.id, { id: b.id, styles: {}, broken: b });
      continue;
    }
    const key = b.book.guide ?? b.book.id;
    const entry = entries.get(key) ?? { id: key, styles: {} };
    entry.styles[b.book.style ?? 'map'] = b.book;
    entries.set(key, entry);
  }
  return [...entries.values()];
}

/**
 * The file of the same guide in another style, if there is one.
 * @param {Book} book
 * @param {Style} style
 * @returns {string | null}
 */
export function siblingId(book, style) {
  if (!book.guide) return null;
  const id = `${book.guide}-${style}`;
  return loaders.has(id) ? id : null;
}

/**
 * The styles a book's guide has, in the standard order.
 * @param {Book} book
 * @returns {Style[]}
 */
export function guideStyles(book) {
  return book.guide ? STYLES.filter((s) => loaders.has(`${book.guide}-${s}`)) : [];
}

/**
 * The file to open for an id in a link. A guide with styles: a link that names the guide itself
 * opens its Map file. The other types have no styles: a link to one of its old style files
 * ("nexus-summary-recap") opens the book.
 * @param {string} id
 * @returns {string | null}
 */
export function resolveBookId(id) {
  if (loaders.has(id)) return id;
  if (loaders.has(`${id}-map`)) return `${id}-map`;
  const m = id.match(new RegExp(`^(.+)-(${STYLES.join('|')})$`));
  return m && loaders.has(m[1]) ? m[1] : null;
}
