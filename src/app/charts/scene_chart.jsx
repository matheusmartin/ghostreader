// The scene chart ("who is where") of Fiction and True story.
// model/scene_layout.js explains it and gives the layout.

import {
  BAND_H,
  SCENE_LH,
  sceneLayout,
  tagW,
} from '../../model/scene_layout.js';
import { root, s } from './svg.js';
import { TagPill } from './tag_pill.jsx';
import './scene_chart.css';

/**
 * @import { ComponentChildren, JSX } from 'preact'
 * @import { ScenesScreen } from '../../model/format.js'
 */

/**
 * @param {object} props
 * @param {ScenesScreen} props.chart
 * @param {number} props.width The design width. A wide chart has the text of
 *     the scenes in it.
 * @returns {JSX.Element}
 */
export function SceneChart({ chart, width }) {
  const L = sceneLayout(chart, width);
  /** @type {ComponentChildren[]} */
  const parts = [];
  // Rows: the rule between scenes, the band, the text or the number.
  L.rows.forEach((r, j) => {
    if (j) {
      const prev = L.rows[j - 1];
      const ry = L.text ? r.y - 10 : (prev.band + r.band) / 2;
      parts.push(
        s('line', { class: 'rail', x1: 0, y1: ry, x2: L.width, y2: ry }),
      );
    }
    parts.push(
      s('rect', {
        class: r.key ? 'k kb' : 'bt',
        x: r.x0,
        y: r.band - BAND_H / 2,
        width: r.x1 - r.x0,
        height: BAND_H,
        rx: BAND_H / 2,
      }),
    );
    if (L.text) {
      r.lines.forEach((ln, i) =>
        parts.push(
          s(
            'text',
            { class: 'st', x: 0, y: r.y + 11 + i * SCENE_LH },
            ln.map(([t, cl]) => (cl ? s('tspan', { class: cl }, t) : t)),
          ),
        ),
      );
    } else {
      parts.push(
        s('circle', { class: r.key ? 'k' : 'scn', cx: 12, cy: r.band, r: 11 }),
      );
      parts.push(
        s(
          'text',
          { class: `t2 tb c${r.key ? ' tw' : ''}`, x: 12, y: r.band + 4 },
          String(j + 1),
        ),
      );
    }
  });
  // Lines: grey first, so the focus lines are on top.
  const order = { grey: 0, acc: 1, ink: 2 };
  const lines = [...L.people].sort((a, b) => order[a.role] - order[b.role]);
  for (const p of lines) {
    const cls =
      p.role === 'ink' ? 'life' : p.role === 'acc' ? 'life acc' : 'life grey';
    p.points.slice(1).forEach((b, i) => {
      const a = p.points[i];
      const st =
        a.state === 'gone' || b.state === 'gone'
          ? ' gone'
          : a.state === 'off' || b.state === 'off'
            ? ' dim'
            : '';
      const m = (a.y + b.y) / 2;
      parts.push(
        s('path', {
          class: cls + st,
          d: `M ${r1(a.x)} ${r1(a.y)} C ${r1(a.x)} ${r1(m)}, ${r1(b.x)} ${r1(m)}, ${r1(b.x)} ${r1(b.y)}`,
        }),
      );
    });
    if (p.end) {
      parts.push(
        s('circle', { class: 'dot', cx: p.end.x, cy: p.end.y, r: 3.2 }),
      );
    }
  }
  // Names, over the lines.
  for (const p of L.people) {
    const tw = tagW(p.tag);
    const nw = p.label.w - tw;
    const tx = p.label.x - p.label.w / 2 + nw / 2;
    parts.push(
      s('text', { class: 't2 tb c halo', x: tx, y: p.label.y }, p.name),
    );
    if (p.tag) {
      parts.push(
        <TagPill tag={p.tag} x={tx + nw / 2 + 5} yMid={p.label.y - 4} />,
      );
    }
  }
  const label = chart.scenes
    .map(
      (sc, j) =>
        `Scene ${j + 1}: ${[...sc.with, ...(sc.off ?? []).map((o) => `${o} (at a distance)`)].join(', ')}`,
    )
    .join('. ');
  return root(
    {
      kind: 'scenes',
      width: L.width,
      height: L.height,
      label: `Who is in each scene. ${label}`,
    },
    parts,
  );
}

/**
 * @param {number} v
 * @returns {number}
 */
function r1(v) {
  return Math.round(v * 10) / 10;
}
