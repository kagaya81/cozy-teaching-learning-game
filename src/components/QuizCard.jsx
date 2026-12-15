import React from 'react';
import { CheckCircle2, Droplet, XCircle } from 'lucide-react';
import { Coins, MathText } from './ui.jsx';

// Adds shuffled `choices`, each remembering its place in the original options.
export function withChoices(question) {
  if (!question) return null;
  const choices = question.options.map((text, index) => ({ text, index }));
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { ...question, choices };
}

/* One multiple-choice question, asked by Pip or by a friend. `picked` is null until answered. */
export default function QuizCard({ question, picked, onPick }) {
  const answered = picked !== null;
  const correct = answered && picked === question.correctIndex;
  return (
    <>
      <p className="text-ink-soft">
        From {question.moduleCode}, {question.moduleTitle}
      </p>
      <p className="q mt-1 text-xl font-semibold leading-snug">
        <MathText>{question.question}</MathText>
      </p>
      <div className="mt-4 grid gap-2">
        {question.choices.map(({ text, index }) => {
          const isAnswer = answered && index === question.correctIndex;
          const isWrongPick = answered && index === picked && !correct;
          return (
            <button
              key={index}
              type="button"
              data-choice={index}
              disabled={answered}
              onClick={() => onPick(index)}
              className={`choice flex min-h-12 items-center gap-3 px-4 py-2.5 text-[17px] leading-snug ${
                isAnswer ? '!border-leaf !bg-leaf-pale' : isWrongPick ? '!border-coral !bg-coral-pale' : ''
              }`}
            >
              <span className="flex-1">
                <MathText>{text}</MathText>
              </span>
              {isAnswer && <CheckCircle2 className="h-6 w-6 shrink-0 fill-leaf text-white" aria-label="Right answer" />}
              {isWrongPick && <XCircle className="h-6 w-6 shrink-0 fill-coral text-white" aria-label="Your answer, not right" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className="mt-4 text-[17px] leading-relaxed">
          <MathText>{question.explanation}</MathText>
        </p>
      )}
    </>
  );
}

export function QuizReward({ coins }) {
  return (
    <p className="mt-4 flex flex-wrap items-center gap-1 text-ink-soft">
      Get it right for <Coins n={coins} /> and{' '}
      <Droplet className="h-5 w-5 fill-[#36A9E1] text-[#1B7FB3]" aria-hidden="true" /> 1 water.
    </p>
  );
}
