import { useState } from 'preact/hooks';
import { Label } from '../components/label.jsx';
import { Rich } from '../components/rich.jsx';
import './quiz.css';

/**
 * @import { JSX } from 'preact'
 * @import { QuizScreen } from '../../model/format.js'
 */

/**
 * "Test yourself": a tap on a question shows its answer.
 * @param {object} props
 * @param {QuizScreen} props.screen
 * @returns {JSX.Element}
 */
export function Quiz({ screen }) {
  return (
    <>
      <Label>{screen.label}</Label>
      <ol class="quiz">
        {screen.questions.map((question, i) => (
          <Question number={i + 1} question={question.q} answer={question.a} />
        ))}
      </ol>
    </>
  );
}

/**
 * @param {object} props
 * @param {number} props.number
 * @param {string} props.question
 * @param {string} props.answer
 * @returns {JSX.Element}
 */
function Question({ number, question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button
        type="button"
        class="quiz-q"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span class="quiz-n">{`Q${number}`}</span>
        <Rich class="quiz-text" text={question} />
      </button>
      <Rich as="p" class="quiz-a" text={answer} hidden={!open} />
    </li>
  );
}
