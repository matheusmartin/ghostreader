import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOOK } from '../testing/book.js';
import { FakePlatform } from '../testing/fake_platform.js';
import { LibraryPage } from './library_page.jsx';

afterEach(cleanup);

describe('library', () => {
  it('shows a card for each book, and a tap opens the book', async () => {
    const open = vi.fn();
    const second = {
      ...BOOK,
      id: 'second',
      title: 'Second',
      upTo: 'Chapter 1',
    };
    render(
      <LibraryPage
        platform={new FakePlatform({ books: [BOOK, second] })}
        onOpen={open}
      />,
    );
    const card = await screen.findByRole('button', {
      name: 'Read Second by A Writer',
    });
    expect(screen.getByText('Ideas · to Chapter 1')).toBeTruthy();
    expect(screen.queryByText('Cannot open')).toBeNull();
    card.click();
    expect(open).toHaveBeenCalledExactlyOnceWith('second');
  });

  it('shows the first problem of a book file with errors', async () => {
    const broken = {
      ...BOOK,
      id: 'broken',
      title: undefined,
      author: undefined,
    };
    render(
      <LibraryPage
        platform={new FakePlatform({ books: [broken] })}
        onOpen={() => {}}
      />,
    );
    expect(await screen.findByText('broken.json')).toBeTruthy();
    expect(screen.getByText('missing "title"')).toBeTruthy();
    expect(screen.getByText('and 1 more problems')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('says that the books did not load, for example without a connection', async () => {
    const platform = new FakePlatform({ books: [BOOK] });
    platform.books.offline = true;
    render(<LibraryPage platform={platform} onOpen={() => {}} />);
    expect((await screen.findByRole('alert')).textContent).toContain(
      'The books did not load.',
    );
    screen.getByRole('button', { name: 'Try again' }).click();
    expect(platform.calls).toEqual(['reload']);
  });
});
