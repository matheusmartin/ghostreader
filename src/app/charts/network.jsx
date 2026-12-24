// Network: who or what connects to whom: the cast map or a concept map.
// model/network_layout.js gives the layout.

import { networkLayout, tagWidth } from '../../model/network_layout.js';
import { root, s } from './svg.js';
import { TagPill } from './tag_pill.jsx';
import './network.css';

/**
 * @import { JSX } from 'preact'
 * @import { NetworkChart } from '../../model/format.js'
 */

/**
 * @param {object} props
 * @param {NetworkChart} props.chart
 * @param {number} props.width
 * @returns {JSX.Element}
 */
export function Network({ chart, width }) {
  const L = networkLayout(chart, width);
  return root(
    {
      kind: 'network',
      width: L.width,
      height: L.height,
      label: L.label,
      overlap: L.overlap,
    },
    L.links.map((ln) =>
      s('path', {
        class: `${ln.arrow ? 'ar' : 'ln'}${ln.key ? ' strong' : ''}`,
        d: ln.d,
      }),
    ),
    L.nodes.map((n) => {
      const p = n.pill;
      const textX = n.tag ? p.x + (p.w - tagWidth(n.tag) - 4) / 2 : n.x;
      return s(
        'g',
        { class: 'node' },
        s('rect', {
          class: n.key ? 'k' : n.centre ? 'bi' : 'bt',
          x: p.x,
          y: p.y,
          width: p.w,
          height: p.h,
          rx: p.h / 2,
        }),
        s(
          'text',
          {
            class: `${n.centre ? 't1' : 't2 tb'} c${n.key || n.centre ? ' tw' : ''}`,
            x: textX,
            y: n.y + (n.centre ? 5 : 4),
          },
          n.name,
        ),
        n.tag ? (
          <TagPill tag={n.tag} x={p.x + p.w - tagWidth(n.tag) - 7} yMid={n.y} />
        ) : null,
        n.note
          ? s('text', { class: 't4 c', x: n.x, y: p.y + p.h + 10 }, n.note)
          : null,
      );
    }),
    L.labels.map((lb) =>
      s(
        'g',
        { class: 'link-label' },
        s('rect', {
          class: 'bx',
          x: lb.box.x,
          y: lb.box.y,
          width: lb.box.w,
          height: lb.box.h,
          rx: 8,
        }),
        s(
          'text',
          { class: 'tl c', x: lb.box.x + lb.box.w / 2, y: lb.box.y + 11.5 },
          lb.text,
        ),
      ),
    ),
  );
}
