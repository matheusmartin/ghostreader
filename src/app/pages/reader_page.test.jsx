import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { Menu } from '../components/menu.jsx';
import { MenuContext, MenuHost } from '../menu_host.js';
import { BOOK } from '../testing/book.js';
import { FakePlatform } from '../testing/fake_platform.js';
import { ReaderPage } from './reader_page.jsx';

/** @import { PlanScreen } from '../../model/plan.js' */

afterEach(cleanup);

/**
 * @param {string} key
 * @returns {boolean}
 */
function press(key) {
  return fireEvent.keyDown(document.body, { key });
}

describe('reader', () => {
  /** @type {FakePlatform} */
  let platform;
  /** @type {MenuHost} */
  let menu;
  const arrived = vi.fn((/** @type {PlanScreen} */ _at) => {});
  const exit = vi.fn();
  /** @type {() => void} */
  let close;
  const last = () => arrived.mock.lastCall?.[0].key;
  /**
   * Opens the menu, and waits until it accepts clicks: it ignores them for a
   * moment after it opens.
   */
  const openMenu = () => {
    press('Escape');
    platform.time += 1000;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    platform = new FakePlatform();
    menu = new MenuHost(platform.now);
    const plan = buildPlan(BOOK);
    /**
     * @param {boolean} open
     * @returns {import("preact").JSX.Element}
     */
    const app = (open) => (
      <MenuContext.Provider value={menu}>
        {open && (
          <ReaderPage
            platform={platform}
            plan={plan}
            start={0}
            onExit={exit}
            onArrive={arrived}
          />
        )}
        <Menu platform={platform} />
      </MenuContext.Provider>
    );
    const { rerender } = render(app(true));
    close = () => rerender(app(false));
  });

  it('goes to the next and the previous screen with the arrow keys', () => {
    press('ArrowDown');
    expect(last()).toBe('ch1/0');
    press('ArrowDown');
    expect(last()).toBe('ch1/1');
    expect(screen.getByText('Text of chapter 1')).toBeTruthy();
    expect(screen.getByLabelText('Screen 2 of 2')).toBeTruthy();
    press('ArrowUp');
    expect(last()).toBe('ch1/0');
  });

  it('goes to the next chapter with the right arrow, and stays at the last screen', () => {
    press('ArrowRight');
    press('ArrowRight');
    expect(last()).toBe('ch2/0');
    press('End');
    const { length } = arrived.mock.calls;
    press('ArrowDown');
    expect(arrived).toHaveBeenCalledTimes(length);
  });

  it('opens the menu with Esc, and the contents go to a chapter', () => {
    openMenu();
    const sheet = within(screen.getByRole('dialog', { name: 'The Book menu' }));
    expect(sheet.getByRole('button', { name: 'Theme' })).toBeTruthy();
    fireEvent.click(
      within(sheet.getByRole('navigation', { name: 'Contents' })).getByRole(
        'button',
        { name: /Title 2/ },
      ),
    );
    expect(menu.isOpen).toBe(false);
    expect(last()).toBe('ch2/0');
  });

  it('does not move while the menu is open', () => {
    openMenu();
    press('ArrowDown');
    expect(arrived).not.toHaveBeenCalled();
  });

  it('leaves the book with Library in the menu', () => {
    openMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(exit).toHaveBeenCalledOnce();
  });

  it('takes its part of the menu back when it closes, and lets the screen sleep', () => {
    expect(platform.calls).toEqual(['awake']);
    close();
    expect(platform.calls).toEqual(['awake', 'asleep']);
    press('Escape');
    expect(
      screen.getByRole('dialog', { name: 'Ghostreader menu' }),
    ).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Contents' })).toBeNull();
  });
});
