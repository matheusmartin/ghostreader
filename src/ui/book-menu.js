// The reader's part of the menu (ui/menu.js): the library, the PDF, and the contents
// (parts, chapters, sections). Chapters not written yet show only their number.

import { h } from '../lib/dom.js';
import { guideLabel } from '../screens/render.js';
import { pdfLink } from '../lib/pdf.js';
import { icon } from './icons.js';
import { closeMenu, menuTile } from './menu.js';

/**
 * @import { Plan, PlanScreen } from '../model/plan.js'
 * @import { MenuPage } from './menu.js'
 */

/**
 * @typedef {object} BookMenuActions
 * @property {() => PlanScreen} at The screen the reader shows now.
 * @property {(index: number) => void} jump
 * @property {() => void} library
 */

/**
 * @param {Plan} plan
 * @param {BookMenuActions} actions
 * @returns {MenuPage}
 */
export function bookMenu(plan, actions) {
  const b = plan.book;

  const pick = (index) => {
    closeMenu();
    actions.jump(index);
  };

  const pdfTile = () => {
    const link = pdfLink(b, 'Download PDF', 'menu-tile');
    link.prepend(icon('download'));
    return link;
  };

  const toc = () => {
    const at = actions.at();
    return h(
      'nav',
      { class: 'toc', 'aria-label': 'Contents' },
      plan.parts.map((part) =>
        h(
          'section',
          { class: 'toc-part' },
          part.kicker ? h('h3', { class: 'label' }, part.kicker) : null,
          h(
            'ol',
            null,
            part.chapters.map((ch) => {
              if (ch.count === 0) {
                return h(
                  'li',
                  { class: 'toc-ch later' },
                  h('span', { class: 'toc-num' }, ch.number),
                  h('span', { class: 'toc-title' }, 'Not in this guide yet'),
                );
              }
              const current = ch === at.chapter;
              return h(
                'li',
                { class: `toc-ch${current ? ' current' : ''}` },
                h(
                  'button',
                  { type: 'button', onclick: () => pick(ch.first), 'aria-current': current ? 'true' : null },
                  h('span', { class: 'toc-num' }, ch.number),
                  h('span', { class: 'toc-title' }, ch.title),
                ),
                ch.sections.length > 0
                  ? h(
                      'ol',
                      { class: 'toc-sections' },
                      ch.sections.map((s) =>
                        h(
                          'li',
                          { class: s === at.section ? 'current' : '' },
                          h('button', { type: 'button', onclick: () => pick(s.first) }, s.title),
                        ),
                      ),
                    )
                  : null,
              );
            }),
          ),
        ),
      ),
    );
  };

  return {
    label: guideLabel(b),
    title: b.title,
    sub: b.author,
    actions: () => [
      menuTile('library', 'Library', () => {
        closeMenu();
        actions.library();
      }),
      pdfTile(),
    ],
    sections: () => [toc()],
  };
}
