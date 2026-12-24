// Reads src/app/themes.css and checks the contrast rules of the colour system
// in every theme, so an edit to a token cannot quietly break them. WCAG 2
// ratios: 4.5:1 for text, 3:1 for shapes and data marks.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LAYER_MAX } from '../model/svg_text.js';
import { SCHEMES as PICKER, REPLACED, readScheme } from '../model/schemes.js';

const css = readFileSync('src/app/themes.css', 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(
  ([, sel, body]) => ({
    selectors: sel.split(',').map((s) => s.trim()),
    decls: Object.fromEntries(
      [...body.matchAll(/(--[\w-]+|color-scheme)\s*:\s*([^;]+);/g)].map(
        ([, k, v]) => [k, v.trim()],
      ),
    ),
  }),
);

/**
 * Tokens set by blocks that list one of these selectors on their own.
 * @param {...string} selectors
 * @returns {Record<string, string>}
 */
function tokens(...selectors) {
  return Object.assign(
    {},
    ...blocks
      .filter((b) => b.selectors.some((s) => selectors.includes(s)))
      .map((b) => b.decls),
  );
}

/**
 * @param {string} h
 * @returns {number[]}
 */
function hex(h) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}
/**
 * @param {string} h
 * @returns {number}
 */
function lum(h) {
  const [r, g, b] = hex(h)
    .map((v) => v / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** @type {(a: string, b: string) => number} */
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/**
 * color-mix(in srgb, a p%, b)
 * @type {(a: string, b: string, p: number) => string}
 */
const mix = (a, b, p) =>
  '#' +
  hex(a)
    .map((v, i) =>
      Math.round(v * p + hex(b)[i] * (1 - p))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

// Every theme of the theme screen.
const SCHEMES = PICKER.map((s) => s.id);

it('theme.js applies every theme before the first paint', () => {
  const script = readFileSync('public/theme.js', 'utf8');
  const ok = script
    .match(/const schemes = \[([^\]]*)\]/)?.[1]
    .match(/'[\w-]+'/g)
    ?.map((s) => s.slice(1, -1));
  expect(ok?.slice().sort()).toEqual([...SCHEMES].sort());
});

it('every theme of the theme screen has its colours, and no colours are left over', () => {
  const inCss = [...css.matchAll(/\[data-scheme="([\w-]+)"\]/g)].map(
    (m) => m[1],
  );
  expect(inCss.sort()).toEqual([...SCHEMES].sort());
});

it('a saved theme that is gone moves to its replacement, in the app and before the first paint', () => {
  const script = readFileSync('public/theme.js', 'utf8');
  const early = Object.fromEntries(
    [
      ...(script.match(/const replaced = \{([^}]*)\}/)?.[1] ?? '').matchAll(
        /'?([\w-]+)'?: '([\w-]+)'/g,
      ),
    ].map((m) => [m[1], m[2]]),
  );
  expect(early).toEqual(REPLACED);
  for (const [from, to] of Object.entries(REPLACED)) {
    expect(SCHEMES).not.toContain(from);
    expect(SCHEMES).toContain(to);
    expect(readScheme(from)).toBe(to);
  }
});

for (const id of SCHEMES) {
  const sel = `[data-scheme="${id}"]`;
  const t = tokens(sel);

  describe(`theme ${id}`, () => {
    it('text colours reach 4.5:1 on the page and on cards', () => {
      for (const k of ['--ink', '--body', '--muted']) {
        expect(
          ratio(t[k], t['--paper']),
          `${k} on paper`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(ratio(t[k], t['--card']), `${k} on card`).toBeGreaterThanOrEqual(
          4.5,
        );
      }
      expect(
        ratio(t['--body'], t['--paper']),
        'body text on page',
      ).toBeGreaterThanOrEqual(7);
    });

    it('text on the deepest ring of a layers chart reaches 4.5:1', () => {
      expect(
        ratio(t['--ink'], mix(t['--acc'], t['--paper'], LAYER_MAX)),
      ).toBeGreaterThanOrEqual(4.5);
    });

    it('grey data marks reach 3:1', () => {
      expect(ratio(t['--mark'], t['--paper'])).toBeGreaterThanOrEqual(3);
    });

    it('text on accent and ink shapes reaches 4.5:1', () => {
      expect(ratio(t['--on-acc'], t['--ink-box'])).toBeGreaterThanOrEqual(4.5);
    });

    it('accent: shape 3:1, accent text 4.5:1 on page and tint, text on fill 4.5:1', () => {
      const fill = t['--acc'];
      const text = t['--acc-text'];
      const tint = mix(
        fill,
        t['--paper'],
        Number(t['--tint-mix'].replace('%', '')) / 100,
      );
      expect(ratio(fill, t['--paper']), 'shape on page').toBeGreaterThanOrEqual(
        3,
      );
      expect(
        ratio(text, t['--paper']),
        'accent text on page',
      ).toBeGreaterThanOrEqual(4.5);
      expect(ratio(text, tint), 'accent text on tint').toBeGreaterThanOrEqual(
        4.5,
      );
      expect(
        ratio(t['--body'], tint),
        'body text on tint',
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        ratio(t['--muted'], tint),
        'secondary text on tint',
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        ratio(t['--acc-fg'], t['--paper']),
        'large accent text on page',
      ).toBeGreaterThanOrEqual(3);
      expect(
        ratio(t['--on-acc'], fill),
        'text on accent fill',
      ).toBeGreaterThanOrEqual(4.5);
    });
  });
}
