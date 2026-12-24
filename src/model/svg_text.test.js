import { describe, expect, it } from 'vitest';
import { clamp, inside, outOf, overlaps, textWidth, wrap } from './svg_text.js';

const BOX = { x: 10, y: 10, w: 20, h: 10 };

describe('text widths', () => {
  it('grow with the size, the weight and the letters', () => {
    expect(textWidth('Rome', 20)).toBeCloseTo(2 * textWidth('Rome', 10));
    expect(textWidth('Rome', 10, true)).toBeGreaterThan(textWidth('Rome', 10));
    expect(textWidth('WWW', 10)).toBeGreaterThan(textWidth('iii', 10));
    expect(textWidth('', 10)).toBe(0);
  });
});

describe('wrap', () => {
  it('makes lines that are not wider than the limit, with all the words', () => {
    const text =
      'The history of information networks from the stone age to now';
    const lines = wrap(text, 100, 11);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(textWidth(line, 11)).toBeLessThanOrEqual(100);
    }
    expect(lines.join(' ')).toBe(text);
  });

  it('gives a word that is too long its own line', () => {
    expect(wrap('An incomprehensibility here', 30, 11)).toEqual([
      'An',
      'incomprehensibility',
      'here',
    ]);
    expect(wrap('  ', 30, 11)).toEqual([]);
  });
});

describe('boxes', () => {
  it('overlap when they share a part, not when they only touch', () => {
    expect(overlaps(BOX, { x: 25, y: 15, w: 20, h: 10 })).toBe(true);
    const next = { x: 30, y: 10, w: 5, h: 10 };
    expect(overlaps(BOX, next)).toBe(false);
    expect(overlaps(BOX, next, 2)).toBe(true);
  });

  it('know their points and the drawing', () => {
    expect(inside(BOX, 15, 15)).toBe(true);
    expect(inside(BOX, 10, 15)).toBe(false);
    expect(outOf(BOX, 30, 20)).toBe(false);
    expect(outOf(BOX, 29, 20)).toBe(true);
  });
});

it('keeps a number between two limits', () => {
  expect([clamp(-1, 0, 4), clamp(2, 0, 4), clamp(9, 0, 4)]).toEqual([0, 2, 4]);
});
