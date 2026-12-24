import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it } from 'vitest';
import { Bars } from './bars.jsx';

afterEach(cleanup);

describe('Bars', () => {
  it('draws each bar to the scale of the longest one, with its number', () => {
    const data = [
      { label: 'Rome', value: 12500, focus: true },
      { label: 'Athens', value: 5000 },
    ];
    const { container } = render(
      <Bars chart={{ type: 'chart', chart: 'bars', data }} />,
    );
    const [rome, athens] = screen.getAllByRole('listitem');
    expect(rome.textContent).toBe('Rome12,500');
    expect(rome.classList.contains('focus')).toBe(true);
    expect(athens.classList.contains('focus')).toBe(false);
    const widths = [...container.querySelectorAll('.bar')].map((bar) =>
      /** @type {HTMLElement} */ (bar).style.getPropertyValue('--w'),
    );
    expect(widths).toEqual(['100%', '40%']);
  });
});
