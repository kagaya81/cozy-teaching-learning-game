import React from 'react';
import { Award, BookOpen, CheckCircle2, Sparkles, X } from 'lucide-react';
import { MODULES } from '../data/modules/index.js';
import { useGameStore } from '../state/useGameStore.js';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';

export default function BookshelfModal() {
  const { activeModal, closeModal, openModal, moduleProgress, unlockedTrophies } = useGameStore();
  if (activeModal !== 'bookshelf') return null;

  const topShelf = MODULES.slice(0, 5);
  const bottomShelf = MODULES.slice(5, 9);

  const getModuleStats = (mod) => {
    const mp = moduleProgress[mod.code] || {};
    const cardsDone = Math.min(mp.readCards?.length || 0, mod.contentCards.length);
    const quizDone = mp.quizCompleted ? 1 : 0;
    const challengeDone = mp.challengeCompleted ? 1 : 0;
    const total = mod.contentCards.length + 2;
    const completed = cardsDone + quizDone + challengeDone;
    const pct = Math.round((completed / total) * 100);
    const mastered = Boolean(unlockedTrophies[mod.masteryTrophyId]);
    return { cardsDone, quizDone, challengeDone, pct, mastered };
  };

  const renderBookCard = (mod) => {
    const stats = getModuleStats(mod);
    return (
      <button
        key={mod.code}
        id={`btn-book-${mod.code.toLowerCase()}`}
        type="button"
        onClick={() => openModal('module', { moduleCode: mod.code })}
        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#4A3221]/20 bg-[#FFFDF8] p-3 text-left shadow-md transition-all hover:-translate-y-1.5 hover:shadow-xl"
      >
        {/* Color-coded book spine strip */}
        <div
          className="absolute inset-y-0 left-0 w-3.5"
          style={{ backgroundColor: mod.spineColor }}
        />

        <div className="pl-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="rounded-lg px-2 py-0.5 font-mono-tech text-xs font-extrabold shadow-xs"
              style={{
                backgroundColor: mod.spineColor,
                color: mod.spineTextColor,
              }}
            >
              {mod.code}
            </span>

            {stats.mastered ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-[10px] font-extrabold text-yellow-900 border border-yellow-400">
                <Award className="h-3 w-3 text-yellow-600" />
                Mastered
              </span>
            ) : (
              <span className="text-[11px] font-extrabold text-[#6E6356]">{stats.pct}%</span>
            )}
          </div>

          <h3 className="mt-2 font-display text-sm font-bold leading-snug text-[#2D2A26] group-hover:text-[#6B4428]">
            {mod.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11px] font-semibold text-[#756A5E]">
            {mod.summary}
          </p>
        </div>

        <div className="mt-3 pl-2.5">
          {/* Progress bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDE3D2]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${stats.pct}%`, backgroundColor: mod.spineColor }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold text-[#6E6356]">
            <span>
              Cards {stats.cardsDone}/2 • Quiz {stats.quizDone ? '✓' : '○'} • Case{' '}
              {stats.challengeDone ? '✓' : '○'}
            </span>
            <div className="flex items-center gap-1 rounded-lg bg-[#F5EDE0] px-1.5 py-0.5">
              <ItemSpriteSvg itemId={mod.masteryItemId} size={18} />
              {stats.mastered && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Study Bookshelf"
    >
      <div className="cozy-panel relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E3D3BA] bg-[#F7EFE1] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8C5E3C] text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D2A26]">
                Studio Study Bookshelf
              </h2>
              <p className="text-xs font-semibold text-[#6E6356]">
                Choose any of the 9 Built Environment modules to study, earn Coins, and unlock Gold Display Trophies!
              </p>
            </div>
          </div>

          <button
            id="btn-close-bookshelf"
            type="button"
            onClick={closeModal}
            className="rounded-xl border border-[#D8C5AA] bg-white p-2 text-[#5C442E] transition hover:bg-[#FAF4E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Wooden Shelf Body */}
        <div className="overflow-y-auto bg-[#7A4E2F] p-4 sm:p-6">
          <div className="rounded-2xl border-4 border-[#5C3921] bg-[#664126] p-4 shadow-inner">
            {/* Shelf 1 */}
            <div className="mb-1 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-100/90">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Core Building Services & Digital Delivery (E225 – E301)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {topShelf.map(renderBookCard)}
            </div>
            <div className="wood-shelf-plank mt-3 mb-6 h-4 w-full rounded-md" />

            {/* Shelf 2 */}
            <div className="mb-1 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-100/90">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              <span>Energy, Climate, Green Design & BIM (E315 – E388)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bottomShelf.map(renderBookCard)}
            </div>
            <div className="wood-shelf-plank mt-3 h-4 w-full rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
