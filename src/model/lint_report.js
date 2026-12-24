// The report of the content checks (lint.js): the limits, and the problems
// found.

/** @import { Only } from './format.js' */

/** @typedef {[app: number, pdf: number]} Limit */

/**
 * Most words or items: one number, or [on a phone screen, in a PDF-only block].
 */
export const L = /** @type {const} */ ({
  label: 5,
  caption: 16,
  summary: [50, 80],
  takeaway: [22, 30],
  pointsItems: [4, 10],
  pointTitle: [6, 8],
  pointText: [30, 45],
  steps: [6, 10],
  step: [18, 28],
  rows: [8, 30],
  rowName: [6, 8],
  rowText: [18, 30],
  questions: [3, 6],
  question: [24, 30],
  answer: [30, 40],
  textTotal: [120, 450],
  bars: [8, 16],
  barLabel: [5, 6],
  cmpRows: [5, 8],
  cmpCell: [10, 14],
  cmpKey: [12, 14],
  flowGroups: [3, 3],
  flowItems: [4, 6],
  flowItem: [7, 9],
  flowStart: [12, 14],
  flowKey: [10, 12],
  flowGroupLabel: [6, 6],
  tlItems: [6, 12],
  tlWhen: [4, 4],
  tlTitle: [6, 8],
  tlText: [22, 35],
  netNodes: [10, 16],
  netLinks: [10, 18],
  netName: [4, 4],
  netNote: [3, 3],
  netLabel: [4, 4],
  people: [8, 12],
  scenes: [8, 12],
  sceneText: [35, 35],
  person: [3, 3],
  threads: [8, 10],
  threadName: [3, 3],
  threadText: [15, 15],
  cycleTitle: [4, 4],
  cycleText: [6, 8],
  cycleCentre: [6, 6],
  mxCols: [4, 6],
  mxRows: [6, 10],
  mxCol: [2, 2],
  mxLabel: [4, 5],
  mxKey: [12, 14],
  brStart: [6, 8],
  brTitle: [5, 6],
  brText: [8, 12],
  layerTitle: [3, 3],
  layerText: [5, 6],
  mmBranches: [6, 8],
  mmTitle: [4, 5],
  mmNote: [5, 6],
  mmLeaves: [3, 4],
  mmLeaf: [5, 6],
  mmCentre: [8, 10],
  xyPoints: [8, 12],
  xyLabel: [4, 5],
  xyNote: [4, 5],
  xyAxis: [4, 5],
  xyEnd: [3, 3],
  xyQuad: [3, 3],
  xyArrows: [3, 5],
  xyArrow: [3, 3],
});

/** The longest name in a chart, in characters. */
export const NAME_CHARS = 22;

/**
 * The number of words of `s`, without the marks of the format.
 * @param {string} s
 * @returns {number}
 */
export function words(s) {
  return s
    .replace(/[{}[\]*]/g, '')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** The problems found, for the screens of the app or of the PDF. */
export class LintReport {
  /**
   * @param {string[]} problems The list that gets each problem.
   * @param {Only} target
   */
  constructor(problems, target) {
    /** @private */
    this.problems = problems;
    this.target = target;
  }

  /**
   * @param {Readonly<Limit>} limit
   * @returns {number} The limit of the target.
   */
  max(limit) {
    return limit[this.target === 'app' ? 0 : 1];
  }

  /**
   * @param {string} path
   * @param {string} message
   */
  say(path, message) {
    this.problems.push(path ? `${path}: ${message}` : message);
  }

  /**
   * @param {string} path
   * @param {string} field
   * @param {string | undefined} text
   * @param {number} max The most words.
   */
  limit(path, field, text, max) {
    if (text !== undefined && words(text) > max) {
      this.say(path, `"${field}" has ${words(text)} words; at most ${max}`);
    }
  }

  /**
   * @param {string} path
   * @param {string} what
   * @param {number} n
   * @param {number} max
   */
  count(path, what, n, max) {
    if (n > max) {
      this.say(
        path,
        `${n} ${what}; at most ${max} (split it into two screens, or mark the fuller one only: "pdf")`,
      );
    }
  }

  /**
   * The rules of a label: short, in sentence case and without a full stop.
   * @param {string} path
   * @param {string} field
   * @param {string | undefined} text
   */
  label(path, field, text) {
    if (text === undefined) return;
    this.limit(path, field, text, L.label);
    if (/\.\s*$/.test(text)) {
      this.say(path, `"${field}" ends with a full stop: labels have none`);
    }
    if (!/^[\p{Lu}\p{N}"'‘“(]/u.test(text)) {
      this.say(path, `"${field}" must start with a capital letter`);
    }
    const ws = text
      .split(/\s+/)
      .filter(
        (w) =>
          /\p{L}/u.test(w) && !/^(I|II|III|IV|V|VI|Mr|Mrs|Ms|Dr|St|·)$/.test(w),
      );
    if (ws.length >= 2 && ws.every((w) => /^[\p{Lu}]/u.test(w))) {
      this.say(
        path,
        `"${field}" is in title case: use sentence case ("${sentenceCase(text)}")`,
      );
    }
  }
}

/**
 * @param {string} s
 * @returns {string}
 */
function sentenceCase(s) {
  return s.replace(
    /(\s)(\p{Lu})(\p{Ll})/gu,
    (_m, sp, a, b) => `${sp}${a.toLowerCase()}${b}`,
  );
}
