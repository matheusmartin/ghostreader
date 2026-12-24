// Mind map: a topic with its concepts and the book's examples, laid out for the
// design width. It reports the collisions that it cannot avoid in data-overlap,
// for the screen check.

import { clamp, wrap } from '../../model/svg_text.js';
import { lines, root, s } from './svg.js';

/**
 * @import { ComponentChildren, JSX } from 'preact'
 * @import { MindmapChart } from '../../model/format.js'
 * @import { Box } from '../../model/svg_text.js'
 */

const TITLE_FS = 12;
const LEAF_FS = 11;
const NOTE_FS = 10;

/**
 * @typedef {object} Branch
 * @property {string[]} title
 * @property {string[]} note
 * @property {string[][]} leaves
 * @property {boolean} key
 * @property {0 | 1} side
 * @property {Box} box
 * @property {number} h
 */

/**
 * The topic in the middle; concepts on either side in boxes, linked to it; the
 * book's examples hang under their concept, unboxed, on a dotted rule (concepts
 * are boxed, examples are not).
 * @param {object} props
 * @param {MindmapChart} props.chart
 * @param {number} props.width
 * @returns {JSX.Element}
 */
export function Mindmap({ chart: c, width }) {
  const W = width;
  const phone = width < 480;
  const centreW = phone ? 86 : 150;
  const gap = phone ? 10 : 24;
  const colW = (W - centreW - 2 * gap) / 2;
  const inner = colW - 14;

  /** @type {Branch[]} */
  const branches = c.branches.map((b) => {
    const title = wrap(b.title, inner, TITLE_FS, true).slice(0, 3);
    const note = b.note ? wrap(b.note, inner, NOTE_FS).slice(0, 2) : [];
    const leaves = (b.leaves ?? []).map((l) =>
      wrap(l, colW - 16, LEAF_FS).slice(0, 3),
    );
    const boxH = 14 + title.length * 15 + note.length * 12;
    const leavesH = leaves.reduce((n, l) => n + l.length * 13 + 5, 0);
    return {
      title,
      note,
      leaves,
      key: !!b.key,
      side: 0,
      box: { x: 0, y: 0, w: colW, h: boxH },
      h: boxH + (leaves.length ? leavesH + 6 : 0),
    };
  });

  // Balance the two sides by height, keeping the book's order within each side.
  const BETWEEN = phone ? 14 : 18;
  const heights = [0, 0];
  for (const b of branches) {
    b.side = heights[0] <= heights[1] ? 0 : 1;
    heights[b.side] += b.h + BETWEEN;
  }
  const centreLines = wrap(c.centre, centreW - 14, TITLE_FS + 1, true).slice(
    0,
    6,
  );
  const centreH = 18 + centreLines.length * 16;
  const H = Math.max(heights[0], heights[1], centreH + 20) - BETWEEN + 4;

  for (const side of [0, 1]) {
    const col = branches.filter((b) => b.side === side);
    const total = col.reduce((n, b) => n + b.h, 0) + BETWEEN * (col.length - 1);
    let y = (H - total) / 2;
    for (const b of col) {
      b.box.x = side === 0 ? 0 : W - colW;
      b.box.y = y;
      y += b.h + BETWEEN;
    }
  }
  const centre = {
    x: (W - centreW) / 2,
    y: (H - centreH) / 2,
    w: centreW,
    h: centreH,
  };

  /** @type {ComponentChildren[]} */
  const parts = [];
  // Links from the topic to each concept: a soft curve from the topic's side to
  // the box's inner side.
  for (const b of branches) {
    const x0 = b.side === 0 ? centre.x : centre.x + centre.w;
    const y0 = clamp(
      b.box.y + b.box.h / 2,
      centre.y + 10,
      centre.y + centre.h - 10,
    );
    const x1 = b.side === 0 ? b.box.x + b.box.w : b.box.x;
    const y1 = b.box.y + b.box.h / 2;
    const mx = (x0 + x1) / 2;
    parts.push(
      s('path', {
        class: `ln${b.key ? ' strong' : ''}`,
        d: `M ${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`,
      }),
    );
  }
  parts.push(
    s('rect', {
      class: 'bi',
      x: centre.x,
      y: centre.y,
      width: centre.w,
      height: centre.h,
      rx: 14,
    }),
  );
  parts.push(
    lines(centreLines, W / 2, centre.y + centre.h / 2 + 4, 16, 't3 tb c tw'),
  );

  let overlap = 0;
  for (const b of branches) {
    const { x, y, w, h } = b.box;
    const tw = b.key ? ' tw' : '';
    parts.push(
      s('rect', {
        class: b.key ? 'k' : 'bt',
        x,
        y,
        width: w,
        height: h,
        rx: 12,
      }),
    );
    const top = y + 7 + 11;
    b.title.forEach((t, k) =>
      parts.push(
        s('text', { class: `t2 tb c${tw}`, x: x + w / 2, y: top + k * 15 }, t),
      ),
    );
    b.note.forEach((t, k) =>
      parts.push(
        s(
          'text',
          {
            class: `t4 c${tw}`,
            x: x + w / 2,
            y: top + b.title.length * 15 + k * 12,
          },
          t,
        ),
      ),
    );
    if (b.leaves.length) {
      // Examples: a dotted rule down the concept's outer side, each example on
      // a short tick.
      const rx = b.side === 0 ? x + 8 : x + w - 8;
      let ly = y + h + 8;
      /** @type {ComponentChildren[]} */
      const ticks = [];
      /** @type {ComponentChildren[]} */
      const texts = [];
      for (const leaf of b.leaves) {
        const mid = ly + ((leaf.length - 1) * 13) / 2 + 4;
        ticks.push(
          s('line', {
            class: 'ln dash',
            x1: rx,
            y1: mid - 4,
            x2: b.side === 0 ? rx + 6 : rx - 6,
            y2: mid - 4,
          }),
        );
        texts.push(
          s(
            'text',
            {
              class: `tn${b.side === 0 ? '' : ' e'}`,
              x: b.side === 0 ? rx + 10 : rx - 10,
              y: ly + 9,
            },
            leaf.map((t, k) =>
              s(
                'tspan',
                { x: b.side === 0 ? rx + 10 : rx - 10, y: ly + 9 + k * 13 },
                t,
              ),
            ),
          ),
        );
        ly += leaf.length * 13 + 5;
      }
      parts.push(
        s('line', { class: 'ln dash', x1: rx, y1: y + h, x2: rx, y2: ly - 9 }),
        ...ticks,
        ...texts,
      );
      if (ly > H + 2) overlap++;
    }
  }
  const label = `A mind map of ${c.centre}: ${c.branches.map((b) => b.title + (b.leaves?.length ? ` (${b.leaves.join(', ')})` : '')).join('; ')}.`;
  return root({ kind: 'mindmap', width: W, height: H, label, overlap }, parts);
}
