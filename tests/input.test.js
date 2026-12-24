import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  attachHold,
  COMMIT_DISTANCE,
  FLICK_VELOCITY,
  HOLD_TIME,
  lockAxis,
  shouldCommit,
  SLOP,
} from '../src/input/gestures.js';
import { moveForKey } from '../src/input/keys.js';
import { parseRoute, readHash } from '../src/router.js';
import { readScheme, resolveScheme } from '../src/lib/scheme.js';

describe('swipe classification', () => {
  it('waits for the finger to leave the slop circle, then locks the dominant axis', () => {
    expect(lockAxis(3, 4)).toBeNull();
    expect(lockAxis(-30, 8)).toBe('x');
    expect(lockAxis(5, -40)).toBe('y');
  });

  it('commits a long drag or a flick in the same direction, not a short slow one', () => {
    const size = 800;
    expect(shouldCommit(-size * COMMIT_DISTANCE, 0, size)).toBe(true);
    expect(shouldCommit(-40, -FLICK_VELOCITY - 0.1, size)).toBe(true);
    expect(shouldCommit(-40, 0.1, size)).toBe(false);
    // A flick back towards the start cancels the move.
    expect(shouldCommit(-100, FLICK_VELOCITY + 0.2, size)).toBe(false);
  });
});

describe('long press (the menu, on every screen)', () => {
  // attachHold listens on the window; here the window is a plain EventTarget.
  let win;
  let calls;
  let enabled;
  let detach;
  const pointer = (type, init = {}) => {
    const e = new Event(type, { cancelable: true });
    Object.assign(e, {
      pointerId: 1,
      pointerType: 'touch',
      button: 0,
      isPrimary: true,
      clientX: 100,
      clientY: 200,
      ...init,
    });
    win.dispatchEvent(e);
    return e;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    win = new EventTarget();
    vi.stubGlobal('addEventListener', win.addEventListener.bind(win));
    vi.stubGlobal('removeEventListener', win.removeEventListener.bind(win));
    vi.stubGlobal('Element', class {});
    calls = [];
    enabled = true;
    detach = attachHold({
      enabled: () => enabled,
      pressStart: () => calls.push('start'),
      pressEnd: () => calls.push('end'),
      longPress: () => calls.push('long'),
    });
  });

  afterEach(() => {
    detach();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('fires after HOLD_TIME when the finger stays still', () => {
    pointer('pointerdown');
    vi.advanceTimersByTime(HOLD_TIME - 1);
    expect(calls).toEqual(['start']);
    vi.advanceTimersByTime(1);
    expect(calls).toEqual(['start', 'end', 'long']);
  });

  it('does not fire when the finger moves, lifts, scrolls or is joined by a second finger', () => {
    pointer('pointerdown');
    pointer('pointermove', { clientX: 100 + SLOP });
    pointer('pointerdown');
    pointer('pointerup');
    pointer('pointerdown');
    win.dispatchEvent(new Event('scroll'));
    pointer('pointerdown');
    pointer('pointerdown', { pointerId: 2, isPrimary: false });
    vi.advanceTimersByTime(HOLD_TIME * 2);
    expect(calls).not.toContain('long');
  });

  it('does not start while the menu is open, or for the right mouse button', () => {
    enabled = false;
    pointer('pointerdown');
    enabled = true;
    pointer('pointerdown', { pointerType: 'mouse', button: 2 });
    vi.advanceTimersByTime(HOLD_TIME * 2);
    expect(calls).toEqual([]);
  });

  it('stops the browser menu for a touch, not for a mouse', () => {
    pointer('pointerdown');
    const touchMenu = new Event('contextmenu', { cancelable: true });
    win.dispatchEvent(touchMenu);
    expect(touchMenu.defaultPrevented).toBe(true);
    pointer('pointerup');
    pointer('pointerdown', { pointerType: 'mouse', button: 2 });
    const mouseMenu = new Event('contextmenu', { cancelable: true });
    win.dispatchEvent(mouseMenu);
    expect(mouseMenu.defaultPrevented).toBe(false);
  });

  it('ignores the click that the lifted finger makes after a long press', () => {
    pointer('pointerdown');
    vi.advanceTimersByTime(HOLD_TIME);
    pointer('pointerup');
    const click = new Event('click', { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    const next = new Event('click', { cancelable: true });
    win.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
  });
});

describe('keys', () => {
  const k = (key, shiftKey = false) => moveForKey({ key, shiftKey, altKey: false, ctrlKey: false, metaKey: false });
  it('maps arrows to screens (up/down) and chapters (left/right)', () => {
    expect(k('ArrowDown')).toBe('next');
    expect(k('ArrowUp')).toBe('prev');
    expect(k('ArrowRight')).toBe('nextChapter');
    expect(k('ArrowLeft')).toBe('prevChapter');
    expect(k(' ')).toBe('next');
    expect(k(' ', true)).toBe('prev');
    expect(k('x')).toBeNull();
  });

  it('opens the menu with Esc and Enter', () => {
    expect(k('Escape')).toBe('menu');
    expect(k('Enter')).toBe('menu');
  });
});

describe('routes', () => {
  it('parses library and reader addresses', () => {
    expect(parseRoute('')).toEqual({ name: 'library' });
    expect(parseRoute('#/')).toEqual({ name: 'library' });
    expect(parseRoute('#/read/nexus')).toEqual({ name: 'read', bookId: 'nexus', chapterId: undefined, n: undefined });
    expect(parseRoute('#/read/nexus/ch5/3')).toEqual({ name: 'read', bookId: 'nexus', chapterId: 'ch5', n: 2 });
    expect(parseRoute('#/read/nexus/ch5/0')).toMatchObject({ name: 'read', n: undefined });
  });

  it('writes addresses that parse back', () => {
    expect(parseRoute(readHash('nexus', 'ch5', 2))).toEqual({ name: 'read', bookId: 'nexus', chapterId: 'ch5', n: 2 });
  });
});

describe('theme', () => {
  const choices = [
    // saved, the choice, the theme in light mode, in dark mode
    [null, 'auto', 'paper', 'dusk'],
    ['auto', 'auto', 'paper', 'dusk'],
    ['no-such-theme', 'auto', 'paper', 'dusk'],
    ['nord', 'nord', 'nord', 'nord'],
    ['paper', 'paper', 'paper', 'paper'],
    ['zenburnesque', 'dashboard', 'dashboard', 'dashboard'],
    ['matcha dracula', 'matcha', 'matcha', 'matcha'], // a day and night pair, no longer offered
  ];

  it('uses the picked theme always, and Paper or Dusk before a pick', () => {
    for (const [saved, choice, light, dark] of choices) {
      expect(readScheme(saved), String(saved)).toBe(choice);
      expect(resolveScheme(choice, false)).toBe(light);
      expect(resolveScheme(choice, true)).toBe(dark);
    }
  });

  it('index.html applies the same theme before the first paint', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    for (const [saved, , light, night] of choices) {
      for (const dark of [false, true]) {
        let applied = '';
        new Function('localStorage', 'matchMedia', 'document', script)(
          { getItem: (k) => (k === 'ghostreader:scheme' ? saved : null) },
          () => ({ matches: dark }),
          {
            documentElement: {
              setAttribute: (_, v) => {
                applied = v;
              },
            },
          },
        );
        expect(applied, `${saved}, ${dark ? 'dark' : 'light'}`).toBe(dark ? night : light);
      }
    }
  });
});
