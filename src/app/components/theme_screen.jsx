// The theme screen, opened from the menu's Theme button and drawn over the
// menu:
//
//   strip    one gradient of the themes' base colours. It and the list move
//            together.
//   list     every theme as a small page of a book, in the theme's own colours,
//            in rainbow order
//   one theme (a tap on the list)  three larger pages and one button to use it

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { SCHEMES, STRIP } from '../../model/schemes.js';
import { Button } from './button.jsx';
import { Icon } from './icon.jsx';
import {
  ComparisonPage,
  CoverPage,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  TextPage,
} from './theme_sample.jsx';
import './theme_screen.css';

/**
 * @import { JSX, RefObject } from 'preact'
 * @import { ThemeSetting } from '../platform.js'
 */

/** @typedef {(typeof SCHEMES)[number]} Scheme */

const GRADIENT = {
  '--strip': `linear-gradient(to right, ${STRIP.join(', ')})`,
};

/**
 * @param {object} props
 * @param {ThemeSetting} props.theme
 * @param {() => void} props.onBack Closes the screen.
 * @returns {JSX.Element}
 */
export function ThemeScreen({ theme, onBack }) {
  const list = useRef(/** @type {HTMLDivElement | null} */ (null));
  /** The theme of the larger pages, or null: the list shows. */
  const [one, setOne] = useState(/** @type {Scheme | null} */ (null));
  const now = theme.inUse();

  /**
   * @param {string} id
   * @returns {HTMLElement | null}
   */
  const cardOf = (id) =>
    /** @type {HTMLElement | null} */ (
      list.current?.querySelector(`[data-theme="${id}"]`)
    );

  // The screen opens at the theme in use.
  useLayoutEffect(() => {
    const card = cardOf(theme.inUse());
    if (!card || !list.current) return;
    list.current.scrollTop =
      card.offsetTop - (list.current.clientHeight - card.offsetHeight) / 2;
    card.focus({ preventScroll: true });
  }, [theme]);

  // After the larger pages close, the focus goes back to the card of their
  // theme.
  const closed = useRef(/** @type {Scheme | null} */ (null));
  useLayoutEffect(() => {
    if (!one && closed.current) {
      cardOf(closed.current.id)?.focus({ preventScroll: true });
    }
    closed.current = one;
  }, [one]);

  // The keys stay here: the screens and the menu under this one do not get
  // them.
  /** @param {KeyboardEvent} e */
  const key = (e) => {
    e.stopPropagation();
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (one) setOne(null);
    else onBack();
  };

  return (
    <div
      class="theme-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Theme"
      tabIndex={-1}
      onKeyDown={key}
    >
      <div class="ts-main" inert={one !== null}>
        <header class="ts-top">
          <button
            type="button"
            class="ts-back"
            title="Back to the menu"
            aria-label="Back to the menu"
            onClick={onBack}
          >
            <Icon name="back" stroke={2.2} />
          </button>
          <h2>Theme</h2>
        </header>
        <Strip list={list} />
        <ThemeList listRef={list} now={now} onPick={setOne} />
      </div>
      {one && (
        <OneTheme
          scheme={one}
          inUse={one.id === theme.choice()}
          onClose={() => setOne(null)}
          onUse={() => {
            theme.choose(one.id);
            setOne(null);
          }}
        />
      )}
    </div>
  );
}

/**
 * The strip of the base colours. The start of the strip is the start of the
 * list, and one moves the other.
 * @param {object} props
 * @param {RefObject<HTMLDivElement>} props.list
 * @returns {JSX.Element}
 */
function Strip({ list }) {
  const range = useRef(/** @type {HTMLInputElement | null} */ (null));
  const knob = useRef(/** @type {HTMLSpanElement | null} */ (null));

  useLayoutEffect(() => {
    const el = list.current;
    const input = range.current;
    if (!el || !input) return;
    /** @param {number} part 0 at the start, 1 at the end. */
    const moveKnob = (part) => {
      const at = Math.min(
        STRIP.length - 1,
        Math.max(0, Math.round(part * (STRIP.length - 1))),
      );
      knob.current?.style.setProperty('--at', String(part));
      knob.current?.style.setProperty('--colour', STRIP[at]);
    };
    const scrollable = () => Math.max(1, el.scrollHeight - el.clientHeight);
    // the scroll event that follows a move of the strip must not move the strip
    let sliding = false;
    const slide = () => {
      const part = Number(input.value) / 1000;
      const to = Math.round(part * scrollable());
      sliding = to !== Math.round(el.scrollTop);
      el.scrollTop = to;
      moveKnob(part);
    };
    const scroll = () => {
      if (sliding) {
        sliding = false;
        return;
      }
      const part = Math.min(1, Math.max(0, el.scrollTop / scrollable()));
      input.value = String(Math.round(part * 1000));
      moveKnob(part);
    };
    moveKnob(0);
    input.addEventListener('input', slide);
    el.addEventListener('scroll', scroll);
    return () => {
      input.removeEventListener('input', slide);
      el.removeEventListener('scroll', scroll);
    };
  }, [list]);

  return (
    <div class="ts-strip" style={GRADIENT}>
      <span class="ts-colours" />
      <span class="ts-knob" ref={knob} />
      <input
        type="range"
        min={0}
        max={1000}
        defaultValue="0"
        aria-label="Go to a colour"
        ref={range}
      />
    </div>
  );
}

/**
 * @param {object} props
 * @param {RefObject<HTMLDivElement>} props.listRef
 * @param {string} props.now The id of the theme in use.
 * @param {(scheme: Scheme) => void} props.onPick
 * @returns {JSX.Element}
 */
function ThemeList({ listRef, now, onPick }) {
  // The pages are drawn at one size and scaled to the space they have.
  useScale(listRef, (list) => {
    const thumb = /** @type {HTMLElement | null} */ (
      list.querySelector('.ts-thumb')
    );
    return thumb && thumb.offsetWidth > 0
      ? thumb.offsetWidth / PAGE_WIDTH
      : null;
  });
  return (
    <div class="ts-list" ref={listRef}>
      <div class="ts-grid">
        {SCHEMES.map((scheme) => (
          <button
            type="button"
            class={scheme.id === now ? 'ts-card on' : 'ts-card'}
            aria-current={scheme.id === now ? 'true' : undefined}
            data-theme={scheme.id}
            onClick={() => onPick(scheme)}
          >
            <span class="ts-ring">
              <span class="ts-thumb" data-scheme={scheme.id} aria-hidden="true">
                <ComparisonPage />
              </span>
            </span>
            <span class="ts-name">{scheme.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * One theme: three larger pages and one button to use it.
 * @param {object} props
 * @param {Scheme} props.scheme
 * @param {boolean} props.inUse
 * @param {() => void} props.onClose
 * @param {() => void} props.onUse
 * @returns {JSX.Element}
 */
function OneTheme({ scheme, inUse, onClose, onUse }) {
  const pages = useRef(/** @type {HTMLDivElement | null} */ (null));
  const close = useRef(/** @type {HTMLButtonElement | null} */ (null));
  useScale(pages, (el) =>
    Math.min(
      1,
      el.clientHeight / PAGE_HEIGHT,
      (el.clientWidth - 72) / PAGE_WIDTH,
    ),
  );
  useLayoutEffect(() => close.current?.focus({ preventScroll: true }), []);
  return (
    <div
      class="ts-one"
      data-scheme={scheme.id}
      role="group"
      aria-label={scheme.name}
    >
      <header class="ts-one-top">
        <h2>{scheme.name}</h2>
        <Button text="Close" onClick={onClose} buttonRef={close} />
      </header>
      <div
        class="ts-pages"
        role="img"
        aria-label={`Three pages in ${scheme.name}`}
        tabIndex={0}
        ref={pages}
      >
        {[<ComparisonPage />, <TextPage />, <CoverPage />].map((page) => (
          <span class="ts-page">{page}</span>
        ))}
      </div>
      {inUse ? (
        <p class="ts-now">In use</p>
      ) : (
        <button type="button" class="ts-pick" onClick={onUse}>
          Use this theme
        </button>
      )}
    </div>
  );
}

/**
 * Keeps the scale of the sample pages in the CSS variable `--scale` of an
 * element, each time its size changes.
 * @param {RefObject<HTMLElement>} ref
 * @param {(el: HTMLElement) => number | null} scaleOf Null: no change.
 */
function useScale(ref, scaleOf) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const scale = scaleOf(el);
      if (scale !== null) el.style.setProperty('--scale', String(scale));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
}
