import React, { useEffect } from 'react';
import { Award, Zap, Settings, Network, DraftingCompass, Cpu, Leaf, Fan, Sprout, Boxes } from 'lucide-react';
import { MODULES } from '../data/modules/index.js';
import { useGameStore } from '../state/useGameStore.js';
import { play } from '../utils/sfx.js';
import { Sheet, bookColor, milestones, nextStep } from './ui.jsx';

const SUBJECTS = {
  E225: Zap, E226: Settings, E227: Network, E229: DraftingCompass,
  E301: Cpu, E315: Leaf, E382: Fan, E384: Sprout, E388: Boxes,
};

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
      count,
      total: done.length,
      Icon: SUBJECTS[mod.code],
      mastered: Boolean(unlockedTrophies[mod.masteryTrophyId]),
      label: `${mod.code} ${mod.title}, ${count} of ${done.length} parts done`,
      open: () => openModal('module', { moduleCode: mod.code }),
    };
  });

  return (
    <Sheet
      label="Bookshelf"
      title="Pick a book"
      lead="Each has notes, a quiz and a challenge. Complete all four parts to earn a trophy for your cottage."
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

        <div className="library-grid">
          {books.map(({ mod, count, total, Icon, mastered, label, open }) => (
            <button
              key={mod.code}
              id={`btn-book-${mod.code.toLowerCase()}`}
              type="button"
              aria-label={label}
              onClick={open}
              className="book"
              style={{ backgroundColor: bookColor(mod) }}
            >
              <span className="book-stamp"><Icon size={30} aria-hidden="true" /></span>
              <span className="flex items-center gap-2 text-sm font-bold tracking-wider text-[#fff0bc]">
                {mod.code}
                {mastered && <Award size={20} aria-label="Mastered" />}
              </span>
              <span className="font-display text-lg font-semibold leading-tight">{mod.title}</span>
              <span className="flex items-center gap-2 pt-1 text-sm font-bold">
                <span className="flex flex-1 gap-1" aria-hidden="true">
                  {Array.from({ length: total }, (_, i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i < count ? 'bg-sun' : 'bg-white/30'}`} />
                  ))}
                </span>
                {count}/{total}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
