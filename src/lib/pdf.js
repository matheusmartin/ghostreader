// The PDF of a book: built at deploy time as pdf/<book>.pdf (scripts/build-pdfs.js). In
// development there is no built file, so the link opens the print view instead. The file has the
// colours of Paper; in another theme, the app changes them before it saves the file.

import { h } from './dom.js';
import { TYPE_NAMES } from '../screens/render.js';
import { printHash } from '../router.js';
import { schemeInUse } from './scheme.js';
import { colourMap, recolourPdf } from './pdf-colours.js';

/** @import { Book } from '../model/format.js' */

/**
 * "Harari - Nexus (2024) - Ideas.pdf"; a limit adds "- to Chapter 3".
 * @param {Book} b
 * @returns {string}
 */
function pdfFileName(b) {
  const surname = b.author.trim().split(/\s+/).pop();
  const type = TYPE_NAMES[b.type].replace(/\b\w/g, (c) => c.toUpperCase());
  const name = [surname, `${b.title}${b.year ? ` (${b.year})` : ''}`, type, b.upTo ? `to ${b.upTo}` : '']
    .filter(Boolean)
    .join(' - ');
  return `${name.replace(/[/\\:*?"<>|]/g, '')}.pdf`;
}

/**
 * @param {Book} b
 * @param {string} label
 * @param {string} className
 * @returns {HTMLAnchorElement}
 */
export function pdfLink(b, label, className) {
  const text = h('span', null, label);
  if (import.meta.env.DEV) {
    return h(
      'a',
      { class: className, href: printHash(b.id), title: 'Print view (the PDF is built when the app is built)' },
      text,
    );
  }
  const file = { href: `pdf/${encodeURIComponent(b.id)}.pdf`, download: pdfFileName(b), type: 'application/pdf' };
  let busy = false;
  const link = h(
    'a',
    {
      class: className,
      ...file,
      onclick: async (e) => {
        const scheme = schemeInUse();
        if (scheme === 'paper' && !busy) return;
        e.preventDefault();
        if (busy) return;
        busy = true;
        text.textContent = 'Making the PDF…';
        try {
          const response = await fetch(file.href);
          if (!response.ok) throw new Error(`${file.href}: ${response.status}`);
          const pdf = await recolourPdf(new Uint8Array(await response.arrayBuffer()), colourMap(scheme));
          const url = URL.createObjectURL(pdf);
          save({ ...file, href: url });
          setTimeout(() => URL.revokeObjectURL(url), 60_000);
        } catch (error) {
          // An old browser, or no connection: let the browser get the file as it is.
          console.error(error);
          save(file);
        } finally {
          busy = false;
          text.textContent = label;
        }
      },
    },
    text,
  );
  return link;
}

/** Downloads a file as a tap on a link does. */
function save(attrs) {
  const a = h('a', { ...attrs, hidden: true });
  document.body.append(a);
  a.click();
  a.remove();
}
