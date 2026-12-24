// x/y chart: items placed on two axes, or a scatter plot of real numbers, laid
// out for the design width. It reports the collisions that it cannot avoid in
// data-overlap, for the screen check.

import { clamp, overlaps, textWidth, wrap } from '../../model/svg_text.js';
import { root, s } from './svg.js';

/**
 * @import { ComponentChildren, JSX } from 'preact'
 * @import { XYChart } from '../../model/format.js'
 * @import { Box } from '../../model/svg_text.js'
 */

const LEAF_FS = 11;
const NOTE_FS = 10;

/**
 * Two axes the book names, each from `low` to `high`, and items placed on them.
 * In "scale" mode the positions are 0–4 on the book's own scale (none, little,
 * some, much, most); in "data" mode they are the book's numbers and the axes
 * show their range. One `key` item in the accent colour; `arrows` show a move
 * from one item to another (a change the book describes).
 * @param {object} props
 * @param {XYChart} props.chart
 * @param {number} props.width
 * @returns {JSX.Element}
 */
export function XY({ chart: c, width }) {
  const W = width;
  const phone = width < 480;
  const data = c.mode === 'data';
  const left = 24;
  const right = 6;
  const top = 18;
  const plotW = W - left - right;
  const plotH = phone ? Math.round(plotW * 0.95) : Math.round(plotW * 0.62);
  const bottom = 34;
  const H = top + plotH + bottom;
  const x0 = left;
  const y0 = top + plotH;

  /** @type {(vals: number[]) => [low: number, high: number]} */
  const range = (vals) => {
    if (!data) return [0, 4];
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = (hi - lo || Math.abs(hi) || 1) * 0.12;
    return [lo - pad, hi + pad];
  };
  const [xl, xh] = range(c.points.map((p) => p.x));
  const [yl, yh] = range(c.points.map((p) => p.y));
  // Keep the points off the axes: the scale runs from 9% to 91% of each axis.
  /**
   * @param {number} v
   * @returns {number}
   */
  const px = (v) => x0 + plotW * (0.09 + 0.82 * ((v - xl) / (xh - xl)));
  /**
   * @param {number} v
   * @returns {number}
   */
  const py = (v) => y0 - plotH * (0.09 + 0.82 * ((v - yl) / (yh - yl)));

  /** @type {ComponentChildren[]} */
  const parts = [];
  // Quadrants (scale mode): faint lines at the middle; each name sits by the
  // centre of the chart, in its quadrant, where extreme points are least likely
  // to be.
  /** @type {Box[]} */
  const quads = [];
  if (!data) {
    const mx = px(2);
    const my = py(2);
    parts.push(
      s('line', { class: 'ln dash', x1: mx, y1: top, x2: mx, y2: y0 }),
    );
    parts.push(
      s('line', { class: 'ln dash', x1: x0, y1: my, x2: x0 + plotW, y2: my }),
    );
    (c.quadrants ?? []).forEach((t, i) => {
      if (!t) return;
      const right = i % 2 === 1;
      const below = i >= 2;
      const w = textWidth(t, NOTE_FS);
      const x = right ? mx + 6 : mx - 6;
      const y = below ? my + 14 : my - 6;
      quads.push({ x: right ? x : x - w, y: y - 10, w, h: 12 });
      parts.push(s('text', { class: `t4${right ? '' : ' e'}`, x, y }, t));
    });
  }
  // Axes with arrow heads. Scale mode: the book's words for each end; data
  // mode: the lowest and highest of the book's numbers, with a tick. The y axis
  // reads upwards, along the axis.
  parts.push(
    s('path', { class: 'ar', d: `M ${x0} ${y0} L ${x0 + plotW} ${y0}` }),
  );
  parts.push(s('path', { class: 'ar', d: `M ${x0} ${y0} L ${x0} ${top - 4}` }));
  const xs = c.points.map((p) => p.x);
  const ys = c.points.map((p) => p.y);
  /** @type {[text: string, x: number, align: string][]} */
  const xEnds = data
    ? [
        [fmt(Math.min(...xs), c.x.unit), px(Math.min(...xs)), 'c'],
        [fmt(Math.max(...xs), c.x.unit), px(Math.max(...xs)), 'c'],
      ]
    : [
        [c.x.low ?? '', x0, ''],
        [c.x.high ?? '', x0 + plotW, 'e'],
      ];
  for (const [t, x, a] of xEnds) {
    parts.push(s('text', { class: `t4${a ? ` ${a}` : ''}`, x, y: y0 + 13 }, t));
    if (data) {
      parts.push(
        s('line', { class: 'ln', x1: x, y1: y0 - 3, x2: x, y2: y0 + 3 }),
      );
    }
  }
  parts.push(
    s('text', { class: 't2 tb c', x: x0 + plotW / 2, y: y0 + 28 }, c.x.label),
  );
  // In the rotated frame, x grows upwards from the middle of the y axis.
  const ax = x0 - 9;
  const ay = top + plotH / 2;
  /**
   * @param {number} yv
   * @returns {number}
   */
  const up = (yv) => ax + (ay - yv);
  /** @type {[text: string, x: number, align: string][]} */
  const yEnds = data
    ? [
        [fmt(Math.min(...ys), c.y.unit), up(py(Math.min(...ys))), 'c'],
        [fmt(Math.max(...ys), c.y.unit), up(py(Math.max(...ys))), 'c'],
      ]
    : [
        [c.y.low ?? '', up(y0), ''],
        [c.y.high ?? '', up(top), 'e'],
      ];
  parts.push(
    s(
      'g',
      { transform: `rotate(-90 ${ax} ${ay})` },
      s('text', { class: 't2 tb c', x: ax, y: ay + 4 }, c.y.label),
      yEnds.map(([t, x, a]) =>
        s('text', { class: `t4${a ? ` ${a}` : ''}`, x, y: ay + 4 }, t),
      ),
    ),
  );
  if (data) {
    for (const v of [Math.min(...ys), Math.max(...ys)]) {
      parts.push(
        s('line', {
          class: 'ln',
          x1: x0 - 3,
          y1: py(v),
          x2: x0 + 3,
          y2: py(v),
        }),
      );
    }
  }

  // Dots, then labels placed where they collide least: right, left, above,
  // below.
  const dots = c.points.map((p) => ({
    x: px(p.x) - 6,
    y: py(p.y) - 6,
    w: 12,
    h: 12,
  }));
  const placed = [...quads];
  // Points along each move, so labels keep off the arrows.
  const at = new Map(c.points.map((p) => [p.label, [px(p.x), py(p.y)]]));
  const trail = (c.arrows ?? []).flatMap((a) => {
    const f = at.get(a.from);
    const t = at.get(a.to);
    if (!f || !t) return [];
    return Array.from({ length: 9 }, (_, k) => [
      f[0] + ((t[0] - f[0]) * (k + 1)) / 10,
      f[1] + ((t[1] - f[1]) * (k + 1)) / 10,
    ]);
  });
  let overlap = 0;
  /** @type {ComponentChildren[]} */
  const labels = [];
  c.points.forEach((p, i) => {
    const cx = px(p.x);
    const cy = py(p.y);
    const title = wrap(p.label, phone ? 110 : 160, LEAF_FS + 0.5, true).slice(
      0,
      2,
    );
    const note = p.note
      ? wrap(p.note, phone ? 110 : 160, NOTE_FS).slice(0, 1)
      : [];
    const lw = Math.max(
      ...title.map((t) => textWidth(t, LEAF_FS + 0.5, true)),
      ...note.map((t) => textWidth(t, NOTE_FS)),
    );
    const lh = title.length * 13 + note.length * 12;
    /** @type {[Box, 'l' | 'r' | 'c'][]} */
    const cands = [
      [{ x: cx + 9, y: cy - lh / 2, w: lw, h: lh }, 'l'],
      [{ x: cx - 9 - lw, y: cy - lh / 2, w: lw, h: lh }, 'r'],
      [
        {
          x: clamp(cx - lw / 2, x0 + 4, W - lw - 2),
          y: cy - 9 - lh,
          w: lw,
          h: lh,
        },
        'c',
      ],
      [
        { x: clamp(cx - lw / 2, x0 + 4, W - lw - 2), y: cy + 9, w: lw, h: lh },
        'c',
      ],
    ];
    let best = cands[0];
    let bestScore = Infinity;
    const forced = p.side
      ? [cands[['right', 'left', 'above', 'below'].indexOf(p.side)]]
      : null;
    for (const cand of forced ?? cands) {
      const [b] = cand;
      let score = 0;
      score += 10 * placed.filter((o) => overlaps(b, o, 2)).length;
      score += 10 * dots.filter((d, j) => j !== i && overlaps(b, d)).length;
      score +=
        3 *
        trail.filter(
          ([tx, ty]) =>
            tx > b.x && tx < b.x + b.w && ty > b.y && ty < b.y + b.h,
        ).length;
      if (b.x < x0 + 2 || b.x + b.w > W || b.y < 0 || b.y + b.h > y0 - 1) {
        score += 6;
      }
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    if (bestScore >= 10) overlap++;
    placed.push(best[0]);
    const [b, align] = best;
    const tx = align === 'l' ? b.x : align === 'r' ? b.x + b.w : b.x + b.w / 2;
    const anchor = align === 'l' ? '' : align === 'r' ? ' e' : ' c';
    labels.push(
      s(
        'text',
        { class: `t2 tb${anchor}${p.key ? ' ta' : ''}`, x: tx, y: b.y + 10 },
        title.map((t, k) => s('tspan', { x: tx, y: b.y + 10 + k * 13 }, t)),
      ),
    );
    if (note.length) {
      labels.push(
        s(
          'text',
          { class: `t4${anchor}`, x: tx, y: b.y + title.length * 13 + 9 },
          note[0],
        ),
      );
    }
  });
  // Moves between items: a curve bent to the side where its label meets no
  // other label.
  const pos = new Map(c.points.map((p) => [p.label, [px(p.x), py(p.y)]]));
  /** @type {ComponentChildren[]} */
  const moves = [];
  for (const a of c.arrows ?? []) {
    const from = pos.get(a.from);
    const to = pos.get(a.to);
    if (!from || !to) continue;
    const [ax, ay] = from;
    const [bx, by] = to;
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const sx = ax + ((bx - ax) / len) * 9;
    const sy = ay + ((by - ay) / len) * 9;
    const ex = bx - ((bx - ax) / len) * 11;
    const ey = by - ((by - ay) / len) * 11;
    /** @type {{ d: string; lx: number; ly: number; score: number } | null} */
    let best = null;
    for (const bend of [18, -18, 34, -34]) {
      const cx = (sx + ex) / 2 - ((ey - sy) / len) * bend;
      const cy = (sy + ey) / 2 + ((ex - sx) / len) * bend;
      const mx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
      const my = 0.25 * sy + 0.5 * cy + 0.25 * ey;
      const lw = a.label ? textWidth(a.label, NOTE_FS) : 0;
      const lb = { x: mx - lw / 2, y: my - 14, w: lw, h: 12 };
      let score = a.label
        ? placed.filter((o) => overlaps(lb, o, 2)).length +
          dots.filter((d) => overlaps(lb, d)).length
        : 0;
      // The curve itself should not cross a label: sample it and count the
      // hits.
      for (let k = 1; k < 12; k++) {
        const t = k / 12;
        const qx = (1 - t) ** 2 * sx + 2 * (1 - t) * t * cx + t * t * ex;
        const qy = (1 - t) ** 2 * sy + 2 * (1 - t) * t * cy + t * t * ey;
        if (
          placed.some(
            (o) =>
              qx > o.x - 2 &&
              qx < o.x + o.w + 2 &&
              qy > o.y - 2 &&
              qy < o.y + o.h + 2,
          )
        ) {
          score += 0.5;
        }
      }
      if (!best || score < best.score) {
        best = {
          d: `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`,
          lx: mx,
          ly: my - 4,
          score,
        };
      }
    }
    if (!best) continue;
    if (best.score > 0) overlap++;
    moves.push(s('path', { class: 'ara', d: best.d }));
    if (a.label) {
      moves.push(s('text', { class: 't4 c', x: best.lx, y: best.ly }, a.label));
    }
  }
  const marks = c.points.map((p) =>
    s('circle', {
      class: p.key ? 'k' : 'bi',
      cx: px(p.x),
      cy: py(p.y),
      r: p.key ? 6.5 : 5,
    }),
  );

  const label = `${c.x.label} against ${c.y.label}: ${c.points.map((p) => `${p.label} (${data ? `${p.x}, ${p.y}` : `${word(p.x)} ${c.x.label.toLowerCase()}, ${word(p.y)} ${c.y.label.toLowerCase()}`})`).join('; ')}.`;
  return root(
    { kind: 'xy', width: W, height: H, label, overlap },
    parts,
    moves,
    marks,
    labels,
  );
}

/**
 * @param {number} v
 * @returns {string}
 */
function word(v) {
  return ['no', 'little', 'some', 'much', 'most'][clamp(Math.round(v), 0, 4)];
}

/**
 * @param {number} v
 * @param {string} [unit]
 * @returns {string}
 */
function fmt(v, unit) {
  const r = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10;
  if (unit === 'year') return String(r);
  const n = r.toLocaleString('en-GB');
  if (!unit) return n;
  return unit === '%'
    ? `${n}%`
    : unit.startsWith('$')
      ? `$${n}${unit.slice(1)}`
      : `${n} ${unit}`;
}
