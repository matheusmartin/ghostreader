import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Rows } from './rows.jsx';

afterEach(cleanup);

it('shows a name and a text on each row, and more only where there is more', () => {
  const rows = [
    { name: 'Brooklyn', text: 'His home.', meta: 'Ch. 1' },
    { name: 'Paris', text: 'His plan.' },
  ];
  render(<Rows screen={{ type: 'list', label: 'Places', rows }} />);
  expect(screen.getByRole('heading', { name: 'Places' })).toBeTruthy();
  const items = screen.getAllByRole('listitem').map((item) => item.textContent);
  expect(items).toEqual(['BrooklynHis home.Ch. 1', 'ParisHis plan.']);
});
