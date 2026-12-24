import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { Screen } from './screen.jsx';

const plan = buildPlan(BOOK);
const context = { plan, jump: () => {}, exit: () => {} };

afterEach(cleanup);

describe('Screen', () => {
  it('names its place in the book', () => {
    render(<Screen at={plan.screens[2]} context={context} />);
    expect(screen.getByLabelText('1 Title 1, screen 2 of 2').textContent).toBe(
      'Text of chapter 1',
    );
  });

  it('draws the cover, the first screen of a chapter and the end', () => {
    for (const at of plan.screens) {
      render(<Screen at={at} context={context} />);
    }
    const types = [...document.querySelectorAll('.screen')].map((el) =>
      el.getAttribute('data-type'),
    );
    expect(types).toEqual(['cover', 'opener', 'text', 'opener', 'text', 'end']);
    expect(screen.getByText('The end')).toBeTruthy();
    expect(screen.getAllByText('1 screen')).toHaveLength(2);
  });
});
