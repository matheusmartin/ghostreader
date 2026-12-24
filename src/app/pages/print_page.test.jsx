import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOOK } from '../testing/book.js';
import { FakePlatform } from '../testing/fake_platform.js';
import { PrintPage } from './print_page.jsx';

/** @import { Book } from '../../model/format.js' */

/**
 * A chapter with a question, text for the PDF only, and text for the app only.
 * @type {Book}
 */
const QUIZ_BOOK = {
  ...BOOK,
  parts: [
    {
      id: 'p1',
      chapters: [
        {
          id: 'c',
          number: '1',
          title: 'Networks',
          screens: [
            { type: 'text', only: 'pdf', paragraphs: ['Long detail.'] },
            { type: 'text', only: 'app', paragraphs: ['Short detail.'] },
            {
              type: 'quiz',
              label: 'Test yourself',
              questions: [{ q: 'Who?', a: 'Nick.' }],
            },
          ],
        },
      ],
    },
  ],
};

afterEach(cleanup);

describe('PrintPage', () => {
  it('has the cover with the contents, then each chapter', () => {
    render(
      <PrintPage platform={new FakePlatform()} book={BOOK} onBack={() => {}} />,
    );
    expect(
      screen.getByRole('navigation', { name: 'Contents' }).textContent,
    ).toContain('1Title 12Title 2');
    expect(screen.getByText('Text of chapter 2')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Answers' })).toBeNull();
  });

  it('has the blocks for the PDF, and the answers at the end', () => {
    const { container } = render(
      <PrintPage
        platform={new FakePlatform()}
        book={QUIZ_BOOK}
        onBack={() => {}}
      />,
    );
    expect(screen.getByText('Long detail.')).toBeTruthy();
    expect(screen.queryByText('Short detail.')).toBeNull();
    expect(container.querySelector('.pg-chapter')?.textContent).not.toContain(
      'Nick.',
    );
    expect(container.querySelector('.pg-answers')?.textContent).toContain(
      'Who?Nick.',
    );
  });

  it('prints, and goes back', () => {
    const platform = new FakePlatform();
    const onBack = vi.fn();
    render(<PrintPage platform={platform} book={BOOK} onBack={onBack} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Print or save as PDF' }),
    );
    expect(platform.calls).toEqual(['print']);
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('tells scripts/build-pdfs.js when it is ready, and takes it back', async () => {
    // happy-dom loads no fonts.
    Object.defineProperty(document, 'fonts', {
      value: { ready: Promise.resolve() },
      configurable: true,
    });
    const html = document.documentElement;
    const { unmount } = render(
      <PrintPage platform={new FakePlatform()} book={BOOK} onBack={() => {}} />,
    );
    expect(html.classList.contains('printing')).toBe(true);
    await act(() =>
      vi.waitFor(() => expect(html.dataset.printReady).toBe('1')),
    );
    unmount();
    expect(html.classList.contains('printing')).toBe(false);
    expect(html.dataset.printReady).toBeUndefined();
    Reflect.deleteProperty(document, 'fonts');
  });
});
