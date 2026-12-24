import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, expect, it, vi } from 'vitest';
import { Button } from './button.jsx';

afterEach(cleanup);

it('runs its action, and the main one looks different', () => {
  const onClick = vi.fn();
  render(<Button text="Open" onClick={onClick} primary />);
  render(<Button text="Close" onClick={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open' }));
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.getByRole('button', { name: 'Open' }).className).toBe(
    'btn primary',
  );
  expect(screen.getByRole('button', { name: 'Close' }).className).toBe('btn');
});
