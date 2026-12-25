import { useEffect, useRef, useState } from 'react';
import { examGame } from '../../data/games';
import { GameResult } from './GameResult';
import { pick } from './pick';

export default function BirthdayExam() {
  const [step, setStep] = useState(-1);
  const [chosen, setChosen] = useState<number | null>(null);
  const [title, setTitle] = useState(() => pick(examGame.titles));
  const next = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (chosen !== null) next.current?.focus({ preventScroll: true });
  }, [chosen]);
  useEffect(() => {
    if (step >= 0) heading.current?.focus({ preventScroll: true });
  }, [step]);

  const advance = () => {
    setChosen(null);
    setStep((n) => n + 1);
  };

  if (step < 0) {
    return (
      <div className="game">
        <div className="arena">
          <div className="game__start">
            <p className="game__intro">{examGame.intro}</p>
            <button type="button" className="button button--main" onClick={advance}>
              Begin the exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step >= examGame.questions.length) {
    return (
      <div className="game">
        <div className="arena certificate">
          <GameResult
            headline={title}
            text={`Rajalaxmi Priyadarshini Bisoi passed with ${examGame.score}.`}
            note="This title is valid for life and cannot be used to skip queues."
            onAgain={() => {
              setTitle((previous) => pick(examGame.titles, previous));
              setStep(0);
            }}
          />
        </div>
      </div>
    );
  }

  const { question, answers } = examGame.questions[step]!;
  const last = step === examGame.questions.length - 1;
  return (
    <div className="game">
      <div className="game__bar">
        <span>
          Question <b>{step + 1}</b> of {examGame.questions.length}
        </span>
      </div>
      <div className="arena exam">
        <h3 ref={heading} tabIndex={-1} className="exam__question">
          {question}
        </h3>
        <div className="exam__answers">
          {answers.map((answer, i) => (
            <button
              key={answer.text}
              type="button"
              className="exam__answer"
              data-chosen={chosen === i}
              disabled={chosen !== null && chosen !== i}
              aria-pressed={chosen === i}
              onClick={() => setChosen(i)}
            >
              {answer.text}
            </button>
          ))}
        </div>
        <div className="exam__reply" aria-live="polite">
          {chosen !== null && <p>{answers[chosen]!.reply}</p>}
        </div>
        {chosen !== null && (
          <button ref={next} type="button" className="button button--main" onClick={advance}>
            {last ? 'See my result' : 'Next question'}
          </button>
        )}
      </div>
    </div>
  );
}
