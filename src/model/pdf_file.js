// The built PDF of a book: pdf/<book>.pdf (scripts/build-pdfs.js).

import { TYPE_NAMES } from './format.js';

/** @import { Book } from './format.js' */

/**
 * The attributes of a link that downloads the file.
 * @typedef {object} PdfFile
 * @property {string} href
 * @property {string} download The name of the downloaded file.
 * @property {string} type
 */

/**
 * @param {Book} book
 * @returns {PdfFile}
 */
export function pdfFile(book) {
  return {
    href: `pdf/${encodeURIComponent(book.id)}.pdf`,
    download: fileName(book),
    type: 'application/pdf',
  };
}

/**
 * "Harari - Nexus (2024) - Ideas.pdf"; a limit adds "- to Chapter 3".
 * @param {Book} b
 * @returns {string}
 */
function fileName(b) {
  const surname = b.author.trim().split(/\s+/).pop();
  const type = TYPE_NAMES[b.type].replace(/\b\w/g, (c) => c.toUpperCase());
  const name = [
    surname,
    `${b.title}${b.year ? ` (${b.year})` : ''}`,
    type,
    b.upTo ? `to ${b.upTo}` : '',
  ]
    .filter(Boolean)
    .join(' - ');
  return `${name.replace(/[/\\:*?"<>|]/g, '')}.pdf`;
}
