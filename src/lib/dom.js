// Small DOM helpers. Text always goes in as text, never as HTML, except through `rich()`,
// which escapes first and then allows **bold** only.

/** @typedef {Node | string | number | null | undefined | false} Child */

export function h(
  tag,
  attrs = null,
  ...children
) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (typeof v === 'function') el.addEventListener(k.replace(/^on/, ''), v);
    else if (k === 'class') el.className = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

export function append(el, children) {
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ESC[c]);

/** Content text with typographic quotes and **bold** marks. */
export function rich(text, tag = 'span', className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.innerHTML = escapeHtml(smartQuotes(text)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  return el;
}

/**
 * Scene text: {when} in the accent colour and bold, [where] in bold, and **bold**.
 * "{That night} Maude waits in [the kitchen]." The marks are part of the sentence.
 */
export function sceneText(text, tag = 'p', className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.innerHTML = escapeHtml(smartQuotes(text))
    .replace(/\{([^{}]+)\}/g, '<b class="when">$1</b>')
    .replace(/\[([^[\]]+)\]/g, '<b class="where">$1</b>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  return el;
}

/** Scene text without its marks, for screen readers and word counts. */
export const plainScene = (text) => text.replace(/[{}[\]]|\*\*/g, '');

/** Typographic quotes and apostrophes, as The Economist style sets them. */
export function smartQuotes(s) {
  return s
    .replace(/(^|[\s(\[{—–-])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[{—–-])'/g, '$1‘')
    .replace(/'/g, '’');
}
