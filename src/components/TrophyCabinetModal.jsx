import React from 'react';
import { CATALOG_BY_ID } from '../data/catalog.js';
import { TROPHIES, TROPHY_TIERS, getTrophyProgress } from '../data/trophies.js';
import { useGameStore } from '../state/useGameStore.js';
import ItemPicture from './three/ItemPicture.jsx';
import { Coins, Sheet } from './ui.jsx';

const METAL = {
  bronze: ['#B8733A', '#E0A06B'],
  silver: ['#7E929C', '#C6D3D9'],
  gold: ['#C98A00', '#FFC93C'],
  platinum: ['#2E8FA8', '#A6E3EE'],
};

export function Medal({ tier, won = true, size = 52 }) {
  const [edge, face] = won ? METAL[tier] : ['#B9CCCE', '#DCE8E8'];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0" aria-hidden="true">
      <path d="M15 4h8l5 14h-8zM33 4h-8l-5 14h8z" fill={won ? '#0B7680' : '#C9D8DA'} />
      <circle cx="24" cy="30" r="15" fill={edge} />
      <circle cx="24" cy="29" r="12.5" fill={face} />
      <path d="m24 21.5 2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z" fill={edge} />
    </svg>
  );
}

export default function TrophyCabinetModal() {
  const store = useGameStore();
  const { activeModal, closeModal, unlockedTrophies } = store;
  if (activeModal !== 'trophies') return null;

  const wonCount = TROPHIES.filter((t) => unlockedTrophies[t.id]).length;

  return (
    <Sheet
      label="Trophies"
      title={`${wonCount} of ${TROPHIES.length} trophies`}
      lead="Gold trophies come with a display piece for your home. Win every other trophy to earn platinum."
      onClose={closeModal}
      closeId="btn-close-trophies"
      width="max-w-[900px]"
    >
      <div className="overflow-y-auto px-5 pb-7 sm:px-7">
        {Object.keys(METAL).map((tier) => {
          const list = TROPHIES.filter((t) => t.tier === tier);
          const won = list.filter((t) => unlockedTrophies[t.id]).length;
          return (
            <section key={tier} className="pt-5">
              <h3 className="flex items-baseline justify-between border-b-2 border-mist pb-2 text-xl">
                {TROPHY_TIERS[tier].label}
                <span className="font-semibold tabular-nums text-ink-soft">
                  {won}/{list.length}
                </span>
              </h3>
              <ul className="grid gap-x-8 md:grid-cols-2">
                {list.map((trophy) => {
                  const isWon = Boolean(unlockedTrophies[trophy.id]);
                  const { current, target } = getTrophyProgress(trophy, store);
                  const reward = CATALOG_BY_ID[trophy.unlockFurnitureId];
                  return (
                    <li key={trophy.id} className="flex items-start gap-3.5 py-4">
                      <Medal tier={tier} won={isWon} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-display text-lg font-bold leading-tight">{trophy.title}</h4>
                          {isWon ? (
                            <span className="shrink-0 font-semibold text-leaf">Won</span>
                          ) : (
                            <Coins n={trophy.coinReward} className="shrink-0" />
                          )}
                        </div>
                        <p className="mt-0.5 leading-snug text-ink-soft">{trophy.description}</p>
                        {!isWon && target > 1 && (
                          <div className="mt-2 flex items-center gap-2.5 text-[15px] tabular-nums">
                            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-mist">
                              <span className="block h-full rounded-full bg-sea" style={{ width: `${(current / target) * 100}%` }} />
                            </span>
                            {current} of {target}
                          </div>
                        )}
                      </div>
                      {reward && (
                        <span
                          title={reward.name}
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-mist ${isWon ? '' : 'opacity-80'}`}
                        >
                          <ItemPicture itemId={reward.id} size={52} />
                          <span className="sr-only">Comes with {reward.name}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </Sheet>
  );
}
