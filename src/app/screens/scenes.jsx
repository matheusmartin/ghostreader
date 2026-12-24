import { SceneChart } from '../charts/scene_chart.jsx';
import { Caption, Figure } from '../components/figure.jsx';
import { Label } from '../components/label.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { ScenesScreen } from '../../model/format.js'
 */

/**
 * What the marks of the scene chart mean: on a phone (numbered bands) and in
 * the PDF (scene text).
 */
const CAPTION =
  'Scenes from top to bottom. Lines meet when people share a scene · dotted: from a distance · faint: away';

/**
 * "Who is where": the scene chart of a scenes block.
 * @param {object} props
 * @param {ScenesScreen} props.screen
 * @param {number} props.width The design width of the chart.
 * @param {'h2' | 'span'} [props.labelAs]
 * @returns {JSX.Element}
 */
export function Scenes({ screen, width, labelAs }) {
  return (
    <>
      <Label as={labelAs}>{screen.label ?? 'Who is where'}</Label>
      <Figure svg>
        <SceneChart chart={screen} width={width} />
      </Figure>
      <Caption text={CAPTION} />
    </>
  );
}
