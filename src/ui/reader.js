// Book read mode. The stage shows one screen at a time; a drag moves it with the finger and
// brings in the neighbour on the same axis:
//
//   vertical    previous / next screen         (finger up → next)
//   horizontal  previous / next chapter start  (finger left → next)
//
// Release past a fifth of the screen, or flick, to commit; otherwise the screen springs back.

import { h } from '../lib/dom.js';
import { prefersReducedMotion } from '../lib/device.js';
import { getFlag, setFlag } from '../lib/storage.js';
import { attachSwipe, shouldCommit } from '../input/gestures.js';
import { attachKeys, attachWheel } from '../input/keys.js';
import { nextChapter, nextScreen, prevChapter, prevScreen } from '../model/plan.js';
import { fitScreen, renderScreen } from '../screens/render.js';
import { bookMenu } from './book-menu.js';
import { Hud } from './hud.js';
import { isMenuOpen, useMenu } from './menu.js';

/**
 * @import { Axis } from '../input/gestures.js'
 * @import { Plan, PlanScreen } from '../model/plan.js'
 */

/**
 * @typedef {object} ReaderOptions
 * @property {Plan} plan
 * @property {number} start
 * @property {() => void} exit Leave the book (back to the library).
 * @property {(ps: PlanScreen) => void} arrived
 *   Called on every arrival at a screen: save the place, update the address.
 */

/**
 * @typedef {object} Drag
 * @property {Axis} axis
 * @property {1 | -1 | 0} dir 1: next, -1: previous, 0: not known yet.
 * @property {number | null} target
 * @property {HTMLElement | null} incoming
 * @property {number} size
 * @property {number} last Last finger offset along the axis.
 */

const EASE = 'cubic-bezier(.22,.8,.24,1)';

export class Reader {
  /** The reader's root element. */
  el;
  #opts;
  #ctx;
  #stage;
  #hud;
  /** The gesture hint, until the first move. */
  #hint = null;
  /** Index of the current screen in `plan.screens`, and its element. */
  #index;
  #current = null;
  /** @type {Drag | null} */
  #drag = null;
  /** The running slide: its animations, and what to do when it ends. */
  #transition = null;
  #cleanups = [];

  /** @param {ReaderOptions} opts */
  constructor(opts) {
    this.#opts = opts;
    const { plan } = opts;
    this.#index = Math.min(Math.max(0, opts.start), plan.screens.length - 1);
    this.#ctx = { plan, jump: (i) => this.jump(i), exit: () => opts.exit() };
    this.#stage = h('main', { class: 'stage' });
    this.#hud = new Hud(plan);
    if (!getFlag('hint-seen')) {
      this.#hint = h('div', { class: 'hint-toast', role: 'status' },
        h('b', null, 'Swipe up'), ' for the next screen, ',
        h('b', null, 'left'), ' for the next chapter. ',
        h('b', null, 'Hold'), ' anywhere for the menu.',
      );
    }
    this.el = h('div', { class: 'reader' }, this.#stage, this.#hud.el, this.#hint);
  }

  get plan() {
    return this.#opts.plan;
  }

  /** @param {HTMLElement} parent */
  attach(parent) {
    parent.append(this.el);
    this.#current = this.#mount(this.#index);
    this.#hud.update(this.plan.screens[this.#index]);

    this.#cleanups.push(
      attachSwipe(this.#stage, {
        start: (axis, d) => this.#dragStart(axis, d),
        move: (_axis, d) => this.#dragMove(d),
        end: (_axis, d, v) => this.#dragEnd(d, v),
        cancel: () => this.#dragEnd(this.#drag?.last ?? 0, 0, false),
        // A tap does nothing on its own: buttons inside a screen (quiz, book map) handle their taps.
        // A finger held still opens the menu, anywhere in the app (ui/menu.js).
        tap: () => {},
      }),
      useMenu(bookMenu(this.plan, {
        at: () => this.plan.screens[this.#index],
        jump: (i) => this.jump(i),
        library: () => this.#opts.exit(),
      })),
      attachKeys((m) => this.#onMove(m)),
      attachWheel(this.#stage, (m) => this.#onMove(m)),
    );
    const refit = () => {
      if (this.#drag) return;
      this.#settle();
      if (this.#current) fitScreen(this.#current);
    };
    addEventListener('resize', refit);
    this.#cleanups.push(() => removeEventListener('resize', refit));
  }

  destroy() {
    this.#settle();
    this.#cleanups.forEach((f) => f());
    this.#cleanups = [];
    this.el.remove();
  }

  /**
   * Go to any screen: a slide on the vertical axis inside a chapter, horizontal across chapters.
   * @param {number} target
   */
  jump(target) {
    if (target === this.#index || target < 0 || target >= this.plan.screens.length) return;
    const same = this.plan.screens[target].chapter === this.plan.screens[this.#index].chapter;
    this.#go(target, same ? 'y' : 'x', target > this.#index ? 1 : -1);
  }

  #onMove(m) {
    // Esc and Enter open and close the menu everywhere in the app (ui/menu.js).
    if (m === 'menu' || isMenuOpen() || this.#drag) return;
    const i = this.#index;
    const p = this.plan;
    switch (m) {
      case 'next': return this.#go(nextScreen(p, i), 'y', 1);
      case 'prev': return this.#go(prevScreen(p, i), 'y', -1);
      case 'nextChapter': return this.#go(nextChapter(p, i), 'x', 1);
      case 'prevChapter': return this.#go(prevChapter(p, i), 'x', -1);
      case 'first': return this.jump(0);
      case 'last': return this.jump(p.screens.length - 1);
    }
  }

  #neighbour(axis, dir) {
    const p = this.plan;
    const i = this.#index;
    if (axis === 'y') return dir > 0 ? nextScreen(p, i) : prevScreen(p, i);
    return dir > 0 ? nextChapter(p, i) : prevChapter(p, i);
  }

  // ---- screens ---------------------------------------------------------------------------------

  #mount(index, axis = 'y', offset = 0) {
    const el = renderScreen(this.plan.screens[index], this.#ctx);
    place(el, axis, offset);
    this.#stage.append(el);
    fitScreen(el);
    return el;
  }

  #size(axis) {
    return axis === 'x' ? this.#stage.clientWidth : this.#stage.clientHeight;
  }

  #arrive(index, el) {
    this.#index = index;
    this.#current = el;
    const ps = this.plan.screens[index];
    this.#hud.update(ps);
    this.#opts.arrived(ps);
    if (this.#hint) {
      const hint = this.#hint;
      hint.addEventListener('transitionend', () => hint.remove(), { once: true });
      hint.classList.add('gone');
      setFlag('hint-seen');
      this.#hint = null;
    }
  }

  // ---- drag ------------------------------------------------------------------------------------

  #dragStart(axis, d) {
    if (isMenuOpen()) return;
    this.#settle();
    this.#drag = { axis, dir: 0, target: null, incoming: null, size: this.#size(axis), last: d };
    this.#dragMove(d);
  }

  #dragMove(d) {
    const g = this.#drag;
    const cur = this.#current;
    if (!g || !cur) return;
    g.last = d;
    const dir = d < 0 ? 1 : -1;
    if (dir !== g.dir) {
      // The finger crossed the start point: bring in the neighbour on the other side.
      g.incoming?.remove();
      g.dir = dir;
      g.target = this.#neighbour(g.axis, dir);
      g.incoming = g.target === null ? null : this.#mount(g.target, g.axis, dir * g.size);
    }
    if (g.incoming) {
      place(cur, g.axis, d);
      place(g.incoming, g.axis, d + dir * g.size);
    } else {
      place(cur, g.axis, rubberBand(d, g.size));
    }
  }

  #dragEnd(d, v, mayCommit = true) {
    const g = this.#drag;
    const cur = this.#current;
    this.#drag = null;
    if (!g || !cur || g.dir === 0) return;
    const dir = g.dir;
    const incoming = g.incoming;
    const target = g.target;

    if (mayCommit && incoming && target !== null && shouldCommit(d, v, g.size)) {
      const remaining = g.size - Math.abs(d);
      const ms = clamp(remaining / Math.max(Math.abs(v), 1.1), 140, 320);
      this.#animate(g.axis, ms, [[cur, d, -dir * g.size], [incoming, d + dir * g.size, 0]], () => {
        cur.remove();
        this.#arrive(target, incoming);
      });
    } else {
      const from = incoming ? d : rubberBand(d, g.size);
      const layers = [[cur, from, 0]];
      if (incoming) layers.push([incoming, d + dir * g.size, dir * g.size]);
      this.#animate(g.axis, 220, layers, () => incoming?.remove());
    }
  }

  // ---- programmatic moves ----------------------------------------------------------------------

  #go(target, axis, dir) {
    const cur = this.#current;
    if (target === null || target === this.#index || !cur) {
      if (target === null && cur && !this.#transition) this.#bump(axis, dir);
      return;
    }
    this.#settle();
    const from = this.#current;
    const size = this.#size(axis);
    const incoming = this.#mount(target, axis, dir * size);
    this.#animate(axis, 300, [[from, 0, -dir * size], [incoming, dir * size, 0]], () => {
      from.remove();
      this.#arrive(target, incoming);
    });
  }

  /** At the first or last screen: a small push that comes back, so the key press is felt. */
  #bump(axis, dir) {
    const cur = this.#current;
    const d = -dir * 18;
    this.#animate(axis, 260, [[cur, 0, 0]], () => {}, [0, d, 0]);
  }

  #animate(axis, ms, layers, done, keyframes) {
    for (const [el, , to] of layers) place(el, axis, to);
    if (prefersReducedMotion() || ms <= 0) {
      done();
      return;
    }
    const anims = layers.map(([el, from, to]) =>
      el.animate((keyframes ?? [from, to]).map((v) => ({ transform: translate(axis, v) })), { duration: ms, easing: EASE }),
    );
    const t = { anims, done };
    this.#transition = t;
    Promise.all(anims.map((a) => a.finished)).then(
      () => { if (this.#transition === t) this.#settle(); },
      () => {},
    );
  }

  /** Ends a running slide at once, so a new move starts from a clean state. */
  #settle() {
    const t = this.#transition;
    if (!t) return;
    this.#transition = null;
    t.anims.forEach((a) => a.cancel());
    t.done();
  }
}

const translate = (axis, v) => (axis === 'x' ? `translate3d(${v}px,0,0)` : `translate3d(0,${v}px,0)`);

function place(el, axis, v) {
  el.style.transform = v === 0 ? '' : translate(axis, v);
}

/** Resistance past the first or last screen, like a scroll view's edge. */
function rubberBand(d, size) {
  return Math.sign(d) * (1 - 1 / ((Math.abs(d) / size) * 0.55 + 1)) * size;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
