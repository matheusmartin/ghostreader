// Full screen and screen wake lock. Both fail quietly where the browser does
// not allow them: iPhone Safari has no Fullscreen API for pages (installed to
// the home screen, the app is already full screen), and wake lock needs a
// secure context.

/** @returns {boolean} */
function isInstalled() {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    // A browser tab in full screen (Fullscreen API) also matches display-mode:
    // fullscreen.
    (matchMedia('(display-mode: fullscreen)').matches && !isFullscreen()) ||
    // Only Safari on iPhone and iPad has it.
    ('standalone' in navigator && navigator.standalone === true)
  );
}

/** @returns {boolean} */
function canFullscreen() {
  return (
    document.fullscreenEnabled === true &&
    typeof document.documentElement.requestFullscreen === 'function'
  );
}

/** @returns {boolean} */
function isFullscreen() {
  return document.fullscreenElement != null;
}

/**
 * Call from a user gesture (tap or click), or the browser refuses.
 * @returns {Promise<void>}
 */
export async function enterFullscreen() {
  if (isInstalled() || isFullscreen() || !canFullscreen()) return;
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    /* not allowed here: stay in the window */
  }
}

/**
 * Keeps the screen on while reading. Returns the function that lets it sleep
 * again.
 * @returns {() => void}
 */
export function keepAwake() {
  if (!('wakeLock' in navigator)) return () => {};
  /** @type {WakeLockSentinel | null} */
  let lock = null;
  let active = true;
  const acquire = async () => {
    if (
      !active ||
      document.visibilityState !== 'visible' ||
      (lock && !lock.released)
    ) {
      return;
    }
    try {
      lock = await navigator.wakeLock.request('screen');
    } catch {
      lock = null;
    }
  };
  // The browser releases the lock when the page is hidden; take it again on
  // return.
  const onVisible = () => void acquire();
  document.addEventListener('visibilitychange', onVisible);
  void acquire();
  return () => {
    active = false;
    document.removeEventListener('visibilitychange', onVisible);
    void lock?.release().catch(() => {});
    lock = null;
  };
}

/** A short vibration, where the device has it. */
export function vibrate() {
  try {
    navigator.vibrate?.(12);
  } catch {
    /* no vibration */
  }
}

/** @returns {boolean} True if the device asks for no animations. */
export function prefersReducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
