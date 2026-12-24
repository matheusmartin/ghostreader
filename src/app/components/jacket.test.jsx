import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { BOOK } from '../testing/book.js';
import { Jacket } from './jacket.jsx';

const LONG = {
  ...BOOK,
  title: 'A Brief History of Information Networks',
  sample: true,
  edition: 'Second edition',
};

afterEach(cleanup);

describe('Jacket', () => {
  it('shows the type, the title and the author', () => {
    const { container } = render(<Jacket book={BOOK} />);
    expect(container.textContent).toBe('IdeasThe BookA Writer');
    expect(screen.getByRole('heading', { name: 'The Book' }).className).toBe(
      'cover-title',
    );
  });

  it('has a smaller title and the sample tag on a screen, but not in the PDF', () => {
    render(<Jacket book={LONG} />);
    expect(screen.getByRole('heading').className).toBe('cover-title long');
    expect(screen.getByText('Sample')).toBeTruthy();
    expect(screen.getByText('Second edition')).toBeTruthy();
    cleanup();
    render(<Jacket book={LONG} printed />);
    expect(screen.getByRole('heading').className).toBe('cover-title');
    expect(screen.queryByText('Sample')).toBeNull();
  });
});
