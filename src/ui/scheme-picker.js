// "Theme": one round swatch per theme, drawn in that theme's own colours, in rainbow order. The list
// scrolls in its own box, so the sections below it (a book's contents) stay near.

import { h } from '../lib/dom.js';
import { SCHEMES, getSchemeChoice, setSchemeChoice } from '../lib/scheme.js';

const GROUPS = [
  { id: 'auto', name: '' },
  { id: 'light', name: 'Light pages' },
  { id: 'dark', name: 'Dark pages' },
  { id: 'grey', name: 'Whites, greys and blacks' },
];

/** @returns {HTMLElement} */
export function schemePicker() {
  const buttons = new Map();
  const sync = () => {
    const chosen = getSchemeChoice();
    for (const [id, b] of buttons) b.setAttribute('aria-checked', String(id === chosen));
  };
  const option = ({ id, name }) => {
    const swatch = id === 'auto'
      ? h('span', { class: 'swatch split' }, h('span', { 'data-scheme': 'paper' }), h('span', { 'data-scheme': 'dusk' }))
      : h('span', { class: 'swatch', 'data-scheme': id }, 'Aa');
    const b = h('button', {
      type: 'button',
      class: 'scheme-opt',
      role: 'radio',
      'aria-checked': 'false',
      onclick: () => { setSchemeChoice(id); sync(); },
    }, h('span', { class: 'swatch-ring' }, swatch), h('span', { class: 'scheme-name' }, name));
    buttons.set(id, b);
    return b;
  };
  const box = h('div', { class: 'scheme-box', role: 'radiogroup', 'aria-label': 'Theme' },
    GROUPS.flatMap((g) => [
      g.name ? h('h4', { class: 'scheme-group' }, g.name) : null,
      h('div', { class: 'scheme-list' }, SCHEMES.filter((s) => s.group === g.id).map(option)),
    ]),
  );
  sync();
  // Once the menu is on the screen: bring the chosen theme to the middle of the box.
  requestAnimationFrame(() => {
    const b = buttons.get(getSchemeChoice());
    if (b) box.scrollTop = b.offsetTop - (box.clientHeight - b.offsetHeight) / 2;
  });
  return h('section', { class: 'scheme-picker' },
    h('h3', { class: 'label' }, 'Theme'),
    box,
    h('p', { class: 'scheme-note' }, 'Auto: Paper by day, Dusk when your device is in dark mode.'),
  );
}
