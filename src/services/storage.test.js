// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetOldData, getSetting, setSetting } from './storage.js';

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe('Storage', () => {
  it('keeps a setting under the name of the app', () => {
    expect(getSetting('scheme')).toBeNull();
    setSetting('scheme', 'nord');
    expect(getSetting('scheme')).toBe('nord');
    expect(localStorage.getItem('ghostreader:scheme')).toBe('nord');
  });

  it('uses the defaults when the browser blocks the storage', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked });
    expect(getSetting('scheme')).toBeNull();
    expect(() => setSetting('scheme', 'nord')).not.toThrow();
    expect(forgetOldData).not.toThrow();
  });
});

describe('forgetOldData', () => {
  it('moves the settings of the old name, but a newer value stays', () => {
    localStorage.setItem('ghostwriter:scheme', 'nord');
    forgetOldData();
    expect({ ...localStorage }).toEqual({ 'ghostreader:scheme': 'nord' });
    localStorage.setItem('ghostwriter:scheme', 'dusk');
    forgetOldData();
    expect({ ...localStorage }).toEqual({ 'ghostreader:scheme': 'nord' });
  });

  it('deletes the reading places and the old settings, and nothing of another app', () => {
    for (const name of [
      'ghostreader:position:nexus',
      'ghostreader:style',
      'ghostwriter:hint-seen',
      'trackula.theme',
    ]) {
      localStorage.setItem(name, '1');
    }
    forgetOldData();
    expect(Object.keys(localStorage)).toEqual(['trackula.theme']);
  });
});
