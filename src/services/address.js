// The address of the browser tab after `#`.

/** @returns {string} */
export function currentHash() {
  return location.hash;
}

/** @param {string} hash */
export function goToHash(hash) {
  location.hash = hash;
}

/**
 * Goes to an address in place of this one.
 * @param {string} hash
 */
export function replaceHash(hash) {
  location.replace(hash);
}

/**
 * Changes the address, with no `hashchange` event.
 * @param {string} hash
 */
export function noteHash(hash) {
  history.replaceState(history.state, '', hash);
}

/** Goes one page back, as the Back button of the browser does. */
export function goBack() {
  history.back();
}

/**
 * @param {() => void} handler Runs each time the browser goes to another
 *     address.
 * @returns {() => void} Stops it.
 */
export function onHashChange(handler) {
  addEventListener('hashchange', handler);
  return () => removeEventListener('hashchange', handler);
}
