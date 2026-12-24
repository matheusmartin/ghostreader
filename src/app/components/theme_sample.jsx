// The sample pages of the theme screen. They use the tokens of themes.css
// through data-scheme, so they are never out of date.

import './theme_sample.css';

/** @import { JSX } from 'preact' */

/**
 * The size that the sample pages are drawn at (px), before they are scaled
 * down; as in theme_sample.css.
 */
export const PAGE_WIDTH = 390;
export const PAGE_HEIGHT = 640;

/** @type {[naive: string, book: string][]} */
const VIEWS = [
  [
    'Information represents reality',
    'Information connects, creating new realities',
  ],
  [
    'Errors are misinformation or disinformation',
    'Errors, lies and fictions are information too',
  ],
  ['Cure for falsehood: more information', 'Truth needs a special effort'],
];

/** @type {[title: string, text: string][]} */
const POINTS = [
  [
    'The populist claim',
    'Jan-Werner Müller, a German political philosopher, defines populism as claiming to alone represent the people.',
  ],
  [
    'Technology sets the scale',
    'Rome lacked the means for a mass conversation, and Nero for total control.',
  ],
  [
    'Takeaway',
    'Judge a democracy by its conversation and its checks on the centre, not by its elections alone.',
  ],
];

/** @returns {JSX.Element} */
function Head() {
  return (
    <>
      <span class="tp-bar">
        {Array.from({ length: 8 }, () => (
          <i />
        ))}
      </span>
      <span class="tp-head">
        <span class="tp-no">01</span>
        <span class="tp-title">
          <b>What Is Information?</b>
          <span class="tp-sub">Key moments</span>
        </span>
        <span class="tp-count">9/14</span>
      </span>
    </>
  );
}

/** @returns {JSX.Element} A page with a comparison. */
export function ComparisonPage() {
  return (
    <span class="tp">
      <Head />
      <span class="tp-two tp-label">
        <span>Naive view</span>
        <span>This book</span>
      </span>
      {VIEWS.map(([naive, book]) => (
        <span class="tp-two">
          <span class="tp-card">{naive}</span>
          <span class="tp-card on">{book}</span>
        </span>
      ))}
      <span class="tp-key">
        Rejecting the naive view does not mean rejecting truth
      </span>
    </span>
  );
}

/** @returns {JSX.Element} A page with text. */
export function TextPage() {
  return (
    <span class="tp">
      <Head />
      <span class="tp-label">In short</span>
      {POINTS.map(([title, text]) => (
        <span class="tp-point">
          <b>{title}</b>
          {text}
        </span>
      ))}
    </span>
  );
}

/** @returns {JSX.Element} The cover of a book. */
export function CoverPage() {
  return (
    <span class="tp tp-middle">
      <span class="tp-cover">
        <span class="tp-label">Ideas</span>
        <span class="tp-book">Nexus</span>A Brief History of Information
        Networks from the Stone Age to AI
        <b>Yuval Noah Harari</b>
      </span>
    </span>
  );
}
