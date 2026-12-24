import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Timeline } from './timeline.jsx';

afterEach(cleanup);

it('shows the events in order, and marks the turning point', () => {
  const items = [
    { when: '1923', text: 'He finds a job.' },
    { when: '1924', title: 'The end', text: 'He leaves it.', key: true },
  ];
  render(<Timeline chart={{ type: 'chart', chart: 'timeline', items }} />);
  const [first, second] = screen.getAllByRole('listitem');
  expect(first.textContent).toBe('1923He finds a job.');
  expect(first.className).toBe('tl-item');
  expect(second.textContent).toBe('1924The endHe leaves it.');
  expect(second.className).toBe('tl-item key-item');
});
