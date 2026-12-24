// The marks in the text of the books. Text goes into the page as text, never as
// HTML: these functions split it into parts, and app/components/rich.jsx shows
// them.

/**
 * Typographic quotes and apostrophes, as The Economist style sets them.
 * @param {string} s
 * @returns {string}
 */
export function smartQuotes(s) {
  return s
    .replace(/(^|[\s([{—–-])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s([{—–-])'/g, '$1‘')
    .replace(/'/g, '’');
}

/** @typedef {{ text: string; bold: boolean }} RichRun */

/**
 * Content text with typographic quotes, split at the **bold** marks.
 * @param {string} text
 * @returns {RichRun[]}
 */
export function richRuns(text) {
  return smartQuotes(text)
    .split(/\*\*(.+?)\*\*/)
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((run) => run.text !== '');
}

/**
 * @typedef {string | { kind: 'when' | 'where' | 'bold'; parts: SceneRun[] }}
 *     SceneRun
 */

const SCENE_MARK = /\{([^{}]+)\}|\[([^[\]]+)\]|\*\*(.+?)\*\*/;

/**
 * Scene text: {when}, [where] and **bold**. A mark can be inside another one.
 * "{That night} Maude waits in [the kitchen]." The marks are part of the
 * sentence.
 * @param {string} text
 * @returns {SceneRun[]}
 */
export function sceneTextRuns(text) {
  /** @type {(rest: string) => SceneRun[]} */
  const split = (rest) => {
    const m = SCENE_MARK.exec(rest);
    if (!m) return rest ? [rest] : [];
    const [all, when, where, bold] = m;
    const kind =
      when !== undefined ? 'when' : where !== undefined ? 'where' : 'bold';
    const before = rest.slice(0, m.index);
    return [
      ...(before ? [before] : []),
      { kind, parts: split(when ?? where ?? bold) },
      ...split(rest.slice(m.index + all.length)),
    ];
  };
  return split(smartQuotes(text));
}
