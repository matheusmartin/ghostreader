import { Label } from '../components/Label.jsx';
import { Rich } from '../components/Rich.jsx';
import './Steps.css';

/**
 * @import { JSX } from 'preact'
 * @import { StepsScreen } from '../../model/Format.js'
 */

/**
 * Numbered steps: the logic, the main claims.
 * @param {object} props
 * @param {StepsScreen} props.screen
 * @returns {JSX.Element}
 */
export function Steps({ screen }) {
  return (
    <>
      <Label>{screen.label}</Label>
      <ol class="steps">
        {screen.steps.map((step) => (
          <li>
            <Rich text={step} />
          </li>
        ))}
      </ol>
    </>
  );
}
