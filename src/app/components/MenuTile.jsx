import { Icon } from './Icon.jsx';
import './MenuTile.css';

/**
 * @import { JSX } from 'preact'
 * @import { IconName } from './Icon.jsx'
 */

/**
 * One of the menu's buttons: an icon over a short label. All of them have the same shape and size.
 * @param {object} props
 * @param {IconName} props.icon
 * @param {string} props.label
 * @param {() => void} props.onClick
 * @param {string} [props.class]
 * @returns {JSX.Element}
 */
export function MenuTile({ icon, label, onClick, class: className }) {
  return (
    <button type="button" class={className ? `menu-tile ${className}` : 'menu-tile'} onClick={onClick}>
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}
