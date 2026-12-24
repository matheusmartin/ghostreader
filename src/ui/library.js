// The main screen: every book in src/books, one tile each. A book opens at its cover.
// Everything else (the theme) is in the menu: hold anywhere (ui/menu.js).

import { h } from '../lib/dom.js';
import { loadAllBooks } from '../data/books.js';
import { guideLabel } from '../screens/render.js';
import { useMenu } from './menu.js';

/**
 * @typedef {object} LibraryOptions
 * @property {(bookId: string) => void} open
 */

/**
 * @param {HTMLElement} root
 * @param {LibraryOptions} opts
 * @returns {{ destroy: () => void }}
 */
export function renderLibrary(root, opts) {
  const grid = h('div', { class: 'lib-grid', 'aria-busy': 'true' });
  const el = h('div', { class: 'library' }, h('header', { class: 'lib-head' }, h('h1', null, 'Ghostreader')), grid);
  root.append(el);

  const offMenu = useMenu({
    label: 'Library',
    title: 'Ghostreader',
  });

  let alive = true;
  const show = (...children) => {
    if (!alive) return;
    grid.removeAttribute('aria-busy');
    grid.replaceChildren(...children);
  };
  void loadAllBooks().then(
    (books) => {
      if (books.length === 0) show(h('p', { class: 'lib-empty' }, 'No books yet. Add a book file to src/books.'));
      else show(...books.map((b) => (b.book ? card(b.book, opts) : brokenCard(b))));
    },
    () => show(noConnection()),
  );

  return {
    destroy() {
      alive = false;
      offMenu();
      el.remove();
    },
  };
}

/** The books did not load: no connection, or the page is older than the last deploy. A new load corrects both. */
function noConnection() {
  return h(
    'div',
    { class: 'lib-empty', role: 'alert' },
    h('p', null, 'The books did not load. Check your connection, then try again.'),
    h('button', { type: 'button', class: 'btn', onclick: () => location.reload() }, 'Try again'),
  );
}

function brokenCard(loaded) {
  return h(
    'div',
    { class: 'book-card broken' },
    h('span', { class: 'label' }, 'Cannot open'),
    h('span', { class: 'bc-title' }, `${loaded.id}.json`),
    h('span', { class: 'bc-error' }, loaded.errors[0] ?? 'Unknown error'),
    loaded.errors.length > 1 ? h('span', { class: 'bc-error' }, `and ${loaded.errors.length - 1} more problems`) : null,
  );
}

/** The whole card opens the book. The PDF is in the book's menu (ui/book-menu.js). */
function card(b, opts) {
  return h(
    'div',
    { class: 'book-card' },
    h('button', {
      type: 'button',
      class: 'bc-open',
      'aria-label': `Read ${b.title} by ${b.author}`,
      onclick: () => opts.open(b.id),
    }),
    h(
      'span',
      { class: 'bc-top' },
      h('span', { class: 'label' }, guideLabel(b)),
      b.sample ? h('span', { class: 'tag grey' }, 'Sample') : null,
    ),
    h('span', { class: 'bc-title' }, b.title),
    b.subtitle ? h('span', { class: 'bc-sub' }, b.subtitle) : null,
    h('span', { class: 'bc-author' }, b.author),
  );
}
