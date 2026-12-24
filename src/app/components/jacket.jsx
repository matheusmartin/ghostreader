import { guideLabel } from '../../model/format.js';
import { Label } from './label.jsx';
import { Tag } from './tag.jsx';
import './jacket.css';

/**
 * @import { JSX } from 'preact'
 * @import { Book } from '../../model/format.js'
 */

/**
 * The jacket of a book: its type, title and author. It is on the cover screen
 * and on the first page of the PDF.
 * @param {object} props
 * @param {Book} props.book
 * @param {boolean} [props.printed] True in the PDF: a long title has no smaller
 *     type, and a sample book has no tag.
 * @returns {JSX.Element}
 */
export function Jacket({ book, printed = false }) {
  const label = <Label as="span">{guideLabel(book)}</Label>;
  return (
    <div class="jacket">
      {printed ? (
        label
      ) : (
        <div class="jacket-top">
          {label}
          {book.sample && <Tag text="Sample" grey />}
        </div>
      )}
      <h1
        class={
          !printed && book.title.length > 28
            ? 'cover-title long'
            : 'cover-title'
        }
      >
        {book.title}
      </h1>
      {book.subtitle && <p class="cover-sub">{book.subtitle}</p>}
      <p class="cover-author">{book.author}</p>
      {book.edition && <p class="cover-edition">{book.edition}</p>}
    </div>
  );
}
