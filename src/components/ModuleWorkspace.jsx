import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { MODULES_BY_CODE } from '../data/modules/index.js';
import { useGameStore } from '../state/useGameStore.js';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';
import { Coins, MathText, Sheet, bookColor } from './ui.jsx';

export default function ModuleWorkspace() {
  const {
    activeModal,
    selectedModuleCode,
    moduleTab,
    closeModal,
    openModal,
    moduleProgress,
    unlockedTrophies,
    markCardRead,
    submitQuizAttempt,
    completeChallenge,
    showActionToast,
  } = useGameStore();

  const mod = selectedModuleCode ? MODULES_BY_CODE[selectedModuleCode] : null;
  const [activeTab, setActiveTab] = useState('notes');
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showHints, setShowHints] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  // Challenge state
  const [challengeChoices, setChallengeChoices] = useState({});
  const [challengeSubmitted, setChallengeSubmitted] = useState(false);
  const [challengeOutcome, setChallengeOutcome] = useState(null);

  useEffect(() => {
    setActiveTab(moduleTab || 'notes');
    setSelectedCardIdx(0);
    setQuizAnswers({});
    setShowHints({});
    setQuizResult(null);
    setChallengeChoices({});
    setChallengeSubmitted(false);
    setChallengeOutcome(null);
  }, [selectedModuleCode, activeModal, moduleTab]);

  if (activeModal !== 'module' || !mod) return null;

  const mp = moduleProgress[mod.code] || {
    readCards: [],
    bestQuizScore: 0,
    quizCompleted: false,
    challengeCompleted: false,
  };
  const isMastered = Boolean(unlockedTrophies[mod.masteryTrophyId]);
  const activeCard = mod.contentCards[selectedCardIdx] || mod.contentCards[0];
  const cardAlreadyRead = mp.readCards.includes(activeCard.id);

  const handleReadCard = () => {
    const res = markCardRead(mod.code, activeCard.id);
    if (res.firstTime) {
      showActionToast(`Notes finished. +${res.coinsEarned} Coins and 1 water.`);
    }
  };

  const evaluateQuizAnswer = (q, rawVal) => {
    if (q.type === 'numeric') {
      const parsed = parseFloat(String(rawVal ?? '').replace(/,/g, '').trim());
      if (Number.isNaN(parsed)) return false;
      return Math.abs(parsed - q.expected) <= (q.tolerance ?? 1);
    }
    return Number(rawVal) === q.correctIndex;
  };

  const handleSubmitQuiz = (e) => {
    e.preventDefault();
    let correctCount = 0;
    for (const q of mod.quizzes) {
      if (evaluateQuizAnswer(q, quizAnswers[q.id])) {
        correctCount += 1;
      }
    }
    const res = submitQuizAttempt(mod.code, correctCount, mod.quizzes.length);
    setQuizResult({ ...res, correctCount, totalCount: mod.quizzes.length });
  };

  const activeChallenge = mod.challenges[0];

  const handleSubmitChallenge = () => {
    const steps = activeChallenge.steps;
    const allCorrect = steps.every((s, idx) => challengeChoices[idx] === s.correctIndex);
    setChallengeSubmitted(true);
    if (allCorrect) {
      const res = completeChallenge(mod.code, activeChallenge.coinReward);
      setChallengeOutcome({ ok: true, ...res });
    } else {
      setChallengeOutcome({ ok: false });
    }
  };

  const color = bookColor(mod);
  const nextUnread = mod.contentCards.findIndex((c, i) => i !== selectedCardIdx && !mp.readCards.includes(c.id));
  const cardsRead = Math.min(mp.readCards.length, mod.contentCards.length);
  const tabs = [
    ['notes', 'Notes', cardsRead === mod.contentCards.length],
    ['quiz', 'Quiz', mp.quizCompleted],
    ['challenge', 'Challenge', mp.challengeCompleted],
  ];
  const goTab = (id) => {
    setActiveTab(id);
    document.getElementById('module-body')?.scrollTo(0, 0);
  };

  return (
    <Sheet
      label={`${mod.code} ${mod.title}`}
      tone={color}
      onClose={closeModal}
      closeId="btn-close-module"
      width="max-w-[860px]"
      title={
        <>
          <span className="block text-lg font-semibold opacity-90">{mod.code}</span>
          {mod.title}
        </>
      }
      headExtra={
        <button
          id="btn-back-to-bookshelf"
          type="button"
          onClick={() => openModal('bookshelf')}
          aria-label="Back to the bookshelf"
          className="flex h-11 items-center gap-2 rounded-full bg-white/20 px-3 font-display font-semibold hover:bg-white/30"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span className="max-sm:hidden">Books</span>
        </button>
      }
    >
      <div className="flex items-center gap-3 border-b-2 border-mist px-4 py-2.5 sm:px-6">
        <div className="scroll-row gap-1" role="tablist" aria-label="Parts of this book">
          {tabs.map(([id, label, done]) => (
            <button
              key={id}
              id={`tab-module-${id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => goTab(id)}
              className="tab"
            >
              {label}
              {done && <CheckCircle2 className="h-5 w-5 fill-leaf text-white" aria-label="done" />}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 text-sm leading-tight text-ink-soft max-md:hidden">
          <ItemSpriteSvg itemId={mod.masteryItemId} size={40} />
          <span className="max-w-44">
            {isMastered ? 'You won the ' : 'Finish all to win the '}
            {mod.masteryItemName}
          </span>
        </div>
      </div>

      <div id="module-body" className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        {activeTab === 'notes' && (
          <article className="max-w-[68ch]">
            {mod.contentCards.length > 1 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {mod.contentCards.map((card, idx) => (
                  <button
                    key={card.id}
                    id={`btn-study-card-${idx + 1}`}
                    type="button"
                    aria-pressed={selectedCardIdx === idx}
                    onClick={() => setSelectedCardIdx(idx)}
                    className="choice flex min-h-11 items-center gap-2 px-3.5 font-display font-semibold"
                  >
                    {card.tag}
                    {mp.readCards.includes(card.id) && (
                      <CheckCircle2 className="h-5 w-5 fill-leaf text-white" aria-label="read" />
                    )}
                  </button>
                ))}
              </div>
            )}
            <h3 className="text-2xl sm:text-[28px]">{activeCard.title}</h3>
            <p className="mt-3 text-lg leading-relaxed">
              <MathText>{activeCard.summary}</MathText>
            </p>
            <ul className="mt-5 space-y-3.5">
              {activeCard.keyPoints.map((pt, i) => (
                <li key={i} className="flex gap-3 text-[17px] leading-relaxed">
                  <span className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <span>
                    <MathText>{pt}</MathText>
                  </span>
                </li>
              ))}
            </ul>
            {activeCard.formula && (
              <figure
                className="mt-6 rounded-2xl px-5 py-5 sm:px-6"
                style={{ backgroundColor: `color-mix(in oklab, ${mod.spineColor} 14%, white)` }}
              >
                <figcaption className="text-base">{activeCard.formula.label}</figcaption>
                <p className="my-2 font-display text-[22px] font-semibold leading-snug sm:text-[28px]">
                  <MathText>{activeCard.formula.expression}</MathText>
                </p>
                <p className="text-base text-ink-soft">
                  <MathText>{activeCard.formula.notes}</MathText>
                </p>
              </figure>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {!cardAlreadyRead ? (
                <button id="btn-complete-study-card" type="button" onClick={handleReadCard} className="btn btn-go">
                  I’ve read this <Coins n={15} plus />
                </button>
              ) : nextUnread >= 0 ? (
                <button type="button" onClick={() => { setSelectedCardIdx(nextUnread); goTab('notes'); }} className="btn btn-go">
                  Next: {mod.contentCards[nextUnread].tag}
                </button>
              ) : (
                <button type="button" onClick={() => goTab(mp.quizCompleted ? 'challenge' : 'quiz')} className="btn btn-go">
                  {mp.quizCompleted ? 'Go to the challenge' : 'Go to the quiz'}
                </button>
              )}
            </div>
          </article>
        )}

        {activeTab === 'quiz' && (
          <form onSubmit={handleSubmitQuiz} className="max-w-[68ch]">
            {quizResult ? (
              <div role="status" className={`mb-7 rounded-2xl p-5 ${quizResult.passed ? 'bg-leaf-pale' : 'bg-sun-pale'}`}>
                <h3 className="text-2xl">
                  {quizResult.correctCount} of {quizResult.totalCount} right
                </h3>
                <p className="mt-1">
                  {quizResult.passed
                    ? 'You passed. '
                    : 'You need 60% to pass. Read the explanations below, then try again. '}
                  You earned <Coins n={quizResult.coinsEarned} />
                  {quizResult.masteryBonus > 0 && `, including ${quizResult.masteryBonus} for a top score`}.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    id="btn-retake-quiz"
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizResult(null);
                      goTab('quiz');
                    }}
                    className={`btn ${quizResult.passed ? 'btn-quiet !bg-white' : 'btn-go'}`}
                  >
                    Try again
                  </button>
                  {quizResult.passed && !mp.challengeCompleted && (
                    <button type="button" onClick={() => goTab('challenge')} className="btn btn-go">
                      Go to the challenge
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="mb-6 text-ink-soft">
                10 Coins for trying, 15 for each right answer, 30 more for 80% or above.
                {mp.bestQuizScore > 0 && ` Your best so far is ${mp.bestQuizScore}%.`}
              </p>
            )}

            <ol className="space-y-8">
              {mod.quizzes.map((q, qIdx) => {
                const isSubmitted = Boolean(quizResult);
                const isCorrect = isSubmitted && evaluateQuizAnswer(q, quizAnswers[q.id]);
                return (
                  <li key={q.id}>
                    <div className="flex gap-3">
                      <span className="font-display text-2xl font-extrabold leading-tight" style={{ color }}>
                        {qIdx + 1}
                      </span>
                      <p id={`q-${q.id}`} className="pt-0.5 text-lg font-semibold leading-snug">
                        <MathText>{q.question}</MathText>
                      </p>
                    </div>

                    {q.type === 'numeric' ? (
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <input
                          id={`quiz-input-${q.id}`}
                          aria-labelledby={`q-${q.id}`}
                          type="number"
                          step="any"
                          inputMode="decimal"
                          disabled={isSubmitted}
                          value={quizAnswers[q.id] ?? ''}
                          onChange={(e) => setQuizAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          className="field !w-40 font-display !text-xl font-semibold"
                        />
                        <span className="font-display text-xl font-semibold">{q.unit}</span>
                        {q.hint && !isSubmitted && (
                          <button
                            type="button"
                            onClick={() => setShowHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                            className="min-h-11 font-semibold text-sea-deep underline underline-offset-4"
                          >
                            {showHints[q.id] ? 'Hide the hint' : 'Show a hint'}
                          </button>
                        )}
                        {showHints[q.id] && !isSubmitted && (
                          <p className="basis-full rounded-xl bg-sun-pale px-4 py-2.5">
                            <MathText>{q.hint}</MathText>
                          </p>
                        )}
                        {isSubmitted && !isCorrect && (
                          <p className="basis-full font-semibold">
                            Answer: {q.expected} {q.unit}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 grid gap-2" role="radiogroup" aria-labelledby={`q-${q.id}`}>
                        {q.options.map((opt, optIdx) => {
                          const chosen = quizAnswers[q.id] !== undefined && Number(quizAnswers[q.id]) === optIdx;
                          const right = isSubmitted && optIdx === q.correctIndex;
                          const wrong = isSubmitted && chosen && !right;
                          return (
                            <label
                              key={optIdx}
                              className={`choice flex min-h-12 items-center gap-3 px-4 py-2.5 text-[17px] leading-snug has-focus-visible:outline-3 has-focus-visible:outline-ink ${
                                right
                                  ? '!border-leaf !bg-leaf-pale'
                                  : wrong
                                  ? '!border-coral !bg-coral-pale'
                                  : chosen
                                  ? '!border-sea bg-mist'
                                  : ''
                              } ${isSubmitted ? '' : 'cursor-pointer'}`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                disabled={isSubmitted}
                                checked={chosen}
                                onChange={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                className="h-5 w-5 shrink-0 accent-[#0b7680]"
                              />
                              <span className="flex-1">
                                <MathText>{opt}</MathText>
                              </span>
                              {right && <CheckCircle2 className="h-6 w-6 shrink-0 fill-leaf text-white" aria-label="Right answer" />}
                              {wrong && <XCircle className="h-6 w-6 shrink-0 fill-coral text-white" aria-label="Your answer, not right" />}
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {isSubmitted && (
                      <p className="mt-3 text-[17px] leading-relaxed">
                        <strong className={isCorrect ? 'text-leaf' : 'text-coral'}>{isCorrect ? 'Right. ' : 'Not quite. '}</strong>
                        <MathText>{q.explanation}</MathText>
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>

            {!quizResult && (
              <button id="btn-submit-quiz" type="submit" className="btn btn-go mt-8">
                Check my answers
              </button>
            )}
          </form>
        )}

        {activeTab === 'challenge' && activeChallenge && (
          <div className="max-w-[68ch]">
            <h3 className="text-2xl sm:text-[28px]">{activeChallenge.title}</h3>
            <p className="mt-3 text-lg leading-relaxed">
              <MathText>{activeChallenge.scenario}</MathText>
            </p>
            <p className="mt-2 text-ink-soft">
              {activeChallenge.difficulty} level. Solve it to earn <Coins n={mp.challengeCompleted ? 25 : activeChallenge.coinReward} />.
            </p>

            {/* Site readings */}
            <dl
              className="mt-5 grid gap-x-6 gap-y-3 rounded-2xl px-5 py-4 sm:grid-cols-2"
              style={{ backgroundColor: `color-mix(in oklab, ${mod.spineColor} 14%, white)` }}
            >
              {activeChallenge.telemetry.map((t) => (
                <div key={t.label}>
                  <dt className="text-[15px] text-ink-soft">{t.label}</dt>
                  <dd className="font-display text-lg font-semibold leading-snug">{t.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 space-y-8">
              {activeChallenge.steps.map((step, sIdx) => {
                const chosen = challengeChoices[sIdx];
                const isRight = chosen === step.correctIndex;
                const [, heading, body] = step.prompt.match(/^Step \d+ — ([^:]+): (.+)$/s) || [null, null, step.prompt];
                return (
                  <section key={sIdx}>
                    {heading && (
                      <h4 className="font-display text-xl font-bold" style={{ color }}>
                        Step {sIdx + 1}: {heading}
                      </h4>
                    )}
                    <p className="mt-1 text-lg font-semibold leading-snug">
                      <MathText>{body}</MathText>
                    </p>
                    <div className="mt-3 grid gap-2">
                      {step.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const right = challengeSubmitted && selected && isRight;
                        const wrong = challengeSubmitted && selected && !isRight;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            aria-pressed={selected}
                            disabled={challengeOutcome?.ok}
                            onClick={() => {
                              setChallengeSubmitted(false);
                              setChallengeChoices((prev) => ({ ...prev, [sIdx]: optIdx }));
                            }}
                            className={`choice flex min-h-12 items-center gap-3 px-4 py-2.5 text-[17px] leading-snug ${
                              right ? '!border-leaf !bg-leaf-pale' : wrong ? '!border-coral !bg-coral-pale' : ''
                            }`}
                          >
                            <span className="flex-1">
                              <MathText>{opt}</MathText>
                            </span>
                            {right && <CheckCircle2 className="h-6 w-6 shrink-0 fill-leaf text-white" aria-label="Right" />}
                            {wrong && <XCircle className="h-6 w-6 shrink-0 fill-coral text-white" aria-label="Not right" />}
                          </button>
                        );
                      })}
                    </div>
                    {challengeSubmitted && isRight && (
                      <p className="mt-3 text-[17px] leading-relaxed">
                        <strong className="text-leaf">Right. </strong>
                        <MathText>{step.explanation}</MathText>
                      </p>
                    )}
                  </section>
                );
              })}
            </div>

            <div className="mt-8" role="status">
              {challengeOutcome?.ok ? (
                <div className="rounded-2xl bg-leaf-pale p-5">
                  <h3 className="text-2xl">Solved</h3>
                  <p className="mt-1">
                    You earned <Coins n={challengeOutcome.coinsEarned} />.
                    {!challengeOutcome.firstTime && ' Repeat solves pay less than the first.'}
                  </p>
                </div>
              ) : (
                <>
                  {challengeSubmitted && challengeOutcome && (
                    <p className="mb-3 font-semibold text-coral">
                      Not solved yet. Change the steps marked in red and check again.
                    </p>
                  )}
                  <button
                    id="btn-submit-challenge"
                    type="button"
                    disabled={Object.keys(challengeChoices).length < activeChallenge.steps.length}
                    onClick={handleSubmitChallenge}
                    className="btn btn-go"
                  >
                    Check my solution
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}
