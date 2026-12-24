// Helpers for the layout of the SVG charts: text widths, wrapping and box
// geometry. Text widths come from Helvetica metrics (Arial and Liberation Sans
// have the same widths), so a layout is the same on every device and in the
// PDF, and can be tested without a browser.

// ---- text widths ------------------------------------------------------------
// Helvetica advance widths per 1000 units: regular and bold.
const LOWER_R = [
  556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500,
];
const LOWER_B = [
  556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500,
];
const UPPER_R = [
  667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611,
];
const UPPER_B = [
  722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611,
];
/** @type {Record<string, number>} */
const PUNCT = {
  ' ': 278,
  '.': 278,
  ',': 278,
  "'": 222,
  '’': 222,
  '‘': 222,
  '"': 355,
  '“': 333,
  '”': 333,
  '-': 333,
  '–': 556,
  '—': 1000,
  '(': 333,
  ')': 333,
  ':': 278,
  ';': 278,
  '!': 278,
  '?': 556,
  '/': 278,
  '·': 278,
  '&': 667,
  '%': 889,
};

/**
 * Width in px of `text` at `size` px. A 4 % margin covers Helvetica Neue and
 * font hinting.
 * @param {string} text
 * @param {number} size
 * @param {boolean} [bold=false]
 * @returns {number}
 */
export function textWidth(text, size, bold = false) {
  let units = 0;
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c >= 97 && c <= 122) units += (bold ? LOWER_B : LOWER_R)[c - 97];
    else if (c >= 65 && c <= 90) units += (bold ? UPPER_B : UPPER_R)[c - 65];
    else if (c >= 48 && c <= 57) units += 556;
    else units += PUNCT[ch] ?? (bold ? 611 : 556);
  }
  return (units * size * 1.04) / 1000;
}

/**
 * Wraps text into lines no wider than `max`. A word longer than a line gets a
 * line of its own.
 * @param {string} text
 * @param {number} max
 * @param {number} size
 * @param {boolean} [bold=false]
 * @returns {string[]}
 */
export function wrap(text, max, size, bold = false) {
  const lines = [];
  let cur = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const trial = cur ? `${cur} ${word}` : word;
    if (!cur || textWidth(trial, size, bold) <= max) cur = trial;
    else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- geometry ---------------------------------------------------------------

/**
 * @typedef {object} Box
 * @property {number} x
 * @property {number} y
 * @property {number} w
 * @property {number} h
 */

/**
 * @param {Box} a
 * @param {Box} b
 * @param {number} [pad=0]
 * @returns {boolean}
 */
export function overlaps(a, b, pad = 0) {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

/**
 * @param {Box} b
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
export function inside(b, x, y) {
  return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;
}

/**
 * @param {Box} b
 * @param {number} w
 * @param {number} h
 * @returns {boolean}
 */
export function outOf(b, w, h) {
  return b.x < 0 || b.y < 0 || b.x + b.w > w || b.y + b.h > h;
}

/**
 * @param {number} v
 * @param {number} lo
 * @param {number} hi
 * @returns {number}
 */
export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

/**
 * The most accent colour behind the text of a ring in a layers chart.
 * src/app/themes.test.js checks the text on it.
 */
export const LAYER_MAX = 0.27;
