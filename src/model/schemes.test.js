import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readScheme, resolveScheme } from './schemes.js';

/** @import { SchemeChoice } from './schemes.js' */

describe('theme', () => {
  /**
   * @type {[saved: string | null, choice: SchemeChoice, light: string, dark:
   *     string][]}
   */
  const choices = [
    // saved, the choice, the theme in light mode, in dark mode
    [null, 'auto', 'paper', 'dusk'],
    ['auto', 'auto', 'paper', 'dusk'],
    ['no-such-theme', 'auto', 'paper', 'dusk'],
    ['nord', 'nord', 'nord', 'nord'],
    ['paper', 'paper', 'paper', 'paper'],
    ['zenburnesque', 'dashboard', 'dashboard', 'dashboard'],
    // a day and night pair, no longer offered
    ['matcha dracula', 'matcha', 'matcha', 'matcha'],
  ];

  it('uses the picked theme always, and Paper or Dusk before a pick', () => {
    for (const [saved, choice, light, dark] of choices) {
      expect(readScheme(saved), String(saved)).toBe(choice);
      expect(resolveScheme(choice, false)).toBe(light);
      expect(resolveScheme(choice, true)).toBe(dark);
    }
  });

  it('theme.js applies the same theme before the first paint', () => {
    const script = readFileSync(
      new URL('../../public/theme.js', import.meta.url),
      'utf8',
    );
    for (const [saved, , light, night] of choices) {
      for (const dark of [false, true]) {
        /** @type {Record<string, string>} */
        const dataset = {};
        new Function('localStorage', 'matchMedia', 'document', script)(
          {
            getItem: (/** @type {string} */ k) =>
              k === 'ghostreader:scheme' ? saved : null,
          },
          () => ({ matches: dark }),
          { documentElement: { dataset } },
        );
        expect(dataset.scheme, `${saved}, ${dark ? 'dark' : 'light'}`).toBe(
          dark ? night : light,
        );
      }
    }
  });
});
