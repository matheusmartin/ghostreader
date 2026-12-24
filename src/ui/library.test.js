// @vitest-environment happy-dom
import { screen } from '@testing-library/dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderLibrary } from './library.js';

vi.mock('../pwa.js', () => ({ onUpdateReady: { ready: false, subscribe: () => () => {} }, applyUpdate: () => {} }));

describe('library', () => {
  let view;
  afterEach(() => view.destroy());

  it('shows a card for each book, and a tap opens the book', async () => {
    const open = vi.fn();
    view = renderLibrary(document.body, { open });
    const card = await screen.findByRole('button', { name: 'Read Plexus by Henry Miller' });
    expect(document.querySelectorAll('.book-card.broken')).toHaveLength(0);
    card.click();
    expect(open).toHaveBeenCalledExactlyOnceWith('plexus-fiction');
  });

  it('hides the update button when no new version waits', () => {
    view = renderLibrary(document.body, { open: () => {} });
    expect(screen.queryByRole('button', { name: 'Update ready' })).toBeNull();
  });
});
