import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/Plan.js';
import { BOOK } from '../testing/Book.js';
import { Cover } from './Cover.jsx';

afterEach(cleanup);

it('shows the jacket, and goes to a chapter of the book map', () => {
  const plan = buildPlan(BOOK);
  const jump = vi.fn();
  render(<Cover context={{ plan, jump, exit: () => {} }} />);
  expect(screen.getByRole('heading', { name: 'The Book' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '2 Title 2' }));
  expect(plan.screens[jump.mock.calls[0][0]].chapter.id).toBe('ch2');
});
