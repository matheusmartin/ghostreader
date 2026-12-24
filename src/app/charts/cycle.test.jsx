import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Cycle } from './cycle.jsx';
import { PHONE_WIDTH, PRINT_WIDTH } from './widths.js';

afterEach(cleanup);

const nodes = [
  { title: 'Fear', key: true },
  { title: 'Control', text: 'More rules' },
  { title: 'Silence' },
];

describe('Cycle', () => {
  for (const width of [PHONE_WIDTH, PRINT_WIDTH]) {
    it(`draws a loop with one arrow from each step to the next at ${width} px`, () => {
      const { container } = render(
        <Cycle
          chart={{
            type: 'chart',
            chart: 'cycle',
            nodes,
            centre: 'It feeds itself',
          }}
          width={width}
        />,
      );
      expect(
        screen.getByRole('img', {
          name: 'A loop: Fear, then Control, then Silence, and back to Fear.',
        }),
      ).toBeTruthy();
      expect(container.querySelectorAll('.ar')).toHaveLength(3);
      expect(container.querySelectorAll('.node')).toHaveLength(3);
      expect(container.querySelectorAll('rect.k')).toHaveLength(1);
      expect(
        container.querySelector('.tn')?.textContent?.replace(/\s/g, ''),
      ).toBe('Itfeedsitself');
    });
  }
});
