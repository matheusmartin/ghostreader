import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Prose } from './prose.jsx';

afterEach(cleanup);

it('shows the paragraphs, and a label only when there is one', () => {
  const { container, rerender } = render(
    <Prose screen={{ type: 'text', paragraphs: ['One.', 'Two.'] }} />,
  );
  expect(
    [...container.querySelectorAll('p')].map((p) => p.textContent),
  ).toEqual(['One.', 'Two.']);
  expect(screen.queryByRole('heading')).toBeNull();
  rerender(
    <Prose screen={{ type: 'text', label: 'Recap', paragraphs: ['One.'] }} />,
  );
  expect(screen.getByRole('heading', { name: 'Recap' })).toBeTruthy();
});
