import { Label } from '../components/label.jsx';
import { Rich } from '../components/rich.jsx';
import './rows.css';

/**
 * @import { JSX } from 'preact'
 * @import { ListScreen } from '../../model/format.js'
 */

/**
 * A list with a name and a text on each row: cast, places, threads.
 * @param {object} props
 * @param {ListScreen} props.screen
 * @returns {JSX.Element}
 */
export function Rows({ screen }) {
  return (
    <>
      <Label>{screen.label}</Label>
      <ul class="rows">
        {screen.rows.map((row) => (
          <li>
            <span class="row-name">
              <Rich text={row.name} />
            </span>
            <Rich class="row-text" text={row.text} />
            {row.meta && <span class="row-meta">{row.meta}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
