import { cleanup, fireEvent, render } from '@testing-library/preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HOLD_TIME } from '../../services/gestures.js';
import { MenuContext, MenuHost } from '../menu_host.js';
import { FakePlatform } from '../testing/fake_platform.js';
import { HoldRing } from './hold_ring.jsx';

const FINGER = {
  pointerId: 1,
  pointerType: 'touch',
  isPrimary: true,
  button: 0,
  clientX: 120,
  clientY: 300,
};

/**
 * @returns {{ menu: MenuHost; platform: FakePlatform; ring: HTMLElement }}
 */
function renderRing() {
  const menu = new MenuHost(() => 0);
  const platform = new FakePlatform();
  const { container } = render(
    <MenuContext.Provider value={menu}>
      <HoldRing platform={platform} />
    </MenuContext.Provider>,
  );
  return {
    menu,
    platform,
    ring: /** @type {HTMLElement} */ (container.querySelector('.hold-ring')),
  };
}

describe('HoldRing', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('fills under the finger, then vibrates and opens the menu', () => {
    const { menu, platform, ring } = renderRing();
    fireEvent.pointerDown(document.body, FINGER);
    expect(ring.classList.contains('on')).toBe(true);
    expect([ring.style.left, ring.style.top]).toEqual(['120px', '300px']);
    vi.advanceTimersByTime(HOLD_TIME - 1);
    expect(menu.isOpen).toBe(false);
    vi.advanceTimersByTime(1);
    expect(menu.isOpen).toBe(true);
    expect(platform.calls).toEqual(['vibrate']);
  });

  it('goes away when the finger goes up early', () => {
    const { menu, ring } = renderRing();
    fireEvent.pointerDown(document.body, FINGER);
    fireEvent.pointerUp(document.body, FINGER);
    vi.advanceTimersByTime(HOLD_TIME);
    expect(ring.classList.contains('on')).toBe(false);
    expect(menu.isOpen).toBe(false);
  });
});
