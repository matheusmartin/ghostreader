// Changes the colours of a built PDF to those of a theme, in the browser.
// Building a PDF for every theme would make thousands of files, so each book
// has one, in Paper's colours.
//
// Chromium writes each colour in a PDF as "r g b rg" (fill) or "r g b RG"
// (line), in compressed streams. Here each stream is opened, Paper's colours
// are replaced by the theme's, and the file's table of offsets is written
// again. This works only while every token has its own colour in the built PDF:
// src/services/pdf_colours.test.js checks that.

/** Every colour token that a page can use (app/tokens.css). */
export const TOKENS = [
  'paper',
  'card',
  'ink',
  'body',
  'muted',
  'faint',
  'line',
  'hair',
  'neg',
  'neg-line',
  'mark',
  'ink-box',
  'on-acc',
  'acc',
  'acc-text',
  'acc-fg',
  'tint',
  'sea',
];

/**
 * In Paper, --acc-fg is the same colour as --acc, but not in every theme. In
 * the built PDF it differs by an amount that nobody sees, so that the two can
 * be told apart.
 */
export const SOURCE_ACC_FG = '#b7452b';

/** @typedef {[number, number, number]} Rgb Red, green and blue, each 0 to 1. */
/** @typedef {{ from: Rgb; to: Rgb }[]} ColourMap */

/**
 * A computed CSS colour: "rgb(181, 67, 43)" or, from color-mix(), "color(srgb
 * 0.94 0.88 0.87)".
 * @param {string} css
 * @returns {Rgb}
 */
export function parseColour(css) {
  const numbers = (
    css.replace(/^color\(srgb/, '').match(/-?[\d.]+(?:e-?\d+)?/g) ?? []
  )
    .slice(0, 3)
    .map(Number);
  if (numbers.length < 3) throw new Error(`not a colour: ${css}`);
  return /** @type {Rgb} */ (
    css.startsWith('color(') ? numbers : numbers.map((n) => n / 255)
  );
}

/**
 * Paper's colours, as the PDF has them, and those of another theme.
 * @param {string} scheme
 * @returns {ColourMap}
 */
export function colourMap(scheme) {
  /** @type {(id: string) => Rgb[]} */
  const read = (id) => {
    const el = document.createElement('span');
    el.dataset.scheme = id;
    el.hidden = true;
    document.body.append(el);
    const colours = TOKENS.map((t) => {
      el.style.color = `var(--${t})`;
      return parseColour(getComputedStyle(el).color);
    });
    el.remove();
    return colours;
  };
  const from = read('paper');
  from[TOKENS.indexOf('acc-fg')] = hexColour(SOURCE_ACC_FG);
  const to = read(scheme);
  return from.map((c, i) => ({ from: c, to: to[i] }));
}

/**
 * @param {string} hex "#b5432b"
 * @returns {Rgb}
 */
export function hexColour(hex) {
  /**
   * @param {number} i The place of the first of the 2 digits.
   * @returns {number}
   */
  const part = (i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255;
  return [part(1), part(3), part(5)];
}

/**
 * How far a colour in the PDF may be from a token's colour: it is rounded to
 * four digits.
 */
const NEAR = 0.6 / 255;
const COLOUR = /(?<![\d.])([\d.]+) ([\d.]+) ([\d.]+) (rg|RG)\b/g;

/**
 * @param {string} content The drawing commands of a page.
 * @param {ColourMap} map
 * @returns {string}
 */
export function recolour(content, map) {
  return content.replace(COLOUR, (all, r, g, b, op) => {
    const c = [r, g, b].map(Number);
    const hit = map.find(({ from }) =>
      from.every((v, i) => Math.abs(v - c[i]) <= NEAR),
    );
    return hit
      ? `${hit.to.map((v) => Number(v.toFixed(4))).join(' ')} ${op}`
      : all;
  });
}

/**
 * @param {Uint8Array} file A PDF made by scripts/build-pdfs.js.
 * @param {ColourMap} map
 * @returns {Promise<Blob>}
 */
export async function recolourPdf(file, map) {
  const tail = text(file.subarray(-64));
  const table = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(tail)?.[1] ?? NaN);
  const end = text(file.subarray(table));
  const head = /^xref\s+0 (\d+)\s+/.exec(end);
  if (!head) throw new Error('not a PDF of this app');
  const count = Number(head[1]);
  // Each entry has 20 characters: offset, generation, and n (in use) or f
  // (free).
  const entries = Array.from({ length: count }, (_, i) =>
    end.substr(head[0].length + i * 20, 20),
  );
  const trailer = end
    .slice(head[0].length + count * 20)
    .replace(/startxref[\s\S]*$/, '');

  const objects = entries
    .map((e, n) => ({ n, at: Number(e.slice(0, 10)), used: e[17] === 'n' }))
    .filter((o) => o.used)
    .sort((a, b) => a.at - b.at);
  if (!objects.length) throw new Error('the PDF has no objects');

  const parts = [file.subarray(0, objects[0].at)];
  let at = objects[0].at;
  for (const [i, o] of objects.entries()) {
    const part = await recolourObject(
      file.subarray(o.at, objects[i + 1]?.at ?? table),
      map,
    );
    entries[o.n] = `${String(at).padStart(10, '0')}${entries[o.n].slice(10)}`;
    parts.push(part);
    at += part.length;
  }
  parts.push(
    bytes(`${head[0]}${entries.join('')}${trailer}startxref\n${at}\n%%EOF\n`),
  );
  return new Blob(/** @type {BlobPart[]} */ (parts), {
    type: 'application/pdf',
  });
}

/**
 * One object of the file. Only a stream with colours changes.
 * @param {Uint8Array} object
 * @param {ColourMap} map
 * @returns {Promise<Uint8Array>}
 */
async function recolourObject(object, map) {
  const start = /^[\s\S]*?>>\s*stream\r?\n/.exec(
    text(object.subarray(0, 4096)),
  )?.[0];
  const length = Number(
    /\/Length (\d+)(?! \d+ R)/.exec(start ?? '')?.[1] ?? NaN,
  );
  if (!start || Number.isNaN(length)) return object;
  const packed = start.includes('/FlateDecode');
  if (!packed && start.includes('/Filter')) return object;

  const data = object.subarray(start.length, start.length + length);
  const before = text(
    packed ? await pipe(data, new DecompressionStream('deflate')) : data,
  );
  const after = recolour(before, map);
  if (after === before) return object;
  const out = packed
    ? await pipe(bytes(after), new CompressionStream('deflate'))
    : bytes(after);
  return join(
    bytes(start.replace(/\/Length \d+/, `/Length ${out.length}`)),
    out,
    object.subarray(start.length + length),
  );
}

/**
 * @param {Uint8Array} data
 * @param {CompressionStream | DecompressionStream} through
 * @returns {Promise<Uint8Array>}
 */
async function pipe(data, through) {
  return new Uint8Array(
    await new Response(
      new Blob([/** @type {BlobPart} */ (data)]).stream().pipeThrough(through),
    ).arrayBuffer(),
  );
}

/**
 * One character for each byte, and back. (TextDecoder's "latin1" changes some
 * bytes.)
 * @param {Uint8Array} data
 * @returns {string}
 */
function text(data) {
  let out = '';
  for (let i = 0; i < data.length; i += 8192) {
    out += String.fromCharCode(...data.subarray(i, i + 8192));
  }
  return out;
}
/**
 * @param {string} s
 * @returns {Uint8Array<ArrayBuffer>}
 */
function bytes(s) {
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

/**
 * @param {...Uint8Array} arrays
 * @returns {Uint8Array}
 */
function join(...arrays) {
  const out = new Uint8Array(arrays.reduce((n, a) => n + a.length, 0));
  let at = 0;
  for (const a of arrays) {
    out.set(a, at);
    at += a.length;
  }
  return out;
}
