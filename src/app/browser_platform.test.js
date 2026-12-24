import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserPlatform } from './browser_platform.js';
import { FakePlatform } from './testing/fake_platform.js';

afterEach(() => vi.restoreAllMocks());

describe('browserPlatform', () => {
  it('has each part that the fake of the UI tests has', () => {
    const fake = new FakePlatform();
    const only = ['calls', 'time', 'downloading']; // for the tests
    const names = Object.keys(fake).filter((name) => !only.includes(name));
    expect(Object.keys(browserPlatform).toSorted()).toEqual(names.toSorted());
  });

  it('opens the address and the print dialog of the browser', () => {
    browserPlatform.address.go('#/book/nexus');
    expect(browserPlatform.address.hash()).toBe('#/book/nexus');
    const print = vi.fn();
    vi.stubGlobal('print', print);
    browserPlatform.print();
    expect(print).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});
