import { Label } from '../components/Label.jsx';
import { Rich } from '../components/Rich.jsx';
import './Summary.css';

/**
 * @import { JSX } from 'preact'
 * @import { SummaryScreen } from '../../model/Format.js'
 */

/**
 * The summary box: the point first, the takeaway under a hairline.
 * @param {object} props
 * @param {SummaryScreen} props.screen
 * @returns {JSX.Element}
 */
export function Summary({ screen }) {
  return (
    <div class="core">
      <Label as="span">{screen.label}</Label>
      <Rich as="p" class="core-text" text={screen.text} />
      {screen.takeaway && (
        <div class="why">
          <Label as="span">{screen.takeaway.label}</Label>
          <Rich as="p" class="why-text" text={screen.takeaway.text} />
        </div>
      )}
    </div>
  );
}
