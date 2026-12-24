// Keyboard and wheel input, for desktop browsers and for tests. Same moves as
// the swipes.

/**
 * @typedef {'next' | 'prev' | 'nextChapter' | 'prevChapter' | 'first' | 'last'
 *     | 'menu'} Move
 */

/** @type {Record<string, Move>} */
const KEYS = {
  ArrowDown: 'next',
  PageDown: 'next',
  ' ': 'next',
  j: 'next',
  ArrowUp: 'prev',
  PageUp: 'prev',
  k: 'prev',
  ArrowRight: 'nextChapter',
  l: 'nextChapter',
  ArrowLeft: 'prevChapter',
  h: 'prevChapter',
  Home: 'first',
  End: 'last',
  Escape: 'menu',
  Enter: 'menu',
};

/**
 * @param {KeyboardEvent} e
 * @returns {Move | null}
 */
export function moveForKey(e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return null;
  if (e.key === ' ' && e.shiftKey) return 'prev';
  return KEYS[e.key] ?? null;
}

/**
 * @param {(m: Move) => void} onMove
 * @returns {() => void}
 */
export function attachKeys(onMove) {
  /** @param {KeyboardEvent} e */
  const key = (e) => {
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (
      t &&
      (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
    ) {
      return;
    }
    // Enter and Space on a button belong to the button.
    if (t && t.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) {
      return;
    }
    const m = moveForKey(e);
    if (!m) return;
    e.preventDefault();
    onMove(m);
  };
  addEventListener('keydown', key);
  return () => removeEventListener('keydown', key);
}

/**
 * Mouse wheel and trackpad: one move per gesture. After a move, the wheel must
 * stay still for a moment before the next one, so trackpad momentum does not
 * skip screens.
 * @param {HTMLElement} el
 * @param {(m: Move) => void} onMove
 * @returns {() => void}
 */
export function attachWheel(el, onMove) {
  let sumX = 0;
  let sumY = 0;
  let locked = false;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let quiet;
  /** @param {WheelEvent} e */
  const wheel = (e) => {
    e.preventDefault();
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      locked = false;
      sumX = 0;
      sumY = 0;
    }, 180);
    if (locked) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    sumX += e.deltaX * unit;
    sumY += e.deltaY * unit;
    if (Math.abs(sumY) >= 50 && Math.abs(sumY) >= Math.abs(sumX)) {
      onMove(sumY > 0 ? 'next' : 'prev');
    } else if (Math.abs(sumX) >= 50) {
      onMove(sumX > 0 ? 'nextChapter' : 'prevChapter');
    } else return;
    locked = true;
  };
  el.addEventListener('wheel', wheel, { passive: false });
  return () => {
    clearTimeout(quiet);
    el.removeEventListener('wheel', wheel);
  };
}
