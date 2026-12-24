import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { TagPill } from './tag_pill.jsx';

afterEach(cleanup);

it('shows the tag in capitals, in the middle of its pill', () => {
  const { container } = render(<TagPill tag="New" x={10} yMid={20} />);
  const pill = container.querySelector('rect');
  const middle =
    Number(pill?.getAttribute('x')) + Number(pill?.getAttribute('width')) / 2;
  expect(Number(screen.getByText('NEW').getAttribute('x'))).toBeCloseTo(
    middle,
    0,
  );
  expect(pill?.getAttribute('y')).toBe('14');
});
