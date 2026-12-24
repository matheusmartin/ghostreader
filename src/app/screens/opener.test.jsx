import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildPlan } from '../../model/plan.js';
import { BOOK } from '../testing/book.js';
import { Opener } from './opener.jsx';

afterEach(cleanup);

describe('Opener', () => {
  it('shows the chapter, and goes to a section', () => {
    const plan = buildPlan(BOOK);
    const chapter = plan.chapters.find((c) => c.id === 'ch1');
    if (!chapter) throw new Error('no chapter');
    const jump = vi.fn();
    render(
      <Opener chapter={chapter} context={{ plan, jump, exit: () => {} }} />,
    );
    expect(screen.getByRole('heading', { name: 'Title 1' }).className).toBe(
      'opener-title',
    );
    fireEvent.click(screen.getByRole('button', { name: /Recap/ }));
    expect(jump).toHaveBeenCalledWith(chapter.sections[0].first);
    expect(screen.getByText('1 screen')).toBeTruthy();
  });

  it('counts the screens of a chapter without sections', () => {
    const plan = buildPlan({
      ...BOOK,
      parts: [
        {
          id: 'p1',
          chapters: [
            {
              id: 'c',
              number: '1',
              title: 'What the Archives Say and What They Do Not Say',
              screens: [
                { type: 'text', paragraphs: ['One'] },
                { type: 'text', paragraphs: ['Two'] },
              ],
            },
          ],
        },
      ],
    });
    const chapter = plan.chapters.find((c) => c.id === 'c');
    if (!chapter) throw new Error('no chapter');
    render(
      <Opener
        chapter={chapter}
        context={{ plan, jump: () => {}, exit: () => {} }}
      />,
    );
    expect(screen.getByText('2 screens')).toBeTruthy();
    expect(screen.getByRole('heading').className).toBe('opener-title long');
  });
});
