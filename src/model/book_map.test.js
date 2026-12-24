import { describe, expect, it } from 'vitest';
import { chipShares } from './book_map.js';

/**
 * @param {...(number | undefined)} lengths
 * @returns {{ chapters: { length: number | undefined; }[]; }}
 */
function part(...lengths) {
  return { chapters: lengths.map((length) => ({ length })) };
}

describe('chipShares', () => {
  it('fits the longest part in one row when its chapters are wide enough', () => {
    expect(chipShares([part(10), part(20, 30, 50), part(10)])).toEqual([
      0.1, 0.2, 0.3, 0.5, 0.1,
    ]);
  });

  it('uses more rows for a long part, and keeps the proportions', () => {
    const shares =
      chipShares([
        part(...Array.from({ length: 20 }, (_, i) => (i % 2 ? 100 : 200))),
      ]) ?? [];
    expect(shares[0] / shares[1]).toBeCloseTo(2);
    expect(shares.reduce((a, b) => a + b)).toBeCloseTo(4);
  });

  it('never makes a chip wider than the row', () => {
    expect(
      Math.max(...(chipShares([part(1000, ...Array(30).fill(1))]) ?? [])),
    ).toBe(1);
  });

  it('gives no sizes when a chapter has no length', () => {
    expect(chipShares([part(10, undefined)])).toBeNull();
    expect(chipShares([])).toBeNull();
  });
});
