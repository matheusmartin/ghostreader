// Checks a chart screen of a book file against the format in format.js.

import { CHART_KINDS } from './format.js';
import { isText } from './field_checks.js';

/** @import { FieldChecks, Raw } from './field_checks.js' */

/**
 * The check of each kind of chart.
 * @type {Record<string, (checks: FieldChecks, s: Raw, p: string) => void>}
 */
const CHECKS = {
  bars: checkBars,
  compare: checkCompare,
  flow: checkFlow,
  timeline: checkTimeline,
  network: checkNetwork,
  threads: checkThreads,
  cycle: checkCycle,
  matrix: checkMatrix,
  branches: checkBranches,
  layers: checkLayers,
  mindmap: checkMindmap,
  xy: checkXy,
};

/**
 * @param {FieldChecks} checks
 * @param {Raw} s The chart screen.
 * @param {string} p Its path in the file.
 */
export function checkChart(checks, s, p) {
  if (!CHART_KINDS.includes(s.chart)) {
    checks.error(p, `"chart" must be one of ${CHART_KINDS.join(', ')}`);
    return;
  }
  const check = CHECKS[s.chart];
  if (!check) throw new Error(`No format check for chart "${s.chart}"`);
  check(checks, s, p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkBars(checks, s, p) {
  checks.objects(s, 'data', p, (d, dp) => {
    checks.text(d, 'label', dp);
    checks.flag(d, 'focus', dp);
    if (
      typeof d.value !== 'number' ||
      !Number.isFinite(d.value) ||
      d.value < 0
    ) {
      checks.error(dp, '"value" must be a number ≥ 0');
    }
  });
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkCompare(checks, s, p) {
  const cols = s.columns;
  if (
    !Array.isArray(cols) ||
    cols.length !== 2 ||
    cols.some((c) => !isText(c))
  ) {
    checks.error(p, '"columns" must be two strings');
  }
  checks.list(s, 'rows', p)?.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== 2 || r.some((c) => !isText(c))) {
      checks.error(`${p}.rows[${i}]`, 'must be two strings');
    }
  });
  checks.text(s, 'key', p, false);
  if (s.negative !== undefined && s.negative !== 0 && s.negative !== 1) {
    checks.error(p, '"negative" must be 0 or 1');
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkFlow(checks, s, p) {
  checks.text(s, 'start', p, false);
  checks.text(s, 'key', p, false);
  checks.objects(s, 'groups', p, (g, gp) => {
    checks.text(g, 'label', gp, false);
    checks.noTheme(g, gp);
    checks.texts(g, 'items', gp);
  });
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkTimeline(checks, s, p) {
  const items = checks.objects(
    s,
    'items',
    p,
    (it, ip) => {
      checks.text(it, 'when', ip);
      checks.text(it, 'title', ip, false);
      checks.text(it, 'text', ip);
      checks.flag(it, 'key', ip);
    },
    2,
  );
  checks.oneKey(items, p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkNetwork(checks, s, p) {
  const centre = checks.texts(s, 'centre', p);
  if (centre.length > 2) checks.error(p, '"centre" takes one or two names');
  const nodes = checks.objects(s, 'nodes', p, (n, np) => {
    checks.text(n, 'name', np);
    checks.text(n, 'note', np, false);
    checks.text(n, 'tag', np, false);
  });
  const all = checks.uniqueNames(
    [...centre, ...nodes.map((n) => n.name).filter(isText)],
    p,
    'name',
  );
  checks.objects(
    s,
    'links',
    p,
    (l, lp) => {
      checks.text(l, 'from', lp);
      checks.text(l, 'to', lp);
      checks.text(l, 'label', lp, false);
      checks.flag(l, 'arrow', lp);
      checks.knownNames(
        all,
        [l.from, l.to].filter(isText),
        lp,
        'centre or nodes',
      );
      if (l.from === l.to) checks.error(lp, 'a link joins two different names');
    },
    0,
  );
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkThreads(checks, s, p) {
  const cols = checks.uniqueNames(checks.texts(s, 'columns', p), p, 'column');
  checks.objects(s, 'threads', p, (t, tp) => {
    checks.text(t, 'name', tp);
    checks.text(t, 'text', tp, false);
    const appears = checks.texts(t, 'appears', tp);
    const major = checks.optionalTexts(t, 'major', tp);
    checks.knownNames(cols, [...appears, ...major], tp, '"columns"');
    for (const m of major) {
      if (!appears.includes(m)) {
        checks.error(tp, `major "${m}" must also be in "appears"`);
      }
    }
  });
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkCycle(checks, s, p) {
  const nodes = checks.objects(
    s,
    'nodes',
    p,
    (n, np) => {
      checks.text(n, 'title', np);
      checks.text(n, 'text', np, false);
      checks.flag(n, 'key', np);
    },
    3,
  );
  if (nodes.length > 6) checks.error(p, 'a cycle takes 3–6 nodes');
  checks.oneKey(nodes, p);
  checks.text(s, 'centre', p, false);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkMatrix(checks, s, p) {
  const cols = checks.texts(s, 'columns', p);
  checks.objects(s, 'rows', p, (r, rp) => {
    checks.text(r, 'label', rp);
    checks.flag(r, 'focus', rp);
    const cells = r.cells;
    if (!Array.isArray(cells) || cells.some((c) => typeof c !== 'boolean')) {
      checks.error(rp, '"cells" must be a list of true or false');
    } else if (cells.length !== cols.length) {
      checks.error(rp, `"cells" needs ${cols.length} values, one per column`);
    }
  });
  checks.text(s, 'key', p, false);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkBranches(checks, s, p) {
  checks.text(s, 'start', p);
  const opts = checks.objects(
    s,
    'options',
    p,
    (o, op) => {
      checks.text(o, 'title', op);
      checks.text(o, 'text', op, false);
      checks.flag(o, 'key', op);
      checks.flag(o, 'negative', op);
    },
    2,
  );
  if (opts.length > 4) checks.error(p, 'branches take 2–4 options');
  checks.oneKey(opts, p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkLayers(checks, s, p) {
  const rings = checks.objects(
    s,
    'rings',
    p,
    (r, rp) => {
      checks.text(r, 'title', rp);
      checks.text(r, 'text', rp, false);
    },
    2,
  );
  if (rings.length > 5) checks.error(p, 'layers take 2–5 rings');
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkMindmap(checks, s, p) {
  checks.text(s, 'centre', p);
  const branches = checks.objects(
    s,
    'branches',
    p,
    (b, bp) => {
      checks.text(b, 'title', bp);
      checks.text(b, 'note', bp, false);
      checks.optionalTexts(b, 'leaves', bp);
      checks.flag(b, 'key', bp);
    },
    2,
  );
  checks.uniqueNames(
    branches.map((b) => b.title).filter(isText),
    p,
    'branch title',
  );
  checks.oneKey(branches, p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkXy(checks, s, p) {
  const isData = s.mode === 'data';
  if (s.mode !== undefined && s.mode !== 'scale' && !isData) {
    checks.error(p, '"mode" must be "scale" or "data"');
  }
  checkAxis(checks, s.x, 'x', p, isData);
  checkAxis(checks, s.y, 'y', p, isData);
  const points = checks.objects(
    s,
    'points',
    p,
    (point, pp) => checkPoint(checks, point, pp, isData),
    2,
  );
  const labels = checks.uniqueNames(
    points.map((point) => point.label).filter(isText),
    p,
    'label',
  );
  checks.oneKey(points, p);
  if (s.quadrants !== undefined) checkQuadrants(checks, s, p, isData);
  if (s.arrows !== undefined) checkArrows(checks, s, p, labels);
}

/**
 * @param {FieldChecks} checks
 * @param {unknown} axis
 * @param {'x' | 'y'} name
 * @param {string} p
 * @param {boolean} isData True if the chart shows the book's numbers.
 */
function checkAxis(checks, axis, name, p, isData) {
  if (!axis || typeof axis !== 'object') {
    checks.error(p, `missing "${name}"`);
    return;
  }
  checks.text(axis, 'label', `${p}.${name}`);
  checks.text(axis, 'low', `${p}.${name}`, !isData);
  checks.text(axis, 'high', `${p}.${name}`, !isData);
  checks.text(axis, 'unit', `${p}.${name}`, false);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} point
 * @param {string} p
 * @param {boolean} isData True if the chart shows the book's numbers.
 */
function checkPoint(checks, point, p, isData) {
  checks.text(point, 'label', p);
  checks.text(point, 'note', p, false);
  checks.flag(point, 'key', p);
  if (
    point.side !== undefined &&
    !['right', 'left', 'above', 'below'].includes(point.side)
  ) {
    checks.error(p, '"side" must be right, left, above or below');
  }
  for (const name of ['x', 'y']) {
    const v = point[name];
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      checks.error(p, `"${name}" must be a number`);
    } else if (!isData && (v < 0 || v > 4)) {
      checks.error(
        p,
        `"${name}" must be 0–4 on the book's scale (none, little, some, much, most); use "mode": "data" for the book's numbers`,
      );
    }
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 * @param {boolean} isData True if the chart shows the book's numbers.
 */
function checkQuadrants(checks, { quadrants }, p, isData) {
  if (
    !Array.isArray(quadrants) ||
    quadrants.length !== 4 ||
    quadrants.some((q) => typeof q !== 'string')
  ) {
    checks.error(
      p,
      '"quadrants" must be four strings: top left, top right, bottom left, bottom right ("" for none)',
    );
  }
  if (isData) checks.error(p, '"quadrants" are for "scale" mode only');
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 * @param {Set<string>} labels The labels of the points.
 */
function checkArrows(checks, s, p, labels) {
  checks.objects(
    s,
    'arrows',
    p,
    (arrow, ap) => {
      checks.text(arrow, 'from', ap);
      checks.text(arrow, 'to', ap);
      checks.text(arrow, 'label', ap, false);
      const ends = [arrow.from, arrow.to].filter(isText);
      checks.knownNames(labels, ends, ap, 'point labels');
    },
    0,
  );
}
