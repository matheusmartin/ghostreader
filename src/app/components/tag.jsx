import './tag.css';

/** @import { JSX } from 'preact' */

/**
 * A small word in a pill, for example "New".
 * @param {object} props
 * @param {string} props.text
 * @param {boolean} [props.grey]
 * @returns {JSX.Element}
 */
export function Tag({ text, grey = false }) {
  return <span class={grey ? 'tag grey' : 'tag'}>{text}</span>;
}
