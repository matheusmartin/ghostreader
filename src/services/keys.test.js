import { describe, expect, it } from 'vitest';
import { moveForKey } from './keys.js';

describe('keys', () => {
  /**
   * @type {(key: string, shiftKey?: boolean) => ReturnType<typeof moveForKey>}
   */
  const k = (key, shiftKey = false) =>
    moveForKey(
      /** @type {KeyboardEvent} */ ({
        key,
        shiftKey,
        altKey: false,
        ctrlKey: false,
        metaKey: false,
      }),
    );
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
