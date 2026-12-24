import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { FigureBlock } from './figure_block.jsx';

afterEach(cleanup);

it('draws the SVG without its scripts, and gives it its text', () => {
  const svg =
    '<svg viewBox="0 0 10 10" onload="alert(1)"><script>alert(1)</script><text>Paris</text></svg>';
  render(
    <FigureBlock
      screen={{ type: 'figure', svg, alt: 'A map', caption: 'The places' }}
    />,
  );
  const figure = screen.getByRole('img', { name: 'A map' });
  expect(figure.textContent).toBe('Paris');
  expect(figure.hasAttribute('onload')).toBe(false);
  expect(screen.getByText('The places')).toBeTruthy();
});

it('says that a wrong diagram could not be drawn', () => {
  render(<FigureBlock screen={{ type: 'figure', svg: '<p>', alt: 'A map' }} />);
  expect(screen.getByText('This diagram could not be drawn.')).toBeTruthy();
});
