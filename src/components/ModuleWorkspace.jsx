import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Coins,
  HelpCircle,
  Lightbulb,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { MODULES_BY_CODE } from '../data/modules/index.js';
import { useGameStore } from '../state/useGameStore.js';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';

export default function ModuleWorkspace() {
  const {
    activeModal,
    selectedModuleCode,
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
    setActiveTab('notes');
    setSelectedCardIdx(0);
    setQuizAnswers({});
    setShowHints({});
    setQuizResult(null);
    setChallengeChoices({});
    setChallengeSubmitted(false);
    setChallengeOutcome(null);
  }, [selectedModuleCode, activeModal]);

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
      showActionToast(`Studied "${activeCard.title}" (+${res.coinsEarned} Coins)`);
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
    showActionToast(
      `Quiz submitted: ${correctCount}/${mod.quizzes.length} (+${res.coinsEarned} Coins)`
    );
  };

  const activeChallenge = mod.challenges[0];

  const handleSubmitChallenge = () => {
    const steps = activeChallenge.steps;
    const allCorrect = steps.every((s, idx) => challengeChoices[idx] === s.correctIndex);
    setChallengeSubmitted(true);
    if (allCorrect) {
      const res = completeChallenge(mod.code, activeChallenge.coinReward);
      setChallengeOutcome({ ok: true, ...res });
      showActionToast(
        `Applied Challenge solved! (+${res.coinsEarned} Coins)`
      );
    } else {
      setChallengeOutcome({ ok: false });
    }
  };

  const milestonesDone =
    Math.min(mp.readCards.length, mod.contentCards.length) +
    (mp.quizCompleted ? 1 : 0) +
    (mp.challengeCompleted ? 1 : 0);
  const totalMilestones = mod.contentCards.length + 2;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${mod.code} Workspace`}
    >
      <div className="cozy-panel flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#D9C7AC] px-5 py-4"
          style={{ backgroundColor: mod.accentColor }}
        >
          <div className="flex items-center gap-3">
            <button
              id="btn-back-to-bookshelf"
              type="button"
              onClick={() => openModal('bookshelf')}
              className="cozy-btn flex items-center gap-1 rounded-xl border border-black/15 bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#2D2A26]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Shelf</span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-0.5 font-mono-tech text-xs font-extrabold"
                  style={{ backgroundColor: mod.spineColor, color: mod.spineTextColor }}
                >
                  {mod.code}
                </span>
                <span className="text-xs font-extrabold text-[#4B443B]">
                  {milestonesDone}/{totalMilestones} Mastery Milestones
                </span>
                {isMastered && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-yellow-400 bg-yellow-100 px-2.5 py-0.5 text-[11px] font-extrabold text-yellow-950">
                    <Award className="h-3.5 w-3.5 text-yellow-600" />
                    Gold Mastered!
                  </span>
                )}
              </div>
              <h2 className="mt-0.5 font-display text-lg font-bold text-[#2D2A26] sm:text-xl">
                {mod.title}
              </h2>
            </div>
          </div>

          <button
            id="btn-close-module"
            type="button"
            onClick={closeModal}
            className="rounded-xl border border-black/15 bg-white p-2 text-[#4B443B] hover:bg-stone-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6D7C1] bg-[#FAF4E8] px-5 py-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              id="tab-module-notes"
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                activeTab === 'notes'
                  ? 'bg-[#8C5E3C] text-white shadow-sm'
                  : 'bg-white text-[#5C442E] hover:bg-[#F3E8D3]'
              }`}
            >
              <BookOpenCheck className="h-4 w-4" />
              <span>Study Notes ({mp.readCards.length}/2)</span>
            </button>

            <button
              id="tab-module-quiz"
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                activeTab === 'quiz'
                  ? 'bg-[#8C5E3C] text-white shadow-sm'
                  : 'bg-white text-[#5C442E] hover:bg-[#F3E8D3]'
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              <span>
                Module Quiz ({mod.quizzes.length} Qs) {mp.quizCompleted ? '✓' : ''}
              </span>
            </button>

            <button
              id="tab-module-challenge"
              type="button"
              onClick={() => setActiveTab('challenge')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                activeTab === 'challenge'
                  ? 'bg-[#8C5E3C] text-white shadow-sm'
                  : 'bg-white text-[#5C442E] hover:bg-[#F3E8D3]'
              }`}
            >
              <Wrench className="h-4 w-4" />
              <span>Applied Challenge {mp.challengeCompleted ? '✓' : ''}</span>
            </button>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-[#DFC9AE] bg-white px-2.5 py-1 sm:flex">
            <ItemSpriteSvg itemId={mod.masteryItemId} size={22} />
            <span className="text-[11px] font-bold text-[#6B4428]">
              Gold Reward: {mod.masteryItemName}
            </span>
          </div>
        </div>

        {/* Workspace Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 1: STUDY NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {mod.contentCards.map((card, idx) => {
                  const isRead = mp.readCards.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      id={`btn-study-card-${idx + 1}`}
                      type="button"
                      onClick={() => setSelectedCardIdx(idx)}
                      className={`flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                        selectedCardIdx === idx
                          ? 'border-[#8C5E3C] bg-[#FAF0E1] text-[#2D2A26]'
                          : 'border-[#E6D7C1] bg-white text-[#6E6356] hover:bg-[#FAF6EE]'
                      }`}
                    >
                      <span>Card {idx + 1}: {card.tag}</span>
                      {isRead && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              <div className="paper-card-texture rounded-2xl border-2 border-[#DFC9AE] p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-[#EFE4D1] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#6B4428]">
                      {activeCard.tag}
                    </span>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-[#2D2A26]">
                      {activeCard.title}
                    </h3>
                    <p className="text-xs font-bold text-[#756A5E]">{activeCard.subtitle}</p>
                  </div>
                </div>

                <p className="mt-4 text-sm font-semibold leading-relaxed text-[#3B3630]">
                  {activeCard.summary}
                </p>

                <ul className="mt-4 space-y-2.5">
                  {activeCard.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-[#EDE3D2] bg-white/85 px-3.5 py-2.5 text-sm font-semibold text-[#2D2A26]"
                    >
                      <span
                        className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: mod.spineColor }}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {activeCard.formula && (
                  <div className="mt-4 rounded-2xl border-2 border-slate-700/15 bg-slate-900 p-4 text-slate-100">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                      {activeCard.formula.label}
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-bold text-amber-300">
                      {activeCard.formula.expression}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-300">
                      {activeCard.formula.notes}
                    </div>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8DBC6] pt-4">
                  <span className="text-xs font-bold text-[#6E6356]">
                    {cardAlreadyRead
                      ? 'Card completed! Your studio notebook recorded this concept.'
                      : 'Finish reading this concept card to claim your first-read Coin bonus.'}
                  </span>

                  <button
                    id="btn-complete-study-card"
                    type="button"
                    disabled={cardAlreadyRead}
                    onClick={handleReadCard}
                    className={`cozy-btn flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold ${
                      cardAlreadyRead
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 cursor-default'
                        : 'border border-[#47734A] bg-[#5E8C61] text-white hover:bg-[#507A53]'
                    }`}
                  >
                    {cardAlreadyRead ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Card Completed (+15 Claimed)</span>
                      </>
                    ) : (
                      <>
                        <Coins className="h-4 w-4 text-yellow-300" />
                        <span>Complete Study Card (+15 Coins)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MODULE QUIZ */}
          {activeTab === 'quiz' && (
            <form onSubmit={handleSubmitQuiz} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DFC9AE] bg-[#FAF4E8] px-4 py-3 text-xs font-bold text-[#5C442E]">
                <span>
                  Rewards: +10 Base + 15 per correct answer (+30 Mastery Bonus at ≥ 80% score)
                </span>
                {mp.bestQuizScore > 0 && (
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-extrabold text-[#2F5A33]">
                    Best Score: {mp.bestQuizScore}%
                  </span>
                )}
              </div>

              {mod.quizzes.map((q, qIdx) => {
                const isSubmitted = Boolean(quizResult);
                const isCorrect = isSubmitted && evaluateQuizAnswer(q, quizAnswers[q.id]);

                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border-2 bg-white p-4 shadow-xs ${
                      isSubmitted
                        ? isCorrect
                          ? 'border-emerald-400 bg-emerald-50/30'
                          : 'border-rose-300 bg-rose-50/30'
                        : 'border-[#E6D7C1]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg bg-[#F3E9D8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#6B4428]">
                        Question {qIdx + 1} • {q.type === 'numeric' ? 'Calculation' : 'Concept'}
                      </span>
                      {isSubmitted && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" /> Correct (+15)
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4" /> Review Note
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm font-bold text-[#2D2A26]">{q.question}</p>

                    {q.type === 'numeric' ? (
                      <div className="mt-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            id={`quiz-input-${q.id}`}
                            type="number"
                            step="any"
                            disabled={isSubmitted}
                            value={quizAnswers[q.id] ?? ''}
                            onChange={(e) =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Enter numeric value..."
                            className="w-48 rounded-xl border-2 border-[#D8C5AA] bg-[#FAF6EE] px-3 py-2 font-mono-tech text-sm font-bold text-[#2D2A26] focus:border-[#8C5E3C] focus:outline-none"
                          />
                          <span className="rounded-lg bg-[#EFE4D1] px-2.5 py-1.5 font-mono-tech text-xs font-bold text-[#5C442E]">
                            {q.unit}
                          </span>
                          {q.hint && !isSubmitted && (
                            <button
                              type="button"
                              onClick={() =>
                                setShowHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                              }
                              className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:underline"
                            >
                              <Lightbulb className="h-3.5 w-3.5" />
                              <span>{showHints[q.id] ? 'Hide Hint' : 'Show Formula Hint'}</span>
                            </button>
                          )}
                        </div>
                        {showHints[q.id] && !isSubmitted && (
                          <p className="text-xs font-semibold text-amber-800">{q.hint}</p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 grid gap-2">
                        {q.options.map((opt, optIdx) => {
                          const chosen = Number(quizAnswers[q.id]) === optIdx;
                          const rightChoice = isSubmitted && optIdx === q.correctIndex;
                          return (
                            <label
                              key={optIdx}
                              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-xs font-bold transition ${
                                rightChoice
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                                  : chosen
                                  ? 'border-[#8C5E3C] bg-[#FAF0E1] text-[#2D2A26]'
                                  : 'border-[#EDE3D2] bg-[#FFFDF9] text-[#4A433A] hover:bg-[#FAF4E8]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                disabled={isSubmitted}
                                checked={chosen}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className="accent-[#8C5E3C]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {isSubmitted && (
                      <div className="mt-3 rounded-xl bg-[#F7EFE1] px-3 py-2 text-xs font-semibold text-[#5C442E]">
                        <span className="font-extrabold">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {quizResult ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4">
                  <div>
                    <div className="font-display text-lg font-bold text-emerald-950">
                      Quiz Result: {quizResult.correctCount}/{quizResult.totalCount} (
                      {quizResult.scorePct}%)
                    </div>
                    <div className="text-xs font-bold text-emerald-800">
                      Earned +{quizResult.coinsEarned} Coins (Base +{quizResult.baseCoins}, Answers +
                      {quizResult.correctCoins}
                      {quizResult.masteryBonus > 0
                        ? `, ≥80% Bonus +${quizResult.masteryBonus}`
                        : ''}
                      )
                    </div>
                  </div>
                  <button
                    id="btn-retake-quiz"
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizResult(null);
                    }}
                    className="cozy-btn rounded-xl border border-[#8C5E3C] bg-white px-4 py-2 text-xs font-extrabold text-[#6B4428]"
                  >
                    Retake Quiz
                  </button>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    id="btn-submit-quiz"
                    type="submit"
                    className="cozy-btn flex items-center gap-2 rounded-xl border border-[#47734A] bg-[#5E8C61] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#507A53]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Submit Quiz Answers</span>
                  </button>
                </div>
              )}
            </form>
          )}

          {/* TAB 3: APPLIED CHALLENGE */}
          {activeTab === 'challenge' && activeChallenge && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-[#D9C7AC] bg-[#FFFDF8] p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900 border border-amber-300">
                    {activeChallenge.difficulty} Field Scenario
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-0.5 text-xs font-extrabold text-yellow-900 border border-yellow-400">
                    <Coins className="h-3.5 w-3.5 text-yellow-600" />
                    +{activeChallenge.coinReward} Coins
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-[#2D2A26]">
                  {activeChallenge.title}
                </h3>
                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#423B33]">
                  {activeChallenge.scenario}
                </p>

                {/* Telemetry Grid */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {activeChallenge.telemetry.map((t) => (
                    <div
                      key={t.label}
                      className="rounded-xl border border-slate-700/15 bg-slate-900 px-3.5 py-2.5 text-white"
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                        {t.label}
                      </div>
                      <div className="mt-0.5 font-mono-tech text-xs font-bold text-amber-200">
                        {t.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {activeChallenge.steps.map((step, sIdx) => {
                const chosen = challengeChoices[sIdx];
                const isRight = challengeSubmitted && chosen === step.correctIndex;
                return (
                  <div
                    key={sIdx}
                    className={`rounded-2xl border-2 bg-white p-4 ${
                      challengeSubmitted
                        ? isRight
                          ? 'border-emerald-400'
                          : 'border-rose-300'
                        : 'border-[#E6D7C1]'
                    }`}
                  >
                    <p className="text-sm font-extrabold text-[#2D2A26]">{step.prompt}</p>
                    <div className="mt-2.5 grid gap-2">
                      {step.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const highlightCorrect =
                          challengeSubmitted && optIdx === step.correctIndex;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={challengeOutcome?.ok}
                            onClick={() => {
                              setChallengeSubmitted(false);
                              setChallengeChoices((prev) => ({ ...prev, [sIdx]: optIdx }));
                            }}
                            className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition ${
                              highlightCorrect
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                                : selected
                                ? 'border-[#8C5E3C] bg-[#FAF0E1] text-[#2D2A26]'
                                : 'border-[#EDE3D2] bg-[#FFFDF9] text-[#4A433A] hover:bg-[#FAF4E8]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {challengeSubmitted && (
                      <div className="mt-3 rounded-xl bg-[#F7EFE1] px-3 py-2 text-xs font-semibold text-[#5C442E]">
                        <span className="font-extrabold">Field Verdict: </span>
                        {step.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {challengeOutcome?.ok ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4">
                  <div>
                    <div className="font-display text-base font-bold text-emerald-950">
                      Applied Challenge Resolved! (+{challengeOutcome.coinsEarned} Coins)
                    </div>
                    <div className="text-xs font-bold text-emerald-800">
                      {challengeOutcome.firstTime
                        ? 'First-time challenge milestone recorded toward Gold Mastery!'
                        : 'Practice replay completed.'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {challengeSubmitted && challengeOutcome && !challengeOutcome.ok && (
                    <span className="text-xs font-extrabold text-rose-700">
                      One or more engineering decisions need revision — adjust your choices above and re-verify!
                    </span>
                  )}
                  <button
                    id="btn-submit-challenge"
                    type="button"
                    disabled={Object.keys(challengeChoices).length < activeChallenge.steps.length}
                    onClick={handleSubmitChallenge}
                    className="cozy-btn ml-auto flex items-center gap-2 rounded-xl border border-[#C86D51] bg-[#D97A5C] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#C86D51] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Wrench className="h-4 w-4" />
                    <span>Verify Applied Solution</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
