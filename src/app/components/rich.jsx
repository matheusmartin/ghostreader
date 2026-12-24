import { richRuns, sceneTextRuns } from '../../model/text.js';

/**
 * @import { JSX } from 'preact'
 * @import { SceneRun } from '../../model/text.js'
 */

/**
 * Content text with typographic quotes and **bold** marks.
 * @param {object} props
 * @param {string} props.text
 * @param {'p' | 'span' | 'div'} [props.as]
 * @param {string} [props.class]
 * @param {boolean} [props.hidden]
 * @returns {JSX.Element}
 */
export function Rich({
  text,
  as: Element = 'span',
  class: className,
  hidden = false,
}) {
  return (
    <Element class={className} hidden={hidden}>
      {richRuns(text).map((run) => (run.bold ? <b>{run.text}</b> : run.text))}
    </Element>
  );
}

/**
 * Scene text: {when} in the accent colour and bold, [where] in bold, and
 * **bold**.
 * @param {object} props
 * @param {string} props.text
 * @param {string} [props.class]
 * @returns {JSX.Element}
 */
export function SceneText({ text, class: className }) {
  return <p class={className}>{sceneTextRuns(text).map(sceneRun)}</p>;
}

/**
 * @param {SceneRun} run
 * @returns {JSX.Element | string}
 */
function sceneRun(run) {
  if (typeof run === 'string') return run;
  return (
    <b class={run.kind === 'bold' ? undefined : run.kind}>
      {run.parts.map(sceneRun)}
    </b>
  );
}
