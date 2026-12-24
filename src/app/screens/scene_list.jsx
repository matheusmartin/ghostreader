import { Label } from '../components/label.jsx';
import { SceneText } from '../components/rich.jsx';
import './scene_list.css';

/**
 * @import { JSX } from 'preact'
 * @import { SceneListScreen } from '../../model/plan.js'
 */

/**
 * The scenes of a scenes block as a numbered list. The numbers match the bands
 * of the scene chart.
 * @param {object} props
 * @param {SceneListScreen} props.screen
 * @returns {JSX.Element}
 */
export function SceneList({ screen }) {
  const { source, from, to } = screen;
  return (
    <>
      <Label>What happens</Label>
      <ol class="scene-list" start={from + 1}>
        {source.scenes.slice(from, to).map((scene, i) => (
          <li class={scene.key ? 'scene key-scene' : 'scene'}>
            <span class="scene-n" aria-hidden="true">
              {from + i + 1}
            </span>
            <div class="scene-body">
              <SceneText class="scene-text" text={scene.text} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
