import { Label } from '../components/label.jsx';
import { Rich } from '../components/rich.jsx';
import './prose.css';

/**
 * @import { JSX } from 'preact'
 * @import { TextScreen } from '../../model/format.js'
 */

/**
 * Paragraphs of text.
 * @param {object} props
 * @param {TextScreen} props.screen
 * @returns {JSX.Element}
 */
export function Prose({ screen }) {
  return (
    <>
      {screen.label && <Label>{screen.label}</Label>}
      <div class="prose">
        {screen.paragraphs.map((text) => (
          <Rich as="p" text={text} />
        ))}
      </div>
    </>
  );
}
