// Moves the screens of the reader. A drag moves the screen with the finger and
// brings in the neighbour on the same axis:
//
//   vertical    previous / next screen         (finger up → next)
//   horizontal  previous / next chapter start  (finger left → next)
//
// Release past a fifth of the screen, or flick, to commit; otherwise the screen
// springs back.
//
// The slider says which screens are on the stage (`slides`), and
// `reader_page.jsx` renders them. A new screen gets its element after the next
// render: `mounted` places it, and starts the slide that waits for it. This is
// before the browser paints, so no frame shows a half-made state.

import {
  nextChapter,
  nextScreen,
  prevChapter,
  prevScreen,
} from '../../model/plan.js';
import { shouldCommit } from '../../services/gestures.js';
import { fitScreen } from '../screens/fit.js';

/**
 * @import { Plan, PlanScreen } from '../../model/plan.js'
 * @import { Axis } from '../../services/gestures.js'
 * @import { Move } from '../../services/keys.js'
 */

/**
 * A screen on the stage.
 * @typedef {object} Slide
 * @property {number} id
 * @property {number} index The index of the screen in the plan.
 * @property {Axis} axis
 * @property {number} offset The distance (px) from its place in the middle.
 * @property {HTMLElement | null} el Null until the screen is rendered.
 * @property {(() => void) | null} onMounted
 */

/**
 * @typedef {object} SliderOptions
 * @property {Plan} plan
 * @property {number} start
 * @property {(axis: Axis) => number} size The size of the stage (px) along an
 *     axis.
 * @property {() => boolean} reducedMotion True if the reader wants no
 *     animations: a move then ends at once.
 * @property {() => void} changed Runs when `slides` or `at` changes: render
 *     again.
 * @property {(at: PlanScreen) => void} arrived Runs on every arrival at a
 *     screen.
 */

/** @typedef {1 | -1} Direction 1: next, -1: previous. */

/**
 * @typedef {object} Drag
 * @property {Axis} axis
 * @property {Direction | 0} dir 0: not known yet.
 * @property {number} size
 * @property {number} last Last finger offset along the axis.
 */

/**
 * @typedef {[slide: Slide, from: number, to: number]} Layer A slide that moves,
 *     and its offsets.
 */

const EASE = 'cubic-bezier(.22,.8,.24,1)';

/** The screens on the stage of the reader, and their moves. */
export class ScreenSlider {
  /** @private */
  options;
  /** @private */
  lastId = 0;
  /**
   * @type {Slide}
   * @private
   */
  current;
  /**
   * The neighbour that comes in, during a drag or a slide.
   * @type {Slide | null}
   * @private
   */
  incoming = null;
  /**
   * @type {Drag | null}
   * @private
   */
  drag = null;
  /**
   * The running slide: its animations, and what to do when it ends.
   * @type {{ animations: Animation[]; done: () => void } | null}
   * @private
   */
  transition = null;

  /** @param {SliderOptions} options */
  constructor(options) {
    this.options = options;
    const last = options.plan.screens.length - 1;
    this.current = this.slide(clamp(options.start, 0, last), 'y', 0);
  }

  /** @returns {Slide[]} The screens to render, the current one first. */
  get slides() {
    return this.incoming ? [this.current, this.incoming] : [this.current];
  }

  /** @returns {PlanScreen} The screen that the reader is at. */
  get at() {
    return this.options.plan.screens[this.current.index];
  }

  /**
   * Gives a slide its element, when it is in the page.
   * @param {Slide} slide
   * @param {HTMLElement} el
   */
  mounted(slide, el) {
    slide.el = el;
    place(slide, slide.axis, slide.offset);
    fitScreen(el);
    slide.onMounted?.();
    slide.onMounted = null;
  }

  /** Fits the screen again, after the window changed its size. */
  refit() {
    if (this.drag) return;
    this.settle();
    if (this.current.el) fitScreen(this.current.el);
  }

  /** Stops a running slide: the reader closes. */
  stop() {
    this.transition?.animations.forEach((a) => a.cancel());
    this.transition = null;
  }

  /**
   * Go to any screen: a slide on the vertical axis inside a chapter, horizontal
   * across chapters.
   * @param {number} target
   */
  jump(target) {
    const { screens } = this.options.plan;
    const { index } = this.current;
    if (target === index || target < 0 || target >= screens.length) return;
    const same = screens[target].chapter === screens[index].chapter;
    this.go(target, same ? 'y' : 'x', target > index ? 1 : -1);
  }

  /**
   * @param {Move} m
   * @returns {void}
   */
  move(m) {
    if (this.drag) return;
    switch (m) {
      case 'next':
        return this.go(this.neighbour('y', 1), 'y', 1);
      case 'prev':
        return this.go(this.neighbour('y', -1), 'y', -1);
      case 'nextChapter':
        return this.go(this.neighbour('x', 1), 'x', 1);
      case 'prevChapter':
        return this.go(this.neighbour('x', -1), 'x', -1);
      case 'first':
        return this.jump(0);
      case 'last':
        return this.jump(this.options.plan.screens.length - 1);
      default:
      // There is no other move.
    }
  }

  // ---- drag -----------------------------------------------------------------

  /**
   * @param {Axis} axis
   * @param {number} d The offset of the finger (px).
   */
  dragStart(axis, d) {
    this.settle();
    this.drag = { axis, dir: 0, size: this.options.size(axis), last: d };
    this.dragMove(d);
  }

  /** @param {number} d */
  dragMove(d) {
    const g = this.drag;
    if (!g) return;
    g.last = d;
    const dir = d < 0 ? 1 : -1;
    if (dir !== g.dir) {
      // The finger crossed the start point: bring in the neighbour on the other
      // side.
      g.dir = dir;
      const target = this.neighbour(g.axis, dir);
      this.incoming =
        target === null ? null : this.slide(target, g.axis, dir * g.size);
      this.options.changed();
    }
    if (this.incoming) {
      place(this.current, g.axis, d);
      place(this.incoming, g.axis, d + dir * g.size);
    } else {
      place(this.current, g.axis, rubberBand(d, g.size));
    }
  }

  /**
   * @param {number} d
   * @param {number} velocity In px/ms.
   */
  dragEnd(d, velocity) {
    const g = this.drag;
    this.drag = null;
    if (!g || g.dir === 0) return;
    const incoming = this.incoming;
    if (!incoming || !shouldCommit(d, velocity, g.size)) {
      this.springBack(g, d);
      return;
    }
    const remaining = g.size - Math.abs(d);
    const ms = clamp(remaining / Math.max(Math.abs(velocity), 1.1), 140, 320);
    /** @type {Layer[]} */
    const layers = [
      [this.current, d, -g.dir * g.size],
      [incoming, d + g.dir * g.size, 0],
    ];
    this.animate(g.axis, ms, layers, () => this.arrive(incoming));
  }

  /** The browser took the touch, or a second finger came down. */
  dragCancel() {
    const g = this.drag;
    this.drag = null;
    if (g && g.dir !== 0) this.springBack(g, g.last);
  }

  /**
   * @param {Drag} g
   * @param {number} d
   * @private
   */
  springBack(g, d) {
    const incoming = this.incoming;
    /** @type {Layer[]} */
    const layers = [[this.current, incoming ? d : rubberBand(d, g.size), 0]];
    if (incoming) layers.push([incoming, d + g.dir * g.size, g.dir * g.size]);
    this.animate(g.axis, 220, layers, () => {
      this.incoming = null;
      this.options.changed();
    });
  }

  // ---- programmatic moves ---------------------------------------------------

  /**
   * @param {number | null} target Null: there is no screen on that side.
   * @param {Axis} axis
   * @param {Direction} dir
   * @private
   */
  go(target, axis, dir) {
    if (target === null) {
      if (!this.transition) this.bump(axis, dir);
      return;
    }
    if (target === this.current.index) return;
    this.settle();
    const size = this.options.size(axis);
    const incoming = this.slide(target, axis, dir * size);
    this.incoming = incoming;
    this.options.changed();
    /** @type {Layer[]} */
    const layers = [
      [this.current, 0, -dir * size],
      [incoming, dir * size, 0],
    ];
    this.animate(axis, 300, layers, () => this.arrive(incoming));
  }

  /**
   * At the first or last screen: a small push that comes back, so the key press
   * is felt.
   * @param {Axis} axis
   * @param {Direction} dir
   * @private
   */
  bump(axis, dir) {
    this.animate(axis, 260, [[this.current, 0, 0]], () => {}, [
      0,
      -dir * 18,
      0,
    ]);
  }

  // ---- slides ---------------------------------------------------------------

  /**
   * @param {number} index
   * @param {Axis} axis
   * @param {number} offset
   * @returns {Slide}
   * @private
   */
  slide(index, axis, offset) {
    return {
      id: ++this.lastId,
      index,
      axis,
      offset,
      el: null,
      onMounted: null,
    };
  }

  /**
   * @param {Axis} axis
   * @param {Direction} dir
   * @returns {number | null}
   * @private
   */
  neighbour(axis, dir) {
    const { plan } = this.options;
    const { index } = this.current;
    if (axis === 'y') {
      return dir > 0 ? nextScreen(plan, index) : prevScreen(plan, index);
    }
    return dir > 0 ? nextChapter(plan, index) : prevChapter(plan, index);
  }

  /**
   * @param {Slide} slide
   * @private
   */
  arrive(slide) {
    this.current = slide;
    this.incoming = null;
    this.options.changed();
    this.options.arrived(this.at);
  }

  /**
   * @param {Axis} axis
   * @param {number} ms
   * @param {Layer[]} layers
   * @param {() => void} done
   * @param {number[]} [keyframes] The offsets, if they are not only the first
   *     and the last one.
   * @private
   */
  animate(axis, ms, layers, done, keyframes) {
    for (const [slide, , to] of layers) {
      place(slide, axis, to);
    }
    if (this.options.reducedMotion() || ms <= 0) {
      done();
      return;
    }
    /** @type {{ animations: Animation[]; done: () => void }} */
    const transition = { animations: [], done };
    this.transition = transition;
    const start = () => {
      if (this.transition !== transition) return;
      transition.animations = layers.flatMap(([{ el }, from, to]) => {
        const frames = (keyframes ?? [from, to]).map((v) => ({
          transform: translate(axis, v),
        }));
        return el ? [el.animate(frames, { duration: ms, easing: EASE })] : [];
      });
      Promise.all(transition.animations.map((a) => a.finished)).then(
        () => {
          if (this.transition === transition) this.settle();
        },
        () => {},
      );
    };
    const waiting = layers.map(([slide]) => slide).find((slide) => !slide.el);
    if (waiting) waiting.onMounted = start;
    else start();
  }

  /**
   * Ends a running slide at once, so a new move starts from a clean state.
   * @private
   */
  settle() {
    const transition = this.transition;
    if (!transition) return;
    this.transition = null;
    transition.animations.forEach((a) => a.cancel());
    transition.done();
  }
}

/**
 * @param {Axis} axis
 * @param {number} v
 * @returns {string}
 */
function translate(axis, v) {
  return axis === 'x' ? `translate3d(${v}px,0,0)` : `translate3d(0,${v}px,0)`;
}

/**
 * @param {Slide} slide
 * @param {Axis} axis
 * @param {number} offset
 */
function place(slide, axis, offset) {
  slide.axis = axis;
  slide.offset = offset;
  if (slide.el) {
    slide.el.style.transform = offset === 0 ? '' : translate(axis, offset);
  }
}

/**
 * Resistance past the first or last screen, like a scroll view's edge.
 * @param {number} d
 * @param {number} size
 * @returns {number}
 */
function rubberBand(d, size) {
  return Math.sign(d) * (1 - 1 / ((Math.abs(d) / size) * 0.55 + 1)) * size;
}

/**
 * @param {number} v
 * @param {number} lo
 * @param {number} hi
 * @returns {number}
 */
function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}
