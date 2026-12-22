// Service worker and install prompt. The service worker precaches the app and every book, so
// the library works offline. A new version waits: the library says so, the menu shows "Update app",
// and the reader is never reloaded in the middle of a chapter unless the reader asks for it.

import { registerSW } from 'virtual:pwa-register';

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

export function applyUpdate() {
  void updater.get()?.(true);
}

/**
 * @typedef {object} BeforeInstallPromptEvent
 * @property {() => Promise<void>} prompt
 * @property {Promise<{ outcome: 'accepted' | 'dismissed' }>} userChoice
 */

const deferred = signal();

export const installPrompt = {
  get event() {
    return deferred.get();
  },
  subscribe: deferred.subscribe,
  async show() {
    const e = deferred.get();
    if (!e) return;
    await e.prompt();
    await e.userChoice.catch(() => null);
    deferred.set(null);
  },
};

export function startPwa() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred.set(e);
  });
  addEventListener('appinstalled', () => deferred.set(null));
  register = registerSW({
    immediate: true,
    onNeedRefresh() {
      if (register) updater.set(register);
    },
  });
}
