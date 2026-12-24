// #/check/<book>: renders every screen of a book at this window's size, fits
// it, and reports the screens that are still too full, SVG charts drawn too
// small to read, charts whose layout has overlapping labels, and HTML chart
// parts whose text does not fit their box. scripts/check-screens.js opens it at
// several phone sizes and prints the report.

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { fitScreen } from '../screens/fit.js';
import { Screen } from '../screens/screen.jsx';
import './reader_page.css';

/**
 * @import { JSX } from 'preact'
 * @import { Plan, PlanScreen } from '../../model/plan.js'
 */

/**
 * @typedef {object} CheckResult
 * @property {string} key
 * @property {string} where
 * @property {string} type
 * @property {boolean} overfull Still too full after the type was made smaller.
 * @property {number} fit The type had to be made smaller (1 = not at all).
 * @property {number} chartScale Smallest scale of an SVG chart on the screen (1
 *     = drawn at its design size).
 * @property {number} overlap Overlapping labels or nodes the chart layout could
 *     not avoid.
 * @property {string[]} clipped Text of the HTML chart parts that are wider than
 *     their box (cut off or spilling out).
 */

/**
 * Charts and figures on a screen: the chart screens, scene figures and the book
 * map.
 */
const CHART_PARTS = '.figure, .bookmap';

/**
 * HTML elements in the charts of `screen` whose content is wider than their box
 * (scrollWidth > clientWidth), with text in them. Only the innermost such
 * element is given, because its overflow also makes its parents overflow. 1 px
 * is allowed for sub-pixel rounding, as in fitScreen.
 * @param {HTMLElement} screen
 * @returns {string[]}
 */
function clippedChartText(screen) {
  const over = [...screen.querySelectorAll(CHART_PARTS)]
    .flatMap((chart) => [chart, ...chart.querySelectorAll('*')])
    .filter((el) => el instanceof HTMLElement)
    .filter(
      (el) =>
        el.scrollWidth > el.clientWidth + 1 && el.textContent.trim() !== '',
    );
  return over
    .filter((el) => !over.some((other) => other !== el && el.contains(other)))
    .map((el) => {
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      const name = el.classList[0] ? `.${el.classList[0]}` : el.localName;
      return `“${text.length > 40 ? `${text.slice(0, 39)}…` : text}” (${name})`;
    });
}

/**
 * @param {object} props
 * @param {Plan} props.plan
 * @returns {JSX.Element}
 */
export function CheckPage({ plan }) {
  const stage = useRef(/** @type {HTMLElement | null} */ (null));
  const [results, setResults] = useState(
    /** @type {CheckResult[] | null} */ (null),
  );
  const context = { plan, jump: () => {}, exit: () => {} };

  useLayoutEffect(() => {
    const elements = /** @type {HTMLElement[]} */ ([
      ...(stage.current?.children ?? []),
    ]);
    const found = elements.map((el, i) => checkScreen(el, plan.screens[i]));
    Object.assign(window, { __check: found });
    document.documentElement.dataset.checkReady = '1';
    setResults(found);
  }, [plan]);

  return (
    <div class="reader">
      <main class="stage" ref={stage}>
        {!results &&
          plan.screens.map((at) => <Screen at={at} context={context} />)}
      </main>
      {results && (
        <pre class="check-report">{JSON.stringify(results, null, 1)}</pre>
      )}
    </div>
  );
}

/**
 * @param {HTMLElement} screen
 * @param {PlanScreen} at
 * @returns {CheckResult}
 */
function checkScreen(screen, at) {
  fitScreen(screen);
  const body = /** @type {HTMLElement} */ (
    screen.querySelector('.screen-body')
  );
  const svgs = /** @type {SVGSVGElement[]} */ ([
    ...screen.querySelectorAll('svg.chart-svg'),
  ]);
  const scale = Math.min(
    1,
    ...svgs.map(
      (svg) => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width,
    ),
  );
  const { chapter, content } = at;
  return {
    key: at.key,
    where:
      chapter.kind === 'chapter'
        ? `${chapter.number} ${chapter.title}, screen ${at.inChapter + 1}`
        : chapter.title,
    type: content.type === 'chart' ? `chart ${content.chart}` : content.type,
    overfull: screen.classList.contains('overfull'),
    fit: Number(body.style.getPropertyValue('--fit') || 1),
    chartScale: Math.round(scale * 100) / 100,
    overlap: svgs.reduce((n, svg) => n + Number(svg.dataset.overlap ?? 0), 0),
    clipped: clippedChartText(screen),
  };
}
