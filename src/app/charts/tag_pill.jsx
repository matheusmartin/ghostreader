import { tagWidth } from '../../model/network_layout.js';
import { s } from './svg.js';
import './tag_pill.css';

/** @import { JSX } from 'preact' */

/**
 * The small dark "NEW" pill after a name in an SVG chart.
 * @param {object} props
 * @param {string} props.tag
 * @param {number} props.x
 * @param {number} props.yMid
 * @returns {JSX.Element}
 */
export function TagPill({ tag, x, yMid }) {
  const w = tagWidth(tag);
  return (
    <g class="tag-pill">
      {s('rect', {
        class: 'tagbg',
        x,
        y: yMid - 6,
        width: w,
        height: 12,
        rx: 6,
      })}
      {s(
        'text',
        { class: 'tag-t c', x: x + w / 2, y: yMid + 2.7 },
        tag.toUpperCase(),
      )}
    </g>
  );
}
