import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, expect, it, vi } from 'vitest';
import { MenuTile } from './menu_tile.jsx';

afterEach(cleanup);

it('is a button with an icon and a label', () => {
  const onClick = vi.fn();
  render(
    <MenuTile
      icon="theme"
      label="Theme"
      onClick={onClick}
      class="menu-theme"
    />,
  );
  const tile = screen.getByRole('button', { name: 'Theme' });
  fireEvent.click(tile);
  expect(onClick).toHaveBeenCalledOnce();
  expect(tile.className).toBe('menu-tile menu-theme');
  expect(tile.querySelector('svg')).toBeTruthy();
});
