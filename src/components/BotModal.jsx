import React, { useEffect, useState } from 'react';
import { CheckCircle2, Droplet, XCircle } from 'lucide-react';
import { BOT_COINS, BOT_DAILY_QUESTIONS, pickBotQuestion } from '../data/dailyJobs.js';
import { getLocalDateKey, useGameStore } from '../state/useGameStore.js';
import { play } from '../utils/sfx.js';
import { Coins, MathText, Sheet } from './ui.jsx';

function shuffled(options) {
  const list = options.map((text, index) => ({ text, index }));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function nextQuestion() {
  const state = useGameStore.getState();
  const today = getLocalDateKey();
  const asked = state.bot?.date === today ? state.bot.askedToday.length : 0;
  if (asked >= BOT_DAILY_QUESTIONS) return null;
  const q = pickBotQuestion(state);
  return q && { ...q, choices: shuffled(q.options) };
}

export default function BotModal() {
  const open = useGameStore((s) => s.activeModal === 'bot');
  return open ? <BotDialog /> : null;
}

function BotDialog() {
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const answerBot = useGameStore((s) => s.answerBot);
  const asked = useGameStore((s) => s.bot?.askedToday.length ?? 0);
  const [question, setQuestion] = useState(nextQuestion);
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  const correct = answered && picked === question.correctIndex;

  useEffect(() => play('talk'), []);

  const choose = (index) => {
    if (answered) return;
    setPicked(index);
    answerBot(question.id, index === question.correctIndex);
  };

  const says = !question
    ? 'That’s everything for today. Come back tomorrow!'
    : answered
    ? correct
      ? 'Spot on!'
      : 'Not this time. I’ll ask you this one again another day.'
    : question.isReview
    ? 'We missed this one before. Want another go?'
    : `Question ${asked + 1} of ${BOT_DAILY_QUESTIONS} today.`;

  return (
    <Sheet
      label="Pip's question"
      onClose={closeModal}
      closeId="btn-close-bot"
      width="max-w-[620px]"
      title={
        <span className="flex items-center gap-3.5">
          <PipFace happy={!answered || correct} />
          <span role="status" className="text-[22px] leading-tight">{says}</span>
        </span>
      }
    >
      {question && (
        <div className="overflow-y-auto px-5 pb-6 pt-2 sm:px-7 sm:pb-7">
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
                  onClick={() => choose(index)}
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
          {!answered ? (
            <p className="mt-4 flex flex-wrap items-center gap-1 text-ink-soft">
              Get it right for <Coins n={BOT_COINS} /> and <Droplet className="h-5 w-5 fill-[#36A9E1] text-[#1B7FB3]" aria-hidden="true" /> 1 water.
            </p>
          ) : (
            <>
              <p className="mt-4 text-[17px] leading-relaxed">
                <MathText>{question.explanation}</MathText>
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  id="btn-bot-next"
                  type="button"
                  onClick={() => {
                    const q = nextQuestion();
                    if (!q) return closeModal();
                    setQuestion(q);
                    setPicked(null);
                    return undefined;
                  }}
                  className="btn btn-go"
                >
                  {asked >= BOT_DAILY_QUESTIONS ? 'Done for today' : 'Next question'}
                </button>
                <button type="button" onClick={() => openModal('module', { moduleCode: question.moduleCode })} className="btn btn-quiet">
                  Open the {question.moduleCode} book
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}

function PipFace({ happy }) {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden="true">
      <rect x="9" y="20" width="46" height="36" rx="12" fill="#FFF6E5" stroke="#BFD5D6" strokeWidth="2" />
      <rect x="15" y="27" width="34" height="22" rx="7" fill="#22364A" />
      <ellipse cx="25" cy="36" rx="3" ry="4" fill="#8FF5E4" />
      <ellipse cx="39" cy="36" rx="3" ry="4" fill="#8FF5E4" />
      <path d={happy ? 'M28 43 q4 3.5 8 0' : 'M28 44.5 h8'} stroke="#8FF5E4" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M12 22 a20 17 0 0 1 40 0 z" fill="#FFC233" />
      <rect x="7" y="20" width="50" height="5" rx="2.5" fill="#EFA91A" />
    </svg>
  );
}
