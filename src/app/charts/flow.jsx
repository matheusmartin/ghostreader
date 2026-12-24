import { Rich } from '../components/rich.jsx';
import { KeyElement } from './key_element.jsx';
import './flow.css';

/**
 * @import { JSX } from 'preact'
 * @import { FlowChart } from '../../model/format.js'
 */

/**
 * Start → groups of points → key conclusion. One group is a simple flow;
 * several, an argument map.
 * @param {object} props
 * @param {FlowChart} props.chart
 * @returns {JSX.Element}
 */
export function Flow({ chart }) {
  return (
    <div class="chart-flow">
      {chart.start && (
        <>
          <Rich as="div" class="flow-start" text={chart.start} />
          <Arrow />
        </>
      )}
      <div
        class="flow-groups"
        style={{ '--n': String(Math.min(chart.groups.length, 3)) }}
      >
        {chart.groups.map((group) => (
          <div class="flow-group">
            {group.label && (
              <Rich as="div" class="flow-group-label" text={group.label} />
            )}
            {group.items.map((item) => (
              <Rich as="div" class="flow-item" text={item} />
            ))}
          </div>
        ))}
      </div>
      {chart.key && (
        <>
          <Arrow />
          <KeyElement class="flow-key" text={chart.key} />
        </>
      )}
    </div>
  );
}

/** @returns {JSX.Element} */
function Arrow() {
  return <div class="flow-arrow" aria-hidden="true" />;
}
