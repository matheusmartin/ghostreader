import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { BookMap } from './book_map.jsx';

const LATER = { id: 'ch3', number: '3', title: 'The secret' };
const [part] = BOOK.parts;
const plan = buildPlan({
  ...BOOK,
  parts: [{ ...part, chapters: [...part.chapters, LATER] }],
});

afterEach(cleanup);

describe('BookMap', () => {
  it('goes to a chapter, and has no button and no title for one that is not written yet', () => {
    const onPick = vi.fn();
    render(<BookMap plan={plan} onPick={onPick} />);
    fireEvent.click(screen.getByRole('button', { name: '2 Title 2' }));
    expect(onPick.mock.calls[0][0].id).toBe('ch2');
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(
      screen.getByRole('img', { name: '3, not in this guide yet' }).className,
    ).toContain('later');
  });

  it('has no buttons in the PDF', () => {
    render(<BookMap plan={plan} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getAllByRole('img')).toHaveLength(3);
  });

  it('shows the names of the parts, and gives each chapter its real length when all have one', () => {
    const chapters = part.chapters.map((chapter, i) => ({
      ...chapter,
      length: 100 * (i + 1),
    }));
    const book = {
      ...BOOK,
      parts: [{ id: 'p1', label: 'Part I', title: 'Networks', chapters }],
    };
    render(<BookMap plan={buildPlan(book)} />);
    expect(screen.getByText('Part I')).toBeTruthy();
    const [short, long] = screen
      .getAllByRole('img')
      .map((chip) => Number(chip.style.getPropertyValue('--share')));
    expect(long).toBeGreaterThan(short);
  });
});
