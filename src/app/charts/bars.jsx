import { Rich } from '../components/rich.jsx';
import './bars.css';

/**
 * @import { JSX } from 'preact'
 * @import { BarsChart } from '../../model/format.js'
 */

/**
 * Data chart: one row per item, bar length to scale. No key element; `focus`
 * bars use the accent.
 * @param {object} props
 * @param {BarsChart} props.chart
 * @returns {JSX.Element}
 */
export function Bars({ chart }) {
  const max = Math.max(1, ...chart.data.map((d) => d.value));
  return (
    <div class="chart-bars" role="list">
      {chart.data.map((d) => (
        <div class={d.focus ? 'bar-row focus' : 'bar-row'} role="listitem">
          <Rich class="bar-label" text={d.label} />
          <span class="bar-track">
            <span class="bar" style={{ '--w': `${(d.value / max) * 100}%` }} />
          </span>
          <span class="bar-value">{d.value.toLocaleString('en-GB')}</span>
        </div>
      ))}
    </div>
  );
}
