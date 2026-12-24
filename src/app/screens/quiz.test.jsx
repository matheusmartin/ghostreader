import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, expect, it } from 'vitest';
import { Quiz } from './quiz.jsx';

afterEach(cleanup);

it('shows the answer of a question after a tap, and hides it after another', () => {
  render(
    <Quiz
      screen={{
        type: 'quiz',
        label: 'Test yourself',
        questions: [{ q: 'Who?', a: 'Nick.' }],
      }}
    />,
  );
  const question = screen.getByRole('button', { name: /Who\?/ });
  const answer = screen.getByText('Nick.');
  expect(answer.hidden).toBe(true);
  fireEvent.click(question);
  expect(answer.hidden).toBe(false);
  expect(question.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(question);
  expect(answer.hidden).toBe(true);
});
