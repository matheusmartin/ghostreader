// Pointer input.
//
//   attachSwipe  the reader: one finger (or a mouse drag) moves the screen with
//                it; on release the move is committed or cancelled. A short
//                touch without movement is a tap. The element must have
//                `touch-action: none`, so the browser does not scroll, zoom or
//                pull-to-refresh while the finger moves.
//   attachHold   the whole app: a touch held still for HOLD_TIME is a long
//                press (it opens the menu).

/** @typedef {'x' | 'y'} Axis */

/**
 * @typedef {object} SwipeHandlers
 * @property {(axis: Axis, delta: number) => void} start The finger has moved
 *     far enough along one axis: a drag starts. `delta` is in px.
 * @property {(axis: Axis, delta: number) => void} move
 * @property {(axis: Axis, delta: number, velocity: number) => void} end
 *   `velocity` in px/ms along the axis (negative: towards the top or the left).
 * @property {() => void} cancel
 * @property {(target: Element, x: number, y: number) => void} tap
 */

/**
 * @typedef {object} HoldHandlers
 * @property {() => boolean} enabled False: a finger that goes down now does not
 *     start a long press (the menu is open).
 * @property {(x: number, y: number) => void} pressStart
 *   A finger is down and still: a long press may follow (show feedback).
 * @property {() => void} pressEnd The finger moved, lifted or the long press
 *     fired: hide the feedback.
 * @property {(x: number, y: number) => void} longPress The finger stayed still
 *     for HOLD_TIME.
 */

/** Movement before a touch becomes a drag, in px. */
export const SLOP = 10;
/** A drag commits when it covers this part of the screen… */
export const COMMIT_DISTANCE = 0.22;
/** …or is a flick: this fast (px/ms) and at least FLICK_MIN px long. */
export const FLICK_VELOCITY = 0.45;
const FLICK_MIN = 24;
const TAP_TIME = 450;
/**
 * A still touch this long (ms) is a long press. Phones use about 500 ms; a
 * little more avoids opening the menu while a reader rests a finger on the
 * screen.
 */
export const HOLD_TIME = 600;
/**
 * After a long press the finger lifts over whatever opened; ignore the click
 * that follows (ms).
 */
const CLICK_AFTER_HOLD = 700;

/**
 * The axis of a drag once the finger has left the slop circle, else null.
 * @param {number} dx
 * @param {number} dy
 * @param {number} [slop=SLOP]
 * @returns {Axis | null}
 */
export function lockAxis(dx, dy, slop = SLOP) {
  if (Math.hypot(dx, dy) < slop) return null;
  return Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
}

/**
 * True if a released drag moves to the neighbour screen.
 * @param {number} delta
 * @param {number} velocity
 * @param {number} size
 * @returns {boolean}
 */
export function shouldCommit(delta, velocity, size) {
  if (Math.abs(delta) >= size * COMMIT_DISTANCE) return true;
  // A flick counts only when it goes the same way as the drag.
  return (
    Math.abs(velocity) >= FLICK_VELOCITY &&
    Math.abs(delta) >= FLICK_MIN &&
    Math.sign(velocity) === Math.sign(delta)
  );
}

/**
 * @param {HTMLElement} el
 * @param {SwipeHandlers} h
 * @returns {() => void}
 */
export function attachSwipe(el, h) {
  /** @type {number | null} */
  let id = null;
  let x0 = 0;
  let y0 = 0;
  let t0 = 0;
  /** @type {Axis | null} */
  let axis = null;
  /** @type {Sample[]} */
  let samples = [];

  /**
   * @param {PointerEvent} e
   * @returns {number}
   */
  const delta = (e) => (axis === 'x' ? e.clientX - x0 : e.clientY - y0);

  /** @param {PointerEvent} e */
  const down = (e) => {
    if (id !== null) {
      // A second finger: stop, so pinch and two-finger gestures do nothing odd.
      if (axis) h.cancel();
      reset();
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    id = e.pointerId;
    x0 = e.clientX;
    y0 = e.clientY;
    t0 = e.timeStamp;
    axis = null;
    samples = [];
  };

  /** @param {PointerEvent} e */
  const move = (e) => {
    if (e.pointerId !== id) return;
    if (!axis) {
      axis = lockAxis(e.clientX - x0, e.clientY - y0);
      if (!axis) return;
      el.setPointerCapture(e.pointerId);
      h.start(axis, delta(e));
    }
    const d = delta(e);
    samples.push({ t: e.timeStamp, v: d });
    if (samples.length > 6) samples.shift();
    h.move(axis, d);
  };

  /** @param {PointerEvent} e */
  const up = (e) => {
    if (e.pointerId !== id) return;
    if (axis) {
      const d = delta(e);
      h.end(axis, d, velocity(samples, e.timeStamp, d));
    } else if (e.timeStamp - t0 < TAP_TIME && e.target instanceof Element) {
      h.tap(e.target, e.clientX, e.clientY);
    }
    reset();
  };

  /** @param {PointerEvent} e */
  const cancel = (e) => {
    if (e.pointerId !== id) return;
    if (axis) h.cancel();
    reset();
  };

  const reset = () => {
    id = null;
    axis = null;
    samples = [];
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
  return () => {
    reset();
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
  };
}

/**
 * Long press anywhere in the app: listens on the window, before any element, so
 * it works on every screen (library, reader, PDF view) and over buttons and
 * links. The touch is cancelled when the finger moves past SLOP, a second
 * finger comes down, the page scrolls or the browser takes the touch
 * (pointercancel). After a long press, the click that the lifted finger makes
 * is ignored.
 * @param {HoldHandlers} h
 * @returns {() => void}
 */
export function attachHold(h) {
  /** @type {number | null} */
  let id = null;
  let x0 = 0;
  let y0 = 0;
  /** @type {ReturnType<typeof setTimeout> | 0} */
  let timer = 0;
  let held = false;
  /**
   * The pointer type of the last touch: the browser's own long-press menu is
   * stopped for touch and pen only.
   */
  let lastType = '';

  const stop = () => {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
      h.pressEnd();
    }
  };
  const reset = () => {
    stop();
    id = null;
    held = false;
  };

  /** @param {PointerEvent} e */
  const down = (e) => {
    lastType = e.pointerType;
    if (id !== null) {
      // A second finger: no long press (pinch and two-finger gestures).
      reset();
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!e.isPrimary || !h.enabled()) return;
    id = e.pointerId;
    x0 = e.clientX;
    y0 = e.clientY;
    const target = e.target instanceof Element ? e.target : null;
    h.pressStart(x0, y0);
    timer = setTimeout(() => {
      timer = 0;
      held = true;
      h.pressEnd();
      // Keep the rest of this touch on the element it started on, not on the
      // menu that now covers it.
      try {
        if (target?.isConnected && id !== null) target.setPointerCapture(id);
      } catch {
        /* the pointer is already gone */
      }
      h.longPress(x0, y0);
    }, HOLD_TIME);
  };

  /** @param {PointerEvent} e */
  const move = (e) => {
    if (e.pointerId !== id || held) return;
    if (Math.hypot(e.clientX - x0, e.clientY - y0) >= SLOP) reset();
  };

  /** @param {PointerEvent} e */
  const up = (e) => {
    if (e.pointerId !== id) return;
    if (held) swallowNextClick();
    reset();
  };

  /** @param {PointerEvent} e */
  const cancel = (e) => {
    if (e.pointerId === id) reset();
  };

  // Scrolling the library or the menu is not a long press.
  const scroll = () => {
    if (!held) reset();
  };

  // A long press must not open the browser's text, link or image menu.
  /** @param {MouseEvent} e */
  const noMenu = (e) => {
    if (lastType !== 'mouse') e.preventDefault();
  };

  const opts = { capture: true };
  addEventListener('pointerdown', down, opts);
  addEventListener('pointermove', move, opts);
  addEventListener('pointerup', up, opts);
  addEventListener('pointercancel', cancel, opts);
  addEventListener('scroll', scroll, opts);
  addEventListener('contextmenu', noMenu, opts);
  return () => {
    reset();
    removeEventListener('pointerdown', down, opts);
    removeEventListener('pointermove', move, opts);
    removeEventListener('pointerup', up, opts);
    removeEventListener('pointercancel', cancel, opts);
    removeEventListener('scroll', scroll, opts);
    removeEventListener('contextmenu', noMenu, opts);
  };
}

/**
 * Ignores the next click anywhere (the one the browser sends when a held finger
 * lifts).
 */
function swallowNextClick() {
  const opts = { capture: true };
  /** @param {MouseEvent} e */
  const swallow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    removeEventListener('click', swallow, opts);
  };
  addEventListener('click', swallow, opts);
  setTimeout(
    () => removeEventListener('click', swallow, opts),
    CLICK_AFTER_HOLD,
  );
}

/**
 * @typedef {{ t: number; v: number }} Sample The offset of the finger at a
 *     time.
 */

/**
 * Speed over the last ~100 ms of the drag.
 * @param {Sample[]} samples
 * @param {number} now
 * @param {number} last
 * @returns {number}
 */
function velocity(samples, now, last) {
  const recent = samples.filter((s) => now - s.t <= 100);
  const from = recent[0] ?? samples[samples.length - 1];
  if (!from || now - from.t <= 0) return 0;
  return (last - from.v) / (now - from.t);
}
