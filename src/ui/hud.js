// The "where am I" indicator, at the top of the reader:
//   strip       one segment per chapter, filled up to the current screen
//   breadcrumb  number · part · chapter title · section, and screen n of N in the chapter

import { h } from '../lib/dom.js';
import { contentChapters } from '../model/plan.js';

/** @import { Plan, PlanScreen } from '../model/plan.js' */

export class Hud {
  /** The indicator's root element. */
  el;
  #segs = new Map();
  #num = h('span', { class: 'hud-num' });
  #kicker = h('span', { class: 'hud-kicker label' });
  #title = h('span', { class: 'hud-title' });
  #section = h('span', { class: 'hud-section' });
  #pos = h('span', { class: 'hud-pos', 'aria-live': 'polite' });

  /** @param {Plan} plan */
  constructor(plan) {
    const strip = h(
      'div',
      { class: 'hud-strip', 'aria-hidden': 'true' },
      contentChapters(plan).map((ch) => {
        const seg = h('span', { class: 'seg' }, h('span', { class: 'seg-fill' }));
        seg.style.flexGrow = String(ch.count);
        this.#segs.set(ch, seg);
        return seg;
      }),
    );
    this.el = h(
      'header',
      { class: 'hud' },
      strip,
      h(
        'div',
        { class: 'hud-where' },
        this.#num,
        h('div', { class: 'hud-text' }, this.#kicker, this.#title, this.#section),
        this.#pos,
      ),
    );
  }

  /** @param {PlanScreen} ps */
  update(ps) {
    const ch = ps.chapter;
    // Strip: chapters before this one full, this one in part, later ones empty.
    for (const [c, seg] of this.#segs) {
      const fill = ch.kind === 'end' || c.order < ch.order ? 1 : c === ch ? (ps.inChapter + 1) / c.count : 0;
      seg.style.setProperty('--fill', String(fill));
      seg.classList.toggle('current', c === ch);
    }

    // Cover, end and chapter opener show where you are in large type: the strip is enough.
    const quiet = ch.kind !== 'chapter' || ps.content.type === 'opener';
    this.el.classList.toggle('quiet', quiet);
    if (!quiet) {
      this.#num.textContent = ch.number;
      this.#kicker.textContent = ch.part.kicker;
      this.#kicker.hidden = !ch.part.kicker;
      this.#title.textContent = ch.title;
      this.#section.textContent = ps.section?.title ?? '';
      this.#section.hidden = !ps.section;
      this.#pos.textContent = `${ps.inChapter + 1}/${ch.count}`;
      this.#pos.setAttribute('aria-label', `Screen ${ps.inChapter + 1} of ${ch.count}`);
    }
  }
}
