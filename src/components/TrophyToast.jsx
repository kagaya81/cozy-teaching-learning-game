import React, { useEffect } from 'react';
import { Award, Coins, Sparkles, Trophy, X } from 'lucide-react';
import { CATALOG_BY_ID } from '../data/catalog.js';
import { TROPHY_TIERS } from '../data/trophies.js';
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
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5">
      {/* PS5-style Trophy Slide-In Toast */}
      {currentTrophy && (
        <div
          key={currentTrophy.id}
          id="ps5-trophy-toast"
          onClick={dismissFrontTrophyToast}
          className="pointer-events-auto animate-trophy-slide relative cursor-pointer overflow-hidden rounded-2xl border border-slate-600 bg-slate-950/95 p-3.5 text-white shadow-[0_16px_36px_rgba(0,0,0,0.45)] backdrop-blur-md"
        >
          {/* Metallic shimmer sweep */}
          <div className="animate-ps5-shimmer pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

          <div className="relative flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
                TROPHY_TIERS[currentTrophy.tier]?.gradient || 'from-amber-400 to-yellow-600'
              } shadow-inner`}
            >
              {currentTrophy.tier === 'platinum' ? (
                <Sparkles className="h-6 w-6 text-white" />
              ) : (
                <Trophy className="h-6 w-6 text-white drop-shadow" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-300">
                <Award className="h-3 w-3 text-yellow-400" />
                <span>{TROPHY_TIERS[currentTrophy.tier]?.label} Trophy Earned!</span>
              </div>
              <div className="truncate font-display text-sm font-bold text-white">
                {currentTrophy.title}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 text-yellow-300">
                  <Coins className="h-3 w-3" /> +{currentTrophy.coinReward} Coins
                </span>
                {currentTrophy.unlockFurnitureId && (
                  <span className="truncate rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] text-sky-200">
                    Unlocked: {CATALOG_BY_ID[currentTrophy.unlockFurnitureId]?.name}
                  </span>
                )}
                {trophyToastQueue.length > 1 && (
                  <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-200">
                    +{trophyToastQueue.length - 1} queued
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dismissFrontTrophyToast();
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Lightweight Cozy Feedback Toast */}
      {actionToast && (
        <div
          id="cozy-action-toast"
          className="pointer-events-auto ml-auto flex items-center gap-2 rounded-xl border border-[#D9C7AC] bg-[#FFFDF8]/95 px-3.5 py-2 text-xs font-extrabold text-[#2D2A26] shadow-lg"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span>{actionToast.message}</span>
        </div>
      )}
    </div>
  );
}
