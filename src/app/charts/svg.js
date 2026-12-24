// Makes the SVG elements of the charts. The layout of a chart gives numbers
// with many decimals: `s` rounds them.

import { h } from 'preact';

/** @import { ComponentChild, ComponentChildren, JSX } from 'preact' */

/**
 * An SVG element for Preact. Numbers are rounded to 0.1.
 * @param {keyof SVGElementTagNameMap} tag
 * @param {Record<string, string | number>} attrs
 * @param {...ComponentChildren} children
 * @returns {JSX.Element}
 */
export function s(tag, attrs, ...children) {
  /** @type {Record<string, string>} */
  const props = {};
  for (const [k, v] of Object.entries(attrs)) {
    props[k] = typeof v === 'number' ? String(Math.round(v * 10) / 10) : v;
  }
  return h(/** @type {string} */ (tag), props, ...children);
}

/**
 * The root of a chart: viewBox units are CSS pixels at the chart's design
 * width.
 * @param {object} chart
 * @param {string} chart.kind
 * @param {number} chart.width
 * @param {number} chart.height
 * @param {string} chart.label
 * @param {number} [chart.overlap] The collisions that the layout could not
 *     avoid, for the screen check.
 * @param {...ComponentChild[]} children
 * @returns {JSX.Element}
 */
export function root({ kind, width, height, label, overlap }, ...children) {
  return h(
    'svg',
    {
      viewBox: `0 0 ${Math.round(width)} ${Math.ceil(height)}`,
      class: `chart-svg ${kind}`,
      role: 'img',
      'aria-label': label,
      'data-kind': kind,
      'data-overlap': overlap,
    },
    ...children,
  );
}

/**
 * <text> with one <tspan> per line, centred on (x, y) as a block.
 * @param {string[]} text
 * @param {number} x
 * @param {number} yMid
 * @param {number} lineH
 * @param {string} cls
 * @returns {JSX.Element}
 */
export function lines(text, x, yMid, lineH, cls) {
  const top = yMid - ((text.length - 1) * lineH) / 2;
  return s(
    'text',
    { class: cls, x, y: top },
    text.map((t, i) => s('tspan', { x, y: top + i * lineH }, t)),
  );
}
