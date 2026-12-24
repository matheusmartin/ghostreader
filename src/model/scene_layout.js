// The layout of the scene chart ("who is where"): a storyline chart.
// app/charts/scene_chart.jsx draws it. The scenes go down the chart, in book
// order. Each person is one line; the lines of the people in a scene come
// together in a band, so you see who meets whom and how each person moves
// through the chapter. A line starts where the person enters the chapter (their
// name is above it) and ends with a dot where they leave. Main character (the
// first `focus` name): ink line; second focus person: accent line; the others
// grey. Dotted: there only at a distance. Faint: away for a scene. The key
// scene (the turning point) is the darker band. Wide (the PDF): the scene text
// is on the left of each band. Narrow (a phone): a number at each band, and the
// text on the next screens.

import { smartQuotes } from './text.js';
import { textWidth } from './svg_text.js';

/** @import { ScenesScreen } from './format.js' */

export const NAME_FS = 12;
const TAG_FS = 7.5;

/**
 * Width at and above which the scene text goes into the chart, next to its
 * band.
 */
const SCENE_TEXT_WIDTH = 560;

const SCENE_FS = 12;
export const SCENE_LH = 16;
const LABEL_STEP = 18;
export const BAND_H = 34;
/** Least space between two bands: room for a name. */
const NAME_GAP = 22;

/** @typedef {[text: string, cls: '' | 'ta' | 'tb']} Run */

/** @typedef {'in' | 'off' | 'gone'} LineState */

/**
 * @typedef {object} SceneRow
 * @property {number} y Top of the row (the first text line) and the centre line
 *     of its band.
 * @property {number} band
 * @property {Run[][]} lines
 * @property {boolean} key
 * @property {number} x0 Band: left and right edge.
 * @property {number} x1
 */

/**
 * @typedef {object} PersonLine
 * @property {string} name
 * @property {string} [tag]
 * @property {'ink' | 'acc' | 'grey'} role 'ink' (main character), 'acc' (second
 *     focus person) or 'grey'.
 * @property {{ x: number; y: number; state: LineState }[]} points
 * @property {{ x: number; y: number } | null} end The dot at the end of the
 *     line of a person who leaves before the last scene. Null: the person
 *     stays.
 * @property {{ x: number; y: number; w: number }} label
 */

/**
 * @typedef {object} SceneLayout
 * @property {number} width
 * @property {number} height
 * @property {boolean} text True: the scene text is in the chart. False: a
 *     number marks each band.
 * @property {number} textWidth
 * @property {SceneRow[]} rows
 * @property {PersonLine[]} people
 */

/**
 * {when} (accent, bold) and [where] (bold) as runs of one sentence.
 * @param {string} text
 * @returns {Run[]}
 */
export function styledRuns(text) {
  return smartQuotes(text)
    .split(/(\{[^{}]+\}|\[[^[\]]+\])/)
    .filter(Boolean)
    .map((m) =>
      m.startsWith('{') && m.endsWith('}')
        ? [m.slice(1, -1), 'ta']
        : m.startsWith('[') && m.endsWith(']')
          ? [m.slice(1, -1), 'tb']
          : [m, ''],
    );
}

/**
 * Wraps styled runs into lines no wider than `max`. Punctuation right after a
 * run stays with it.
 * @param {Run[]} runs
 * @param {number} max
 * @param {number} size
 * @returns {Run[][]}
 */
export function wrapRuns(runs, max, size) {
  /** @type {Run[][]} */
  const words = [];
  let space = true;
  for (const [txt, cls] of runs) {
    for (const part of txt.split(/( +)/)) {
      if (!part) continue;
      if (/^ +$/.test(part)) {
        space = true;
        continue;
      }
      if (!space && words.length) words[words.length - 1].push([part, cls]);
      else words.push([[part, cls]]);
      space = false;
    }
  }
  const sp = textWidth(' ', size);
  /** @type {Run[][][]} */
  const lines = [];
  /** @type {Run[][]} */
  let cur = [];
  let cw = 0;
  for (const wd of words) {
    const ww = wd.reduce((n, [t, c]) => n + textWidth(t, size, c !== ''), 0);
    if (cur.length && cw + sp + ww > max) {
      lines.push(cur);
      cur = [];
      cw = 0;
    }
    cw += (cur.length ? sp : 0) + ww;
    cur.push(wd);
  }
  if (cur.length) lines.push(cur);
  // Join the words of a line, merging pieces of the same style.
  return lines.map((line) => {
    /** @type {Run[]} */
    const out = [];
    line.forEach((wd, k) => {
      wd.forEach(([t, c], j) => {
        if (k && !j) {
          out[out.length - 1] = [
            out[out.length - 1][0] + ' ',
            out[out.length - 1][1],
          ];
        }
        const last = out[out.length - 1];
        if (last && last[1] === c) out[out.length - 1] = [last[0] + t, c];
        else out.push([t, c]);
      });
    });
    return out;
  });
}

/**
 * The width of the tag after a name, with its space.
 * @param {string} [t]
 * @returns {number}
 */
export function tagW(t) {
  return t ? textWidth(t.toUpperCase(), TAG_FS, true) + 14 : 0;
}

/**
 * The storyline layout, without the DOM (so it can be tested).
 * @param {ScenesScreen} c
 * @param {number} width
 * @param {boolean} [withText] Default: true from SCENE_TEXT_WIDTH up.
 * @returns {SceneLayout}
 */
export function sceneLayout(c, width, withText = width >= SCENE_TEXT_WIDTH) {
  const W = width;
  const names = c.people.map((p) => p.name);
  const focus = c.focus ?? names.slice(0, 2);
  const n = names.length;
  // Text column (wide) or number column (narrow), then the area of the lines.
  const TW = withText ? Math.round(W * 0.47) : 0;
  const X0 = withText ? Math.round(W * 0.53) : 46;
  const X1 = W - 14;
  const GAP = withText ? 19 : Math.min(19, (X1 - X0) / Math.max(n, 1));
  const LX0 = withText ? TW + 10 : 30;
  const step = Math.min((X1 - X0) / Math.max(n - 1, 1), 72);
  const left = (X0 + X1) / 2 - (step * (n - 1)) / 2;
  const homes = new Map(names.map((nm, i) => [nm, left + i * step]));
  /**
   * The column of a person: each name of the chart has one.
   * @type {(name: string) => number}
   */
  const home = (nm) => homes.get(nm) ?? left;
  /** @type {(name: string, scene: number) => LineState} */
  const where = (nm, j) => {
    const sc = c.scenes[j];
    return sc.with.includes(nm) ? 'in' : sc.off?.includes(nm) ? 'off' : 'gone';
  };
  /** @type {(name: string, tag?: string) => number} */
  const labelW = (nm, tag) => textWidth(nm, NAME_FS, true) + tagW(tag);
  /** @type {(name: string, w: number) => number} */
  const labelX = (nm, w) =>
    Math.min(Math.max(home(nm), LX0 + w / 2), W - 2 - w / 2);

  // Room above the first scene for the names of the people who start there
  // (staggered when close).
  /** @type {{ x: number; w: number; k: number }[]} */
  const lv = [];
  for (const p of c.people) {
    if (where(p.name, 0) === 'gone') continue;
    const w = labelW(p.name, p.tag);
    const x = labelX(p.name, w);
    let k = 0;
    while (
      lv.some(
        (o) =>
          o.k === k &&
          !(x - w / 2 > o.x + o.w / 2 + 4 || x + w / 2 < o.x - o.w / 2 - 4),
      )
    ) {
      k++;
    }
    lv.push({ x, w, k });
  }
  const lift = LABEL_STEP * Math.max(0, ...lv.map((o) => o.k));

  // Lay out the rows, the lines and the names. When the names of the people who
  // enter at a scene do not fit in the space above it, give that space one more
  // line and lay out again.
  const extra = c.scenes.map(() => 0);
  for (let round = 0; ; round++) {
    // Rows: one paragraph per scene (wide) or one band (narrow).
    /** @type {SceneRow[]} */
    const rows = [];
    let y = 38 + lift;
    const rowGap = withText ? NAME_GAP : 30;
    c.scenes.forEach((sc, j) => {
      y += extra[j];
      const lines = withText ? wrapRuns(styledRuns(sc.text), TW, SCENE_FS) : [];
      // A band is 34 high; the rows keep at least NAME_GAP between bands, for
      // the names of people who enter there.
      const h = withText ? Math.max(SCENE_LH * lines.length, BAND_H) : 26;
      rows.push({ y, band: y + h / 2 - 1, lines, key: !!sc.key, x0: 0, x1: 0 });
      y += h + rowGap;
    });
    const H = y - rowGap + (withText ? 10 : 22);

    // Where each person sits in each scene: the people of a scene close
    // together, in lane order.
    const pos = c.scenes.map((_, j) => {
      const here = names.filter((nm) => where(nm, j) !== 'gone');
      const mid =
        here.reduce((t, nm) => t + home(nm), 0) / Math.max(here.length, 1);
      const half = ((here.length - 1) * GAP) / 2;
      const cx = Math.max(X0 + half, Math.min(X1 - half, mid));
      const at = new Map(
        here.map((nm, k) => [nm, cx + (k - (here.length - 1) / 2) * GAP]),
      );
      rows[j].x0 = cx - half - 15;
      rows[j].x1 = cx + half + 15;
      return at;
    });

    // Lines first, then the names (a name keeps clear of the bands, the other
    // names and the lines).
    /** @type {PersonLine[]} */
    const people = [];
    /** @type {number[]} */
    const firsts = [];
    for (const p of c.people) {
      const nm = p.name;
      const idx = c.scenes.map((_, j) => j).filter((j) => pos[j].has(nm));
      if (!idx.length) continue;
      const f = idx[0];
      const l = idx[idx.length - 1];
      const role =
        nm === focus[0] ? 'ink' : focus.slice(1).includes(nm) ? 'acc' : 'grey';
      // A person who enters later starts in the space between the band before
      // and their own band.
      const y0 = f === 0 ? 24 + lift : (rows[f - 1].band + rows[f].band) / 2;
      /** @type {PersonLine['points']} */
      const points = [{ x: home(nm), y: y0, state: 'in' }];
      for (let j = f; j <= l; j++) {
        const st = where(nm, j);
        const x = (st === 'gone' ? undefined : pos[j].get(nm)) ?? home(nm);
        // In one scene between two absences: both parts of the line are faint,
        // so a part as high as the band shows that the person is there.
        const alone =
          st !== 'gone' &&
          j > f &&
          j < l &&
          where(nm, j - 1) === 'gone' &&
          where(nm, j + 1) === 'gone';
        for (const dy of alone ? [-BAND_H / 2, BAND_H / 2] : [0]) {
          points.push({ x, y: rows[j].band + dy, state: st });
        }
      }
      const leaves = l < c.scenes.length - 1;
      const yEnd = leaves ? rows[l].band + BAND_H : H - 2;
      points.push({ x: home(nm), y: yEnd, state: 'in' });
      people.push({
        name: nm,
        tag: p.tag,
        role,
        points,
        end: leaves ? { x: home(nm), y: yEnd } : null,
        label: { x: 0, y: 0, w: labelW(nm, p.tag) },
      });
      firsts.push(f);
    }

    /** @type {PersonLine['label'][]} */
    const placed = [];
    /**
     * @param {LabelBox} b
     * @returns {boolean}
     */
    const touchesName = (b) => placed.some((o) => overlap(b, labelBox(o), 4));
    // People in the first scene: names above the chart, moved up when they
    // would touch another name.
    people.forEach((p, i) => {
      if (firsts[i] !== 0) return;
      const w = p.label.w;
      const x = labelX(p.name, w);
      let y = p.points[0].y - 8;
      while (touchesName(labelBox({ x, y, w }))) {
        y -= LABEL_STEP;
      }
      p.label = { x, y, w };
      placed.push(p.label);
    });
    // People who enter later: the best place near the start of the line. Never
    // on a band or another name; as few lines crossed as possible.
    const bands = rows.map((r) => ({
      x0: r.x0,
      y0: r.band - BAND_H / 2,
      x1: r.x1,
      y1: r.band + BAND_H / 2,
    }));
    const samples = people.map((p) => lineSamples(p.points));
    /** @type {(x: number, w: number) => number} */
    const fit = (x, w) => Math.min(Math.max(x, LX0 + w / 2), W - 2 - w / 2);
    /** @type {Set<number>} */
    const crowded = new Set();
    people.forEach((p, i) => {
      if (firsts[i] === 0) return;
      const { x: sx, y: sy } = p.points[0];
      const w = p.label.w;
      const mid = sy + 4;
      // Next to the start, right or left, then further along the space between
      // the bands.
      const tries = [];
      // Baselines that keep the name inside the space between the bands.
      const f = firsts[i];
      const ys = [];
      for (
        let ly = rows[f - 1].band + BAND_H / 2 + 12;
        ly <= rows[f].band - BAND_H / 2 - 5;
        ly += 4
      ) {
        ys.push(ly);
      }
      for (const dx of [0, 24, 48, 72, 96]) {
        for (const ly of ys) {
          tries.push(
            { x: fit(sx + 7 + dx + w / 2, w), y: ly, w },
            { x: fit(sx - 7 - dx - w / 2, w), y: ly, w },
          );
        }
      }
      /**
       * @param {PersonLine['label']} t
       * @returns {{ n: number; crossed: number; }}
       */
      const score = (t) => {
        const b = labelBox(t);
        // Far from the start of the line is worse.
        let n = Math.abs(t.x - sx) * 0.02 + Math.abs(t.y - mid) * 0.05;
        if (bands.some((band) => overlap(b, band, 2))) n += 1000;
        if (touchesName(b)) n += 1000;
        let crossed = 0;
        samples.forEach((pts, j) => {
          if (j !== i) {
            crossed += pts.filter(
              ([x, y]) =>
                x > b.x0 - 1 && x < b.x1 + 1 && y > b.y0 - 1 && y < b.y1 + 1,
            ).length;
          }
        });
        return { n: n + 5 * crossed, crossed };
      };
      const best = tries
        .map((t) => ({ t, ...score(t) }))
        .sort((a, b) => a.n - b.n)[0];
      p.label = best.t;
      placed.push(best.t);
      // On a band or another name: more room. Across lines: more room too, but
      // at most two lines.
      if (best.n >= 1000 || (best.crossed >= 3 && extra[f] < 2 * LABEL_STEP)) {
        crowded.add(f);
      }
    });
    if (!crowded.size || round >= 8) {
      return {
        width: W,
        height: H,
        text: withText,
        textWidth: TW,
        rows,
        people,
      };
    }
    for (const f of crowded) {
      extra[f] += LABEL_STEP;
    }
  }
}

/**
 * @typedef {object} LabelBox
 * @property {number} x0
 * @property {number} y0
 * @property {number} x1
 * @property {number} y1
 */

/**
 * The box of a name: `x` is its centre, `y` its baseline.
 * @param {{ x: number; y: number; w: number }} l
 * @returns {LabelBox}
 */
export function labelBox(l) {
  return { x0: l.x - l.w / 2, y0: l.y - 10, x1: l.x + l.w / 2, y1: l.y + 3 };
}

/** @type {(a: LabelBox, b: LabelBox, pad: number) => boolean} */
const overlap = (a, b, pad) =>
  !(
    a.x1 + pad <= b.x0 ||
    b.x1 + pad <= a.x0 ||
    a.y1 + pad <= b.y0 ||
    b.y1 + pad <= a.y0
  );

/**
 * Points along a person's line: each part is the curve the chart draws
 * (app/charts/scene_chart.jsx).
 * @param {PersonLine['points']} points
 * @returns {[x: number, y: number][]}
 */
function lineSamples(points) {
  /** @type {[x: number, y: number][]} */
  const out = [];
  points.slice(1).forEach((b, i) => {
    const a = points[i];
    const m = (a.y + b.y) / 2;
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const u = 1 - t;
      const x =
        u * u * u * a.x +
        3 * u * u * t * a.x +
        3 * u * t * t * b.x +
        t * t * t * b.x;
      const y =
        u * u * u * a.y +
        3 * u * u * t * m +
        3 * u * t * t * m +
        t * t * t * b.y;
      out.push([x, y]);
    }
  });
  return out;
}
