// The theme in use: the saved choice, and the theme on the page. The list of the themes is in model/Schemes.js.

import { readScheme, resolveScheme } from '../model/Schemes.js';
import { getSetting, setSetting } from './Storage.js';

/** @import { SchemeChoice } from '../model/Schemes.js' */

const SETTING = 'scheme';
const darkQuery = () => matchMedia('(prefers-color-scheme: dark)');

/** @type {SchemeChoice} */
let current = 'auto';

/** @returns {SchemeChoice} */
export function getSchemeChoice() {
  return current;
}

/** @returns {string} The id of the theme in use. */
export function schemeInUse() {
  return resolveScheme(current, darkQuery().matches);
}

/** @param {string} id The theme to use from now on. */
export function setScheme(id) {
  current = id;
  setSetting(SETTING, id);
  applyScheme();
}

function applyScheme() {
  const root = document.documentElement;
  root.dataset.scheme = schemeInUse();
  // Browser and system bars take the theme's page colour.
  const paper = getComputedStyle(root).getPropertyValue('--paper').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
}

/** Applies the saved choice and follows the device's light or dark mode until a theme is picked. */
export function startScheme() {
  current = readScheme(getSetting(SETTING));
  applyScheme();
  darkQuery().addEventListener('change', applyScheme);
}
