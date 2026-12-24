import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { SceneChart } from './scene_chart.jsx';
import { PHONE_WIDTH, PRINT_WIDTH } from './widths.js';

/** @import { ScenesScreen } from '../../model/format.js' */

/** @type {ScenesScreen} */
const CHART = {
  type: 'scenes',
  people: [{ name: 'Henry' }, { name: 'Mona' }, { name: 'Tom', tag: 'New' }],
  scenes: [
    { text: '{At noon} Henry meets Tom in [the bar].', with: ['Henry', 'Tom'] },
    {
      text: '{That night} Mona calls [home].',
      with: ['Henry'],
      off: ['Mona'],
      key: true,
    },
  ],
};

afterEach(cleanup);

describe('SceneChart', () => {
  it('says who is in each scene, and who is only at a distance', () => {
    render(<SceneChart chart={CHART} width={PHONE_WIDTH} />);
    const name =
      'Who is in each scene. Scene 1: Henry, Tom. Scene 2: Henry, Mona (at a distance)';
    expect(screen.getByRole('img', { name })).toBeTruthy();
  });

  it('has the numbers of the scenes on a phone, and their text in the PDF', () => {
    render(<SceneChart chart={CHART} width={PHONE_WIDTH} />);
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.queryByText('At noon')).toBeNull();
    cleanup();
    const { container } = render(
      <SceneChart chart={CHART} width={PRINT_WIDTH} />,
    );
    expect(screen.queryByText('1')).toBeNull();
    expect(container.textContent).toContain('At noon');
  });

  it('draws the main character, the second person and the others in their colours, and a dot for who leaves', () => {
    const { container } = render(
      <SceneChart chart={CHART} width={PHONE_WIDTH} />,
    );
    expect(container.querySelector('.life:not(.acc, .grey)')).toBeTruthy();
    expect(container.querySelector('.life.acc')).toBeTruthy();
    expect(container.querySelector('.life.grey')).toBeTruthy();
    expect(container.querySelectorAll('.dot')).toHaveLength(1);
    expect(screen.getByText('NEW')).toBeTruthy();
  });
});
