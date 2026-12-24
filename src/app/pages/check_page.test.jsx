import { cleanup, render } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { CheckPage } from './check_page.jsx';

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.checkReady;
});

it('gives scripts/check-screens.js one result for each screen', () => {
  const plan = buildPlan(BOOK);
  render(<CheckPage plan={plan} />);
  expect(document.documentElement.dataset.checkReady).toBe('1');
  const results = /** @type {any} */ (window).__check;
  expect(results).toHaveLength(plan.screens.length);
  expect(results[2]).toEqual({
    key: plan.screens[2].key,
    where: '1 Title 1, screen 2',
    type: 'text',
    overfull: false,
    fit: 1,
    chartScale: 1,
    overlap: 0,
    clipped: [],
  });
});
