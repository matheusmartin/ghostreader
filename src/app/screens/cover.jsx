import { BookMap } from '../components/book_map.jsx';
import { Jacket } from '../components/jacket.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { ScreenContext } from './screen.jsx'
 */

/**
 * The first screen of a book. A tap on a chapter of the book map goes to it.
 * @param {object} props
 * @param {ScreenContext} props.context
 * @returns {JSX.Element}
 */
export function Cover({ context }) {
  return (
    <>
      <Jacket book={context.plan.book} />
      <BookMap
        plan={context.plan}
        onPick={(chapter) => context.jump(chapter.first)}
      />
    </>
  );
}
