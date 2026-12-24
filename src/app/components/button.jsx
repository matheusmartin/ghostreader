import './button.css';

/** @import { JSX, Ref } from 'preact' */

/**
 * @param {object} props
 * @param {string} props.text
 * @param {() => void} props.onClick
 * @param {boolean} [props.primary] True for the main action of a screen.
 * @param {Ref<HTMLButtonElement>} [props.buttonRef]
 * @returns {JSX.Element}
 */
export function Button({ text, onClick, primary = false, buttonRef }) {
  return (
    <button
      type="button"
      class={primary ? 'btn primary' : 'btn'}
      onClick={onClick}
      ref={buttonRef}
    >
      {text}
    </button>
  );
}
