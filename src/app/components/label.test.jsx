import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Label } from './label.jsx';

afterEach(cleanup);

it('is a heading, or a text in another element', () => {
  render(<Label>Recap</Label>);
  render(
    <Label as="span" class="hud-kicker">
      Part I
    </Label>,
  );
  expect(
    screen.getByRole('heading', { level: 2, name: 'Recap' }).className,
  ).toBe('label');
  expect(screen.getByText('Part I').outerHTML).toBe(
    '<span class="hud-kicker label">Part I</span>',
  );
});
