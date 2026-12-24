// The download of a book's PDF. It is built at deploy time
// (scripts/build-pdfs.js), in the colours of Paper. In another theme, the app
// changes them before it saves the file.

import { pdfFile } from '../model/pdf_file.js';
import { colourMap, recolourPdf } from './pdf_colours.js';

/**
 * @import { Book } from '../model/format.js'
 * @import { PdfFile } from '../model/pdf_file.js'
 */

/**
 * @param {Book} book
 * @param {string} scheme The id of the theme for the colours.
 * @returns {Promise<void>}
 */
export async function downloadPdf(book, scheme) {
  const file = pdfFile(book);
  try {
    const response = await fetch(file.href);
    if (!response.ok) throw new Error(`${file.href}: ${response.status}`);
    const pdf = await recolourPdf(
      new Uint8Array(await response.arrayBuffer()),
      colourMap(scheme),
    );
    const url = URL.createObjectURL(pdf);
    save({ ...file, href: url });
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    // An old browser, or no connection: let the browser get the file as it is.
    console.error(error);
    save(file);
  }
}

/**
 * Downloads a file as a tap on a link does.
 * @param {PdfFile} file
 */
function save(file) {
  const a = Object.assign(document.createElement('a'), file, { hidden: true });
  document.body.append(a);
  a.click();
  a.remove();
}
