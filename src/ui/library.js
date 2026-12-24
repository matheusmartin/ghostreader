// The main screen: every book in src/books, one tile each. A book opens at its cover.
// Everything else (theme, full screen, install, update) is in the menu: hold anywhere (ui/menu.js).

import { h } from '../lib/dom.js';
import { loadAllBooks } from '../data/books.js';
import { guideLabel } from '../screens/render.js';
import { pdfLink } from '../lib/pdf.js';
import { onUpdateReady } from '../pwa.js';
import { openMenu, useMenu } from './menu.js';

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
  // Only when a new version waits: opens the menu, which has the update.
  const update = h('button', { type: 'button', class: 'lib-update', onclick: () => openMenu() }, 'Update ready');
  const syncUpdate = () => { update.hidden = !onUpdateReady.ready; };
  const el = h('div', { class: 'library' },
    h('header', { class: 'lib-head' },
      h('h1', null, 'Ghostreader'),
      update,
    ),
    grid,
  );
  root.append(el);
  syncUpdate();
  const offUpdate = onUpdateReady.subscribe(syncUpdate);

  const offMenu = useMenu({
    label: 'Library',
    title: 'Ghostreader',
  });

  let alive = true;
  void loadAllBooks().then((books) => {
    if (!alive) return;
    grid.removeAttribute('aria-busy');
    grid.replaceChildren(...books.map((b) => (b.book ? card(b.book, opts) : brokenCard(b))));
    if (books.length === 0) grid.append(h('p', { class: 'lib-empty' }, 'No books yet. Add a book file to src/books.'));
  });

  return {
    destroy() {
      alive = false;
      offUpdate();
      offMenu();
      el.remove();
    },
  };
}

function brokenCard(loaded) {
  return h('div', { class: 'book-card broken' },
    h('span', { class: 'label' }, 'Cannot open'),
    h('span', { class: 'bc-title' }, `${loaded.id}.json`),
    h('span', { class: 'bc-error' }, loaded.errors[0] ?? 'Unknown error'),
    loaded.errors.length > 1 ? h('span', { class: 'bc-error' }, `and ${loaded.errors.length - 1} more problems`) : null,
  );
}

/** The whole card opens the book; the actions sit on top of it. */
function card(b, opts) {
  const open = () => opts.open(b.id);
  return h('div', { class: 'book-card' },
    h('button', { type: 'button', class: 'bc-open', 'aria-label': `Read ${b.title} by ${b.author}`, onclick: open }),
    h('span', { class: 'bc-top' }, h('span', { class: 'label' }, guideLabel(b)), b.sample ? h('span', { class: 'tag grey' }, 'Sample') : null),
    h('span', { class: 'bc-title' }, b.title),
    b.subtitle ? h('span', { class: 'bc-sub' }, b.subtitle) : null,
    h('span', { class: 'bc-author' }, b.author),
    h('span', { class: 'bc-actions' },
      h('button', { type: 'button', class: 'btn small primary', onclick: open }, 'Read'),
      h('span', { class: 'bc-pdf' }, pdfLink(b, 'Download PDF', 'btn small')),
    ),
  );
}
