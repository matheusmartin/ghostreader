// The book map: one block per part, one chip per chapter, sized by the chapter's real length when
// every chapter has one. One scale for the whole book: the longest part fills one row, or more rows
// when its chapters would be too narrow to show their length. A part with no label or title gets no
// label; if no part has one, the chips use the full width. Chapters not written yet are dashed and show only their number,
// because titles can spoil. In the reader the map is also a table of contents: tap a chip.

import { h } from '../lib/dom.js';

/** @import { Plan, PlanChapter } from '../model/plan.js' */

/**
 * @typedef {object} BookMapOptions
 * @property {PlanChapter | null} [current]
 * @property {(ch: PlanChapter) => void} [onPick]
 */

/**
 * "05" → "5"; "P", "B", "A1" stay.
 * @param {string} n
 */
const chipNumber = (n) => (/^\d+$/.test(n) ? String(Number(n)) : n);

/** The smallest average chip, as a share of the row. Below it, most chips are at their minimum width and look equal. */
const MIN_AVERAGE = 0.16;

/**
 * The width of each chapter's chip as a share of the row, in the order of the book;
 * null if a chapter has no length.
 * @param {{ chapters: { length?: number }[] }[]} parts
 * @returns {number[] | null}
 */
export function chipShares(parts) {
  const lengths = parts.flatMap((p) => p.chapters.map((c) => c.length ?? 0));
  const total = lengths.reduce((sum, n) => sum + n, 0);
  if (total === 0 || parts.some((p) => p.chapters.some((c) => c.length === undefined))) return null;
  const longestPart = Math.max(...parts.map((p) => p.chapters.reduce((sum, c) => sum + (c.length ?? 0), 0)));
  const average = total / lengths.length / longestPart;
  const rows = Math.max(1, Math.ceil(MIN_AVERAGE / average));
  return lengths.map((n) => Math.min(1, (n / longestPart) * rows));
}

/**
 * @param {Plan} plan
 * @param {BookMapOptions} [opts={}]
 * @returns {HTMLElement}
 */
export function bookMap(plan, opts = {}) {
  const shares = chipShares(plan.parts);
  const { onPick } = opts;
  const labelled = plan.parts.some((p) => p.kicker);
  let i = 0;

  return h(
    'div',
    { class: `bookmap${labelled ? '' : ' unlabelled'}` },
    plan.parts.map((part) =>
      h(
        'div',
        { class: 'bm-row' },
        labelled ? h('div', { class: 'bm-label' }, part.label || part.title || '') : null,
        h(
          'div',
          { class: 'bm-chips' },
          part.chapters.map((ch) => {
            const written = ch.count > 0;
            const cls = `bm-chip${written ? '' : ' later'}${ch === opts.current ? ' key' : ''}`;
            const label = written ? `${ch.number} ${ch.title}` : `${ch.number}, not in this guide yet`;
            const chip =
              written && onPick
                ? h(
                    'button',
                    { class: cls, type: 'button', 'aria-label': label, onclick: () => onPick(ch) },
                    chipNumber(ch.number),
                  )
                : h('span', { class: cls, 'aria-label': label, role: 'img' }, chipNumber(ch.number));
            if (shares) {
              chip.classList.add('sized');
              chip.style.setProperty('--share', String(shares[i++]));
            }
            return chip;
          }),
        ),
      ),
    ),
  );
}
