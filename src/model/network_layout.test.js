import { describe, expect, it } from 'vitest';
import { linkEnd } from './network_layout.js';

describe('network chart: where a link leaves a node', () => {
  const pill = { x: 100, y: 100, w: 80, h: 24 };
  const noted = { ...pill, note: 'Longbourn' };

  it('ends below the note when the link goes down through it', () => {
    expect(linkEnd(pill, 100, 300)).toEqual([100, 112]);
    const [x, y] = linkEnd(noted, 100, 300);
    expect(x).toBe(100);
    expect(y).toBeGreaterThanOrEqual(124);
  });

  it('ends at the pill when the link does not meet the note', () => {
    for (const [x, y] of [
      [100, -100],
      [300, 100],
      [300, 110],
    ]) {
      expect(linkEnd(noted, x, y)).toEqual(linkEnd(pill, x, y));
    }
  });

  it('never stops inside the note, in any direction', () => {
    for (let a = 0; a < 360; a++) {
      const [x, y] = linkEnd(
        noted,
        100 + 300 * Math.cos((a * Math.PI) / 180),
        100 + 300 * Math.sin((a * Math.PI) / 180),
      );
      expect(Math.abs(x - 100) < 22 && y > 112 && y < 124, `${a}°`).toBe(false);
    }
  });
});
