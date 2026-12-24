import { cleanup, render } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Icon } from './icon.jsx';

afterEach(cleanup);

it('draws the lines of the icon, and a screen reader skips it', () => {
  const { container } = render(<Icon name="close" stroke={2.2} />);
  const svg = container.querySelector('svg');
  expect(svg?.getAttribute('aria-hidden')).toBe('true');
  expect(svg?.getAttribute('stroke-width')).toBe('2.2');
  expect(svg?.children).toHaveLength(1);
});
