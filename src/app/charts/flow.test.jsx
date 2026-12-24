import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Flow } from './flow.jsx';

afterEach(cleanup);

describe('Flow', () => {
  it('goes from the start through the groups to the conclusion, with an arrow between', () => {
    const groups = [
      { label: 'Causes', items: ['Debt', 'Drought'] },
      { items: ['Revolt'] },
    ];
    const { container } = render(
      <Flow
        chart={{
          type: 'chart',
          chart: 'flow',
          start: 'An empire',
          groups,
          key: 'It fell',
        }}
      />,
    );
    expect(container.textContent).toBe(
      'An empireCausesDebtDroughtRevoltIt fell',
    );
    expect(container.querySelectorAll('.flow-arrow')).toHaveLength(2);
    expect(screen.getByText('It fell').className).toBe('flow-key key');
  });

  it('has no arrow without a start and a conclusion', () => {
    const { container } = render(
      <Flow
        chart={{ type: 'chart', chart: 'flow', groups: [{ items: ['Debt'] }] }}
      />,
    );
    expect(container.querySelector('.flow-arrow')).toBeNull();
  });
});
