// The icons of the menu: lines in the colour of the text, 24 × 24. The text or
// the aria-label beside an icon says what it does, so a screen reader skips the
// icon.

/** @import { JSX } from 'preact' */

/**
 * @typedef {'library' | 'download' | 'theme' | 'print' | 'back' | 'close'}
 *     IconName
 */

/** @type {Record<IconName, JSX.Element>} */
const SHAPES = {
  library: <path d="M5 4v16M10 4v16M14.5 4.8l4.6 14.8" />,
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  theme: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
    </>
  ),
  print: <path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z" />,
  back: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

/**
 * @param {object} props
 * @param {IconName} props.name
 * @param {number} [props.stroke] The width of the lines.
 * @returns {JSX.Element}
 */
export function Icon({ name, stroke = 2 }) {
  return (
    <svg
      class="icon"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={stroke}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {SHAPES[name]}
    </svg>
  );
}
