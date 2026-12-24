// The box of a chart or of a hand-made figure, and the caption under it.
// figure.css has the app's diagram language: the classes that the charts and
// the figures of the book files use.

import './figure.css';

/** @import { ComponentChildren, JSX, Ref } from 'preact' */

/**
 * @param {object} props
 * @param {boolean} [props.svg] True for an SVG: it takes the free height of the
 *     screen and keeps its proportions.
 * @param {Ref<HTMLDivElement>} [props.figureRef]
 * @param {ComponentChildren} [props.children]
 * @returns {JSX.Element}
 */
export function Figure({ svg = false, figureRef, children }) {
  return (
    <div class={svg ? 'figure svg-figure' : 'figure'} ref={figureRef}>
      {children}
    </div>
  );
}

/**
 * @param {object} props
 * @param {string} props.text
 * @returns {JSX.Element}
 */
export function Caption({ text }) {
  return <p class="cap">{text}</p>;
}
