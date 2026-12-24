import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { LAYER_MAX } from '../../model/svg_text.js';
import { Layers } from './layers.jsx';

afterEach(cleanup);

describe('Layers', () => {
  it('draws the rings from the outside in, and the innermost one as the key element', () => {
    const rings = [
      { title: 'World', text: 'Everyone' },
      { title: 'City' },
      { title: 'Home', text: 'Family' },
    ];
    const { container } = render(
      <Layers chart={{ type: 'chart', chart: 'layers', rings }} width={340} />,
    );
    expect(
      screen.getByRole('img', {
        name: 'Layers, from the outside in: World, City, Home.',
      }),
    ).toBeTruthy();
    const radii = [...container.querySelectorAll('circle')].map((circle) =>
      Number(circle.getAttribute('r')),
    );
    expect(radii).toEqual(radii.toSorted((a, b) => b - a));
    expect(container.querySelectorAll('circle.k')).toHaveLength(1);
  });

  it('makes the accent in the deepest ring no stronger than the limit', () => {
    const rings = ['A', 'B', 'C', 'D'].map((title) => ({ title }));
    const { container } = render(
      <Layers chart={{ type: 'chart', chart: 'layers', rings }} width={340} />,
    );
    // The circles lie on each other: each one lets a part of the page through.
    const page = [...container.querySelectorAll('.lay')].reduce(
      (part, ring) => part * (1 - Number(ring.getAttribute('fill-opacity'))),
      1,
    );
    expect(1 - page).toBeCloseTo(LAYER_MAX, 2);
  });
});
