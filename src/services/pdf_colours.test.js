// The colours of a downloaded PDF (src/services/pdf_colours.js).

import { readFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import {
  hexColour,
  parseColour,
  recolour,
  recolourPdf,
  SOURCE_ACC_FG,
  TOKENS,
} from './pdf_colours.js';

/** @import { ColourMap, Rgb } from './pdf_colours.js' */

/**
 * @param {string} name
 * @returns {string}
 */
function read(name) {
  return readFileSync(
    new URL(`../app/${name}.css`, import.meta.url),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '');
}
const paperBlock =
  /\[data-scheme="paper"\]\s*\{([^}]*)\}/.exec(read('themes'))?.[1] ?? '';
const paper = Object.fromEntries(
  [...paperBlock.matchAll(/--([\w-]+):\s*(#\w{6})/g)].map(([, k, v]) => [
    k,
    hexColour(v),
  ]),
);

/** @type {(a: Rgb, b: Rgb, share: number) => Rgb} */
const mix = (a, b, share) =>
  /** @type {Rgb} */ (a.map((v, i) => v * share + b[i] * (1 - share)));
/** @type {Record<string, Rgb>} */
const source = {
  ...paper,
  'acc-fg': hexColour(SOURCE_ACC_FG),
  tint: mix(
    paper.acc,
    paper.paper,
    Number(/--tint-mix:\s*(\d+)%/.exec(paperBlock)?.[1]) / 100,
  ),
  sea: mix(paper.acc, paper.card, 0.05),
};

it('TOKENS has every colour token of the themes', () => {
  const computed = [...read('tokens').matchAll(/--([\w-]+):\s*color-mix/g)].map(
    (m) => m[1],
  );
  expect([...TOKENS].sort()).toEqual(
    [...Object.keys(paper), ...computed].sort(),
  );
});

it('every token has its own colour in the built PDF', () => {
  for (const a of TOKENS) {
    for (const b of TOKENS) {
      if (a >= b) continue;
      const apart = Math.max(
        ...source[a].map((v, i) => Math.abs(v - source[b][i]) * 255),
      );
      expect(apart, `${a} and ${b}`).toBeGreaterThan(1.3);
    }
  }
});

it('reads computed colours', () => {
  expect(parseColour('rgb(255, 0, 51)')).toEqual([1, 0, 0.2]);
  expect(parseColour('color(srgb 0.9425 0.88 0.5)')).toEqual([
    0.9425, 0.88, 0.5,
  ]);
});

/** @type {ColourMap} */
const map = [{ from: hexColour('#b5432b'), to: [0, 0.5, 1] }];

it('changes fills and lines of a known colour, and nothing else', () => {
  expect(
    recolour(
      '.7098 .2627 .1686 RG .7098 .2627 .1686 rg\n1 1 1 rg\n5 .7098 .2627 re',
      map,
    ),
  ).toBe('0 0.5 1 RG 0 0.5 1 rg\n1 1 1 rg\n5 .7098 .2627 re');
});

describe('recolourPdf', () => {
  /**
   * @param {string[]} streams
   * @returns {Buffer<ArrayBuffer>}
   */
  const pdf = (streams) => {
    let out = '%PDF-1.4\n';
    const offsets = streams.map((s) => {
      const at = out.length;
      const data = deflateSync(Buffer.from(s, 'latin1')).toString('latin1');
      out += `${streams.indexOf(s) + 1} 0 obj\n<</Filter /FlateDecode\n/Length ${data.length}>> stream\n${data}\nendstream\nendobj\n`;
      return at;
    });
    const table = out.length;
    out += `xref\n0 ${streams.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
    return Buffer.from(
      `${out}trailer\n<</Size ${streams.length + 1}>>\nstartxref\n${table}\n%%EOF\n`,
      'latin1',
    );
  };

  it('changes the streams and keeps the offsets correct', async () => {
    const other = Array.from({ length: 256 }, (_, i) =>
      String.fromCharCode(i),
    ).join('');
    const blob = await recolourPdf(
      new Uint8Array(pdf(['.7098 .2627 .1686 rg\n0 0 9 9 re\nf', other])),
      map,
    );
    const out = Buffer.from(await blob.arrayBuffer()).toString('latin1');
    const table = Number(/startxref\n(\d+)/.exec(out)?.[1]);
    expect(out.slice(table, table + 4)).toBe('xref');
    const streams = [...out.slice(table).matchAll(/(\d{10}) 00000 n/g)].map(
      ([, at], i) => {
        const object = out.slice(Number(at));
        const [start, n, length] =
          /^(\d+) 0 obj\n<<[^>]*\/Length (\d+)>> stream\n/.exec(object) ?? [];
        expect(Number(n)).toBe(i + 1);
        return inflateSync(
          Buffer.from(
            object.substr((start ?? '').length, Number(length)),
            'latin1',
          ),
        ).toString('latin1');
      },
    );
    expect(streams).toEqual(['0 0.5 1 rg\n0 0 9 9 re\nf', other]);
  });

  it('refuses a file that is not a PDF', async () => {
    await expect(
      recolourPdf(new TextEncoder().encode('<!doctype html>'), map),
    ).rejects.toThrow();
  });
});
