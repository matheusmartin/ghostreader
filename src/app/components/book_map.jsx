// The book map: one block per part, one chip per chapter, sized by the
// chapter's real length when every chapter has one. One scale for the whole
// book: the longest part fills one row, or more rows when its chapters would be
// too narrow to show their length. A part with no label or title gets no label;
// if no part has one, the chips use the full width. Chapters not written yet
// are dashed and show only their number, because titles can spoil. In the
// reader the map is also a table of contents: tap a chip.

import { chipNumber, chipShares } from '../../model/book_map.js';
import './book_map.css';

/**
 * @import { JSX } from 'preact'
 * @import { Plan, PlanChapter } from '../../model/plan.js'
 */

/**
 * @param {object} props
 * @param {Plan} props.plan
 * @param {(chapter: PlanChapter) => void} [props.onPick] Without it, the chips
 *     are not buttons.
 * @returns {JSX.Element}
 */
export function BookMap({ plan, onPick }) {
  const shares = chipShares(plan.parts);
  const labelled = plan.parts.some((p) => p.kicker);
  /** The position of the first chapter of each part in the book. */
  const starts = plan.parts.map((_, i) =>
    plan.parts.slice(0, i).reduce((n, p) => n + p.chapters.length, 0),
  );

  return (
    <div class={labelled ? 'bookmap' : 'bookmap unlabelled'}>
      {plan.parts.map((part, i) => (
        <div class="bm-row">
          {labelled && (
            <div class="bm-label">{part.label || part.title || ''}</div>
          )}
          <div class="bm-chips">
            {part.chapters.map((chapter, j) => (
              <Chip
                chapter={chapter}
                share={shares?.[starts[i] + j]}
                onPick={onPick}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * @param {object} props
 * @param {PlanChapter} props.chapter
 * @param {number} [props.share] The width of the chip as a share of the row.
 * @param {(chapter: PlanChapter) => void} [props.onPick]
 * @returns {JSX.Element}
 */
function Chip({ chapter, share, onPick }) {
  const written = chapter.count > 0;
  const sized = share !== undefined;
  const chip = {
    class: `bm-chip${written ? '' : ' later'}${sized ? ' sized' : ''}`,
    style: sized ? { '--share': String(share) } : undefined,
    'aria-label': written
      ? `${chapter.number} ${chapter.title}`
      : `${chapter.number}, not in this guide yet`,
  };
  const number = chipNumber(chapter.number);
  if (written && onPick) {
    return (
      <button type="button" {...chip} onClick={() => onPick(chapter)}>
        {number}
      </button>
    );
  }
  return (
    <span role="img" {...chip}>
      {number}
    </span>
  );
}
