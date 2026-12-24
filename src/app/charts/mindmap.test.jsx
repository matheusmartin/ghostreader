import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Mindmap } from './mindmap.jsx';

afterEach(cleanup);

describe('Mindmap', () => {
  it('links the topic to each concept, with the concepts on two sides', () => {
    const branches = [
      { title: 'Myth', key: true, leaves: ['The Bible', 'Rome'] },
      { title: 'List', note: 'Tax' },
    ];
    const { container } = render(
      <Mindmap
        chart={{
          type: 'chart',
          chart: 'mindmap',
          centre: 'Networks',
          branches,
        }}
        width={340}
      />,
    );
    const chart = screen.getByRole('img', {
      name: 'A mind map of Networks: Myth (The Bible, Rome); List.',
    });
    expect(chart.getAttribute('data-overlap')).toBe('0');
    expect(container.querySelectorAll('path.ln')).toHaveLength(2);
    expect(container.querySelectorAll('path.strong')).toHaveLength(1);
    const [key, other] = [
      container.querySelector('rect.k'),
      container.querySelector('rect.bt'),
    ];
    expect(key?.getAttribute('x')).toBe('0');
    expect(Number(other?.getAttribute('x'))).toBeGreaterThan(170);
  });
});
