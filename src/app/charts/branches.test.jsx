import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Branches } from './branches.jsx';

afterEach(cleanup);

describe('Branches', () => {
  it('shows the start and each outcome, and marks the key one and the negative one', () => {
    const options = [
      { title: 'Peace', text: 'They talk.', key: true },
      { title: 'War', negative: true },
      { title: 'Wait' },
    ];
    render(
      <Branches
        chart={{
          type: 'chart',
          chart: 'branches',
          start: 'A border dispute',
          options,
        }}
      />,
    );
    expect(screen.getByText('A border dispute')).toBeTruthy();
    const items = screen.getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([
      'PeaceThey talk.',
      'War',
      'Wait',
    ]);
    expect(items.map((item) => item.className)).toEqual([
      'br-opt key-opt',
      'br-opt neg',
      'br-opt',
    ]);
  });
});
