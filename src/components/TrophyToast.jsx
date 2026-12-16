import React, { useEffect } from 'react';
import { CATALOG_BY_ID } from '../data/catalog.js';
import { TROPHY_TIERS } from '../data/trophies.js';
import { JobToast } from './WorldOverlay.jsx';
import { Medal } from './TrophyCabinetModal.jsx';
import { CoinBurst, Coins } from './ui.jsx';
import { useGameStore } from '../state/useGameStore.js';

export default function TrophyToast() {
  const { trophyToastQueue, dismissFrontTrophyToast, actionToast, clearActionToast } =
    useGameStore();

  const currentTrophy = trophyToastQueue[0] || null;

  useEffect(() => {
    if (!currentTrophy) return;
    const t = setTimeout(() => {
      dismissFrontTrophyToast();
    }, 4800);
    return () => clearTimeout(t);
  }, [currentTrophy, dismissFrontTrophyToast]);

  useEffect(() => {
    if (!actionToast) return;
    const t = setTimeout(() => {
      clearActionToast();
    }, 3200);
    return () => clearTimeout(t);
  }, [actionToast, clearActionToast]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(70px,env(safe-area-inset-top))] z-[60] mx-auto flex w-full max-w-md flex-col gap-2 px-3 sm:top-5">
      {currentTrophy && (
        <button
          key={currentTrophy.id}
          id="ps5-trophy-toast"
          type="button"
          onClick={dismissFrontTrophyToast}
          className="toast-in pointer-events-auto flex items-center gap-3.5 rounded-2xl bg-ink px-4 py-3 text-left text-white"
        >
          <span className="relative">
            <CoinBurst />
            <Medal tier={currentTrophy.tier} size={58} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] text-sun">{TROPHY_TIERS[currentTrophy.tier]?.label} trophy</span>
            <span className="block font-display text-xl font-bold leading-tight">{currentTrophy.title}</span>
            {currentTrophy.unlockFurnitureId && (
              <span className="block text-[15px] leading-snug text-white/85">
                {CATALOG_BY_ID[currentTrophy.unlockFurnitureId]?.name} is ready to place.
              </span>
            )}
          </span>
          <Coins n={currentTrophy.coinReward} plus className="text-xl" />
        </button>
      )}

      <JobToast />

      {actionToast && (
        <p id="cozy-action-toast" role="status" key={actionToast.id} className="toast-in float mx-auto rounded-2xl px-4 py-2.5 text-center font-semibold leading-snug">
          {actionToast.message}
        </p>
      )}
    </div>
  );
}
