// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { sanitiseSvg } from './sanitise.js';

/**
 * @param {string} content
 * @returns {string} The content after the check.
 */
function clean(content) {
  return (
    sanitiseSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${content}</svg>`,
    )?.innerHTML ?? ''
  );
}

describe('sanitiseSvg', () => {
  it('keeps the shapes and the text, and leaves the size to the page', () => {
    const svg = sanitiseSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10"><text class="t1">Rome</text></svg>',
    );
    expect(svg?.querySelector('.t1')?.textContent).toBe('Rome');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 10 10');
    expect(svg?.hasAttribute('width')).toBe(false);
    expect(svg?.hasAttribute('height')).toBe(false);
  });

  it('removes what can run, load or change the page, at each depth', () => {
    for (const tag of [
      'script',
      'style',
      'image',
      'a',
      'foreignObject',
      'iframe',
      'animate',
    ]) {
      expect(clean(`<g><${tag}></${tag}></g>`), tag).not.toMatch(
        new RegExp(tag, 'i'),
      );
    }
  });

  it('removes the attributes with code, style or an address outside the drawing', () => {
    expect(
      clean('<rect onclick="go()" style="fill:red" class="k"/>'),
    ).not.toMatch(/onclick|style/);
    expect(clean('<use href="https://example.com/a.svg#b"/>')).not.toContain(
      'example.com',
    );
    expect(clean('<use href="#b"/>')).toContain('href="#b"');
    expect(clean('<rect fill="javascript:go()"/>')).not.toContain('javascript');
  });

  it('gives null for something that is not an SVG', () => {
    expect(sanitiseSvg('<p>Rome</p>')).toBeNull();
  });
});
