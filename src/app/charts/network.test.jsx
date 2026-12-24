import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Network } from './network.jsx';

afterEach(cleanup);

describe('Network', () => {
  it('draws each person, their tag, and the links with their labels', () => {
    const { container } = render(
      <Network
        chart={{
          type: 'chart',
          chart: 'network',
          centre: ['Henry'],
          nodes: [
            { name: 'Mona', tag: 'New' },
            { name: 'Maude', note: 'His wife' },
          ],
          links: [
            { from: 'Henry', to: 'Mona', label: 'loves', arrow: true },
            { from: 'Henry', to: 'Maude' },
          ],
        }}
        width={340}
      />,
    );
    expect(screen.getByRole('img').getAttribute('data-kind')).toBe('network');
    for (const text of ['Henry', 'Mona', 'Maude', 'His wife', 'loves', 'NEW']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(container.querySelectorAll('path.ar')).toHaveLength(1);
    expect(container.querySelectorAll('path.ln')).toHaveLength(1);
    expect(container.querySelectorAll('rect.k')).toHaveLength(1);
  });
});
