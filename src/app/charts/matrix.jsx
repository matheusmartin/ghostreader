import { Rich } from '../components/rich.jsx';
import { KeyElement } from './key_element.jsx';
import './matrix.css';

/**
 * @import { JSX } from 'preact'
 * @import { MatrixChart } from '../../model/format.js'
 */

/**
 * Items (rows) against features (columns): a dot for yes, a dash for no.
 * @param {object} props
 * @param {MatrixChart} props.chart
 * @returns {JSX.Element}
 */
export function Matrix({ chart }) {
  return (
    <div class="chart-matrix">
      <div
        class="mx-grid"
        role="table"
        style={{ '--cols': String(chart.columns.length) }}
      >
        <div class="mx-row mx-headrow" role="row">
          <span class="mx-corner" role="columnheader" />
          {chart.columns.map((column) => (
            <Rich class="mx-head" text={column} />
          ))}
        </div>
        {chart.rows.map((row) => (
          <div class={row.focus ? 'mx-row focus' : 'mx-row'} role="row">
            <Rich class="mx-label" text={row.label} />
            {row.cells.map((yes, i) => (
              <span
                class={yes ? 'mx-cell yes' : 'mx-cell no'}
                role="cell"
                aria-label={`${chart.columns[i]}: ${yes ? 'yes' : 'no'}`}
              />
            ))}
          </div>
        ))}
      </div>
      {chart.key && <KeyElement class="mx-key" text={chart.key} />}
    </div>
  );
}
