import { Rich } from '../components/rich.jsx';
import { KeyElement } from './key_element.jsx';
import './compare.css';

/**
 * @import { JSX } from 'preact'
 * @import { CompareChart } from '../../model/format.js'
 */

/**
 * Two columns compared row by row, with the conclusion as the key element under
 * both.
 * @param {object} props
 * @param {CompareChart} props.chart
 * @returns {JSX.Element}
 */
export function Compare({ chart }) {
  return (
    <div class="chart-compare">
      <div class="cmp-head">{chart.columns[0]}</div>
      <div class="cmp-head">{chart.columns[1]}</div>
      {chart.rows.map((row) =>
        row.map((text, column) => (
          <Rich
            as="div"
            class={chart.negative === column ? 'cmp-cell neg' : 'cmp-cell'}
            text={text}
          />
        )),
      )}
      {chart.key && <KeyElement class="cmp-key" text={chart.key} />}
    </div>
  );
}
