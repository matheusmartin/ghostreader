// Checks a screen of a book file against the format in format.js.

import { isObject, isText } from './field_checks.js';
import { SCREEN_TYPES } from './format.js';
import { checkChart } from './validate_chart.js';

/** @import { FieldChecks, Raw } from './field_checks.js' */

/**
 * The check of each type of screen.
 * @type {Record<string, (checks: FieldChecks, s: Raw, p: string) => void>}
 */
const CHECKS = {
  summary: checkSummary,
  points: checkPoints,
  steps: checkSteps,
  list: checkList,
  quiz: checkQuiz,
  text: checkText,
  scenes: checkScenes,
  figure: checkFigure,
  chart: checkChartScreen,
};

/**
 * @param {FieldChecks} checks
 * @param {Raw} s The screen.
 * @param {string} p Its path in the file.
 */
export function checkScreen(checks, s, p) {
  if (!SCREEN_TYPES.includes(s.type)) {
    checks.error(p, `"type" must be one of ${SCREEN_TYPES.join(', ')}`);
    return;
  }
  checks.only(s, p);
  const check = CHECKS[s.type];
  if (!check) throw new Error(`No format check for screen "${s.type}"`);
  check(checks, s, p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkSummary(checks, s, p) {
  checks.text(s, 'label', p);
  checks.text(s, 'text', p);
  if (s.takeaway !== undefined) {
    if (isObject(s.takeaway)) {
      checks.text(s.takeaway, 'label', `${p}.takeaway`);
      checks.text(s.takeaway, 'text', `${p}.takeaway`);
    } else checks.error(p, '"takeaway" must be an object with label and text');
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkPoints(checks, s, p) {
  checks.text(s, 'label', p);
  if (s.style !== undefined && s.style !== 'bar' && s.style !== 'box') {
    checks.error(p, '"style" must be "bar" or "box"');
  }
  checks.objects(s, 'items', p, (it, ip) => {
    checks.text(it, 'title', ip);
    checks.text(it, 'text', ip);
    checks.text(it, 'tag', ip, false);
  });
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkSteps(checks, s, p) {
  checks.text(s, 'label', p);
  checks.texts(s, 'steps', p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkList(checks, s, p) {
  checks.text(s, 'label', p);
  checks.objects(s, 'rows', p, (r, rp) => {
    checks.text(r, 'name', rp);
    checks.text(r, 'text', rp);
    checks.text(r, 'meta', rp, false);
  });
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkQuiz(checks, s, p) {
  checks.text(s, 'label', p);
  checks.objects(s, 'questions', p, (q, qp) => {
    checks.text(q, 'q', qp);
    checks.text(q, 'a', qp);
  });
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkText(checks, s, p) {
  checks.text(s, 'label', p, false);
  checks.texts(s, 'paragraphs', p);
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkScenes(checks, s, p) {
  checks.text(s, 'label', p, false);
  const people = checks.objects(s, 'people', p, (pp, ppp) => {
    checks.text(pp, 'name', ppp);
    checks.text(pp, 'tag', ppp, false);
  });
  const cast = checks.uniqueNames(
    people.map((x) => x.name).filter(isText),
    p,
    'person',
  );
  const focus = checks.optionalTexts(s, 'focus', p);
  if (focus.length > 2) {
    checks.error(
      p,
      '"focus" takes 1 or 2 names: the main character, then a second person',
    );
  }
  checks.knownNames(cast, focus, p, '"people"');
  const scenes = checks.objects(s, 'scenes', p, (sc, sp) => {
    checks.text(sc, 'text', sp);
    checks.flag(sc, 'key', sp);
    const w = checks.texts(sc, 'with', sp);
    const off = checks.optionalTexts(sc, 'off', sp);
    checks.knownNames(cast, [...w, ...off], sp, '"people"');
    for (const n of off) {
      if (w.includes(n)) checks.error(sp, `"${n}" is in both "with" and "off"`);
    }
  });
  checks.oneKey(scenes, p, true);
  for (const n of cast) {
    if (
      !scenes.some((sc) =>
        [sc.with, sc.off].some((l) => Array.isArray(l) && l.includes(n)),
      )
    ) {
      checks.error(p, `"${n}" is in no scene`);
    }
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkFigure(checks, s, p) {
  checks.text(s, 'label', p, false);
  checks.text(s, 'alt', p);
  checks.text(s, 'caption', p, false);
  if (typeof s.svg !== 'string' || !/^\s*<svg[\s>]/.test(s.svg)) {
    checks.error(p, '"svg" must be a string that starts with <svg');
  }
}

/**
 * @param {FieldChecks} checks
 * @param {Raw} s
 * @param {string} p
 */
function checkChartScreen(checks, s, p) {
  checks.text(s, 'label', p, false);
  checks.text(s, 'caption', p, false);
  checkChart(checks, s, p);
}
