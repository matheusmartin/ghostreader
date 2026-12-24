// The Platform of the browser. Only main.jsx uses it: the UI tests use a fake
// (testing/fake_platform.js).

import { loadAllBooks, loadBook, resolveBookId } from '../data/books.js';
import {
  currentHash,
  goBack,
  goToHash,
  noteHash,
  onHashChange,
  replaceHash,
} from '../services/address.js';
import {
  enterFullscreen,
  keepAwake,
  prefersReducedMotion,
  vibrate,
} from '../services/device.js';
import { downloadPdf } from '../services/pdf.js';
import { getSchemeChoice, schemeInUse, setScheme } from '../services/scheme.js';

/** @import { Platform } from './platform.js' */

/**
 * The {@link Platform} of the browser.
 * @type {Platform}
 */
export const browserPlatform = {
  address: {
    hash: currentHash,
    go: goToHash,
    replace: replaceHash,
    note: noteHash,
    back: goBack,
    onChange: onHashChange,
  },
  books: { loadAll: loadAllBooks, load: loadBook, resolve: resolveBookId },
  theme: { choice: getSchemeChoice, inUse: schemeInUse, choose: setScheme },
  hasPdfs: !import.meta.env.DEV,
  /** @type {Platform['downloadPdf']} */
  downloadPdf: (book) => downloadPdf(book, schemeInUse()),
  /** @returns {void} */
  print: () => print(),
  /** @returns {void} */
  reload: () => location.reload(),
  enterFullscreen,
  keepAwake,
  reducedMotion: prefersReducedMotion,
  vibrate,
  /** @returns {number} */
  now: () => performance.now(),
};
