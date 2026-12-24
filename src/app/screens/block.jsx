import { PHONE_WIDTH } from '../charts/widths.js';
import { ChartBlock } from './chart_block.jsx';
import { FigureBlock } from './figure_block.jsx';
import { Points } from './points.jsx';
import { Prose } from './prose.jsx';
import { Quiz } from './quiz.jsx';
import { Rows } from './rows.jsx';
import { Scenes } from './scenes.jsx';
import { Steps } from './steps.jsx';
import { Summary } from './summary.jsx';

/**
 * @import { JSX } from 'preact'
 * @import { Screen } from '../../model/format.js'
 */

/**
 * One screen that the author wrote. The print view uses it for most blocks too.
 * @param {object} props
 * @param {Screen} props.screen
 * @param {number} [props.width] Design width of SVG charts: PHONE_WIDTH or
 *     PRINT_WIDTH.
 * @returns {JSX.Element}
 */
export function Block({ screen, width = PHONE_WIDTH }) {
  switch (screen.type) {
    case 'summary':
      return <Summary screen={screen} />;
    case 'points':
      return <Points screen={screen} />;
    case 'steps':
      return <Steps screen={screen} />;
    case 'list':
      return <Rows screen={screen} />;
    case 'quiz':
      return <Quiz screen={screen} />;
    case 'text':
      return <Prose screen={screen} />;
    case 'scenes':
      return <Scenes screen={screen} width={width} />;
    case 'chart':
      return <ChartBlock screen={screen} width={width} />;
    case 'figure':
      return <FigureBlock screen={screen} />;
    default:
      throw new Error(
        `No component for screen "${/** @type {{ type: string }} */ (screen).type}"`,
      );
  }
}
