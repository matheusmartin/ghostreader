import { act, cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MenuContext, MenuHost, useMenu, usePageMenu } from './menu_host.js';

/** @import { JSX } from 'preact' */

/** @returns {JSX.Element} */
function State() {
  const menu = useMenu();
  return <p>{`${menu.page.title}: ${menu.isOpen ? 'open' : 'closed'}`}</p>;
}

/**
 * @param {object} props
 * @param {string} props.title
 * @returns {null}
 */
function Page({ title }) {
  usePageMenu({ label: 'Ideas', title });
  return null;
}

afterEach(cleanup);

describe('MenuHost', () => {
  it('opens and closes, and tells it once each time', () => {
    const menu = new MenuHost(() => 0);
    const changed = vi.fn();
    const stop = menu.onChange(changed);
    menu.open();
    menu.open();
    expect([menu.isOpen, changed.mock.calls.length]).toEqual([true, 1]);
    menu.toggle();
    menu.close();
    expect([menu.isOpen, changed.mock.calls.length]).toEqual([false, 2]);
    stop();
    menu.toggle();
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it('ignores clicks for half a second after it opens', () => {
    let now = 1000;
    const menu = new MenuHost(() => now);
    menu.open();
    now = 1499;
    expect(menu.ignoresClicks).toBe(true);
    now = 1500;
    expect(menu.ignoresClicks).toBe(false);
  });

  it('keeps the page of a new screen when the old screen goes away after it', () => {
    const menu = new MenuHost(() => 0);
    const hideOld = menu.show(() => ({ label: 'Ideas', title: 'Old' }));
    const hideNew = menu.show(() => ({ label: 'Ideas', title: 'New' }));
    hideOld();
    expect(menu.page.title).toBe('New');
    hideNew();
    expect(menu.page.title).toBe('Ghostreader');
  });
});

describe('usePageMenu', () => {
  it('gives the menu the latest part of the page, and takes it back', () => {
    const menu = new MenuHost(() => 0);
    /** @type {(title: string | null) => JSX.Element} */
    const tree = (title) => (
      <MenuContext.Provider value={menu}>
        {title && <Page title={title} />}
        <State />
      </MenuContext.Provider>
    );
    const { rerender } = render(tree('One'));
    rerender(tree('Two'));
    act(() => menu.open());
    expect(screen.getByText('Two: open')).toBeTruthy();
    rerender(tree(null));
    expect(menu.page.title).toBe('Ghostreader');
    expect(menu.isOpen).toBe(false);
  });
});
