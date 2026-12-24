// The menu: one for the whole app, opened by holding a finger still anywhere (or Esc / Enter on a
// keyboard). It is the one way to every setting and action, on every screen:
//
//   head        what this screen is (the library, a book, a book's PDF)
//   actions     one row of equal tiles: the screen's own, then the app's (theme, update)
//   sections    the screen's own sections (a book: contents)
//
// Each screen gives its part with useMenu() and takes it back when it closes.

import { append, h } from '../lib/dom.js';
import { attachHold, HOLD_TIME } from '../input/gestures.js';
import { moveForKey } from '../input/keys.js';
import { applyUpdate, onUpdateReady } from '../pwa.js';
import { icon } from './icons.js';
import { themeScreen } from './theme-screen.js';

/** @typedef {HTMLElement | null} MenuPart */

/**
 * @typedef {object} MenuPage
 * @property {string} label
 * @property {string} title
 * @property {string} [sub]
 * @property {() => MenuPart[]} [actions]
 *   Each part is built when the menu opens, so it shows the state at that time.
 * @property {() => MenuPart[]} [sections]
 */

const DEFAULT_PAGE = {
  label: 'Menu',
  title: 'Ghostreader',
};

/** The hold ring appears only after this long (ms), so taps and swipes do not flash it. */
const RING_DELAY = 150;
/** How long (ms) after opening the menu ignores clicks: the tap's own click comes within this time. */
const MENU_CLICK_GUARD = 500;

let page = DEFAULT_PAGE;
let el = null;
let sheet;
let ring;
/** The theme screen, while it is open over the menu. */
let themes = null;
/** Until this time (ms) the menu ignores clicks: see open(). */
let guardUntil = 0;

/** Mounts the menu and the hold ring, and starts the long press and the keys. Call once. */
export function startMenu() {
  if (el) return;
  ring = h('div', { class: 'hold-ring', 'aria-hidden': 'true' });
  ring.innerHTML =
    '<svg viewBox="0 0 80 80"><circle class="track" cx="40" cy="40" r="34"/><circle class="fill" cx="40" cy="40" r="34"/></svg>';
  ring.style.setProperty('--ring-delay', `${RING_DELAY}ms`);
  ring.style.setProperty('--ring-fill', `${HOLD_TIME - RING_DELAY}ms`);

  sheet = h('div', { class: 'menu-sheet', role: 'dialog', 'aria-modal': 'true' });
  el = h(
    'div',
    { class: 'menu', hidden: true },
    h('div', { class: 'menu-backdrop', onclick: () => closeMenu() }),
    sheet,
  );
  // On a touch screen the touch that opens the menu is followed by a click at the same place, which
  // would land on the menu that just opened: on the backdrop (closing it) or on a button (jumping
  // to a chapter). Swallow clicks for a moment after the menu opens.
  el.addEventListener(
    'click',
    (e) => {
      if (performance.now() < guardUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  document.body.append(ring, el);

  attachHold({
    enabled: () => !isMenuOpen(),
    pressStart: (x, y) => {
      ring.classList.remove('on');
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      void ring.offsetWidth; // restart the fill
      ring.classList.add('on');
    },
    pressEnd: () => ring.classList.remove('on'),
    longPress: () => {
      try {
        navigator.vibrate?.(12);
      } catch {
        /* no vibration */
      }
      openMenu();
    },
  });

  addEventListener('keydown', (e) => {
    if (moveForKey(e) !== 'menu') return;
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    // Enter on a button or a link belongs to it; Esc always works.
    if (e.key === 'Enter' && t?.closest('button, a[href]')) return;
    e.preventDefault();
    toggleMenu();
  });

  onUpdateReady.subscribe(refreshActions);
}

/**
 * Gives this screen's part of the menu. Returns the function that takes it back (and closes the menu).
 * @param {MenuPage} p
 * @returns {() => void}
 */
export function useMenu(p) {
  closeMenu();
  page = p;
  return () => {
    if (page !== p) return;
    closeMenu();
    page = DEFAULT_PAGE;
  };
}

/** @returns {boolean} */
export function isMenuOpen() {
  return el !== null && !el.hidden;
}

/** Opens the menu with the parts of the screen in use. */
export function openMenu() {
  if (!el || isMenuOpen()) return;
  guardUntil = performance.now() + MENU_CLICK_GUARD;
  build();
  el.hidden = false;
  document.documentElement.classList.add('menu-open');
  void el.offsetHeight; // start the slide-in from the closed state
  el.classList.add('open');
  sheet.scrollTop = 0;
  // The current chapter, if any; 'nearest' keeps the top of the menu (actions) in view when it can.
  sheet.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
}

/** Closes the menu, and the theme screen over it. */
export function closeMenu() {
  if (!el || !isMenuOpen()) return;
  closeThemes();
  el.classList.remove('open');
  el.hidden = true;
  document.documentElement.classList.remove('menu-open');
}

function toggleMenu() {
  if (isMenuOpen()) closeMenu();
  else openMenu();
}

function build() {
  const p = page;
  sheet.setAttribute('aria-label', `${p.title} menu`);
  sheet.replaceChildren();
  append(sheet, [
    h(
      'div',
      { class: 'menu-top' },
      h(
        'div',
        { class: 'menu-head' },
        h(
          'div',
          null,
          h('span', { class: 'label' }, p.label),
          h('h2', { class: 'menu-title' }, p.title),
          p.sub ? h('p', { class: 'menu-author' }, p.sub) : null,
        ),
        h(
          'button',
          { type: 'button', class: 'menu-close', 'aria-label': 'Close menu', onclick: () => closeMenu() },
          icon('close'),
        ),
      ),
      h('div', { class: 'menu-actions' }, actions()),
    ),
    p.sections?.() ?? [],
  ]);
}

/**
 * One of the menu's buttons: an icon over a short label. All of them have the same shape and size.
 * @param {Parameters<typeof icon>[0]} name
 * @param {string} label
 * @param {() => void} onclick
 * @param {string} [className]
 * @returns {HTMLElement}
 */
export function menuTile(name, label, onclick, className = '') {
  return h(
    'button',
    { type: 'button', class: `menu-tile ${className}`.trim(), onclick },
    icon(name),
    h('span', null, label),
  );
}

function openThemes() {
  themes = themeScreen(() => {
    closeThemes();
    // The buttons can be new since the theme screen opened: see refreshActions().
    sheet.querySelector('.menu-theme')?.focus({ preventScroll: true });
  });
  sheet.inert = true;
  el.append(themes.el);
  themes.opened();
}

function closeThemes() {
  if (!themes) return;
  themes.el.remove();
  themes.destroy();
  themes = null;
  sheet.inert = false;
}

/** The screen's buttons, then the app's. */
function actions() {
  return [
    ...(page.actions?.() ?? []),
    menuTile('theme', 'Theme', openThemes, 'menu-theme'),
    onUpdateReady.ready ? menuTile('update', 'Update app', () => applyUpdate()) : null,
  ];
}

/** An update came while the menu is open: show its button now. */
function refreshActions() {
  if (!isMenuOpen()) return;
  const row = sheet.querySelector('.menu-actions');
  if (!row) return;
  row.replaceChildren();
  append(row, actions());
}
