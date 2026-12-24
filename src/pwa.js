// Service worker. It precaches the app and every book, so the library works offline. The browser
// itself offers to install the app. A new version waits: the library says so, the menu shows "Update app",
// and the reader is never reloaded in the middle of a chapter unless the reader asks for it.

import { registerSW } from 'virtual:pwa-register';

/** A value that tells its subscribers when it changes. */
function signal() {
  let value = null;
  const listeners = new Set();
  return {
    get: () => value,
    set(v) {
      value = v;
      listeners.forEach((l) => l());
    },
    subscribe(l) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
  };
}

const updater = signal();
let register = null;

export const onUpdateReady = {
  get ready() {
    return updater.get() !== null;
  },
  subscribe: updater.subscribe,
};

/** Starts the waiting version, and loads the page again. */
export function applyUpdate() {
  void updater.get()?.(true);
}

/** Registers the service worker. Call once. */
export function startPwa() {
  register = registerSW({
    immediate: true,
    onNeedRefresh() {
      if (register) updater.set(register);
    },
  });
}
