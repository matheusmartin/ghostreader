import { Label } from '../components/label.jsx';
import './opener.css';

/**
 * @import { JSX } from 'preact'
 * @import { PlanChapter } from '../../model/plan.js'
 * @import { ScreenContext } from './screen.jsx'
 */

/**
 * The first screen of a chapter: its number, its title and its sections. A tap
 * on a section goes to it.
 * @param {object} props
 * @param {PlanChapter} props.chapter
 * @param {ScreenContext} props.context
 * @returns {JSX.Element}
 */
export function Opener({ chapter, context }) {
  return (
    <>
      <header class="opener-head">
        <div class="opener-num">{chapter.number}</div>
        {chapter.part.kicker && <Label as="span">{chapter.part.kicker}</Label>}
        <h1
          class={
            chapter.title.length > 42 ? 'opener-title long' : 'opener-title'
          }
        >
          {chapter.title}
        </h1>
      </header>
      {chapter.sections.length > 0 ? (
        <ol class="opener-sections">
          {chapter.sections.map((section) => (
            <li>
              <button type="button" onClick={() => context.jump(section.first)}>
                <span class="os-title">{section.title}</span>
                <span class="os-count">{screenCount(section.count)}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p class="opener-meta">{screenCount(chapter.count - 1)}</p>
      )}
    </>
  );
}

/**
 * @param {number} n
 * @returns {string}
 */
function screenCount(n) {
  return n === 1 ? '1 screen' : `${n} screens`;
}
