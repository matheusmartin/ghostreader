// Layers: nested levels, drawn as SVG circles.

import { LAYER_MAX, wrap } from '../../model/svg_text.js';
import { root, s } from './svg.js';
import './layers.css';

/**
 * @import { ComponentChildren, JSX } from 'preact'
 * @import { LayersChart } from '../../model/format.js'
 */

const TITLE_FS = 12;
const NOTE_FS = 10.5;

/**
 * @param {object} props
 * @param {LayersChart} props.chart
 * @param {number} props.width
 * @returns {JSX.Element}
 */
export function Layers({ chart: c, width }) {
  const W = width;
  const phone = width < 480;
  const R = phone ? W / 2 - 2 : Math.min(W / 2 - 2, 190);
  const H = 2 * R + 4;
  const cx = W / 2;
  const cy = R + 2;
  const n = c.rings.length;
  const innerR = R * (n > 3 ? 0.27 : 0.32);
  /**
   * @param {number} i
   * @returns {number}
   */
  const radius = (i) => R - (i * (R - innerR)) / (n - 1);
  // The circles lie on each other, so their colours add up: 10% accent in the
  // outer ring, LAYER_MAX in the deepest. More would make the text on it hard
  // to read in some themes.
  /**
   * @param {number} i
   * @returns {number}
   */
  const depth = (i) => (n > 2 ? 0.1 + (i * (LAYER_MAX - 0.1)) / (n - 2) : 0.1);
  /**
   * @param {number} i
   * @returns {string}
   */
  const opacity = (i) =>
    (i === 0 ? depth(0) : 1 - (1 - depth(i)) / (1 - depth(i - 1))).toFixed(3);

  /** @type {ComponentChildren[]} */
  const parts = [];
  for (let i = 0; i < n - 1; i++) {
    parts.push(
      s('circle', {
        class: 'lay',
        cx,
        cy,
        r: radius(i),
        'fill-opacity': opacity(i),
      }),
    );
  }
  parts.push(s('circle', { class: 'k', cx, cy, r: innerR }));
  for (let i = 0; i < n - 1; i++) {
    const band = radius(i) - radius(i + 1);
    const ring = c.rings[i];
    const yTitle =
      cy -
      radius(i) +
      Math.min(17, band / 2 + (ring.text && band >= 30 ? -1 : 4));
    parts.push(s('text', { class: 't2 tb c', x: cx, y: yTitle }, ring.title));
    if (ring.text && band >= 30) {
      parts.push(
        s('text', { class: 't4 c', x: cx, y: yTitle + 13 }, ring.text),
      );
    }
  }
  const centre = c.rings[n - 1];
  const title = wrap(centre.title, innerR * 1.7, TITLE_FS, true).slice(0, 2);
  const note = centre.text
    ? wrap(centre.text, innerR * 1.7, NOTE_FS).slice(0, 2)
    : [];
  const blockH = title.length * 15 + note.length * 13;
  const top = cy - blockH / 2 + 11;
  title.forEach((t, k) =>
    parts.push(s('text', { class: 't2 tb c tw', x: cx, y: top + k * 15 }, t)),
  );
  note.forEach((t, k) =>
    parts.push(
      s(
        'text',
        { class: 't4 c tw', x: cx, y: top + title.length * 15 + k * 13 },
        t,
      ),
    ),
  );

  const label = `Layers, from the outside in: ${c.rings.map((r) => r.title).join(', ')}.`;
  return root({ kind: 'layers', width: W, height: H, label }, parts);
}
