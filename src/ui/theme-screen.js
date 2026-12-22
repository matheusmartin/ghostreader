// The theme screen, opened from the menu's Theme row and drawn over the menu:
//
//   strip    one gradient of the themes' base colours. It and the list move together.
//   list     every theme as a small page of a book, in the theme's own colours, in rainbow order
//   one theme (a tap on the list)  three larger pages, and where to use it: always, by day, by night
//
// The samples use the tokens of styles/themes.css through data-scheme, so they are never out of date.

import { h } from '../lib/dom.js';
import { SCHEMES, STRIP, getSchemeChoice, setSchemeChoice } from '../lib/scheme.js';

/** The width that the sample pages are drawn at (px), before they are scaled down. */
const PAGE_WIDTH = 390;
const PAGE_HEIGHT = 640;

const NAMES = new Map(SCHEMES.map((s) => [s.id, s.name]));

/** The theme or themes in use, for the menu's row. @returns {string} */
export function themeSummary() {
  const { day, night } = getSchemeChoice();
  return day === night ? NAMES.get(day) : `${NAMES.get(day)} by day, ${NAMES.get(night)} by night`;
}

/**
 * Where a theme is in use now.
 * @param {string} id
 * @returns {'' | 'always' | 'by day' | 'by night'}
 */
function useOf(id) {
  const { day, night } = getSchemeChoice();
  if (day === id && night === id) return 'always';
  return day === id ? 'by day' : night === id ? 'by night' : '';
}

/* ---- the sample pages ---------------------------------------------------------------------------- */

const s = (cls, ...children) => h('span', { class: cls }, ...children);

const head = () => [
  s('tp-bar', ...Array.from({ length: 8 }, () => h('i'))),
  s('tp-head', s('tp-no', '01'), s('tp-title', h('b', null, 'What Is Information?'), s('tp-sub', 'Key moments')), s('tp-count', '9/14')),
];

const comparison = () => s('tp', ...head(),
  s('tp-two tp-label', s('', 'Naive view'), s('', 'This book')),
  ...[
    ['Information represents reality', 'Information connects, creating new realities'],
    ['Errors are misinformation or disinformation', 'Errors, lies and fictions are information too'],
    ['Cure for falsehood: more information', 'Truth needs a special effort'],
  ].map(([a, b]) => s('tp-two', s('tp-card', a), s('tp-card on', b))),
  s('tp-key', 'Rejecting the naive view does not mean rejecting truth'),
);

const text = () => s('tp', ...head(),
  s('tp-label', 'In short'),
  ...[
    ['The populist claim', 'Jan-Werner Müller, a German political philosopher, defines populism as claiming to alone represent the people.'],
    ['Technology sets the scale', 'Rome lacked the means for a mass conversation, and Nero for total control.'],
    ['Takeaway', 'Judge a democracy by its conversation and its checks on the centre, not by its elections alone.'],
  ].map(([a, b]) => s('tp-point', h('b', null, a), b)),
);

const cover = () => s('tp tp-middle',
  s('tp-cover', s('tp-label', 'Ideas'), s('tp-book', 'Nexus'), 'A Brief History of Information Networks from the Stone Age to AI', h('b', null, 'Yuval Noah Harari')),
  s('tp-sub tp-hint', 'Swipe up to begin'),
);

/* ---- the screen ---------------------------------------------------------------------------------- */

/**
 * @param {() => void} back Closes the screen.
 * @returns {{ el: HTMLElement, opened: () => void, destroy: () => void }}
 *   Call opened() when the element is on the page.
 */
export function themeScreen(back) {
  const cards = new Map();
  const sample = comparison();
  const list = h('div', { class: 'ts-list' },
    h('div', { class: 'ts-grid' }, SCHEMES.map(({ id, name }) => {
      const use = h('span', { class: 'ts-use' });
      const thumb = h('span', { class: 'ts-thumb', 'data-scheme': id, 'aria-hidden': 'true' }, sample.cloneNode(true));
      const card = h('button', { type: 'button', class: 'ts-card', onclick: () => openTheme(id) },
        h('span', { class: 'ts-ring' }, thumb), h('span', { class: 'ts-name' }, name, use));
      cards.set(id, { card, use });
      return card;
    })),
  );

  const range = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Go to a colour' });
  const knob = h('span', { class: 'ts-knob' });
  const strip = h('div', { class: 'ts-strip' }, h('span', { class: 'ts-colours' }), knob, range);
  strip.style.setProperty('--strip', `linear-gradient(to right, ${STRIP.join(', ')})`);

  const main = h('div', { class: 'ts-main' },
    h('header', { class: 'ts-top' }, h('button', { type: 'button', class: 'ts-back', 'aria-label': 'Back to the menu', onclick: () => back() }), h('h2', null, 'Theme')),
    strip, list);
  main.querySelector('.ts-back').innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const el = h('div', { class: 'theme-screen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Theme', tabindex: -1 }, main);

  const sync = () => {
    for (const [id, { card, use }] of cards) {
      const u = useOf(id);
      card.classList.toggle('on', u !== '');
      use.textContent = u && ` · ${u}`;
    }
  };

  /* The strip and the list: the start of one is the start of the other. */
  const moveKnob = (part) => {
    const at = Math.min(STRIP.length - 1, Math.max(0, Math.round(part * (STRIP.length - 1))));
    knob.style.setProperty('--at', String(part));
    knob.style.setProperty('--colour', STRIP[at]);
  };
  const scrollable = () => Math.max(1, list.scrollHeight - list.clientHeight);
  let sliding = false; // the scroll event that follows a move of the strip must not move the strip
  range.addEventListener('input', () => {
    const part = Number(range.value) / 1000;
    const to = Math.round(part * scrollable());
    sliding = to !== Math.round(list.scrollTop);
    list.scrollTop = to;
    moveKnob(part);
  });
  list.addEventListener('scroll', () => {
    if (sliding) {
      sliding = false;
      return;
    }
    const part = Math.min(1, Math.max(0, list.scrollTop / scrollable()));
    range.value = String(Math.round(part * 1000));
    moveKnob(part);
  });
  moveKnob(0);

  /* ---- one theme ---- */

  let one = null;
  const closeTheme = () => {
    if (!one) return;
    const { id } = one;
    sizes.unobserve(one.pages);
    one.el.remove();
    one = null;
    main.inert = false;
    cards.get(id).card.focus({ preventScroll: true });
  };
  const openTheme = (id) => {
    const now = h('p', { class: 'ts-now', role: 'status' });
    const uses = [
      ['Always', 'always', () => ({ day: id, night: id })],
      ['By day', 'by day', () => ({ ...getSchemeChoice(), day: id })],
      ['By night', 'by night', () => ({ ...getSchemeChoice(), night: id })],
    ].map(([label, use, choice]) => ({
      use,
      b: h('button', { type: 'button', class: 'ts-pick', onclick: () => { setSchemeChoice(choice()); sync(); show(); } }, label),
    }));
    const show = () => {
      for (const { use, b } of uses) b.setAttribute('aria-pressed', String(useOf(id) === use));
      now.textContent = `Now: ${themeSummary()}.`;
    };
    const pages = h('div', { class: 'ts-pages', role: 'img', 'aria-label': `Three pages in ${NAMES.get(id)}`, tabindex: 0 },
      [comparison(), text(), cover()].map((p) => h('span', { class: 'ts-page' }, p)));
    const close = h('button', { type: 'button', class: 'btn', onclick: closeTheme }, 'Close');
    one = {
      id, pages,
      el: h('div', { class: 'ts-one', 'data-scheme': id, role: 'group', 'aria-label': NAMES.get(id) },
        h('header', { class: 'ts-one-top' }, h('h2', null, NAMES.get(id)), close),
        pages,
        h('div', { class: 'ts-uses' }, h('h3', null, 'Use this theme'), h('div', { class: 'ts-picks' }, uses.map((u) => u.b)), now)),
    };
    show();
    main.inert = true;
    el.append(one.el);
    sizes.observe(pages);
    close.focus({ preventScroll: true });
  };

  /* The pages are drawn at one size and scaled to the space they have. */
  const sizes = new ResizeObserver(() => {
    const w = list.querySelector('.ts-thumb').offsetWidth;
    if (w) list.style.setProperty('--scale', String(w / PAGE_WIDTH));
    if (one) one.pages.style.setProperty('--scale', String(Math.min(1, one.pages.clientHeight / PAGE_HEIGHT, (one.pages.clientWidth - 72) / PAGE_WIDTH)));
  });

  // The keys stay here: the screens and the menu under this one do not get them.
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key !== 'Escape') return;
    e.preventDefault();
    if (one) closeTheme();
    else back();
  });

  return {
    el,
    opened() {
      sync();
      sizes.observe(list);
      const { card } = cards.get(document.documentElement.dataset.scheme) ?? cards.get(getSchemeChoice().day);
      list.scrollTop = card.offsetTop - (list.clientHeight - card.offsetHeight) / 2;
      card.focus({ preventScroll: true });
    },
    destroy: () => sizes.disconnect(),
  };
}
