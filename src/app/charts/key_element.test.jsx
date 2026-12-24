import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { KeyElement } from './key_element.jsx';

afterEach(cleanup);

it('shows the conclusion with the class of its place', () => {
  render(<KeyElement class="mx-key" text="Rome wins" />);
  expect(screen.getByText('Rome wins').className).toBe('mx-key key');
});
