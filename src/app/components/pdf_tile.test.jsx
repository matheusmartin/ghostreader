import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { BOOK } from '../testing/book.js';
import { FakePlatform } from '../testing/fake_platform.js';
import { PdfTile } from './pdf_tile.jsx';

afterEach(cleanup);

/**
 * Clicks the link. Returns true if the browser follows it.
 * @returns {boolean}
 */
function click() {
  const link = screen.getByRole('link');
  const event = createEvent.click(link);
  fireEvent(link, event);
  return !event.defaultPrevented;
}

describe('PDF button', () => {
  it('leaves the built file to the browser in Paper', () => {
    const platform = new FakePlatform();
    render(<PdfTile platform={platform} book={BOOK} />);
    expect(
      screen.getByRole('link', { name: 'Download PDF' }).getAttribute('href'),
    ).toBe('pdf/book.pdf');
    expect(click()).toBe(true);
    expect(platform.calls).toEqual([]);
  });

  it('makes the PDF in the colours of another theme, once at a time', async () => {
    const platform = new FakePlatform();
    platform.theme.choose('nord');
    /** @type {() => void} */
    let finish = () => {};
    platform.downloading = new Promise((resolve) => {
      finish = () => resolve();
    });
    render(<PdfTile platform={platform} book={BOOK} />);
    expect(click()).toBe(false);
    await screen.findByRole('link', { name: 'Making the PDF…' });
    expect(click()).toBe(false);
    expect(platform.calls).toEqual(['download book']);
    finish();
    expect(
      await screen.findByRole('link', { name: 'Download PDF' }),
    ).toBeTruthy();
  });

  it('opens the print view in development', () => {
    const platform = new FakePlatform();
    platform.hasPdfs = false;
    render(<PdfTile platform={platform} book={BOOK} />);
    expect(
      screen.getByRole('link', { name: 'Download PDF' }).getAttribute('href'),
    ).toBe('#/print/book');
  });
});
