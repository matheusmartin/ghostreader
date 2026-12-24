import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Points } from './points.jsx';

const ITEMS = [
  { title: 'Mona', text: 'A dancer.', tag: 'New' },
  { title: 'Maude', text: 'His **wife**.' },
];

afterEach(cleanup);

describe('Points', () => {
  it('shows each item, with its tag', () => {
    const { container } = render(
      <Points
        screen={{ type: 'points', label: 'Who they are', items: ITEMS }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Who they are' })).toBeTruthy();
    expect(
      [...container.querySelectorAll('.point')].map(
        (point) => point.textContent,
      ),
    ).toEqual(['MonaNewA dancer.', 'MaudeHis wife.']);
    expect(container.querySelector('.barred')).toBeTruthy();
  });

  it('puts examples in boxes', () => {
    const { container } = render(
      <Points
        screen={{
          type: 'points',
          label: 'Examples',
          style: 'box',
          items: ITEMS,
        }}
      />,
    );
    expect(container.querySelector('.boxed')).toBeTruthy();
  });
});
