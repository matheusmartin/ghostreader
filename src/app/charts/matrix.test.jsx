import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Matrix } from './matrix.jsx';

afterEach(cleanup);

describe('Matrix', () => {
  it('says yes or no for each feature of each item', () => {
    const rows = [
      { label: 'Myth', cells: [true, false], focus: true },
      { label: 'List', cells: [false, true] },
    ];
    render(
      <Matrix
        chart={{
          type: 'chart',
          chart: 'matrix',
          columns: ['Moves people', 'Keeps order'],
          rows,
          key: 'Both',
        }}
      />,
    );
    expect(
      screen
        .getAllByRole('cell')
        .map((cell) => cell.getAttribute('aria-label')),
    ).toEqual([
      'Moves people: yes',
      'Keeps order: no',
      'Moves people: no',
      'Keeps order: yes',
    ]);
    const [, myth, list] = screen.getAllByRole('row');
    expect(myth.classList.contains('focus')).toBe(true);
    expect(list.classList.contains('focus')).toBe(false);
    expect(screen.getByText('Both').className).toBe('mx-key key');
  });
});
