// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { currentHash, goToHash, noteHash, onHashChange } from './address.js';

describe('Address', () => {
  it('goes to an address, and tells it until the app stops it', async () => {
    const changed = vi.fn();
    const stop = onHashChange(changed);
    goToHash('#/book/nexus');
    expect(currentHash()).toBe('#/book/nexus');
    await vi.waitFor(() => expect(changed).toHaveBeenCalled());
    stop();
    changed.mockClear();
    dispatchEvent(new Event('hashchange'));
    expect(changed).not.toHaveBeenCalled();
  });

  // A browser sends no `hashchange` here, but happy-dom does: a test of that
  // needs a real browser.
  it('changes the address of a screen with no new page in the history', () => {
    const pages = history.length;
    noteHash('#/book/nexus/ch1');
    expect(currentHash()).toBe('#/book/nexus/ch1');
    expect(history.length).toBe(pages);
  });
});
