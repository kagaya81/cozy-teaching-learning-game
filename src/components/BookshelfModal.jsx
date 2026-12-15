import React, { useEffect } from 'react';
import { Award } from 'lucide-react';
import { MODULES } from '../data/modules/index.js';
import { useGameStore } from '../state/useGameStore.js';
import { play } from '../utils/sfx.js';
import { Sheet, bookColor, milestones, nextStep } from './ui.jsx';

// Slightly different sizes, so the row reads as real books.
const HEIGHTS = [340, 312, 356, 330, 300, 344, 362, 320, 336];
const INSETS = [0, 14, 4, 20, 8, 0, 16, 6, 12];

function Pips({ done, vertical }) {
  return (
    <span className={`flex gap-1.5 ${vertical ? 'justify-center' : ''}`} aria-hidden="true">
      {done.map((d, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-full ${d ? 'bg-sun' : 'bg-white/30'}`} />
      ))}
    </span>
  );
}

const CHEAT_COINS = 99999;
const CHEAT_KEYS = [
  ...['arrowup', 'arrowup', 'arrowdown', 'arrowdown'],
  ...['arrowleft', 'arrowright', 'arrowleft', 'arrowright'],
  ...['b', 'a', 'b', 'a', 'enter'],
];

// Cheat code, typed while the bookshelf is open.
function useCheatCode(active) {
  useEffect(() => {
    if (!active) return undefined;
    let typed = [];
    const onKey = (e) => {
      if (e.repeat) return;
      typed = [...typed, e.key.toLowerCase()].slice(-CHEAT_KEYS.length);
      if (!CHEAT_KEYS.every((key, i) => typed[i] === key)) return;
      e.preventDefault(); // Enter would also press a focused book
      typed = [];
      const { addCoins, showActionToast } = useGameStore.getState();
      addCoins(CHEAT_COINS);
      play('bloom');
      showActionToast(`Cheat code! +${CHEAT_COINS.toLocaleString()} Coins`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}

export default function BookshelfModal() {
  const { activeModal, closeModal, openModal, moduleProgress, unlockedTrophies } = useGameStore();
  useCheatCode(activeModal === 'bookshelf');
  if (activeModal !== 'bookshelf') return null;

  const started = MODULES.find(
    (m) => milestones(m, moduleProgress[m.code]).some(Boolean) && nextStep(m, moduleProgress[m.code])
  );
  const step = started && nextStep(started, moduleProgress[started.code]);

  const books = MODULES.map((mod) => {
    const done = milestones(mod, moduleProgress[mod.code]);
    const count = done.filter(Boolean).length;
    return {
      mod,
      done,
      mastered: Boolean(unlockedTrophies[mod.masteryTrophyId]),
      label: `${mod.code} ${mod.title}, ${count} of ${done.length} parts done`,
      open: () => openModal('module', { moduleCode: mod.code }),
    };
  });

  return (
    <Sheet
      label="Bookshelf"
      title="Pick a book"
      lead="Each has notes, a quiz and a challenge. Finish all four dots to win its trophy for your home."
      onClose={closeModal}
      closeId="btn-close-bookshelf"
      width="max-w-[1080px]"
    >
      <div className="overflow-y-auto">
        {started && (
          <div className="px-5 pb-4 sm:px-7">
            <button
              id="btn-continue-study"
              type="button"
              onClick={() => openModal('module', { moduleCode: started.code, tab: step.tab })}
              className="btn btn-go max-sm:w-full"
            >
              Carry on with {started.code}: {step.label}
            </button>
          </div>
        )}

        {/* Wide screens: spines standing on a shelf */}
        <div className="px-7 pt-5 max-[899px]:hidden">
          <div className="flex items-end gap-1.5 px-3">
            {books.map(({ mod, done, mastered, label, open }, i) => (
              <button
                key={mod.code}
                id={`btn-book-${mod.code.toLowerCase()}`}
                type="button"
                aria-label={label}
                onClick={open}
                className="book relative flex min-w-0 flex-1 flex-col items-center rounded-t-md px-1.5 pb-4 pt-4 text-white"
                style={{ height: HEIGHTS[i], backgroundColor: bookColor(mod) }}
              >
                <span className="font-display text-2xl font-extrabold">{mod.code}</span>
                <span className="mt-2 h-1 w-full rounded-full bg-white/25" />
                <span className="flex min-h-0 flex-1 items-center py-3 text-left font-display text-[19px] font-semibold leading-[1.15] [writing-mode:vertical-rl]">
                  {mod.title}
                </span>
                {mastered ? <Award className="h-7 w-7 text-sun" aria-hidden="true" /> : <Pips done={done} vertical />}
              </button>
            ))}
          </div>
          <div className="h-5 rounded-sm bg-[#A66B3F]" />
          <div className="mx-2 mb-7 h-2 bg-[#7C4B29]" />
        </div>

        {/* Narrow screens: the same books lying in a pile */}
        <div className="px-4 pb-6 min-[900px]:hidden">
          {books.map(({ mod, done, mastered, label, open }, i) => (
            <button
              key={mod.code}
              type="button"
              aria-label={label}
              onClick={open}
              className="mb-1 flex min-h-[60px] items-center gap-3 rounded-r-md rounded-l-sm px-3.5 py-2 text-left text-white"
              style={{
                width: `calc(100% - ${INSETS[i]}px)`,
                marginLeft: INSETS[(i + 4) % 9] / 2,
                backgroundColor: bookColor(mod),
              }}
            >
              <span className="font-display text-xl font-extrabold">{mod.code}</span>
              <span className="min-w-0 flex-1 font-display text-base font-semibold leading-tight">{mod.title}</span>
              {mastered ? <Award className="h-7 w-7 text-sun" aria-hidden="true" /> : <Pips done={done} />}
            </button>
          ))}
          <div className="h-4 rounded-sm bg-[#A66B3F]" />
        </div>
      </div>
    </Sheet>
  );
}
