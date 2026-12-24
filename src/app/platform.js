// The parts of the app that need the browser. `browser_platform.js` uses the
// browser. The UI tests use a fake (`testing/fake_platform.js`).

/**
 * @import { LoadedBook } from '../data/books.js'
 * @import { Book } from '../model/format.js'
 * @import { SchemeChoice } from '../model/schemes.js'
 */

/**
 * The address of the browser tab after `#`. See `model/route.js`.
 * @typedef {object} Address
 * @property {() => string} hash The address now, from `#`. Example:
 *     `#/read/nexus-summary`.
 * @property {(hash: string) => void} go Goes to an address. The Back button
 *     then comes back.
 * @property {(hash: string) => void} replace Goes to an address in place of
 *     this one.
 * @property {(hash: string) => void} note Changes the address of this page. The
 *     function of `onChange` does not run.
 * @property {() => void} back Goes one page back, as the Back button does.
 * @property {(handler: () => void) => () => void} onChange Sets a function that
 *     runs each time the browser goes to another address. Returns the function
 *     that stops it.
 */

/**
 * The books of the library.
 * @typedef {object} Books
 * @property {() => Promise<LoadedBook[]>} loadAll It fails if a file does not
 *     load, for example without a connection.
 * @property {(id: string) => Promise<LoadedBook | null>} load Null if there is
 *     no such book.
 * @property {(id: string) => string | null} resolve The book to open for an id
 *     in a link, which can be an old one.
 */

/**
 * The theme, kept on the device.
 * @typedef {object} ThemeSetting
 * @property {() => SchemeChoice} choice The theme that the reader picked, or
 *     "auto".
 * @property {() => string} inUse The id of the theme on the page.
 * @property {(id: string) => void} choose
 */

/**
 * @typedef {object} Platform
 * @property {Address} address
 * @property {Books} books
 * @property {ThemeSetting} theme
 * @property {boolean} hasPdfs True if the PDFs are built. False in development.
 * @property {(book: Book) => Promise<void>} downloadPdf Downloads the PDF in
 *     the colours of the theme in use.
 * @property {() => void} print Opens the print dialog.
 * @property {() => void} reload Loads the page again.
 * @property {() => Promise<void>} enterFullscreen Call it from a click handler,
 *     or the browser refuses. Does nothing if the device has no full screen.
 * @property {() => () => void} keepAwake Keeps the screen on. Returns the
 *     function that lets it sleep again.
 * @property {() => boolean} reducedMotion True if the device asks for no
 *     animations.
 * @property {() => void} vibrate A short vibration, if the device has it.
 * @property {() => number} now A clock in ms.
 */

export {};
