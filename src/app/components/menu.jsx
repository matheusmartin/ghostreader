// The menu: one for the whole app, opened by holding a finger still anywhere
// (hold_ring.jsx), or with Esc or Enter on a keyboard. It is the one way to
// every setting and action, on every screen:
//
//   head        what this screen is (the library, a book, a book's PDF)
//   actions     one row of equal tiles: the page's own, then the app's (theme)
//   sections    the page's own sections (a book: contents)

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { moveForKey } from '../../services/keys.js';
import { useMenu } from '../menu_host.js';
import { Icon } from './icon.jsx';
import { Label } from './label.jsx';
import { MenuTile } from './menu_tile.jsx';
import { ThemeScreen } from './theme_screen.jsx';
import './menu.css';

/**
 * @import { JSX } from 'preact'
 * @import { Platform } from '../platform.js'
 */

/**
 * @param {object} props
 * @param {Platform} props.platform
 * @returns {JSX.Element}
 */
export function Menu({ platform }) {
  const menu = useMenu();
  const { isOpen } = menu;
  const [themes, setThemes] = useState(false);
  const root = useRef(/** @type {HTMLDivElement | null} */ (null));
  const sheet = useRef(/** @type {HTMLDivElement | null} */ (null));

  useLayoutEffect(() => {
    /** @param {KeyboardEvent} e */
    const key = (e) => {
      if (moveForKey(e) !== 'menu') return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (
        t &&
        (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      ) {
        return;
      }
      // Enter on a button or a link belongs to it; Esc always works.
      if (e.key === 'Enter' && t?.closest('button, a[href]')) return;
      e.preventDefault();
      menu.toggle();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [menu]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!isOpen || !el) return;
    document.documentElement.classList.add('menu-open');
    void el.offsetHeight; // start the slide-in from the closed state
    el.classList.add('open');
    const release = holdFocus(el);
    if (sheet.current) sheet.current.scrollTop = 0;
    // The current chapter, if any; 'nearest' keeps the top of the menu
    // (actions) in view when it can.
    el.querySelector('[aria-current="true"]')?.scrollIntoView({
      block: 'nearest',
    });
    return () => {
      release();
      el.classList.remove('open');
      document.documentElement.classList.remove('menu-open');
      setThemes(false);
    };
  }, [isOpen]);

  // Back from the theme screen: the focus goes to the button that opened it,
  // when the sheet can have the focus again.
  const wentBack = useRef(false);
  useLayoutEffect(() => {
    if (!themes && wentBack.current) {
      /** @type {HTMLElement | null | undefined} */ (
        sheet.current?.querySelector('.menu-theme')
      )?.focus({
        preventScroll: true,
      });
    }
    wentBack.current = false;
  }, [themes]);

  /** @param {MouseEvent} e */
  const guard = (e) => {
    if (!menu.ignoresClicks) return;
    e.preventDefault();
    e.stopPropagation();
  };

  const { page } = menu;
  return (
    <div class="menu" hidden={!isOpen} onClickCapture={guard} ref={root}>
      <div class="menu-backdrop" onClick={() => menu.close()} />
      <div
        class="menu-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${page.title} menu`}
        tabIndex={-1}
        inert={themes}
        ref={sheet}
      >
        {isOpen && (
          <>
            <div class="menu-top">
              <div class="menu-head">
                <div>
                  <Label as="span">{page.label}</Label>
                  <h2 class="menu-title">{page.title}</h2>
                  {page.sub && <p class="menu-author">{page.sub}</p>}
                </div>
                <button
                  type="button"
                  class="menu-close"
                  title="Close menu"
                  aria-label="Close menu"
                  onClick={() => menu.close()}
                >
                  <Icon name="close" />
                </button>
              </div>
              <div class="menu-actions">
                {page.actions?.()}
                <MenuTile
                  icon="theme"
                  label="Theme"
                  onClick={() => setThemes(true)}
                  class="menu-theme"
                />
              </div>
            </div>
            {page.sections?.()}
          </>
        )}
      </div>
      {isOpen && themes && (
        <ThemeScreen
          theme={platform.theme}
          onBack={() => {
            wentBack.current = true;
            setThemes(false);
          }}
        />
      )}
    </div>
  );
}

/**
 * Gives the focus to the sheet, so the first Tab goes to its first button. The
 * keyboard cannot go to the page below: the menu hides it.
 * @param {HTMLElement} menu
 * @returns {() => void} Makes the page available again and gives the focus
 *     back.
 */
function holdFocus(menu) {
  const before = document.activeElement;
  const below = [...(menu.parentElement?.children ?? [])].filter(
    (el) => el !== menu && !el.hasAttribute('inert'),
  );
  for (const el of below) el.setAttribute('inert', '');
  /** @type {HTMLElement | null} */ (menu.querySelector('.menu-sheet'))?.focus({
    preventScroll: true,
  });
  return () => {
    for (const el of below) el.removeAttribute('inert');
    if (before instanceof HTMLElement) before.focus({ preventScroll: true });
  };
}
