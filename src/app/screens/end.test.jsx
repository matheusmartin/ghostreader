import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { End } from './end.jsx';

afterEach(cleanup);

describe('End', () => {
  it('goes back to the library or to the cover', () => {
    const jump = vi.fn();
    const exit = vi.fn();
    render(<End context={{ plan: buildPlan(BOOK), jump, exit }} />);
    expect(
      screen.getByText('You have reached the end of the guide.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to the cover' }));
    expect(jump).toHaveBeenCalledWith(0);
    fireEvent.click(
      screen.getByRole('button', { name: 'Back to the library' }),
    );
    expect(exit).toHaveBeenCalledOnce();
  });

  it('says where a guide stops that does not cover the whole book', () => {
    const plan = buildPlan({ ...BOOK, upTo: 'Chapter 6' });
    render(<End context={{ plan, jump: () => {}, exit: () => {} }} />);
    expect(
      screen.getByText('This guide covers the book to Chapter 6.'),
    ).toBeTruthy();
  });
});
