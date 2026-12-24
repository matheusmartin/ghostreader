import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCHEMES } from '../../model/schemes.js';
import { FakeTheme } from '../testing/fake_platform.js';
import { ThemeScreen } from './theme_screen.jsx';

/**
 * @param {string} name
 * @returns {HTMLElement} The card of a theme in the list.
 */
function card(name) {
  return /** @type {HTMLElement} */ (
    screen.getByText(name, { selector: '.ts-name' }).parentElement
  );
}

afterEach(cleanup);

describe('ThemeScreen', () => {
  it('shows every theme, with the focus on the one in use', () => {
    const { container } = render(
      <ThemeScreen theme={new FakeTheme()} onBack={() => {}} />,
    );
    expect(container.querySelectorAll('.ts-card')).toHaveLength(SCHEMES.length);
    expect(card('Paper').getAttribute('aria-current')).toBe('true');
    expect(document.activeElement).toBe(card('Paper'));
  });

  it('shows larger pages of a theme, and uses it', () => {
    const theme = new FakeTheme();
    render(<ThemeScreen theme={theme} onBack={() => {}} />);
    fireEvent.click(card('Nord'));
    expect(screen.getByRole('group', { name: 'Nord' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Use this theme' }));
    expect(theme.choice()).toBe('nord');
    expect(screen.queryByRole('group')).toBeNull();
    expect(document.activeElement).toBe(card('Nord'));
    fireEvent.click(card('Nord'));
    expect(screen.getByText('In use')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Use this theme' })).toBeNull();
  });

  it('goes one step back with each Escape, and keeps the keys from the menu', () => {
    const onBack = vi.fn();
    const below = vi.fn();
    addEventListener('keydown', below);
    render(<ThemeScreen theme={new FakeTheme()} onBack={onBack} />);
    fireEvent.click(card('Nord'));
    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape' });
    expect(screen.queryByRole('group')).toBeNull();
    expect(onBack).not.toHaveBeenCalled();
    fireEvent.keyDown(card('Nord'), { key: 'Escape' });
    expect(onBack).toHaveBeenCalledOnce();
    expect(below).not.toHaveBeenCalled();
    removeEventListener('keydown', below);
  });
});
