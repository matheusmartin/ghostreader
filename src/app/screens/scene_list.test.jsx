import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { SceneList } from './scene_list.jsx';

afterEach(cleanup);

it('shows the scenes of its part of the chapter, with the numbers of the chart', () => {
  render(
    <SceneList
      screen={{
        type: 'scene-list',
        source: {
          type: 'scenes',
          people: [{ name: 'Henry' }],
          scenes: [
            { text: 'One.', with: ['Henry'] },
            { text: '{At night} two.', with: ['Henry'], key: true },
            { text: 'Three.', with: ['Henry'] },
          ],
        },
        from: 1,
        to: 3,
      }}
    />,
  );
  const items = screen.getAllByRole('listitem');
  expect(items.map((item) => item.textContent)).toEqual([
    '2At night two.',
    '3Three.',
  ]);
  expect(items.map((item) => item.className)).toEqual([
    'scene key-scene',
    'scene',
  ]);
  expect(screen.getByRole('list').getAttribute('start')).toBe('2');
});
