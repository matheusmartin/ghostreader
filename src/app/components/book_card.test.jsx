import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOOK } from '../testing/book.js';
import { BookCard, BrokenBookCard } from './book_card.jsx';

afterEach(cleanup);

describe('BookCard', () => {
  it('opens the book with one button that names it', () => {
    const onOpen = vi.fn();
    render(
      <BookCard
        book={{ ...BOOK, subtitle: 'A Story', upTo: 'Chapter 6' }}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Read The Book by A Writer' }),
    );
    expect(onOpen).toHaveBeenCalledOnce();
    expect(screen.getByText('A Story')).toBeTruthy();
    expect(screen.getByText('Ideas · to Chapter 6')).toBeTruthy();
    expect(screen.queryByText('Sample')).toBeNull();
  });

  it('marks a sample', () => {
    render(<BookCard book={{ ...BOOK, sample: true }} onOpen={() => {}} />);
    expect(screen.getByText('Sample')).toBeTruthy();
  });
});

describe('BrokenBookCard', () => {
  it('shows the first problem and the number of the others', () => {
    render(
      <BrokenBookCard id="b" errors={['no title', 'no author', 'no parts']} />,
    );
    for (const text of ['b.json', 'no title', 'and 2 more problems']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(screen.queryByText('no author')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
