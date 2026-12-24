import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Summary } from './summary.jsx';

afterEach(cleanup);

it('shows the point, and the takeaway only when there is one', () => {
  const { container, rerender } = render(
    <Summary
      screen={{ type: 'summary', label: 'In short', text: 'It works.' }}
    />,
  );
  expect(container.textContent).toBe('In shortIt works.');
  const takeaway = { label: 'Why it matters', text: 'You can do it.' };
  rerender(
    <Summary
      screen={{
        type: 'summary',
        label: 'In short',
        text: 'It works.',
        takeaway,
      }}
    />,
  );
  expect(screen.getByText('You can do it.').className).toBe('why-text');
});
