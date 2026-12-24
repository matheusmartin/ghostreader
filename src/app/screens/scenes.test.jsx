import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Scenes } from './scenes.jsx';

/** @import { ScenesScreen } from '../../model/format.js' */

/** @type {ScenesScreen} */
const SCREEN = {
  type: 'scenes',
  people: [{ name: 'Henry' }, { name: 'Mona' }],
  scenes: [
    { text: '{At noon} they meet in [the bar].', with: ['Henry', 'Mona'] },
  ],
};

afterEach(cleanup);

it('has the scene chart, with a label and what the marks mean', () => {
  const { rerender } = render(<Scenes screen={SCREEN} width={340} />);
  expect(screen.getByRole('heading', { name: 'Who is where' })).toBeTruthy();
  expect(
    screen.getByRole('img', { name: /Scene 1: Henry, Mona/ }),
  ).toBeTruthy();
  expect(screen.getByText(/Lines meet when people share a scene/)).toBeTruthy();
  rerender(
    <Scenes
      screen={{ ...SCREEN, label: 'The night' }}
      width={640}
      labelAs="span"
    />,
  );
  expect(screen.queryByRole('heading')).toBeNull();
  expect(screen.getByText('The night')).toBeTruthy();
});
