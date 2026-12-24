import { Label } from './label.jsx';
import './book_contents.css';

/**
 * @import { JSX } from 'preact'
 * @import { Plan, PlanChapter, PlanScreen } from '../../model/plan.js'
 */

/**
 * The contents of a book in the menu: parts, chapters and sections. A chapter
 * that is not written yet shows only its number.
 * @param {object} props
 * @param {Plan} props.plan
 * @param {PlanScreen} props.at The screen that the reader shows.
 * @param {(index: number) => void} props.onPick Gets the index of a screen in
 *     the plan.
 * @returns {JSX.Element}
 */
export function BookContents({ plan, at, onPick }) {
  return (
    <nav class="toc" aria-label="Contents">
      {plan.parts.map((part) => (
        <section class="toc-part">
          {part.kicker && <Label as="h3">{part.kicker}</Label>}
          <ol>
            {part.chapters.map((chapter) => (
              <Chapter chapter={chapter} at={at} onPick={onPick} />
            ))}
          </ol>
        </section>
      ))}
    </nav>
  );
}

/**
 * @param {object} props
 * @param {PlanChapter} props.chapter
 * @param {PlanScreen} props.at
 * @param {(index: number) => void} props.onPick
 * @returns {JSX.Element}
 */
function Chapter({ chapter, at, onPick }) {
  if (chapter.count === 0) {
    return (
      <li class="toc-ch later">
        <span class="toc-num">{chapter.number}</span>
        <span class="toc-title">Not in this guide yet</span>
      </li>
    );
  }
  const current = chapter === at.chapter;
  return (
    <li class={current ? 'toc-ch current' : 'toc-ch'}>
      <button
        type="button"
        onClick={() => onPick(chapter.first)}
        aria-current={current ? 'true' : undefined}
      >
        <span class="toc-num">{chapter.number}</span>
        <span class="toc-title">{chapter.title}</span>
      </button>
      {chapter.sections.length > 0 && (
        <ol class="toc-sections">
          {chapter.sections.map((section) => (
            <li class={section === at.section ? 'current' : ''}>
              <button type="button" onClick={() => onPick(section.first)}>
                {section.title}
              </button>
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
