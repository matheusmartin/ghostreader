// @vitest-environment happy-dom
import { getByRole, queryByRole, screen, within } from '@testing-library/dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../model/plan.js';
import { closeMenu, isMenuOpen, startMenu } from './menu.js';
import { Reader } from './reader.js';

vi.mock('../pwa.js', () => ({ onUpdateReady: { ready: false, subscribe: () => () => {} }, applyUpdate: () => {} }));

const chapter = (n) => ({
  id: `ch${n}`,
  number: String(n),
  title: `Title ${n}`,
  sections: [{ title: 'Recap', screens: [{ type: 'text', paragraphs: [`Text of chapter ${n}`] }] }],
});
const book = {
  format: 1,
  id: 'book',
  type: 'ideas',
  title: 'The Book',
  author: 'A Writer',
  parts: [{ id: 'p1', chapters: [chapter(1), chapter(2)] }],
};

const press = (key) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

/** Opens the menu, and waits until it accepts clicks: it ignores them for a moment after it opens. */
const openWithKey = () => {
  press('Escape');
  const now = performance.now();
  vi.spyOn(performance, 'now').mockReturnValue(now + 1000);
};

describe('reader', () => {
  let reader;
  let arrived;
  let exit;
  const last = () => arrived.mock.lastCall[0].key;

  beforeAll(() => startMenu());

  beforeEach(() => {
    // Without motion, a slide ends at once.
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    arrived = vi.fn();
    exit = vi.fn();
    reader = new Reader({ plan: buildPlan(book), start: 0, exit, arrived });
    reader.attach(document.body);
  });

  afterEach(() => {
    closeMenu();
    reader.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('goes to the next and the previous screen with the arrow keys', () => {
    press('ArrowDown');
    expect(last()).toBe('ch1/0');
    press('ArrowDown');
    expect(last()).toBe('ch1/1');
    expect(screen.getByText('Text of chapter 1')).toBeTruthy();
    press('ArrowUp');
    expect(last()).toBe('ch1/0');
  });

  it('goes to the next chapter with the right arrow', () => {
    press('ArrowRight');
    press('ArrowRight');
    expect(last()).toBe('ch2/0');
  });

  it('opens the menu with Esc, and the contents go to a chapter', () => {
    openWithKey();
    const menu = screen.getByRole('dialog', { name: 'The Book menu' });
    expect(getByRole(menu, 'button', { name: 'Theme' })).toBeTruthy();
    within(getByRole(menu, 'navigation', { name: 'Contents' }))
      .getByRole('button', { name: /Title 2/ })
      .click();
    expect(isMenuOpen()).toBe(false);
    expect(last()).toBe('ch2/0');
  });

  it('leaves the book with Library in the menu', () => {
    openWithKey();
    screen.getByRole('button', { name: 'Library' }).click();
    expect(exit).toHaveBeenCalledOnce();
  });

  it('takes its part of the menu back when it closes', () => {
    reader.destroy();
    press('Escape');
    expect(queryByRole(document.body, 'navigation', { name: 'Contents' })).toBeNull();
  });
});
