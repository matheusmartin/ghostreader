import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { BookContents } from './book_contents.jsx';

const LATER = { id: 'ch3', number: '3', title: 'The secret' };
const plan = buildPlan({
  ...BOOK,
  parts: [{ ...BOOK.parts[0], chapters: [...BOOK.parts[0].chapters, LATER] }],
});
const [first, second] = plan.chapters.filter(
  (chapter) => chapter.kind === 'chapter',
);

afterEach(cleanup);

describe('BookContents', () => {
  it('marks the chapter and the section of the screen', () => {
    render(
      <BookContents
        plan={plan}
        at={plan.screens[first.sections[0].first]}
        onPick={() => {}}
      />,
    );
    const current = screen
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-current') === 'true');
    expect(current.map((button) => button.textContent)).toEqual(['1Title 1']);
    const [recap, other] = screen.getAllByRole('button', { name: 'Recap' });
    expect(recap.parentElement?.className).toBe('current');
    expect(other.parentElement?.className).toBe('');
  });

  it('goes to a chapter and to a section', () => {
    const onPick = vi.fn();
    render(<BookContents plan={plan} at={plan.screens[0]} onPick={onPick} />);
    fireEvent.click(screen.getByRole('button', { name: /Title 2/ }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Recap' })[1]);
    expect(onPick.mock.calls).toEqual([
      [second.first],
      [second.sections[0].first],
    ]);
  });

  it('does not show the title of a chapter that is not written yet', () => {
    render(<BookContents plan={plan} at={plan.screens[0]} onPick={() => {}} />);
    expect(screen.getByText('Not in this guide yet')).toBeTruthy();
    expect(screen.queryByText('The secret')).toBeNull();
  });
});
