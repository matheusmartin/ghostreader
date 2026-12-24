// The main screen: every book in src/books, one tile each. A book opens at its
// cover. Everything else (the theme) is in the menu: hold anywhere
// (components/menu.jsx).

import { useEffect, useState } from 'preact/hooks';
import { BookCard, BrokenBookCard } from '../components/book_card.jsx';
import { Button } from '../components/button.jsx';
import { usePageMenu } from '../menu_host.js';
import './library_page.css';

/**
 * @import { JSX } from 'preact'
 * @import { LoadedBook } from '../../data/books.js'
 * @import { Platform } from '../platform.js'
 */

/**
 * @param {object} props
 * @param {Platform} props.platform
 * @param {(bookId: string) => void} props.onOpen
 * @returns {JSX.Element}
 */
export function LibraryPage({ platform, onOpen }) {
  const [books, setBooks] = useState(
    /** @type {LoadedBook[] | 'failed' | null} */ (null),
  );
  usePageMenu({ label: 'Library', title: 'Ghostreader' });

  useEffect(() => {
    platform.books.loadAll().then(setBooks, () => setBooks('failed'));
  }, [platform]);

  return (
    <div class="library">
      <header class="lib-head">
        <h1>Ghostreader</h1>
      </header>
      <div class="lib-grid" aria-busy={books === null ? 'true' : undefined}>
        {books === 'failed' ? (
          <NoConnection onRetry={platform.reload} />
        ) : (
          books && <Books books={books} onOpen={onOpen} />
        )}
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {LoadedBook[]} props.books
 * @param {(bookId: string) => void} props.onOpen
 * @returns {JSX.Element}
 */
function Books({ books, onOpen }) {
  if (books.length === 0) {
    return <p class="lib-empty">No books yet. Add a book file to src/books.</p>;
  }
  return (
    <>
      {books.map(({ id, book, errors }) =>
        book ? (
          <BookCard book={book} onOpen={() => onOpen(id)} />
        ) : (
          <BrokenBookCard id={id} errors={errors} />
        ),
      )}
    </>
  );
}

/**
 * The books did not load: no connection, or the page is older than the last
 * deploy. A new load corrects both.
 * @param {object} props
 * @param {() => void} props.onRetry
 * @returns {JSX.Element}
 */
function NoConnection({ onRetry }) {
  return (
    <div class="lib-empty" role="alert">
      <p>The books did not load. Check your connection, then try again.</p>
      <Button text="Try again" onClick={onRetry} />
    </div>
  );
}
