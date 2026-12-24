// The theme in use: the saved choice, and the theme on the page. The list of
// the themes is in model/schemes.js.

import { readScheme, resolveScheme } from '../model/schemes.js';
import { getSetting, setSetting } from './storage.js';

/** @import { SchemeChoice } from '../model/schemes.js' */

const SETTING = 'scheme';
function darkQuery() {
  return matchMedia('(prefers-color-scheme: dark)');
}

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
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', paper);
}

/**
 * Applies the saved choice and follows the device's light or dark mode until a
 * theme is picked.
 */
export function startScheme() {
  current = readScheme(getSetting(SETTING));
  applyScheme();
  darkQuery().addEventListener('change', applyScheme);
}
