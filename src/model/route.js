// Hash routes, so the app works from any folder:
//   #/                          library
//   #/read/<book>               a book, at its cover
//   #/read/<book>/<chapter>/<n> a book, at screen n of a chapter (n starts
//                               at 1)
//   #/print/<book>              the book on A4 pages: the PDF
//   #/check/<book>              every screen of a book, fitted at this window's
//                               size (scripts/check-screens.js)

/**
 * @typedef {{ name: 'library' }
 *   | { name: 'read'; bookId: string; chapterId: string | null;
 *       n: number | null }
 *   | { name: 'print'; bookId: string }
 *   | { name: 'check'; bookId: string }} Route
 */

/**
 * @param {string} hash
 * @returns {Route}
 */
export function parseRoute(hash) {
  const parts = hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map(decodeURIComponent);
  if (parts[0] === 'read' && parts[1]) {
    const n = Number.parseInt(parts[3] ?? '', 10);
    return {
      name: 'read',
      bookId: parts[1],
      chapterId: parts[2] ?? null,
      n: Number.isFinite(n) && n >= 1 ? n - 1 : null,
    };
  }
  if ((parts[0] === 'print' || parts[0] === 'check') && parts[1]) {
    return { name: parts[0], bookId: parts[1] };
  }
  return { name: 'library' };
}

/**
 * @param {string} bookId
 * @returns {string}
 */
export function printHash(bookId) {
  return `#/print/${encodeURIComponent(bookId)}`;
}

/**
 * @param {string} bookId
 * @param {string | null} [chapterId] Null: the address of the cover.
 * @param {number} [n]
 * @returns {string}
 */
export function readHash(bookId, chapterId = null, n = 0) {
  const base = `#/read/${encodeURIComponent(bookId)}`;
  if (chapterId === null) return base;
  return `${base}/${encodeURIComponent(chapterId)}/${n + 1}`;
}
