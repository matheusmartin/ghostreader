import { Rich } from '../components/rich.jsx';
import './key_element.css';

/** @import { JSX } from 'preact' */

/**
 * The one key element of a chart: its conclusion, in the accent colour.
 * @param {object} props
 * @param {string} props.text
 * @param {string} props.class The class that gives its place in the chart.
 * @returns {JSX.Element}
 */
export function KeyElement({ text, class: className }) {
  return <Rich as="div" class={`${className} key`} text={text} />;
}
