// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getSchemeChoice,
  schemeInUse,
  setScheme,
  startScheme,
} from './scheme.js';

/** True while the device is in dark mode. */
let dark = false;
/** The event of a change of the mode. */
let device = new EventTarget();

beforeEach(() => {
  localStorage.clear();
  dark = false;
  device = new EventTarget();
  vi.stubGlobal('matchMedia', () => ({
    matches: dark,
    addEventListener: device.addEventListener.bind(device),
  }));
  document.head.innerHTML =
    '<style>[data-scheme="nord"] { --paper: #2e3440; }</style><meta name="theme-color">';
});

describe('Scheme', () => {
  it('follows the light or dark mode of the device until the reader picks a theme', () => {
    startScheme();
    expect([getSchemeChoice(), schemeInUse()]).toEqual(['auto', 'paper']);
    dark = true;
    device.dispatchEvent(new Event('change'));
    expect(document.documentElement.dataset.scheme).toBe('dusk');
    setScheme('nord');
    dark = false;
    device.dispatchEvent(new Event('change'));
    expect(document.documentElement.dataset.scheme).toBe('nord');
  });

  it('keeps the choice for the next visit', () => {
    startScheme();
    setScheme('nord');
    expect(localStorage.getItem('ghostreader:scheme')).toBe('nord');
    startScheme();
    expect(getSchemeChoice()).toBe('nord');
  });

  it('gives the bars of the browser the colour of the page', () => {
    startScheme();
    setScheme('nord');
    expect(
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute('content'),
    ).toBe('#2e3440');
  });
});
