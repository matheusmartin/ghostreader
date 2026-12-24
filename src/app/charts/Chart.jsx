// Charts drawn from data. HTML and CSS charts (bars, compare, flow, timeline, matrix, branches)
// reflow to any width; SVG charts (network, threads, cycle, layers, mindmap, xy, and the scene chart) are laid
// out for a design width: 340 on a phone, 640 in the PDF.
// The design system: one key element (accent) per diagram, soft rounded shapes, labels inside the
// shapes, no legends.

import { Bars } from './Bars.jsx';
import { Branches } from './Branches.jsx';
import { Compare } from './Compare.jsx';
import { Cycle } from './Cycle.jsx';
import { Flow } from './Flow.jsx';
import { Layers } from './Layers.jsx';
import { Matrix } from './Matrix.jsx';
import { Mindmap } from './Mindmap.jsx';
import { Network } from './Network.jsx';
import { ThreadChart } from './ThreadChart.jsx';
import { Timeline } from './Timeline.jsx';
import { XY } from './XY.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { ChartScreen } from '../../model/Format.js'
 */

/** @typedef {ChartScreen['chart']} ChartKind */

/** @type {ChartKind[]} */
const SVG_KINDS = ['network', 'threads', 'cycle', 'layers', 'mindmap', 'xy'];

/**
 * SVG charts take the free height of a screen and keep their proportions.
 * @param {ChartKind} kind
 * @returns {boolean}
 */
export const isSvgChart = (kind) => SVG_KINDS.includes(kind);

/**
 * Caption used when the author gives none: data charts say what their marks mean.
 * @type {Partial<Record<ChartKind, string>>}
 */
export const DEFAULT_CAPTION = {
  threads: 'Small dot: the thread appears · large dot: a major development',
};

/**
 * @param {object} props
 * @param {ChartScreen} props.chart
 * @param {number} props.width The design width of an SVG chart.
 * @returns {JSX.Element}
 */
export function Chart({ chart, width }) {
  switch (chart.chart) {
    case 'bars':
      return <Bars chart={chart} />;
    case 'compare':
      return <Compare chart={chart} />;
    case 'flow':
      return <Flow chart={chart} />;
    case 'timeline':
      return <Timeline chart={chart} />;
    case 'matrix':
      return <Matrix chart={chart} />;
    case 'branches':
      return <Branches chart={chart} />;
    case 'network':
      return <Network chart={chart} width={width} />;
    case 'threads':
      return <ThreadChart chart={chart} width={width} />;
    case 'cycle':
      return <Cycle chart={chart} width={width} />;
    case 'layers':
      return <Layers chart={chart} width={width} />;
    case 'mindmap':
      return <Mindmap chart={chart} width={width} />;
    case 'xy':
      return <XY chart={chart} width={width} />;
    default:
      throw new Error(`No component for chart "${/** @type {{ chart: string }} */ (chart).chart}"`);
  }
}
