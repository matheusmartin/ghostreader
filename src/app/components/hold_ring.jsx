// Hold a finger still anywhere, on every screen: a ring fills under it, then
// the menu opens.

import { useContext, useLayoutEffect, useRef } from 'preact/hooks';
import { attachHold, HOLD_TIME } from '../../services/gestures.js';
import { MenuContext } from '../menu_host.js';
import './hold_ring.css';

/**
 * @import { JSX } from 'preact'
 * @import { Platform } from '../platform.js'
 */

/**
 * The ring appears only after this long (ms), so taps and swipes do not flash
 * it.
 */
const RING_DELAY = 150;

const TIMES = {
  '--ring-delay': `${RING_DELAY}ms`,
  '--ring-fill': `${HOLD_TIME - RING_DELAY}ms`,
};

/**
 * @param {object} props
 * @param {Platform} props.platform
 * @returns {JSX.Element}
 */
export function HoldRing({ platform }) {
  const menu = useContext(MenuContext);
  const ref = useRef(/** @type {HTMLDivElement | null} */ (null));

  useLayoutEffect(() => {
    const ring = /** @type {HTMLDivElement} */ (ref.current);
    return attachHold({
      enabled: () => !menu.isOpen,
      pressStart(x, y) {
        ring.classList.remove('on');
        ring.style.left = `${x}px`;
        ring.style.top = `${y}px`;
        void ring.offsetWidth; // restart the fill
        ring.classList.add('on');
      },
      pressEnd: () => ring.classList.remove('on'),
      longPress() {
        platform.vibrate();
        menu.open();
      },
    });
  }, [menu, platform]);

  return (
    <div class="hold-ring" aria-hidden="true" style={TIMES} ref={ref}>
      <svg viewBox="0 0 80 80">
        <circle class="track" cx="40" cy="40" r="34" />
        <circle class="fill" cx="40" cy="40" r="34" />
      </svg>
    </div>
  );
}
