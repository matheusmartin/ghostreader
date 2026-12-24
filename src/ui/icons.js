// The icons of the menu: lines in the colour of the text, 24 × 24. The text or the aria-label beside
// an icon says what it does, so a screen reader skips the icon.

const PATHS = {
  library: '<path d="M5 4v16M10 4v16M14.5 4.8l4.6 14.8"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  update: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4v5h-5"/>',
  print: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};

/**
 * @param {keyof typeof PATHS} name
 * @returns {Element}
 */
export function icon(name) {
  const t = document.createElement('template');
  t.innerHTML =
    '<svg class="icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    `${PATHS[name]}</svg>`;
  return /** @type {Element} */ (t.content.firstElementChild);
}
