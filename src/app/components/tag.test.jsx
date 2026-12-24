import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Tag } from './tag.jsx';

afterEach(cleanup);

it('is a word in a pill, in the accent colour or grey', () => {
  render(<Tag text="New" />);
  render(<Tag text="Sample" grey />);
  expect(screen.getByText('New').className).toBe('tag');
  expect(screen.getByText('Sample').className).toBe('tag grey');
});
