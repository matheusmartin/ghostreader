import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { XY } from './xy.jsx';

afterEach(cleanup);

describe('XY', () => {
  it('puts the items on the scale of the book, in words', () => {
    const { container } = render(
      <XY
        chart={{
          type: 'chart',
          chart: 'xy',
          x: { label: 'Truth', low: 'Little', high: 'Much' },
          y: { label: 'Order', low: 'Weak', high: 'Strong' },
          points: [
            { label: 'Science', x: 4, y: 1, key: true },
            { label: 'Church', x: 0, y: 4 },
          ],
          quadrants: ['Myth', '', '', 'Doubt'],
          arrows: [{ from: 'Church', to: 'Science' }],
        }}
        width={340}
      />,
    );
    const name =
      'Truth against Order: Science (most truth, little order); Church (no truth, most order).';
    expect(screen.getByRole('img', { name })).toBeTruthy();
    for (const text of ['Little', 'Strong', 'Myth', 'Doubt']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    const [science, church] = container.querySelectorAll('circle');
    expect(Number(science.getAttribute('cx'))).toBeGreaterThan(
      Number(church.getAttribute('cx')),
    );
    expect(Number(science.getAttribute('cy'))).toBeGreaterThan(
      Number(church.getAttribute('cy')),
    );
    expect(science.classList.contains('k')).toBe(true);
    expect(container.querySelectorAll('.ara')).toHaveLength(1);
  });

  it('shows the lowest and the highest number of real data, with the unit', () => {
    render(
      <XY
        chart={{
          type: 'chart',
          chart: 'xy',
          mode: 'data',
          x: { label: 'Year', unit: 'year' },
          y: { label: 'Cost', unit: '$bn' },
          points: [
            { label: 'Rome', x: 1990, y: 1.25 },
            { label: 'Paris', x: 2024, y: 1500 },
          ],
        }}
        width={340}
      />,
    );
    for (const text of ['1990', '2024', '$1.3bn', '$1,500bn']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
  });
});
