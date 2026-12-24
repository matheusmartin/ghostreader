// The reader's part of the menu (ui/menu.js): the library, the cover, the PDF, a link to this
// screen, and the contents (parts, chapters, sections). Chapters not written yet show
// only their number.

import { h } from '../lib/dom.js';
import { guideLabel } from '../screens/render.js';
import { pdfLink } from '../lib/pdf.js';
import { shareLink } from '../lib/share.js';
import { closeMenu, HOLD_HELP } from './menu.js';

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
  let shareTimer = 0;

  const pick = (index) => {
    closeMenu();
    actions.jump(index);
  };

  /** The address bar always names the current screen (main.js), so the link is the page address. */
  const shareButton = () => {
    const label = 'Share this screen';
    const button = h('button', { type: 'button', class: 'btn' }, label);
    const flash = (text) => {
      button.textContent = text;
      clearTimeout(shareTimer);
      shareTimer = setTimeout(() => { button.textContent = label; }, 2400);
    };
    button.addEventListener('click', async () => {
      const ch = actions.at().chapter;
      const title = ch.kind === 'chapter' ? `${b.title} · ${ch.number} ${ch.title}` : b.title;
      const result = await shareLink(location.href, title);
      if (result === 'copied') flash('Link copied');
      else if (result === 'failed') flash('Copy the address to share');
    });
    return button;
  };

  const toc = () => {
    const at = actions.at();
    return h('nav', { class: 'toc', 'aria-label': 'Contents' },
      plan.parts.map((part) =>
        h('section', { class: 'toc-part' },
          h('h3', { class: 'label' }, part.kicker),
          h('ol', null,
            part.chapters.map((ch) => {
              if (ch.count === 0) {
                return h('li', { class: 'toc-ch later' },
                  h('span', { class: 'toc-num' }, ch.number),
                  h('span', { class: 'toc-title' }, 'Not in this guide yet'),
                );
              }
              const current = ch === at.chapter;
              return h('li', { class: `toc-ch${current ? ' current' : ''}` },
                h('button', { type: 'button', onclick: () => pick(ch.first), 'aria-current': current ? 'true' : null },
                  h('span', { class: 'toc-num' }, ch.number),
                  h('span', { class: 'toc-title' }, ch.title),
                ),
                ch.sections.length > 0
                  ? h('ol', { class: 'toc-sections' },
                      ch.sections.map((s) =>
                        h('li', { class: s === at.section ? 'current' : '' },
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
      h('button', { type: 'button', class: 'btn primary', onclick: () => { closeMenu(); actions.library(); } }, 'Library'),
      h('button', { type: 'button', class: 'btn', onclick: () => pick(0) }, 'Cover'),
      pdfLink(b, 'Download PDF'),
      shareButton(),
    ],
    sections: () => [toc()],
    help: [
      ['Swipe up · down', 'Next · previous screen'],
      ['Swipe left · right', 'Next · previous chapter'],
      HOLD_HELP,
    ],
    closed: () => clearTimeout(shareTimer),
  };
}
