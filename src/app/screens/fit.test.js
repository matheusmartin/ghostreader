import { beforeEach, describe, expect, it } from 'vitest';
import { fitScreen } from './fit.js';

/**
 * The height of the text at its full size, in a screen of 100 px. happy-dom
 * does no layout.
 */
let full = 0;
/** @type {HTMLElement} */
let screen;

/** @returns {number} */
function fit() {
  return Number(body().style.getPropertyValue('--fit'));
}
/** @returns {HTMLElement} */
function body() {
  return /** @type {HTMLElement} */ (screen.firstElementChild);
}

beforeEach(() => {
  screen = document.createElement('section');
  screen.innerHTML = '<div class="screen-body"></div>';
  Object.defineProperty(body(), 'clientHeight', { value: 100 });
  Object.defineProperty(body(), 'scrollHeight', {
    get: () => Math.max(100, full * fit() ** 2),
  });
});

describe('fitScreen', () => {
  it('leaves a screen that fits as it is', () => {
    full = 90;
    fitScreen(screen);
    expect(fit()).toBe(1);
    expect(screen.classList.contains('overfull')).toBe(false);
  });

  it('makes the type smaller until the text fits', () => {
    full = 140;
    fitScreen(screen);
    expect(fit()).toBeLessThan(1);
    expect(body().scrollHeight).toBeLessThanOrEqual(101);
    expect(screen.classList.contains('overfull')).toBe(false);
  });

  it('stops at 72 %, and marks a screen that is still too full', () => {
    full = 400;
    fitScreen(screen);
    expect(fit()).toBe(0.72);
    expect(screen.classList.contains('overfull')).toBe(true);
    full = 90;
    fitScreen(screen);
    expect(screen.classList.contains('overfull')).toBe(false);
  });

  it('does nothing without a body', () => {
    expect(() => fitScreen(document.createElement('section'))).not.toThrow();
  });
});
