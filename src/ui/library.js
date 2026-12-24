// The main screen: every book in src/books, one tile each. A book opens at its cover.
// Everything else (theme, full screen, install, update) is in the menu: hold anywhere (ui/menu.js).

import { h } from '../lib/dom.js';
import { loadAllBooks } from '../data/books.js';
import { guideLabel } from '../screens/render.js';
import { pdfLink } from '../lib/pdf.js';
import { onUpdateReady } from '../pwa.js';
import { HOLD_HELP, openMenu, useMenu } from './menu.js';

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
  // The one pointer to the menu. When a new version waits, it says so: the update is in the menu.
  const hint = h('button', { type: 'button', class: 'lib-hint', onclick: () => openMenu() });
  const syncHint = () => {
    hint.replaceChildren(
      onUpdateReady.ready
        ? h('span', null, h('b', null, 'Update ready.'), ' Hold anywhere for the menu.')
        : h('span', null, h('b', null, 'Hold'), ' anywhere for the menu: theme, full screen and more.'),
    );
  };
  const el = h('div', { class: 'library' },
    h('header', { class: 'lib-head' },
      h('h1', null, 'Ghostreader'),
      hint,
    ),
    grid,
  );
  root.append(el);
  syncHint();
  const offUpdate = onUpdateReady.subscribe(syncHint);

  const offMenu = useMenu({
    label: 'Library',
    title: 'Ghostreader',
    help: [
      ['Tap a book', 'Read it'],
      HOLD_HELP,
    ],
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
