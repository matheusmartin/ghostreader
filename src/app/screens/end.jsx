import { Button } from '../components/button.jsx';
import { Label } from '../components/label.jsx';
import './end.css';

/**
 * @import { JSX } from 'preact'
 * @import { ScreenContext } from './screen.jsx'
 */

/**
 * The last screen of a book.
 * @param {object} props
 * @param {ScreenContext} props.context
 * @returns {JSX.Element}
 */
export function End({ context }) {
  const { book } = context.plan;
  return (
    <div class="end">
      <Label as="span">The end</Label>
      <h1 class="end-title">{book.title}</h1>
      <p class="end-text">
        {book.upTo
          ? `This guide covers the book to ${book.upTo}.`
          : 'You have reached the end of the guide.'}
      </p>
      <div class="end-actions">
        <Button text="Back to the library" onClick={context.exit} primary />
        <Button text="Back to the cover" onClick={() => context.jump(0)} />
      </div>
    </div>
  );
}
