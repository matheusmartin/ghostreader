import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { Hud } from './hud.jsx';

const plan = buildPlan(BOOK);
/** The text of chapter 2: its second screen, after the opener. */
const text = plan.screens.filter((at) => at.chapter.id === 'ch2')[1];

/**
 * @param {Element} container
 * @returns {string[]} The part of each chapter that the reader read, from 0 to
 *     1.
 */
function fills(container) {
  return [...container.querySelectorAll('.seg')].map((segment) =>
    /** @type {HTMLElement} */ (segment).style.getPropertyValue('--fill'),
  );
}

afterEach(cleanup);

describe('Hud', () => {
  it('shows the chapter, the section and the screen', () => {
    const { container } = render(<Hud plan={plan} at={text} />);
    expect(screen.getByText('Title 2')).toBeTruthy();
    expect(screen.getByText('Recap').hidden).toBe(false);
    expect(screen.getByLabelText('Screen 2 of 2').textContent).toBe('2/2');
    expect(fills(container)).toEqual(['1', '1']);
  });

  it('has only the strip on the cover and on the first screen of a chapter', () => {
    const { container, rerender } = render(
      <Hud plan={plan} at={plan.screens[0]} />,
    );
    expect(container.querySelector('.hud.quiet')).toBeTruthy();
    expect(container.querySelector('.hud-where')?.textContent).toBe('');
    expect(fills(container)).toEqual(['0', '0']);
    rerender(<Hud plan={plan} at={plan.screens[text.chapter.first]} />);
    expect(container.querySelector('.hud.quiet')).toBeTruthy();
    expect(fills(container)).toEqual(['1', '0.5']);
  });

  it('keeps its last text while it fades out', () => {
    const { container, rerender } = render(<Hud plan={plan} at={text} />);
    rerender(
      <Hud plan={plan} at={/** @type {typeof text} */ (plan.screens.at(-1))} />,
    );
    expect(container.querySelector('.hud.quiet')).toBeTruthy();
    expect(screen.getByText('Title 2')).toBeTruthy();
  });
});
