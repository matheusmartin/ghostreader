// The Platform of the browser. Only main.jsx uses it: the UI tests use a fake (testing/FakePlatform.js).

import { loadAllBooks, loadBook, resolveBookId } from '../data/Books.js';
import { currentHash, goBack, goToHash, noteHash, onHashChange, replaceHash } from '../services/Address.js';
import { enterFullscreen, keepAwake, prefersReducedMotion, vibrate } from '../services/Device.js';
import { downloadPdf } from '../services/Pdf.js';
import { getSchemeChoice, schemeInUse, setScheme } from '../services/Scheme.js';

/** @import { Platform } from './Platform.js' */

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
