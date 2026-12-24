// @vitest-environment happy-dom
import { screen } from '@testing-library/dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as books from '../data/books.js';
import { renderLibrary } from './library.js';

vi.mock('../data/books.js', { spy: true });

describe('library', () => {
  let view;
  afterEach(() => {
    view.destroy();
    vi.restoreAllMocks();
  });

  it('shows a card for each book, and a tap opens the book', async () => {
    const open = vi.fn();
    view = renderLibrary(document.body, { open });
    const card = await screen.findByRole('button', { name: 'Read Plexus by Henry Miller' });
    expect(document.querySelectorAll('.book-card.broken')).toHaveLength(0);
    card.click();
    expect(open).toHaveBeenCalledExactlyOnceWith('plexus-fiction');
  });

  it('says that the books did not load, for example without a connection', async () => {
    vi.spyOn(books, 'loadAllBooks').mockRejectedValue(new TypeError('Failed to fetch'));
    view = renderLibrary(document.body, { open: () => {} });
    expect((await screen.findByRole('alert')).textContent).toContain('The books did not load.');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});
