// The limits of the screens: words per field and items per block, strict for
// phone screens (one screen must fit without scrolling) and looser for blocks
// marked only: "pdf".

import { limitChart } from './lint_chart.js';
import { L, NAME_CHARS, words } from './lint_report.js';

/**
 * @import { ListScreen, PointsScreen, QuizScreen, ScenesScreen, Screen,
 *     StepsScreen, SummaryScreen, TextScreen } from './format.js'
 * @import { LintReport } from './lint_report.js'
 */

/**
 * @param {LintReport} report
 * @param {Screen} s
 * @param {string} p The path of the screen in the file.
 */
export function limitScreen(report, s, p) {
  report.label(p, 'label', s.label);
  report.limit(p, 'caption', 'caption' in s ? s.caption : undefined, L.caption);
  switch (s.type) {
    case 'summary':
      limitSummary(report, s, p);
      break;
    case 'points':
      limitPoints(report, s, p);
      break;
    case 'steps':
      limitSteps(report, s, p);
      break;
    case 'list':
      limitList(report, s, p);
      break;
    case 'quiz':
      limitQuiz(report, s, p);
      break;
    case 'text':
      limitText(report, s, p);
      break;
    case 'scenes':
      limitScenes(report, s, p);
      break;
    case 'chart':
      limitChart(report, s, p);
      break;
    case 'figure':
      break;
    default:
      throw new Error(
        `No limits for screen "${/** @type {{ type: string }} */ (s).type}"`,
      );
  }
}

/**
 * @param {LintReport} report
 * @param {SummaryScreen} s
 * @param {string} p
 */
function limitSummary(report, s, p) {
  report.limit(p, 'text', s.text, report.max(L.summary));
  if (s.takeaway) {
    report.label(`${p}.takeaway`, 'label', s.takeaway.label);
    report.limit(
      `${p}.takeaway`,
      'text',
      s.takeaway.text,
      report.max(L.takeaway),
    );
  }
}

/**
 * @param {LintReport} report
 * @param {PointsScreen} s
 * @param {string} p
 */
function limitPoints(report, s, p) {
  report.count(p, 'items', s.items.length, report.max(L.pointsItems));
  s.items.forEach((it, i) => {
    report.limit(
      `${p}.items[${i}]`,
      'title',
      it.title,
      report.max(L.pointTitle),
    );
    report.limit(`${p}.items[${i}]`, 'text', it.text, report.max(L.pointText));
  });
}

/**
 * @param {LintReport} report
 * @param {StepsScreen} s
 * @param {string} p
 */
function limitSteps(report, s, p) {
  report.count(p, 'steps', s.steps.length, report.max(L.steps));
  s.steps.forEach((st, i) =>
    report.limit(`${p}.steps[${i}]`, 'step', st, report.max(L.step)),
  );
}

/**
 * @param {LintReport} report
 * @param {ListScreen} s
 * @param {string} p
 */
function limitList(report, s, p) {
  report.count(p, 'rows', s.rows.length, report.max(L.rows));
  s.rows.forEach((r, i) => {
    report.limit(`${p}.rows[${i}]`, 'name', r.name, report.max(L.rowName));
    report.limit(`${p}.rows[${i}]`, 'text', r.text, report.max(L.rowText));
  });
}

/**
 * @param {LintReport} report
 * @param {QuizScreen} s
 * @param {string} p
 */
function limitQuiz(report, s, p) {
  report.count(p, 'questions', s.questions.length, report.max(L.questions));
  s.questions.forEach((q, i) => {
    report.limit(`${p}.questions[${i}]`, 'q', q.q, report.max(L.question));
    report.limit(`${p}.questions[${i}]`, 'a', q.a, report.max(L.answer));
  });
}

/**
 * @param {LintReport} report
 * @param {TextScreen} s
 * @param {string} p
 */
function limitText(report, s, p) {
  const total = s.paragraphs.reduce((n, para) => n + words(para), 0);
  if (total > report.max(L.textTotal)) {
    report.say(
      p,
      `${total} words; at most ${report.max(L.textTotal)}${report.target === 'app' ? ' on a screen (mark a longer text only: "pdf")' : ''}`,
    );
  }
}

/**
 * @param {LintReport} report
 * @param {ScenesScreen} s
 * @param {string} p
 */
function limitScenes(report, s, p) {
  report.count(p, 'people', s.people.length, report.max(L.people));
  report.count(p, 'scenes', s.scenes.length, report.max(L.scenes));
  if (s.scenes.length < 2)
    report.say(p, 'a scene chart needs at least two scenes');
  s.people.forEach((x, i) => {
    report.limit(`${p}.people[${i}]`, 'name', x.name, report.max(L.person));
    if (x.name.length > NAME_CHARS) {
      report.say(
        `${p}.people[${i}]`,
        `name over ${NAME_CHARS} characters: use the short form the book uses`,
      );
    }
  });
  s.scenes.forEach((sc, i) => {
    const sp = `${p}.scenes[${i}]`;
    report.limit(sp, 'text', sc.text, report.max(L.sceneText));
    const when = sc.text.match(/\{[^{}]+\}/g)?.length ?? 0;
    const where = sc.text.match(/\[[^[\]]+\]/g)?.length ?? 0;
    // The time and the place the book gives, one of each; the book may give
    // only one of them.
    if (when > 1 || where > 1 || when + where === 0) {
      report.say(
        sp,
        `scene text needs the {when} and [where] the book gives: one of each, at least one (has ${when} and ${where})`,
      );
    }
  });
}
