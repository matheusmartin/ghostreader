// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enterFullscreen,
  keepAwake,
  prefersReducedMotion,
  vibrate,
} from './device.js';

/** The media queries that the device matches. */
/** @type {string[]} */
let matching = [];

beforeEach(() => {
  matching = [];
  vi.stubGlobal('matchMedia', (/** @type {string} */ query) => ({
    matches: matching.includes(query),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const name of ['wakeLock', 'vibrate']) {
    Reflect.deleteProperty(navigator, name);
  }
  for (const name of [
    'fullscreenEnabled',
    'fullscreenElement',
    'visibilityState',
  ]) {
    Reflect.deleteProperty(document, name);
  }
  Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
});

/**
 * Gives an object of the browser a property for one test.
 * @param {object} target
 * @param {string} name
 * @param {unknown} value
 */
function give(target, name, value) {
  Object.defineProperty(target, name, { value, configurable: true });
}

describe('full screen', () => {
  /** @returns {import('vitest').Mock} */
  const allowFullscreen = () => {
    const request = vi.fn(async () => {});
    give(document, 'fullscreenEnabled', true);
    give(document.documentElement, 'requestFullscreen', request);
    return request;
  };

  it('asks the browser for it in a tab', async () => {
    const request = allowFullscreen();
    await enterFullscreen();
    expect(request).toHaveBeenCalledOnce();
  });

  it('does not ask in the installed app, or when the page has it already', async () => {
    const request = allowFullscreen();
    matching = ['(display-mode: standalone)'];
    await enterFullscreen();
    matching = [];
    give(document, 'fullscreenElement', document.documentElement);
    await enterFullscreen();
    expect(request).not.toHaveBeenCalled();
  });

  it('stays in the window when the browser refuses', async () => {
    allowFullscreen().mockRejectedValue(new TypeError('no gesture'));
    await expect(enterFullscreen()).resolves.toBeUndefined();
  });
});

describe('the screen that stays on', () => {
  it('takes the lock again when the page comes back, until the reader leaves', async () => {
    const lock = { released: false, release: vi.fn(async () => {}) };
    const request = vi.fn(async () => lock);
    give(navigator, 'wakeLock', { request });
    const stop = keepAwake();
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    lock.released = true; // the browser takes it back from a hidden page
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    stop();
    expect(lock.release).toHaveBeenCalledOnce();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('does nothing in a browser without the lock', () => {
    expect(() => keepAwake()()).not.toThrow();
  });
});

it('vibrates where the device can', () => {
  expect(vibrate).not.toThrow();
  const shake = vi.fn();
  give(navigator, 'vibrate', shake);
  vibrate();
  expect(shake).toHaveBeenCalledOnce();
});

it('knows if the device asks for no animations', () => {
  expect(prefersReducedMotion()).toBe(false);
  matching = ['(prefers-reduced-motion: reduce)'];
  expect(prefersReducedMotion()).toBe(true);
});
