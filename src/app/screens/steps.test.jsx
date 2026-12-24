import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Steps } from './steps.jsx';

afterEach(cleanup);

it('shows the steps in order', () => {
  render(
    <Steps
      screen={{
        type: 'steps',
        label: 'The logic',
        steps: ['Print a book.', 'Sell **fear**.'],
      }}
    />,
  );
  expect(screen.getByRole('heading', { name: 'The logic' })).toBeTruthy();
  expect(
    screen.getAllByRole('listitem').map((item) => item.textContent),
  ).toEqual(['Print a book.', 'Sell fear.']);
});
