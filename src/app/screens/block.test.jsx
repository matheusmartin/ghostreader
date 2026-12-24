import { cleanup, render } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { PHONE_WIDTH, PRINT_WIDTH } from '../charts/widths.js';
import { Block } from './block.jsx';

/** @import { Book, Chapter, Screen } from '../../model/format.js' */

afterEach(cleanup);

const files = /** @type {Record<string, Book>} */ (
  import.meta.glob('../../books/*.json', { eager: true, import: 'default' })
);

/**
 * @param {Chapter} chapter
 * @returns {Screen[]}
 */
function screensOf(chapter) {
  return (
    chapter.screens ??
    chapter.sections?.flatMap((section) => section.screens) ??
    []
  );
}

/** The first screen of each type, and of each kind of chart, in the books. */
const examples = new Map(
  Object.values(files)
    .flatMap((book) =>
      book.parts.flatMap((part) => part.chapters.flatMap(screensOf)),
    )
    .toReversed()
    .map(
      (screen) =>
        /** @type {[string, Screen]} */ ([
          screen.type === 'chart' ? screen.chart : screen.type,
          screen,
        ]),
    ),
);

describe('blocks of the books', () => {
  for (const [name, screen] of examples) {
    it(`${name} draws in the app and in the PDF`, () => {
      for (const width of [PHONE_WIDTH, PRINT_WIDTH]) {
        const { container, unmount } = render(
          <Block screen={screen} width={width} />,
        );
        expect(container.textContent).not.toBe('');
        expect(container.innerHTML).not.toMatch(/NaN|undefined|\[object/);
        unmount();
      }
    });
  }
});
