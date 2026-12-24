// A screen is one piece of information: it must fit without scrolling.
// `fitScreen` makes the type a little smaller when a screen is too full; the
// real fix is to split the content into two screens.

const MIN_FIT = 0.72;

/**
 * Shrinks the type of a screen that is too full, down to 72 %. Run after the
 * screen is in the page.
 * @param {HTMLElement} screen
 */
export function fitScreen(screen) {
  const body = /** @type {HTMLElement | null} */ (
    screen.querySelector('.screen-body')
  );
  if (!body) return;
  body.style.setProperty('--fit', '1');
  const over = () => body.scrollHeight > body.clientHeight + 1;
  if (!over()) {
    screen.classList.remove('overfull');
    return;
  }
  // Text height grows about with the square of the type size, so start from the
  // square root.
  let fit = Math.max(
    MIN_FIT,
    Math.floor(Math.sqrt(body.clientHeight / body.scrollHeight) * 100) / 100,
  );
  body.style.setProperty('--fit', String(fit));
  while (over() && fit > MIN_FIT) {
    fit = Math.max(MIN_FIT, fit - 0.03);
    body.style.setProperty('--fit', String(fit));
  }
  // Still too full: mark it, so authors see it in development.
  screen.classList.toggle('overfull', over());
}
