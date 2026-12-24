// The platform of the UI tests: no browser history, no files, no saved theme
// and no motion.

import { validateBook } from '../../model/validate.js';

/**
 * @import { LoadedBook } from '../../data/books.js'
 * @import { Book } from '../../model/format.js'
 * @import { SchemeChoice } from '../../model/schemes.js'
 * @import { Address, Books, Platform, ThemeSetting } from '../platform.js'
 */

/**
 * An {@link Address} in memory, as the history of a browser tab: a list of
 * addresses and the current one. As in a browser, the functions of `onChange`
 * run after a change, not during it.
 * @implements {Address}
 */
export class FakeAddress {
  /**
   * @type {Set<() => void>}
   * @private
   */
  handlers = new Set();

  /**
   * @param {string} [hash] The address of the first page, for example
   *     `#/read/b`.
   */
  constructor(hash = '#/') {
    this.entries = [hash];
  }

  /** @returns {string} */
  hash() {
    return this.entries[this.entries.length - 1];
  }

  /** @param {string} hash */
  go(hash) {
    this.entries.push(hash);
    this.changed();
  }

  /** @param {string} hash */
  replace(hash) {
    this.entries[this.entries.length - 1] = hash;
    this.changed();
  }

  /** @param {string} hash */
  note(hash) {
    this.entries[this.entries.length - 1] = hash;
  }

  back() {
    if (this.entries.length === 1) return;
    this.entries.pop();
    this.changed();
  }

  /**
   * @param {() => void} handler
   * @returns {() => void}
   */
  onChange(handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  /** @private */
  changed() {
    queueMicrotask(() => this.handlers.forEach((handler) => handler()));
  }
}

/**
 * The {@link Books} of a list. With `offline`, no file loads.
 * @implements {Books}
 */
export class FakeBooks {
  offline = false;

  /**
   * @param {any[]} files The content of the book files. A test can give a file
   *     with mistakes.
   */
  constructor(files) {
    /** @type {LoadedBook[]} */
    this.loaded = files.map(
      (file) =>
        /** @type {LoadedBook} */ ({ id: file.id, ...validateBook(file) }),
    );
  }

  /** @returns {Promise<LoadedBook[]>} */
  async loadAll() {
    if (this.offline) throw new TypeError('Failed to fetch');
    return this.loaded;
  }

  /**
   * @param {string} id
   * @returns {Promise<LoadedBook | null>}
   */
  async load(id) {
    if (this.offline) throw new TypeError('Failed to fetch');
    return this.loaded.find((book) => book.id === id) ?? null;
  }

  /**
   * An old link can have the id of a book and more: "b-recap".
   * @param {string} id
   * @returns {string | null}
   */
  resolve(id) {
    return (
      this.loaded.find((book) => id === book.id || id.startsWith(`${book.id}-`))
        ?.id ?? null
    );
  }
}

/** @implements {ThemeSetting} */
export class FakeTheme {
  /** @type {SchemeChoice} */
  picked = 'auto';

  /** @returns {SchemeChoice} */
  choice() {
    return this.picked;
  }

  /** @returns {string} */
  inUse() {
    return this.picked === 'auto' ? 'paper' : this.picked;
  }

  /** @param {string} id */
  choose(id) {
    this.picked = id;
  }
}

/**
 * A {@link Platform} without a browser. `calls` has the names of the actions
 * that the app asked for, in order. The clock stands still until the test adds
 * to `time`.
 * @implements {Platform}
 */
export class FakePlatform {
  hasPdfs = true;
  time = 0;
  /** @type {string[]} */
  calls = [];
  /**
   * The result of the next downloads. A test can give a promise that it ends
   * later.
   */
  downloading = Promise.resolve();

  /**
   * @param {object} [options]
   * @param {string} [options.hash] The address of the first page.
   * @param {any[]} [options.books] The content of the book files.
   */
  constructor({ hash, books = [] } = {}) {
    this.address = new FakeAddress(hash);
    this.books = new FakeBooks(books);
    this.theme = new FakeTheme();
  }

  /** @type {Platform['downloadPdf']} */
  downloadPdf = (/** @type {Book} */ book) => {
    this.calls.push(`download ${book.id}`);
    return this.downloading;
  };
  print = () => void this.calls.push('print');
  reload = () => void this.calls.push('reload');
  enterFullscreen = async () => void this.calls.push('full screen');
  keepAwake = () => {
    this.calls.push('awake');
    return () => void this.calls.push('asleep');
  };
  reducedMotion = () => true;
  vibrate = () => void this.calls.push('vibrate');
  now = () => this.time;
}
