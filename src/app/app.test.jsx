import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './app.jsx';
import { BOOK } from './testing/book.js';
import { FakePlatform } from './testing/fake_platform.js';

afterEach(cleanup);

/**
 * @param {string} key
 * @returns {boolean}
 */
function press(key) {
  return fireEvent.keyDown(document.body, { key });
}

/**
 * @param {string} [hash]
 * @returns {FakePlatform}
 */
function start(hash) {
  const platform = new FakePlatform({ hash, books: [BOOK] });
  render(<App platform={platform} />);
  return platform;
}

/**
 * Opens the menu, and waits until it accepts clicks: it ignores them for a
 * moment after it opens.
 * @param {FakePlatform} platform
 */
function openMenu(platform) {
  press('Escape');
  platform.time += 1000;
}

function library() {
  return screen.findByRole('button', { name: 'Read The Book by A Writer' });
}

describe('addresses', () => {
  it('opens a book from the library in full screen, and Library goes back to it', async () => {
    const platform = start();
    fireEvent.click(await library());
    await screen.findByRole('main');
    expect(platform.calls).toContain('full screen');
    expect(platform.address.entries).toEqual(['#/', '#/read/book']);
    openMenu(platform);
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    await library();
    expect(platform.address.entries).toEqual(['#/']);
  });

  it('opens a link at its screen, and Library then replaces the address', async () => {
    const platform = start('#/read/book/ch2/2');
    expect(await screen.findByText('Text of chapter 2')).toBeTruthy();
    openMenu(platform);
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    await library();
    expect(platform.address.entries).toEqual(['#/']);
  });

  it('keeps the address in step with the screen', async () => {
    const platform = start('#/read/book');
    await screen.findByRole('main');
    press('ArrowRight');
    await waitFor(() =>
      expect(platform.address.hash()).toBe('#/read/book/ch1/1'),
    );
    press('ArrowLeft');
    await waitFor(() => expect(platform.address.hash()).toBe('#/read/book'));
  });

  it('moves an old link to the book', async () => {
    const platform = start('#/read/book-recap/ch1/2');
    expect(await screen.findByText('Text of chapter 1')).toBeTruthy();
    expect(platform.address.hash()).toBe('#/read/book/ch1/2');
  });

  it('shows the library for a book that is not there', async () => {
    const platform = start('#/read/nothing');
    await library();
    expect(platform.address.hash()).toBe('#/');
  });

  it('shows the pages of the PDF', async () => {
    const platform = start('#/print/book');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Print or save as PDF' }),
    );
    expect(platform.calls).toEqual(['print']);
    expect(document.title).toBe('The Book – PDF – Ghostreader');
    expect(screen.getByRole('heading', { name: 'Title 2' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    await library();
    expect(document.title).toBe('Ghostreader');
  });
});

describe('menu', () => {
  it('opens with Esc and Enter, and closes with Esc, the button and a click next to it', async () => {
    const platform = start();
    await library();
    const menu = () =>
      screen.queryByRole('dialog', { name: 'Ghostreader menu' });
    expect(menu()).toBeNull();
    press('Enter');
    expect(menu()).toBeTruthy();
    press('Escape');
    expect(menu()).toBeNull();
    openMenu(platform);
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(menu()).toBeNull();
    openMenu(platform);
    fireEvent.click(
      /** @type {Element} */ (document.querySelector('.menu-backdrop')),
    );
    expect(menu()).toBeNull();
  });

  it('ignores the click that follows the long press', async () => {
    start();
    await library();
    press('Escape');
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(
      screen.getByRole('dialog', { name: 'Ghostreader menu' }),
    ).toBeTruthy();
  });

  it('leaves Enter on a button to the button', async () => {
    start();
    fireEvent.keyDown(await library(), { key: 'Enter' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('changes the theme, and goes back one step at a time', async () => {
    const platform = start();
    await library();
    openMenu(platform);
    fireEvent.click(screen.getByRole('button', { name: 'Theme' }));
    const themes = within(screen.getByRole('dialog', { name: 'Theme' }));
    expect(
      themes
        .getByRole('button', { name: 'Paper' })
        .getAttribute('aria-current'),
    ).toBe('true');

    fireEvent.click(themes.getByRole('button', { name: 'Nord' }));
    fireEvent.keyDown(screen.getByRole('button', { name: 'Close' }), {
      key: 'Escape',
    });
    expect(platform.theme.picked).toBe('auto');
    expect(document.activeElement).toBe(
      themes.getByRole('button', { name: 'Nord' }),
    );

    fireEvent.click(themes.getByRole('button', { name: 'Nord' }));
    fireEvent.click(themes.getByRole('button', { name: 'Use this theme' }));
    expect(platform.theme.picked).toBe('nord');
    expect(
      themes.getByRole('button', { name: 'Nord' }).getAttribute('aria-current'),
    ).toBe('true');
    fireEvent.click(themes.getByRole('button', { name: 'Nord' }));
    expect(themes.getByText('In use')).toBeTruthy();
    fireEvent.click(themes.getByRole('button', { name: 'Close' }));

    fireEvent.click(themes.getByRole('button', { name: 'Back to the menu' }));
    expect(screen.queryByRole('dialog', { name: 'Theme' })).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Theme' }),
    );
  });
});
