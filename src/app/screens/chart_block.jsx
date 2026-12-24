import { Chart, DEFAULT_CAPTION, isSvgChart } from '../charts/chart.jsx';
import { Caption, Figure } from '../components/figure.jsx';
import { Label } from '../components/label.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { ChartScreen } from '../../model/format.js'
 */

/**
 * A chart with its label and its caption.
 * @param {object} props
 * @param {ChartScreen} props.screen
 * @param {number} props.width The design width of an SVG chart.
 * @param {'h2' | 'span'} [props.labelAs]
 * @returns {JSX.Element}
 */
export function ChartBlock({ screen, width, labelAs }) {
  const caption = screen.caption ?? DEFAULT_CAPTION[screen.chart];
  return (
    <>
      {screen.label && <Label as={labelAs}>{screen.label}</Label>}
      <Figure svg={isSvgChart(screen.chart)}>
        <Chart chart={screen} width={width} />
      </Figure>
      {caption && <Caption text={caption} />}
    </>
  );
}
