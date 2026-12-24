// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { downloadPdf } from './pdf.js';
import { recolourPdf } from './pdf_colours.js';

/** @import { Book } from '../model/format.js' */

/** @type {Book} */
const BOOK = {
  format: 1,
  id: 'book',
  type: 'ideas',
  title: 'The Book',
  author: 'A Writer',
  parts: [],
};

vi.mock('./pdf_colours.js', () => ({
  colourMap: (/** @type {string} */ id) => id,
  recolourPdf: vi.fn(),
}));

/**
 * The links that the browser followed: the address and the name of the file.
 */
/** @type {string[][]} */
let saved = [];

/** @this {HTMLAnchorElement} */
function followLink() {
  saved.push([String(this.getAttribute('href')), this.download]);
}

beforeEach(() => {
  saved = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(followLink);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:nord');
  vi.mocked(recolourPdf).mockResolvedValue(new Blob());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('downloadPdf', () => {
  it('saves the built file in the colours of the theme', async () => {
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array([1, 2])));
    await downloadPdf(BOOK, 'nord');
    expect(recolourPdf).toHaveBeenCalledWith(new Uint8Array([1, 2]), 'nord');
    expect(saved).toEqual([['blob:nord', 'Writer - The Book - Ideas.pdf']]);
    expect(document.querySelector('a')).toBeNull();
  });

  it('lets the browser get the built file when the colours cannot change', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
    await downloadPdf(BOOK, 'nord');
    expect(saved).toEqual([['pdf/book.pdf', 'Writer - The Book - Ideas.pdf']]);
  });
});
