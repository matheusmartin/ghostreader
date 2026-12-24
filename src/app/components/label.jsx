import './label.css';

/** @import { ComponentChildren, JSX } from 'preact' */

/**
 * A small label in capitals.
 * @param {object} props
 * @param {'h2' | 'h3' | 'span'} [props.as] The element. A heading gives the
 *     outline of the PDF.
 * @param {string} [props.class]
 * @param {boolean} [props.hidden]
 * @param {ComponentChildren} [props.children]
 * @returns {JSX.Element}
 */
export function Label({
  as: Element = 'h2',
  class: className,
  hidden = false,
  children,
}) {
  return (
    <Element class={className ? `${className} label` : 'label'} hidden={hidden}>
      {children}
    </Element>
  );
}
