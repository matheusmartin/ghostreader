import { Block } from './block.jsx';
import { Cover } from './cover.jsx';
import { End } from './end.jsx';
import { Opener } from './opener.jsx';
import { SceneList } from './scene_list.jsx';
import './screen.css';

/**
 * @import { JSX, Ref } from 'preact'
 * @import { Plan, PlanScreen } from '../../model/plan.js'
 */

/**
 * @typedef {object} ScreenContext
 * @property {Plan} plan
 * @property {(index: number) => void} jump Go to a screen of the plan.
 * @property {() => void} exit Leave the book.
 */

/**
 * One screen of a book.
 * @param {object} props
 * @param {PlanScreen} props.at
 * @param {ScreenContext} props.context
 * @param {Ref<HTMLElement>} [props.screenRef] The element, for `fitScreen` and
 *     the moves of the reader.
 * @returns {JSX.Element}
 */
export function Screen({ at, context, screenRef }) {
  const { chapter } = at;
  const where =
    chapter.kind === 'chapter'
      ? `${chapter.number} ${chapter.title}, screen ${at.inChapter + 1} of ${chapter.count}`
      : chapter.title;
  return (
    <section
      class="screen"
      data-type={at.content.type}
      data-key={at.key}
      aria-roledescription="screen"
      aria-label={where}
      ref={screenRef}
    >
      <div class="screen-body">
        <Content at={at} context={context} />
      </div>
    </section>
  );
}

/**
 * @param {object} props
 * @param {PlanScreen} props.at
 * @param {ScreenContext} props.context
 * @returns {JSX.Element}
 */
function Content({ at, context }) {
  const { content } = at;
  switch (content.type) {
    case 'cover':
      return <Cover context={context} />;
    case 'opener':
      return <Opener chapter={at.chapter} context={context} />;
    case 'end':
      return <End context={context} />;
    case 'scene-list':
      return <SceneList screen={content} />;
    default:
      return <Block screen={content} />;
  }
}
