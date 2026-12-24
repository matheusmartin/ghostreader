// The thread tracker of Fiction and True story: one row per story thread, one
// column per chapter. Small dot: the thread appears; large dot: a major
// development.

import { NAME_FS } from '../../model/scene_layout.js';
import { textWidth } from '../../model/svg_text.js';
import { root, s } from './svg.js';

/**
 * @import { ComponentChildren, JSX } from 'preact'
 * @import { ThreadsChart } from '../../model/format.js'
 */

/**
 * @param {object} props
 * @param {ThreadsChart} props.chart
 * @param {number} props.width
 * @returns {JSX.Element}
 */
export function ThreadChart({ chart: c, width }) {
  const W = width;
  const n = c.columns.length;
  const nameW = Math.min(
    W * 0.42,
    Math.max(
      60,
      ...c.threads.map((t) => textWidth(t.name, NAME_FS, true) + 12),
    ),
  );
  const head = 24;
  const rowH = width < 480 ? 38 : 30;
  const colW = (W - nameW - 6) / n;
  const H = head + rowH * c.threads.length + 2;
  /**
   * @param {number} j
   * @returns {number}
   */
  const x = (j) => nameW + colW * (j + 0.5);
  /**
   * @param {number} i
   * @returns {number}
   */
  const y = (i) => head + rowH * (i + 0.5);
  let every = 1;
  while (colW * every < 17) {
    every++;
  }
  const big = Math.max(3.6, Math.min(6.5, colW / 2 - 0.8));

  /** @type {ComponentChildren[]} */
  const parts = [s('text', { class: 't4', x: 0, y: 14 }, 'Chapter')];
  c.columns.forEach((col, j) => {
    if (colW >= 9) {
      parts.push(
        s('line', {
          class: 'rail dash',
          x1: x(j),
          y1: head - 2,
          x2: x(j),
          y2: H - 2,
        }),
      );
    }
    if (j % every === 0 || j === n - 1) {
      parts.push(s('text', { class: 't4 c', x: x(j), y: 14 }, col));
    }
  });
  c.threads.forEach((t, i) => {
    parts.push(
      s('line', {
        class: 'rail',
        x1: nameW - 4,
        y1: y(i),
        x2: W - 2,
        y2: y(i),
      }),
    );
    parts.push(s('text', { class: 't2 tb', x: 0, y: y(i) + 4 }, t.name));
    const major = new Set(t.major ?? []);
    c.columns.forEach((col, j) => {
      if (major.has(col)) {
        parts.push(s('circle', { class: 'yes', cx: x(j), cy: y(i), r: big }));
      } else if (t.appears.includes(col)) {
        parts.push(s('circle', { class: 'past', cx: x(j), cy: y(i), r: 3.2 }));
      }
    });
  });
  const label = c.threads
    .map(
      (t) =>
        `${t.name}: chapters ${t.appears.join(', ')}${t.major?.length ? `; major developments in ${t.major.join(', ')}` : ''}`,
    )
    .join('. ');
  return root(
    {
      kind: 'threads',
      width: W,
      height: H,
      label: `Story threads by chapter. ${label}`,
    },
    parts,
  );
}
