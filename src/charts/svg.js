// Helpers for charts drawn as SVG: element builder, text widths, wrapping and box geometry.
// Text widths come from Helvetica metrics (Arial and Liberation Sans have the same widths), so a
// layout is the same on every device and in the PDF, and can be tested without a browser.

/** @import { Child } from '../lib/dom.js' */

const NS = 'http://www.w3.org/2000/svg';

/**
 * Makes an SVG element. Numbers are rounded to 0.1; null, undefined and false are left out.
 * @param {string} tag
 * @param {Record<string, string | number | null | undefined | false>} [attrs={}]
 * @param {...(Child | Child[])} kids
 * @returns {SVGElement}
 */
export function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    el.setAttribute(k, typeof v === 'number' ? String(Math.round(v * 10) / 10) : v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  return el;
}

/**
 * The root of a chart: viewBox units are CSS pixels at the chart's design width.
 * @param {string} kind
 * @param {number} w
 * @param {number} h
 * @param {string} label
 * @param {...(Child | Child[])} kids
 * @returns {SVGSVGElement}
 */
export function root(kind, w, h, label, ...kids) {
  const el = s('svg', { viewBox: `0 0 ${Math.round(w)} ${Math.ceil(h)}`, class: `chart-svg ${kind}`, role: 'img', 'aria-label': label }, ...kids);
  el.dataset.kind = kind;
  return el;
}

// ---- text widths ------------------------------------------------------------------------------

// Helvetica advance widths per 1000 units: regular and bold.
const LOWER_R = [556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500];
const LOWER_B = [556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500];
const UPPER_R = [667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611];
const UPPER_B = [722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611];
const PUNCT = {
  ' ': 278, '.': 278, ',': 278, "'": 222, '’': 222, '‘': 222, '"': 355, '“': 333, '”': 333, '-': 333, '–': 556, '—': 1000,
  '(': 333, ')': 333, ':': 278, ';': 278, '!': 278, '?': 556, '/': 278, '·': 278, '&': 667, '%': 889,
};

/**
 * Width in px of `text` at `size` px. A 4 % margin covers Helvetica Neue and font hinting.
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
 * Wraps text into lines no wider than `max`. A word longer than a line gets a line of its own.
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

/**
 * <text> with one <tspan> per line, centred on (x, y) as a block.
 * @param {string[]} text
 * @param {number} x
 * @param {number} yMid
 * @param {number} lineH
 * @param {string} cls
 * @returns {SVGTextElement}
 */
export function lines(text, x, yMid, lineH, cls) {
  const top = yMid - ((text.length - 1) * lineH) / 2;
  return s('text', { class: cls, x, y: top },
    text.map((t, i) => s('tspan', { x, y: top + i * lineH }, t)),
  );
}

// ---- geometry -----------------------------------------------------------------------------------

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
 */
export const overlaps = (a, b, pad = 0) =>
  !(a.x + a.w + pad <= b.x || b.x + b.w + pad <= a.x || a.y + a.h + pad <= b.y || b.y + b.h + pad <= a.y);

/**
 * @param {Box} b
 * @param {number} x
 * @param {number} y
 */
export const inside = (b, x, y) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;

/**
 * @param {Box} b
 * @param {number} w
 * @param {number} h
 */
export const outOf = (b, w, h) => b.x < 0 || b.y < 0 || b.x + b.w > w || b.y + b.h > h;

/**
 * Where the line from the centre of `b` towards (tx, ty) leaves the box.
 * @param {Box} b
 * @param {number} tx
 * @param {number} ty
 * @returns {[number, number]}
 */
export function edgePoint(b, tx, ty) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return [cx, cy];
  const t = Math.min(dx === 0 ? Infinity : b.w / 2 / Math.abs(dx), dy === 0 ? Infinity : b.h / 2 / Math.abs(dy));
  return [cx + dx * t, cy + dy * t];
}

/**
 * @param {number} v
 * @param {number} lo
 * @param {number} hi
 */
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
