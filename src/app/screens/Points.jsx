import { Label } from '../components/Label.jsx';
import { Rich } from '../components/Rich.jsx';
import { Tag } from '../components/Tag.jsx';
import './Points.css';

/**
 * @import { JSX } from 'preact'
 * @import { PointsScreen } from '../../model/Format.js'
 */

/**
 * Concepts, key points, examples, who they are.
 * @param {object} props
 * @param {PointsScreen} props.screen
 * @returns {JSX.Element}
 */
export function Points({ screen }) {
  return (
    <>
      <Label>{screen.label}</Label>
      <div class={screen.style === 'box' ? 'points boxed' : 'points barred'}>
        {screen.items.map((item) => (
          <div class="point">
            <div class="point-title">
              <Rich text={item.title} />
              {item.tag && <Tag text={item.tag} />}
            </div>
            <Rich as="p" class="point-text" text={item.text} />
          </div>
        ))}
      </div>
    </>
  );
}
