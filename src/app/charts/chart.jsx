// Charts drawn from data. HTML and CSS charts (bars, compare, flow, timeline,
// matrix, branches) reflow to any width; SVG charts (network, threads, cycle,
// layers, mindmap, xy, and the scene chart) are laid out for a design width:
// 340 on a phone, 640 in the PDF. The design system: one key element (accent)
// per diagram, soft rounded shapes, labels inside the shapes, no legends.

import { Bars } from './bars.jsx';
import { Branches } from './branches.jsx';
import { Compare } from './compare.jsx';
import { Cycle } from './cycle.jsx';
import { Flow } from './flow.jsx';
import { Layers } from './layers.jsx';
import { Matrix } from './matrix.jsx';
import { Mindmap } from './mindmap.jsx';
import { Network } from './network.jsx';
import { ThreadChart } from './thread_chart.jsx';
import { Timeline } from './timeline.jsx';
import { XY } from './xy.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { ChartScreen } from '../../model/format.js'
 */

/** @typedef {ChartScreen['chart']} ChartKind */

/** @type {ChartKind[]} */
const SVG_KINDS = ['network', 'threads', 'cycle', 'layers', 'mindmap', 'xy'];

/**
 * SVG charts take the free height of a screen and keep their proportions.
 * @param {ChartKind} kind
 * @returns {boolean}
 */
export function isSvgChart(kind) {
  return SVG_KINDS.includes(kind);
}

/**
 * Caption used when the author gives none: data charts say what their marks
 * mean.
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
      throw new Error(
        `No component for chart "${/** @type {{ chart: string }} */ (chart).chart}"`,
      );
  }
}
