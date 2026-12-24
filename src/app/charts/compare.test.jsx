import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Compare } from './compare.jsx';

/** @import { CompareChart } from '../../model/format.js' */

/** @type {CompareChart} */
const CHART = {
  type: 'chart',
  chart: 'compare',
  columns: ['Before', 'After'],
  rows: [['Slow', 'Fast']],
};

afterEach(cleanup);

describe('Compare', () => {
  it('shows the columns, the rows and the conclusion', () => {
    const { container } = render(
      <Compare chart={{ ...CHART, key: 'Speed won' }} />,
    );
    expect(container.textContent).toBe('BeforeAfterSlowFastSpeed won');
    expect(screen.getByText('Speed won').className).toBe('cmp-key key');
  });

  it('marks the cells of the negative column only', () => {
    render(<Compare chart={{ ...CHART, negative: 0 }} />);
    expect(screen.getByText('Slow').className).toBe('cmp-cell neg');
    expect(screen.getByText('Fast').className).toBe('cmp-cell');
  });
});
