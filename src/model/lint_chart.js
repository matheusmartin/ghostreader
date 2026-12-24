// The limits of the charts: words per field and items per chart.

import { L, NAME_CHARS } from './lint_report.js';

/**
 * @import { BarsChart, BranchesChart, ChartScreen, CompareChart, CycleChart,
 *     FlowChart, LayersChart, MatrixChart, MindmapChart, NetworkChart,
 *     ThreadsChart, TimelineChart, XYChart } from './format.js'
 * @import { LintReport } from './lint_report.js'
 */

/**
 * @param {LintReport} report
 * @param {ChartScreen} s
 * @param {string} p The path of the screen in the file.
 */
export function limitChart(report, s, p) {
  switch (s.chart) {
    case 'bars':
      limitBars(report, s, p);
      break;
    case 'compare':
      limitCompare(report, s, p);
      break;
    case 'flow':
      limitFlow(report, s, p);
      break;
    case 'timeline':
      limitTimeline(report, s, p);
      break;
    case 'network':
      limitNetwork(report, s, p);
      break;
    case 'threads':
      limitThreads(report, s, p);
      break;
    case 'cycle':
      limitCycle(report, s, p);
      break;
    case 'matrix':
      limitMatrix(report, s, p);
      break;
    case 'branches':
      limitBranches(report, s, p);
      break;
    case 'layers':
      limitLayers(report, s, p);
      break;
    case 'mindmap':
      limitMindmap(report, s, p);
      break;
    case 'xy':
      limitXy(report, s, p);
      break;
    default:
      throw new Error(
        `No limits for chart "${/** @type {{ chart: string }} */ (s).chart}"`,
      );
  }
}

/**
 * @param {LintReport} report
 * @param {BarsChart} s
 * @param {string} p
 */
function limitBars(report, s, p) {
  report.count(p, 'bars', s.data.length, report.max(L.bars));
  s.data.forEach((d, i) =>
    report.limit(`${p}.data[${i}]`, 'label', d.label, report.max(L.barLabel)),
  );
}

/**
 * @param {LintReport} report
 * @param {CompareChart} s
 * @param {string} p
 */
function limitCompare(report, s, p) {
  report.count(p, 'rows', s.rows.length, report.max(L.cmpRows));
  s.rows.forEach((r, i) =>
    r.forEach((cell, k) =>
      report.limit(
        `${p}.rows[${i}]`,
        `column ${k + 1}`,
        cell,
        report.max(L.cmpCell),
      ),
    ),
  );
  report.limit(p, 'key', s.key, report.max(L.cmpKey));
}

/**
 * @param {LintReport} report
 * @param {FlowChart} s
 * @param {string} p
 */
function limitFlow(report, s, p) {
  report.count(p, 'groups', s.groups.length, report.max(L.flowGroups));
  report.limit(p, 'start', s.start, report.max(L.flowStart));
  report.limit(p, 'key', s.key, report.max(L.flowKey));
  s.groups.forEach((g, i) => {
    report.count(
      `${p}.groups[${i}]`,
      'items',
      g.items.length,
      report.max(L.flowItems),
    );
    report.limit(
      `${p}.groups[${i}]`,
      'label',
      g.label,
      report.max(L.flowGroupLabel),
    );
    g.items.forEach((it, k) =>
      report.limit(
        `${p}.groups[${i}].items[${k}]`,
        'item',
        it,
        report.max(L.flowItem),
      ),
    );
  });
}

/**
 * @param {LintReport} report
 * @param {TimelineChart} s
 * @param {string} p
 */
function limitTimeline(report, s, p) {
  report.count(p, 'items', s.items.length, report.max(L.tlItems));
  s.items.forEach((it, i) => {
    report.limit(`${p}.items[${i}]`, 'when', it.when, report.max(L.tlWhen));
    report.limit(`${p}.items[${i}]`, 'title', it.title, report.max(L.tlTitle));
    report.limit(`${p}.items[${i}]`, 'text', it.text, report.max(L.tlText));
  });
}

/**
 * @param {LintReport} report
 * @param {NetworkChart} c
 * @param {string} p
 */
function limitNetwork(report, c, p) {
  report.count(p, 'nodes', c.nodes.length, report.max(L.netNodes));
  report.count(p, 'links', c.links.length, report.max(L.netLinks));
  /** @type {NetworkChart['nodes']} */
  const named = [...c.centre.map((name) => ({ name })), ...c.nodes];
  for (const n of named) {
    report.limit(p, `name "${n.name}"`, n.name, report.max(L.netName));
    if (n.name.length > NAME_CHARS) {
      report.say(p, `name "${n.name}" is over ${NAME_CHARS} characters`);
    }
    report.limit(p, `note of "${n.name}"`, n.note, report.max(L.netNote));
  }
  const ring = c.nodes.map((n) => n.name);
  c.links.forEach((l, i) => {
    const lp = `${p}.links[${i}]`;
    report.limit(lp, 'label', l.label, report.max(L.netLabel));
    if (l.label && l.label.length > NAME_CHARS) {
      report.say(lp, `label over ${NAME_CHARS} characters`);
    }
    const a = ring.indexOf(l.from);
    const b = ring.indexOf(l.to);
    if (a >= 0 && b >= 0) {
      const d = Math.abs(a - b);
      if (d !== 1 && d !== ring.length - 1) {
        report.say(
          lp,
          `"${l.from}" and "${l.to}" are not next to each other on the ring: reorder "nodes" so linked names are neighbours, or link one of them to the centre`,
        );
      }
    }
  });
}

/**
 * @param {LintReport} report
 * @param {ThreadsChart} s
 * @param {string} p
 */
function limitThreads(report, s, p) {
  report.count(p, 'threads', s.threads.length, report.max(L.threads));
  s.threads.forEach((th, i) => {
    report.limit(
      `${p}.threads[${i}]`,
      'name',
      th.name,
      report.max(L.threadName),
    );
    report.limit(
      `${p}.threads[${i}]`,
      'text',
      th.text,
      report.max(L.threadText),
    );
  });
}

/**
 * @param {LintReport} report
 * @param {CycleChart} s
 * @param {string} p
 */
function limitCycle(report, s, p) {
  report.limit(p, 'centre', s.centre, report.max(L.cycleCentre));
  s.nodes.forEach((n, i) => {
    report.limit(
      `${p}.nodes[${i}]`,
      'title',
      n.title,
      report.max(L.cycleTitle),
    );
    report.limit(`${p}.nodes[${i}]`, 'text', n.text, report.max(L.cycleText));
  });
}

/**
 * @param {LintReport} report
 * @param {MatrixChart} s
 * @param {string} p
 */
function limitMatrix(report, s, p) {
  report.count(p, 'columns', s.columns.length, report.max(L.mxCols));
  report.count(p, 'rows', s.rows.length, report.max(L.mxRows));
  s.columns.forEach((c, i) =>
    report.limit(p, `columns[${i}]`, c, report.max(L.mxCol)),
  );
  s.rows.forEach((r, i) =>
    report.limit(`${p}.rows[${i}]`, 'label', r.label, report.max(L.mxLabel)),
  );
  report.limit(p, 'key', s.key, report.max(L.mxKey));
}

/**
 * @param {LintReport} report
 * @param {BranchesChart} s
 * @param {string} p
 */
function limitBranches(report, s, p) {
  report.limit(p, 'start', s.start, report.max(L.brStart));
  s.options.forEach((o, i) => {
    report.limit(`${p}.options[${i}]`, 'title', o.title, report.max(L.brTitle));
    report.limit(`${p}.options[${i}]`, 'text', o.text, report.max(L.brText));
  });
}

/**
 * @param {LintReport} report
 * @param {LayersChart} s
 * @param {string} p
 */
function limitLayers(report, s, p) {
  s.rings.forEach((r, i) => {
    report.limit(
      `${p}.rings[${i}]`,
      'title',
      r.title,
      report.max(L.layerTitle),
    );
    report.limit(`${p}.rings[${i}]`, 'text', r.text, report.max(L.layerText));
  });
}

/**
 * @param {LintReport} report
 * @param {MindmapChart} s
 * @param {string} p
 */
function limitMindmap(report, s, p) {
  report.limit(p, 'centre', s.centre, report.max(L.mmCentre));
  report.count(p, 'branches', s.branches.length, report.max(L.mmBranches));
  s.branches.forEach((b, i) => {
    const bp = `${p}.branches[${i}]`;
    report.limit(bp, 'title', b.title, report.max(L.mmTitle));
    report.limit(bp, 'note', b.note, report.max(L.mmNote));
    report.count(bp, 'leaves', b.leaves?.length ?? 0, report.max(L.mmLeaves));
    b.leaves?.forEach((l, k) =>
      report.limit(bp, `leaves[${k}]`, l, report.max(L.mmLeaf)),
    );
  });
}

/**
 * @param {LintReport} report
 * @param {XYChart} s
 * @param {string} p
 */
function limitXy(report, s, p) {
  report.count(p, 'points', s.points.length, report.max(L.xyPoints));
  for (const axis of /** @type {const} */ (['x', 'y'])) {
    report.limit(`${p}.${axis}`, 'label', s[axis].label, report.max(L.xyAxis));
    report.limit(`${p}.${axis}`, 'low', s[axis].low, report.max(L.xyEnd));
    report.limit(`${p}.${axis}`, 'high', s[axis].high, report.max(L.xyEnd));
  }
  s.points.forEach((pt, i) => {
    report.limit(`${p}.points[${i}]`, 'label', pt.label, report.max(L.xyLabel));
    report.limit(`${p}.points[${i}]`, 'note', pt.note, report.max(L.xyNote));
  });
  s.quadrants?.forEach((q, i) =>
    report.limit(p, `quadrants[${i}]`, q, report.max(L.xyQuad)),
  );
  report.count(p, 'arrows', s.arrows?.length ?? 0, report.max(L.xyArrows));
  s.arrows?.forEach((a, i) =>
    report.limit(`${p}.arrows[${i}]`, 'label', a.label, report.max(L.xyArrow)),
  );
}
