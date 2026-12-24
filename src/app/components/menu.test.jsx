import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MenuContext, MenuHost } from '../menu_host.js';
import { FakePlatform } from '../testing/fake_platform.js';
import { Menu } from './menu.jsx';

/**
 * Renders the menu and opens it. The time then passes, so the menu takes
 * clicks.
 * @returns {{ menu: MenuHost; platform: FakePlatform }}
 */
function openMenu() {
  const platform = new FakePlatform();
  const menu = new MenuHost(platform.now);
  render(
    <MenuContext.Provider value={menu}>
      <button type="button">Below</button>
      <Menu platform={platform} />
    </MenuContext.Provider>,
  );
  act(() => menu.open());
  platform.time = 1000;
  return { menu, platform };
}

afterEach(cleanup);

describe('Menu', () => {
  it('shows the part of the page', () => {
    const { menu, platform } = openMenu();
    const go = vi.fn();
    act(() => {
      menu.show(() => ({
        label: 'Ideas',
        title: 'The Book',
        sub: 'A Writer',
        actions: () => <button type="button" onClick={go} children="Library" />,
        sections: () => <p>Contents</p>,
      }));
      menu.open();
    });
    expect(screen.getByRole('dialog', { name: 'The Book menu' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(go).not.toHaveBeenCalled(); // just after the menu opened
    platform.time += 1000;
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(go).toHaveBeenCalledOnce();
    expect(screen.getByText('A Writer')).toBeTruthy();
    expect(screen.getByText('Contents')).toBeTruthy();
  });

  it('closes with its button and with a click beside it', () => {
    const { menu, platform } = openMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(menu.isOpen).toBe(false);
    act(() => menu.open());
    platform.time += 1000;
    fireEvent.click(
      /** @type {Element} */ (document.querySelector('.menu-backdrop')),
    );
    expect(menu.isOpen).toBe(false);
  });

  it('ignores the click that comes just after the touch that opens it', () => {
    const { menu, platform } = openMenu();
    act(() => menu.close());
    act(() => menu.open());
    platform.time += 100;
    fireEvent.click(
      /** @type {Element} */ (document.querySelector('.menu-backdrop')),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(menu.isOpen).toBe(true);
  });

  it('opens and closes with Escape, but Enter on a button belongs to the button', () => {
    const { menu } = openMenu();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(menu.isOpen).toBe(false);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Below' }), {
      key: 'Enter',
    });
    expect(menu.isOpen).toBe(false);
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(menu.isOpen).toBe(true);
  });

  it('takes the focus, keeps it from the page below, and gives it back', () => {
    const { menu } = openMenu();
    const below = screen.getByText('Below');
    expect(below.hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByRole('dialog', { name: /menu$/ }),
    );
    act(() => menu.close());
    expect(below.hasAttribute('inert')).toBe(false);
    below.focus();
    act(() => menu.open());
    act(() => menu.close());
    expect(document.activeElement).toBe(below);
  });

  it('opens the theme screen over it, and gives the focus back after it', () => {
    openMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Theme' }));
    expect(screen.getByRole('dialog', { name: 'Theme' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to the menu' }));
    expect(screen.queryByRole('dialog', { name: 'Theme' })).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Theme' }),
    );
  });
});
