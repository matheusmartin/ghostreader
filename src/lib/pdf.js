// The PDF of a book: built at deploy time as pdf/<book>.pdf (scripts/build-pdfs.js). In
// development there is no built file, so the link opens the print view instead.

import { h } from './dom.js';
import { TYPE_NAMES, STYLE_NAMES } from '../screens/render.js';
import { printHash } from '../router.js';

/** @import { Book } from '../model/format.js' */

/**
 * "Harari - Nexus (2024) - Ideas.pdf"; a style and a limit add "- Recap - to Chapter 3".
 * @param {Book} b
 * @returns {string}
 */
function pdfFileName(b) {
  const surname = b.author.trim().split(/\s+/).pop();
  const type = TYPE_NAMES[b.type].replace(/\b\w/g, (c) => c.toUpperCase());
  const style = b.style ? STYLE_NAMES[b.style] : '';
  const name = [surname, `${b.title}${b.year ? ` (${b.year})` : ''}`, type, style, b.upTo ? `to ${b.upTo}` : '']
    .filter(Boolean)
    .join(' - ');
  return `${name.replace(/[/\\:*?"<>|]/g, '')}.pdf`;
}

/**
 * @param {Book} b
 * @param {string} [label='PDF']
 * @param {string} [className='btn']
 * @returns {HTMLAnchorElement}
 */
export function pdfLink(b, label = 'PDF', className = 'btn') {
  if (import.meta.env.DEV) {
    return h('a', { class: className, href: printHash(b.id), title: 'Print view (the PDF is built when the app is built)' }, label);
  }
  return h('a', { class: className, href: `pdf/${encodeURIComponent(b.id)}.pdf`, download: pdfFileName(b), type: 'application/pdf' }, label);
}
