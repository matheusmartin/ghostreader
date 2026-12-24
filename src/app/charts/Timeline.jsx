import { Rich } from '../components/Rich.jsx';
import './Timeline.css';

/**
 * @import { JSX } from 'preact'
 * @import { TimelineChart } from '../../model/Format.js'
 */

/**
 * Events in order down a line: the time on the left, what happens on the right.
 * @param {object} props
 * @param {TimelineChart} props.chart
 * @returns {JSX.Element}
 */
export function Timeline({ chart }) {
  return (
    <ol class="chart-timeline">
      {chart.items.map((item) => (
        <li class={item.key ? 'tl-item key-item' : 'tl-item'}>
          <Rich class="tl-when" text={item.when} />
          <span class="tl-dot" aria-hidden="true" />
          <div class="tl-body">
            {item.title && <Rich class="tl-title" text={item.title} />}
            <Rich as="p" class="tl-text" text={item.text} />
          </div>
        </li>
      ))}
    </ol>
  );
}
