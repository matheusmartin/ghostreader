import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { ComparisonPage, CoverPage, TextPage } from './theme_sample.jsx';

afterEach(cleanup);

it('shows a comparison, a text and a cover of a book', () => {
  render(<ComparisonPage />);
  expect(screen.getByText('Naive view')).toBeTruthy();
  expect(screen.getByText('Truth needs a special effort').className).toBe(
    'tp-card on',
  );
  cleanup();
  render(<TextPage />);
  expect(screen.getByText('Technology sets the scale')).toBeTruthy();
  cleanup();
  render(<CoverPage />);
  expect(screen.getByText('Nexus').className).toBe('tp-book');
});
