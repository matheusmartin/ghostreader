import { guideLabel } from '../../model/format.js';
import { Label } from './label.jsx';
import { Tag } from './tag.jsx';
import './book_card.css';

/**
 * @import { JSX } from 'preact'
 * @import { Book } from '../../model/format.js'
 */

/**
 * A book in the library. The whole card opens the book. The PDF is in the menu
 * of the book.
 * @param {object} props
 * @param {Book} props.book
 * @param {() => void} props.onOpen
 * @returns {JSX.Element}
 */
export function BookCard({ book, onOpen }) {
  return (
    <div class="book-card">
      <button
        type="button"
        class="bc-open"
        aria-label={`Read ${book.title} by ${book.author}`}
        onClick={onOpen}
      />
      <span class="bc-top">
        <Label as="span">{guideLabel(book)}</Label>
        {book.sample && <Tag text="Sample" grey />}
      </span>
      <span class="bc-title">{book.title}</span>
      {book.subtitle && <span class="bc-sub">{book.subtitle}</span>}
      <span class="bc-author">{book.author}</span>
    </div>
  );
}

/**
 * A book file with errors.
 * @param {object} props
 * @param {string} props.id
 * @param {string[]} props.errors
 * @returns {JSX.Element}
 */
export function BrokenBookCard({ id, errors }) {
  return (
    <div class="book-card broken">
      <Label as="span">Cannot open</Label>
      <span class="bc-title">{`${id}.json`}</span>
      <span class="bc-error">{errors[0] ?? 'Unknown error'}</span>
      {errors.length > 1 && (
        <span class="bc-error">{`and ${errors.length - 1} more problems`}</span>
      )}
    </div>
  );
}
