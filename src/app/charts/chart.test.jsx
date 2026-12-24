import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHART_KINDS } from '../../model/format.js';
import { Chart, isSvgChart } from './chart.jsx';

/** @import { ChartKind } from "./chart.jsx" */

afterEach(cleanup);

describe('Chart', () => {
  it('knows the charts that are an SVG', () => {
    const kinds = /** @type {ChartKind[]} */ (CHART_KINDS);
    expect(kinds.filter(isSvgChart)).toEqual([
      'network',
      'threads',
      'cycle',
      'layers',
      'mindmap',
      'xy',
    ]);
  });

  it('draws the component of the kind', () => {
    render(
      <Chart
        chart={{
          type: 'chart',
          chart: 'bars',
          data: [{ label: 'Rome', value: 1 }],
        }}
        width={340}
      />,
    );
    expect(screen.getByRole('listitem').textContent).toBe('Rome1');
  });

  it('names a kind without a component', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const chart = /** @type {any} */ ({ type: 'chart', chart: 'pyramid' });
    expect(() => render(<Chart chart={chart} width={340} />)).toThrow(
      'No component for chart "pyramid"',
    );
    vi.restoreAllMocks();
  });
});
