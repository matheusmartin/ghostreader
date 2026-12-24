import { Rich } from '../components/rich.jsx';
import './branches.css';

/**
 * @import { JSX } from 'preact'
 * @import { BranchesChart } from '../../model/format.js'
 */

/**
 * One situation and the outcomes it can lead to.
 * @param {object} props
 * @param {BranchesChart} props.chart
 * @returns {JSX.Element}
 */
export function Branches({ chart }) {
  return (
    <div class="chart-branches">
      <Rich as="div" class="br-start" text={chart.start} />
      <ul class="br-options">
        {chart.options.map((option) => (
          <li
            class={`br-opt${option.key ? ' key-opt' : ''}${option.negative ? ' neg' : ''}`}
          >
            <Rich class="br-title" text={option.title} />
            {option.text && <Rich class="br-text" text={option.text} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
