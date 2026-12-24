import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_CAPTION } from '../charts/chart.jsx';
import { ChartBlock } from './chart_block.jsx';

/** @import { BarsChart, ThreadsChart } from '../../model/format.js' */

/** @type {BarsChart} */
const BARS = {
  type: 'chart',
  chart: 'bars',
  data: [{ label: 'Rome', value: 1 }],
};
/** @type {ThreadsChart} */
const THREADS = {
  type: 'chart',
  chart: 'threads',
  columns: ['1'],
  threads: [{ name: 'Money', appears: ['1'] }],
};

afterEach(cleanup);

describe('ChartBlock', () => {
  it('has the label and the caption of the author', () => {
    const { container } = render(
      <ChartBlock
        screen={{ ...BARS, label: 'Cities', caption: 'Millions' }}
        width={340}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Cities' })).toBeTruthy();
    expect(screen.getByText('Millions').className).toBe('cap');
    expect(container.querySelector('.svg-figure')).toBeNull();
  });

  it('says what the marks mean when a chart of threads has no caption', () => {
    const { container } = render(<ChartBlock screen={THREADS} width={340} />);
    expect(
      screen.getByText(/** @type {string} */ (DEFAULT_CAPTION.threads)),
    ).toBeTruthy();
    expect(screen.queryByRole('heading')).toBeNull();
    expect(container.querySelector('.svg-figure')).toBeTruthy();
  });
});
