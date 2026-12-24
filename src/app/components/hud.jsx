// The "where am I" indicator, at the top of the reader:
//   strip       one segment per chapter, filled up to the current screen
//   breadcrumb  number · part · chapter title · section, and screen n of N in
//               the chapter

import { useRef } from 'preact/hooks';
import { contentChapters } from '../../model/plan.js';
import { Label } from './label.jsx';
import './hud.css';

/**
 * @import { JSX } from 'preact'
 * @import { Plan, PlanChapter, PlanScreen } from '../../model/plan.js'
 */

/**
 * @param {object} props
 * @param {Plan} props.plan
 * @param {PlanScreen} props.at The screen that the reader shows.
 * @returns {JSX.Element}
 */
export function Hud({ plan, at }) {
  const { chapter } = at;
  // Cover, end and chapter opener show where you are in large type: the strip
  // is enough.
  const quiet = chapter.kind !== 'chapter' || at.content.type === 'opener';
  // The breadcrumb fades out with its last text.
  const shown = useRef(/** @type {PlanScreen | null} */ (null));
  if (!quiet) shown.current = at;

  return (
    <header class={quiet ? 'hud quiet' : 'hud'}>
      <div class="hud-strip" aria-hidden="true">
        {contentChapters(plan).map((c) => (
          <span
            class={c === chapter ? 'seg current' : 'seg'}
            style={segmentStyle(c, at)}
            key={c.id}
          >
            <span class="seg-fill" />
          </span>
        ))}
      </div>
      <div class="hud-where">
        {shown.current && <Breadcrumb at={shown.current} />}
      </div>
    </header>
  );
}

/**
 * The chapters before this one are full, this one in part, and the later ones
 * empty.
 * @param {PlanChapter} segment
 * @param {PlanScreen} at
 * @returns {Record<string, string>}
 */
function segmentStyle(segment, { chapter, inChapter }) {
  const past = chapter.kind === 'end' || segment.order < chapter.order;
  const fill = past
    ? 1
    : segment === chapter
      ? (inChapter + 1) / segment.count
      : 0;
  return { flexGrow: String(segment.count), '--fill': String(fill) };
}

/**
 * @param {object} props
 * @param {PlanScreen} props.at
 * @returns {JSX.Element}
 */
function Breadcrumb({ at }) {
  const { chapter, section, inChapter } = at;
  return (
    <>
      <span class="hud-num">{chapter.number}</span>
      <div class="hud-text">
        <Label as="span" class="hud-kicker" hidden={!chapter.part.kicker}>
          {chapter.part.kicker}
        </Label>
        <span class="hud-title">{chapter.title}</span>
        <span class="hud-section" hidden={!section}>
          {section?.title}
        </span>
      </div>
      <span
        class="hud-pos"
        aria-live="polite"
        aria-label={`Screen ${inChapter + 1} of ${chapter.count}`}
      >
        {`${inChapter + 1}/${chapter.count}`}
      </span>
    </>
  );
}
