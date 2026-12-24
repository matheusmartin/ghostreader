// What the app keeps on the device. No personal data: no reading place, no progress, no notes.
// Kept: two settings, the theme (lib/scheme.js) and whether the gesture hint was shown.

const PREFIX = 'ghostreader:';

/**
 * @param {string} name
 * @returns {boolean}
 */
export function getFlag(name) {
  try {
    return localStorage.getItem(PREFIX + name) === '1';
  } catch {
    return false;
  }
}

/** @param {string} name */
export function setFlag(name) {
  try {
    localStorage.setItem(PREFIX + name, '1');
  } catch {
    /* private mode or storage full: the hint shows again next time */
  }
}

/**
 * @param {string} name
 * @returns {string | null}
 */
export function getSetting(name) {
  try {
    return localStorage.getItem(PREFIX + name);
  } catch {
    return null;
  }
}

/**
 * @param {string} name
 * @param {string} value
 */
export function setSetting(name, value) {
  try {
    localStorage.setItem(PREFIX + name, value);
  } catch {
    /* private mode or storage full: the default applies next time */
  }
}

/** The prefix of the app's old name (Ghostwriter). Its settings move to PREFIX. */
const OLD_PREFIX = 'ghostwriter:';

/**
 * Moves the settings kept under the app's old name to the new name, then deletes the reading
 * places that versions before 0.2 saved for each book, and the style of a story guide that
 * versions before 0.4 saved.
 */
export function forgetOldData() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(OLD_PREFIX)) continue;
      const name = key.slice(OLD_PREFIX.length);
      const value = localStorage.getItem(key);
      if (value !== null && localStorage.getItem(PREFIX + name) === null) localStorage.setItem(PREFIX + name, value);
      localStorage.removeItem(key);
    }
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(`${PREFIX}position:`) || key === `${PREFIX}style`) localStorage.removeItem(key);
    }
  } catch {
    /* no storage: nothing to delete */
  }
}
