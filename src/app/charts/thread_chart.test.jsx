import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { ThreadChart } from './thread_chart.jsx';

afterEach(cleanup);

describe('ThreadChart', () => {
  it('has a small dot where a thread appears and a large dot at a major development', () => {
    const threads = [
      { name: 'Money', appears: ['1', '2', '3'], major: ['3'] },
      { name: 'Love', appears: ['2'] },
    ];
    const { container } = render(
      <ThreadChart
        chart={{
          type: 'chart',
          chart: 'threads',
          columns: ['1', '2', '3'],
          threads,
        }}
        width={340}
      />,
    );
    const label =
      'Money: chapters 1, 2, 3; major developments in 3. Love: chapters 2';
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain(label);
    expect(container.querySelectorAll('.past')).toHaveLength(3);
    expect(container.querySelectorAll('.yes')).toHaveLength(1);
  });

  it('leaves out numbers of chapters when the columns are narrow, but not the last one', () => {
    const columns = Array.from({ length: 40 }, (_, i) => String(i + 1));
    render(
      <ThreadChart
        chart={{
          type: 'chart',
          chart: 'threads',
          columns,
          threads: [{ name: 'Money', appears: ['1'] }],
        }}
        width={340}
      />,
    );
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.queryByText('2')).toBeNull();
    expect(screen.getByText('40')).toBeTruthy();
  });
});
