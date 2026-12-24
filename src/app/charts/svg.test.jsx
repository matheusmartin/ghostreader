import { cleanup, render } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { lines, root, s } from './svg.js';

afterEach(cleanup);

describe('Svg', () => {
  it('rounds the numbers to one decimal, and keeps the texts', () => {
    const { container } = render(s('rect', { x: 1.2345, y: 2, class: 'k' }));
    expect(container.innerHTML).toBe('<rect x="1.2" y="2" class="k"></rect>');
  });

  it('puts the lines of a text around its middle', () => {
    const { container } = render(
      lines(['One', 'Two', 'Three'], 50, 100, 10, 'c'),
    );
    expect(
      [...container.querySelectorAll('tspan')].map((line) =>
        line.getAttribute('y'),
      ),
    ).toEqual(['90', '100', '110']);
  });

  it('gives a chart its size, its name and its collisions', () => {
    const { container } = render(
      root({
        kind: 'cycle',
        width: 340.4,
        height: 99.1,
        label: 'A loop',
        overlap: 2,
      }),
    );
    const svg = container.firstElementChild;
    expect(svg?.getAttribute('viewBox')).toBe('0 0 340 100');
    expect(svg?.getAttribute('aria-label')).toBe('A loop');
    expect(svg?.getAttribute('data-overlap')).toBe('2');
  });
});
