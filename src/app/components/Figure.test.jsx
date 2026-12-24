import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Caption, Figure } from './Figure.jsx';

afterEach(cleanup);

it('has a box that takes the free height only for an SVG, and a caption', () => {
  render(<Figure>Bars</Figure>);
  render(<Figure svg>Loop</Figure>);
  render(<Caption text="One dot, one person" />);
  expect(screen.getByText('Bars').className).toBe('figure');
  expect(screen.getByText('Loop').className).toBe('figure svg-figure');
  expect(screen.getByText('One dot, one person')).toBeTruthy();
});
