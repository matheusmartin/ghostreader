// Checks a book file against the format in format.js. Returns every problem
// found, with its path, so an author can fix a whole file in one pass.
// `npm run validate` runs it on every bundled book, together with the content
// checks of lint.js.

import { BOOK_TYPES, CHART_KINDS, SCREEN_TYPES } from './format.js';

/** @import { Book } from './format.js' */

/**
 * An object of the file, before the check: its fields can have any value.
 * @typedef {Record<string, any>} Raw
 */

/**
 * @typedef {object} ValidationResult
 * @property {Book | null} book
 * @property {string[]} errors
 */

const ID = /^[a-z0-9][a-z0-9-]*$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {unknown} raw
 * @returns {ValidationResult}
 */
export function validateBook(raw) {
  /** @type {string[]} */
  const errors = [];
  /** @type {(path: string, msg: string) => void} */
  const err = (path, msg) => {
    errors.push(path ? `${path}: ${msg}` : msg);
  };

  /** @type {(path: string, key: string) => string} */
  const at = (path, key) => (path ? `${path}.${key}` : key);
  /** @type {(v: unknown) => v is Raw} */
  const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
  /** @type {(v: unknown) => v is string} */
  const isStr = (v) => typeof v === 'string' && v.trim() !== '';
  /** @type {(o: Raw, key: string, path: string, required?: boolean) => void} */
  const str = (o, key, path, required = true) => {
    const v = o[key];
    if (v === undefined) {
      if (required) err(path, `missing "${key}"`);
    } else if (!isStr(v)) err(path, `"${key}" must be a non-empty string`);
  };
  /** @type {(o: Raw, key: string, path: string) => void} */
  const bool = (o, key, path) => {
    if (o[key] !== undefined && typeof o[key] !== 'boolean') {
      err(path, `"${key}" must be true or false`);
    }
  };
  /**
   * @type
   *     {(o: Raw, key: string, path: string, min?: number) => unknown[] | null}
   */
  const arr = (o, key, path, min = 1) => {
    const v = o[key];
    if (!Array.isArray(v)) {
      err(path, `"${key}" must be a list`);
      return null;
    }
    if (v.length < min) {
      err(path, `"${key}" needs at least ${min} item${min === 1 ? '' : 's'}`);
    }
    return v;
  };
  /** @type {(o: Raw, key: string, path: string, min?: number) => string[]} */
  const strList = (o, key, path, min = 1) => {
    const list = arr(o, key, path, min);
    list?.forEach((v, i) => {
      if (!isStr(v)) {
        err(`${at(path, key)}[${i}]`, 'must be a non-empty string');
      }
    });
    return (list ?? []).filter(isStr);
  };
  /** @type {(o: Raw, key: string, path: string) => string[]} */
  const optStrList = (o, key, path) =>
    o[key] === undefined ? [] : strList(o, key, path, 0);
  /**
   * @type {(o: Raw, key: string, path: string, each: (item: Raw, path: string,
   *     i: number) => void, min?: number) => Raw[]}
   */
  const objList = (o, key, path, each, min = 1) => {
    const list = arr(o, key, path, min);
    list?.forEach((v, i) => {
      const p = `${at(path, key)}[${i}]`;
      if (isObj(v)) each(v, p, i);
      else err(p, 'must be an object');
    });
    return (list ?? []).filter(isObj);
  };
  // One colour scheme for the whole book: parts and groups no longer take a
  // colour.
  /** @type {(o: Raw, path: string) => void} */
  const theme = (o, path) => {
    if (o.theme !== undefined) {
      err(
        path,
        '"theme" is no longer used (one colour for the whole book): remove it',
      );
    }
  };
  /** @type {(o: Raw, path: string) => void} */
  const only = (o, path) => {
    if (o.only !== undefined && o.only !== 'app' && o.only !== 'pdf') {
      err(path, '"only" must be "app" or "pdf"');
    }
  };
  /**
   * Names must be unique in a list; returns the set.
   * @type {(list: string[], path: string, what: string) => Set<string>}
   */
  const names = (list, path, what) => {
    /** @type {Set<string>} */
    const seen = new Set();
    for (const n of list) {
      if (seen.has(n)) err(path, `${what} "${n}" is used twice`);
      seen.add(n);
    }
    return seen;
  };
  /**
   * @type {(set: Set<string>, list: string[], path: string, what: string) =>
   *     void}
   */
  const known = (set, list, path, what) => {
    for (const n of list) {
      if (!set.has(n)) err(path, `"${n}" is not in ${what}`);
    }
  };
  /** @type {(items: Raw[], path: string, exactlyOne?: boolean) => void} */
  const atMostOneKey = (items, path, exactlyOne = false) => {
    const keys = items.filter((it) => it.key === true).length;
    if (keys > 1) err(path, 'mark at most one item as "key"');
    if (exactlyOne && keys === 0) {
      err(path, 'mark one item as "key" (the turning point)');
    }
  };

  /** @type {(s: Raw, p: string) => void} */
  const chart = (s, p) => {
    if (!CHART_KINDS.includes(s.chart)) {
      err(p, `"chart" must be one of ${CHART_KINDS.join(', ')}`);
      return;
    }
    switch (s.chart) {
      case 'bars':
        objList(s, 'data', p, (d, dp) => {
          str(d, 'label', dp);
          bool(d, 'focus', dp);
          if (
            typeof d.value !== 'number' ||
            !Number.isFinite(d.value) ||
            d.value < 0
          ) {
            err(dp, '"value" must be a number ≥ 0');
          }
        });
        break;
      case 'compare': {
        const cols = s.columns;
        if (
          !Array.isArray(cols) ||
          cols.length !== 2 ||
          cols.some((c) => !isStr(c))
        ) {
          err(p, '"columns" must be two strings');
        }
        arr(s, 'rows', p)?.forEach((r, i) => {
          if (!Array.isArray(r) || r.length !== 2 || r.some((c) => !isStr(c))) {
            err(`${p}.rows[${i}]`, 'must be two strings');
          }
        });
        str(s, 'key', p, false);
        if (s.negative !== undefined && s.negative !== 0 && s.negative !== 1) {
          err(p, '"negative" must be 0 or 1');
        }
        break;
      }
      case 'flow':
        str(s, 'start', p, false);
        str(s, 'key', p, false);
        objList(s, 'groups', p, (g, gp) => {
          str(g, 'label', gp, false);
          theme(g, gp);
          strList(g, 'items', gp);
        });
        break;
      case 'timeline': {
        const items = objList(
          s,
          'items',
          p,
          (it, ip) => {
            str(it, 'when', ip);
            str(it, 'title', ip, false);
            str(it, 'text', ip);
            bool(it, 'key', ip);
          },
          2,
        );
        atMostOneKey(items, p);
        break;
      }
      case 'network': {
        const centre = strList(s, 'centre', p);
        if (centre.length > 2) err(p, '"centre" takes one or two names');
        const nodes = objList(s, 'nodes', p, (n, np) => {
          str(n, 'name', np);
          str(n, 'note', np, false);
          str(n, 'tag', np, false);
        });
        const all = names(
          [...centre, ...nodes.map((n) => n.name).filter(isStr)],
          p,
          'name',
        );
        objList(
          s,
          'links',
          p,
          (l, lp) => {
            str(l, 'from', lp);
            str(l, 'to', lp);
            str(l, 'label', lp, false);
            bool(l, 'arrow', lp);
            known(all, [l.from, l.to].filter(isStr), lp, 'centre or nodes');
            if (l.from === l.to) err(lp, 'a link joins two different names');
          },
          0,
        );
        break;
      }
      case 'threads': {
        const cols = names(strList(s, 'columns', p), p, 'column');
        objList(s, 'threads', p, (t, tp) => {
          str(t, 'name', tp);
          str(t, 'text', tp, false);
          const appears = strList(t, 'appears', tp);
          const major = optStrList(t, 'major', tp);
          known(cols, [...appears, ...major], tp, '"columns"');
          for (const m of major) {
            if (!appears.includes(m)) {
              err(tp, `major "${m}" must also be in "appears"`);
            }
          }
        });
        break;
      }
      case 'cycle': {
        const nodes = objList(
          s,
          'nodes',
          p,
          (n, np) => {
            str(n, 'title', np);
            str(n, 'text', np, false);
            bool(n, 'key', np);
          },
          3,
        );
        if (nodes.length > 6) err(p, 'a cycle takes 3–6 nodes');
        atMostOneKey(nodes, p);
        str(s, 'centre', p, false);
        break;
      }
      case 'matrix': {
        const cols = strList(s, 'columns', p);
        objList(s, 'rows', p, (r, rp) => {
          str(r, 'label', rp);
          bool(r, 'focus', rp);
          const cells = r.cells;
          if (
            !Array.isArray(cells) ||
            cells.some((c) => typeof c !== 'boolean')
          ) {
            err(rp, '"cells" must be a list of true or false');
          } else if (cells.length !== cols.length) {
            err(rp, `"cells" needs ${cols.length} values, one per column`);
          }
        });
        str(s, 'key', p, false);
        break;
      }
      case 'branches': {
        str(s, 'start', p);
        const opts = objList(
          s,
          'options',
          p,
          (o, op) => {
            str(o, 'title', op);
            str(o, 'text', op, false);
            bool(o, 'key', op);
            bool(o, 'negative', op);
          },
          2,
        );
        if (opts.length > 4) err(p, 'branches take 2–4 options');
        atMostOneKey(opts, p);
        break;
      }
      case 'layers': {
        const rings = objList(
          s,
          'rings',
          p,
          (r, rp) => {
            str(r, 'title', rp);
            str(r, 'text', rp, false);
          },
          2,
        );
        if (rings.length > 5) err(p, 'layers take 2–5 rings');
        break;
      }
      case 'mindmap': {
        str(s, 'centre', p);
        const branches = objList(
          s,
          'branches',
          p,
          (b, bp) => {
            str(b, 'title', bp);
            str(b, 'note', bp, false);
            optStrList(b, 'leaves', bp);
            bool(b, 'key', bp);
          },
          2,
        );
        names(branches.map((b) => b.title).filter(isStr), p, 'branch title');
        atMostOneKey(branches, p);
        break;
      }
      case 'xy': {
        const data = s.mode === 'data';
        if (s.mode !== undefined && s.mode !== 'scale' && s.mode !== 'data') {
          err(p, '"mode" must be "scale" or "data"');
        }
        for (const axis of ['x', 'y']) {
          const a = s[axis];
          if (!a || typeof a !== 'object') {
            err(p, `missing "${axis}"`);
            continue;
          }
          str(a, 'label', `${p}.${axis}`);
          str(a, 'low', `${p}.${axis}`, !data);
          str(a, 'high', `${p}.${axis}`, !data);
          str(a, 'unit', `${p}.${axis}`, false);
        }
        const points = objList(
          s,
          'points',
          p,
          (pt, pp) => {
            str(pt, 'label', pp);
            str(pt, 'note', pp, false);
            bool(pt, 'key', pp);
            if (
              pt.side !== undefined &&
              !['right', 'left', 'above', 'below'].includes(pt.side)
            ) {
              err(pp, '"side" must be right, left, above or below');
            }
            for (const k of ['x', 'y']) {
              const v = pt[k];
              if (typeof v !== 'number' || !Number.isFinite(v)) {
                err(pp, `"${k}" must be a number`);
              } else if (!data && (v < 0 || v > 4)) {
                err(
                  pp,
                  `"${k}" must be 0–4 on the book's scale (none, little, some, much, most); use "mode": "data" for the book's numbers`,
                );
              }
            }
          },
          2,
        );
        const all = names(
          points.map((pt) => pt.label).filter(isStr),
          p,
          'label',
        );
        atMostOneKey(points, p);
        if (
          s.quadrants !== undefined &&
          (!Array.isArray(s.quadrants) ||
            s.quadrants.length !== 4 ||
            s.quadrants.some((q) => typeof q !== 'string'))
        ) {
          err(
            p,
            '"quadrants" must be four strings: top left, top right, bottom left, bottom right ("" for none)',
          );
        }
        if (data && s.quadrants !== undefined) {
          err(p, '"quadrants" are for "scale" mode only');
        }
        if (s.arrows !== undefined) {
          objList(
            s,
            'arrows',
            p,
            (a, ap) => {
              str(a, 'from', ap);
              str(a, 'to', ap);
              str(a, 'label', ap, false);
              known(all, [a.from, a.to].filter(isStr), ap, 'point labels');
            },
            0,
          );
        }
        break;
      }
      default:
        throw new Error(`No format check for chart "${s.chart}"`);
    }
  };

  /** @type {(s: Raw, p: string) => void} */
  const screen = (s, p) => {
    if (!SCREEN_TYPES.includes(s.type)) {
      err(p, `"type" must be one of ${SCREEN_TYPES.join(', ')}`);
      return;
    }
    only(s, p);
    switch (s.type) {
      case 'summary':
        str(s, 'label', p);
        str(s, 'text', p);
        if (s.takeaway !== undefined) {
          if (isObj(s.takeaway)) {
            str(s.takeaway, 'label', `${p}.takeaway`);
            str(s.takeaway, 'text', `${p}.takeaway`);
          } else err(p, '"takeaway" must be an object with label and text');
        }
        break;
      case 'points':
        str(s, 'label', p);
        if (s.style !== undefined && s.style !== 'bar' && s.style !== 'box') {
          err(p, '"style" must be "bar" or "box"');
        }
        objList(s, 'items', p, (it, ip) => {
          str(it, 'title', ip);
          str(it, 'text', ip);
          str(it, 'tag', ip, false);
        });
        break;
      case 'steps':
        str(s, 'label', p);
        strList(s, 'steps', p);
        break;
      case 'list':
        str(s, 'label', p);
        objList(s, 'rows', p, (r, rp) => {
          str(r, 'name', rp);
          str(r, 'text', rp);
          str(r, 'meta', rp, false);
        });
        break;
      case 'quiz':
        str(s, 'label', p);
        objList(s, 'questions', p, (q, qp) => {
          str(q, 'q', qp);
          str(q, 'a', qp);
        });
        break;
      case 'text':
        str(s, 'label', p, false);
        strList(s, 'paragraphs', p);
        break;
      case 'scenes': {
        str(s, 'label', p, false);
        const people = objList(s, 'people', p, (pp, ppp) => {
          str(pp, 'name', ppp);
          str(pp, 'tag', ppp, false);
        });
        const cast = names(
          people.map((x) => x.name).filter(isStr),
          p,
          'person',
        );
        const focus = optStrList(s, 'focus', p);
        if (focus.length > 2) {
          err(
            p,
            '"focus" takes 1 or 2 names: the main character, then a second person',
          );
        }
        known(cast, focus, p, '"people"');
        const scenes = objList(s, 'scenes', p, (sc, sp) => {
          str(sc, 'text', sp);
          bool(sc, 'key', sp);
          const w = strList(sc, 'with', sp);
          const off = optStrList(sc, 'off', sp);
          known(cast, [...w, ...off], sp, '"people"');
          for (const n of off) {
            if (w.includes(n)) err(sp, `"${n}" is in both "with" and "off"`);
          }
        });
        atMostOneKey(scenes, p, true);
        for (const n of cast) {
          if (
            !scenes.some((sc) =>
              [sc.with, sc.off].some((l) => Array.isArray(l) && l.includes(n)),
            )
          ) {
            err(p, `"${n}" is in no scene`);
          }
        }
        break;
      }
      case 'figure':
        str(s, 'label', p, false);
        str(s, 'alt', p);
        str(s, 'caption', p, false);
        if (typeof s.svg !== 'string' || !/^\s*<svg[\s>]/.test(s.svg)) {
          err(p, '"svg" must be a string that starts with <svg');
        }
        break;
      case 'chart':
        str(s, 'label', p, false);
        str(s, 'caption', p, false);
        chart(s, p);
        break;
      default:
        throw new Error(`No format check for screen "${s.type}"`);
    }
  };

  if (!isObj(raw)) {
    return { book: null, errors: ['the book must be a JSON object'] };
  }

  if (raw.format !== 1) err('', '"format" must be 1');
  str(raw, 'id', '');
  if (typeof raw.id === 'string' && !ID.test(raw.id)) {
    err('', '"id" may use only letters, digits and hyphens');
  }
  if (!BOOK_TYPES.includes(raw.type)) {
    err('', `"type" must be one of ${BOOK_TYPES.join(', ')}`);
  }
  for (const k of ['style', 'guide']) {
    if (raw[k] !== undefined) {
      err('', `"${k}" is no longer used (every guide is one file): remove it`);
    }
  }
  str(raw, 'title', '');
  str(raw, 'author', '');
  for (const k of ['subtitle', 'edition', 'upTo']) {
    str(raw, k, '', false);
  }
  if (raw.year !== undefined && !Number.isInteger(raw.year)) {
    err('', '"year" must be a whole number');
  }
  bool(raw, 'sample', '');
  if (raw.source !== undefined) {
    if (!isObj(raw.source)) err('', '"source" must be an object');
    else {
      if (raw.source.kind !== 'book-file' && raw.source.kind !== 'summaries') {
        err('source', '"kind" must be "book-file" or "summaries"');
      }
      str(raw.source, 'file', 'source', false);
      str(raw.source, 'skill', 'source', false);
      if (
        raw.source.effort !== undefined &&
        !['light', 'standard', 'full'].includes(raw.source.effort)
      ) {
        err('source', '"effort" must be light, standard or full');
      }
      if (
        raw.source.written !== undefined &&
        !(
          typeof raw.source.written === 'string' &&
          DATE.test(raw.source.written)
        )
      ) {
        err('source', '"written" must be a date, YYYY-MM-DD');
      }
    }
  }

  /** @type {Set<string>} */
  const ids = new Set();
  /** @type {(o: Raw, p: string) => void} */
  const uniqueId = (o, p) => {
    str(o, 'id', p);
    if (typeof o.id !== 'string') return;
    if (!ID.test(o.id)) err(p, '"id" may use only letters, digits and hyphens');
    if (ids.has(o.id)) err(p, `id "${o.id}" is used twice`);
    ids.add(o.id);
  };

  let screens = 0;
  objList(raw, 'parts', '', (part, pp) => {
    uniqueId(part, pp);
    str(part, 'label', pp, false);
    str(part, 'title', pp, false);
    theme(part, pp);
    objList(part, 'chapters', pp, (ch, cp) => {
      uniqueId(ch, cp);
      str(ch, 'number', cp);
      str(ch, 'title', cp);
      if (
        ch.length !== undefined &&
        !(typeof ch.length === 'number' && ch.length > 0)
      ) {
        err(cp, '"length" must be a number > 0');
      }
      bool(ch, 'opener', cp);
      if (ch.screens !== undefined && ch.sections !== undefined) {
        err(cp, 'use "screens" or "sections", not both');
      }
      if (ch.screens !== undefined) {
        objList(ch, 'screens', cp, screen);
        screens += Array.isArray(ch.screens) ? ch.screens.length : 0;
      }
      if (ch.sections !== undefined) {
        objList(ch, 'sections', cp, (sec, sp) => {
          if (sec.id !== undefined) uniqueId(sec, sp);
          str(sec, 'title', sp);
          only(sec, sp);
          objList(sec, 'screens', sp, screen);
          screens += Array.isArray(sec.screens) ? sec.screens.length : 0;
        });
      }
    });
  });
  if (errors.length === 0 && screens === 0) {
    err('', 'the book has no screens: write at least one chapter');
  }

  return {
    book:
      errors.length === 0
        ? /** @type {Book} */ (/** @type {unknown} */ (raw))
        : null,
    errors,
  };
}
