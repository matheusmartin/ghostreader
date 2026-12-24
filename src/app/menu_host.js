// The state of the menu. There is one menu for the whole app
// (components/menu.jsx). Each page gives its part with `usePageMenu`, and takes
// it back when it closes.

import { createContext } from 'preact';
import { useContext, useLayoutEffect, useReducer, useRef } from 'preact/hooks';

/** @import { ComponentChildren } from 'preact' */

/**
 * The part of the menu that belongs to a page. The functions run when the menu
 * shows, so it shows the state at that time.
 * @typedef {object} MenuPage
 * @property {string} label
 * @property {string} title
 * @property {string} [sub]
 * @property {() => ComponentChildren} [actions]
 * @property {() => ComponentChildren} [sections]
 */

/** @type {MenuPage} */
const DEFAULT_PAGE = { label: 'Menu', title: 'Ghostreader' };

/**
 * How long (ms) the menu ignores clicks after it opens. On a touch screen, the
 * touch that opens the menu is followed by a click at the same place. It would
 * land on the menu: on the backdrop (closing it) or on a button.
 */
const CLICK_GUARD = 500;

/** Keeps the page of the menu, and if the menu is open. */
export class MenuHost {
  /**
   * @type {() => number}
   * @private
   */
  now;
  /**
   * @type {() => MenuPage}
   * @private
   */
  getPage = () => DEFAULT_PAGE;
  /** @private */
  opened = false;
  /** @private */
  guardUntil = 0;
  /**
   * @type {Set<() => void>}
   * @private
   */
  listeners = new Set();

  /** @param {() => number} now The time in ms. */
  constructor(now) {
    this.now = now;
  }

  /** @returns {MenuPage} */
  get page() {
    return this.getPage();
  }

  /** @returns {boolean} */
  get isOpen() {
    return this.opened;
  }

  /** @returns {boolean} True for a moment after the menu opened. */
  get ignoresClicks() {
    return this.now() < this.guardUntil;
  }

  open() {
    if (this.opened) return;
    this.guardUntil = this.now() + CLICK_GUARD;
    this.opened = true;
    this.changed();
  }

  close() {
    if (!this.opened) return;
    this.opened = false;
    this.changed();
  }

  toggle() {
    if (this.opened) this.close();
    else this.open();
  }

  /**
   * Closes the menu and gives it another page. Returns the function that takes
   * the page back.
   * @param {() => MenuPage} getPage
   * @returns {() => void}
   */
  show(getPage) {
    this.close();
    this.getPage = getPage;
    return () => {
      if (this.getPage !== getPage) return;
      this.close();
      this.getPage = () => DEFAULT_PAGE;
    };
  }

  /**
   * @param {() => void} listener Runs each time the menu opens or closes.
   * @returns {() => void} Stops it.
   */
  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** @private */
  changed() {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

/** The menu of the app. `app.jsx` gives it. */
export const MenuContext = createContext(new MenuHost(() => 0));

/**
 * The menu. The component renders again when the menu opens or closes.
 * @returns {MenuHost}
 */
export function useMenu() {
  const menu = useContext(MenuContext);
  const [, redraw] = useReducer((/** @type {number} */ n) => n + 1, 0);
  useLayoutEffect(() => menu.onChange(() => redraw(undefined)), [menu]);
  return menu;
}

/**
 * Gives the menu the part of this page while the page shows.
 * @param {MenuPage} page
 * @returns {MenuHost}
 */
export function usePageMenu(page) {
  const menu = useContext(MenuContext);
  const latest = useRef(page);
  latest.current = page;
  useLayoutEffect(() => menu.show(() => latest.current), [menu]);
  return menu;
}
