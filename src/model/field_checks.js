// The checks of the fields of a book file. validate.js uses them.

/**
 * An object of the file, before the check: its fields can have any value.
 * @typedef {Record<string, any>} Raw
 */

const ID = /^[a-z0-9][a-z0-9-]*$/i;

/**
 * True if `v` is an object, not a list.
 * @param {unknown} v
 * @returns {v is Raw}
 */
export function isObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * True if `v` is a string with text.
 * @param {unknown} v
 * @returns {v is string}
 */
export function isText(v) {
  return typeof v === 'string' && v.trim() !== '';
}

/**
 * The path of the field `key` of the object at `path`.
 * @param {string} path
 * @param {string} key
 * @returns {string}
 */
function at(path, key) {
  return path ? `${path}.${key}` : key;
}

/**
 * Checks fields and keeps every problem, with its path. Each check gets an
 * object `o` of the file, the name `key` of the field and the `path` of the
 * object.
 */
export class FieldChecks {
  /** @type {string[]} */
  errors = [];
  /**
   * The ids of the book, its parts, its chapters and its sections.
   * @type {Set<string>}
   * @private
   */
  ids = new Set();

  /**
   * @param {string} path
   * @param {string} message
   */
  error(path, message) {
    this.errors.push(path ? `${path}: ${message}` : message);
  }

  /**
   * @param {Raw} o
   * @param {string} key
   * @param {string} path
   * @param {boolean} [required] Default: true.
   */
  text(o, key, path, required = true) {
    const v = o[key];
    if (v === undefined) {
      if (required) this.error(path, `missing "${key}"`);
    } else if (!isText(v)) {
      this.error(path, `"${key}" must be a non-empty string`);
    }
  }

  /**
   * @param {Raw} o
   * @param {string} key
   * @param {string} path
   */
  flag(o, key, path) {
    if (o[key] !== undefined && typeof o[key] !== 'boolean') {
      this.error(path, `"${key}" must be true or false`);
    }
  }

  /**
   * @param {Raw} o
   * @param {string} key
   * @param {string} path
   * @param {number} [min] The fewest items. Default: 1.
   * @returns {unknown[] | null} Null if the field is not a list.
   */
  list(o, key, path, min = 1) {
    const v = o[key];
    if (!Array.isArray(v)) {
      this.error(path, `"${key}" must be a list`);
      return null;
    }
    if (v.length < min) {
      const items = min === 1 ? 'item' : 'items';
      this.error(path, `"${key}" needs at least ${min} ${items}`);
    }
    return v;
  }

  /**
   * @param {Raw} o
   * @param {string} key
   * @param {string} path
   * @param {number} [min] The fewest items. Default: 1.
   * @returns {string[]} The correct items.
   */
  texts(o, key, path, min = 1) {
    const list = this.list(o, key, path, min) ?? [];
    list.forEach((v, i) => {
      if (!isText(v)) {
        this.error(`${at(path, key)}[${i}]`, 'must be a non-empty string');
      }
    });
    return list.filter(isText);
  }

  /**
   * @param {Raw} o
   * @param {string} key
   * @param {string} path
   * @returns {string[]}
   */
  optionalTexts(o, key, path) {
    return o[key] === undefined ? [] : this.texts(o, key, path, 0);
  }

  /**
   * @param {Raw} o
   * @param {string} key
   * @param {string} path
   * @param {(item: Raw, path: string) => void} each Checks one item.
   * @param {number} [min] The fewest items. Default: 1.
   * @returns {Raw[]} The items that are objects.
   */
  objects(o, key, path, each, min = 1) {
    const list = this.list(o, key, path, min) ?? [];
    list.forEach((v, i) => {
      const itemPath = `${at(path, key)}[${i}]`;
      if (isObject(v)) each(v, itemPath);
      else this.error(itemPath, 'must be an object');
    });
    return list.filter(isObject);
  }

  /**
   * One colour scheme for the whole book: parts and groups take no colour.
   * @param {Raw} o
   * @param {string} path
   */
  noTheme(o, path) {
    if (o.theme !== undefined) {
      this.error(
        path,
        '"theme" is no longer used (one colour for the whole book): remove it',
      );
    }
  }

  /**
   * @param {Raw} o
   * @param {string} path
   */
  only(o, path) {
    if (o.only !== undefined && o.only !== 'app' && o.only !== 'pdf') {
      this.error(path, '"only" must be "app" or "pdf"');
    }
  }

  /**
   * An id that no other part of the book has.
   * @param {Raw} o
   * @param {string} path
   */
  uniqueId(o, path) {
    this.text(o, 'id', path);
    if (typeof o.id !== 'string') return;
    this.idForm(o.id, path);
    if (this.ids.has(o.id)) this.error(path, `id "${o.id}" is used twice`);
    this.ids.add(o.id);
  }

  /**
   * @param {string} id
   * @param {string} path
   */
  idForm(id, path) {
    if (!ID.test(id)) {
      this.error(path, '"id" may use only letters, digits and hyphens');
    }
  }

  /**
   * @param {string[]} names
   * @param {string} path
   * @param {string} what What the names are. Example: "column".
   * @returns {Set<string>}
   */
  uniqueNames(names, path, what) {
    /** @type {Set<string>} */
    const seen = new Set();
    for (const name of names) {
      if (seen.has(name)) this.error(path, `${what} "${name}" is used twice`);
      seen.add(name);
    }
    return seen;
  }

  /**
   * @param {Set<string>} known
   * @param {string[]} names
   * @param {string} path
   * @param {string} what Where the names must be. Example: "point labels".
   */
  knownNames(known, names, path, what) {
    for (const name of names) {
      if (!known.has(name)) this.error(path, `"${name}" is not in ${what}`);
    }
  }

  /**
   * At most one item is the key element.
   * @param {Raw[]} items
   * @param {string} path
   * @param {boolean} [required] True if there must be one. Default: false.
   */
  oneKey(items, path, required = false) {
    const keys = items.filter((it) => it.key === true).length;
    if (keys > 1) this.error(path, 'mark at most one item as "key"');
    if (required && keys === 0) {
      this.error(path, 'mark one item as "key" (the turning point)');
    }
  }
}
