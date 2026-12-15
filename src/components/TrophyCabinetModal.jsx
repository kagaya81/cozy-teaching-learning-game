import React, { useState } from 'react';
import { Award, CheckCircle2, Coins, Lock, Sparkles, Trophy, X } from 'lucide-react';
import { CATALOG_BY_ID } from '../data/catalog.js';
import { TROPHIES, TROPHY_TIERS, getTrophyProgress } from '../data/trophies.js';
import { useGameStore } from '../state/useGameStore.js';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';

const TIER_FILTERS = ['all', 'bronze', 'silver', 'gold', 'platinum'];

export default function TrophyCabinetModal() {
  const store = useGameStore();
  const { activeModal, closeModal, unlockedTrophies } = store;
  const [tierFilter, setTierFilter] = useState('all');

  if (activeModal !== 'trophies') return null;

  const unlockedCount = Object.keys(unlockedTrophies || {}).length;
  const overallPct = Math.round((unlockedCount / TROPHIES.length) * 100);

  const countTier = (tier) =>
    TROPHIES.filter((t) => t.tier === tier && Boolean(unlockedTrophies[t.id])).length;
  const totalTier = (tier) => TROPHIES.filter((t) => t.tier === tier).length;

  const filtered =
    tierFilter === 'all' ? TROPHIES : TROPHIES.filter((t) => t.tier === tierFilter);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="PS5 Trophy Cabinet"
    >
      <div className="cozy-panel flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-600 text-white shadow-md">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">Built Environment Trophy Cabinet</h2>
              <p className="text-xs font-semibold text-slate-300">
                Earn Bronze, Silver & Gold Module Trophies to unlock exclusive furniture and Platinum mastery!
              </p>
            </div>
          </div>

          <button
            id="btn-close-trophies"
            type="button"
            onClick={closeModal}
            className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Overall Completion & Tier Summary */}
        <div className="border-b border-[#E3D3BA] bg-[#F7EFE1] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-[220px] flex-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#5C442E]">
                <span>Overall Studio Completion</span>
                <span>
                  {unlockedCount} / {TROPHIES.length} ({overallPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#E3D3BA]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-sky-500 transition-all duration-300"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['bronze', 'silver', 'gold', 'platinum']).map((tier) => (
                <div
                  key={tier}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${TROPHY_TIERS[tier].badgeBg}`}
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>
                    {TROPHY_TIERS[tier].label}: {countTier(tier)}/{totalTier(tier)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {TIER_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTierFilter(f)}
                className={`rounded-xl px-3 py-1 text-xs font-extrabold capitalize transition ${
                  tierFilter === f
                    ? 'bg-slate-900 text-white'
                    : 'border border-[#D8C5AA] bg-white text-[#5C442E] hover:bg-[#FAF4E8]'
                }`}
              >
                {f === 'all' ? `All Trophies (${TROPHIES.length})` : TROPHY_TIERS[f].label}
              </button>
            ))}
          </div>
        </div>

        {/* Trophy Cards */}
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 md:grid-cols-2">
          {filtered.map((trophy) => {
            const unlockedEntry = unlockedTrophies[trophy.id];
            const isUnlocked = Boolean(unlockedEntry);
            const prog = getTrophyProgress(trophy, store);
            const pct = Math.min(100, Math.round((prog.current / prog.target) * 100));
            const tierMeta = TROPHY_TIERS[trophy.tier];
            const rewardItem = trophy.unlockFurnitureId
              ? CATALOG_BY_ID[trophy.unlockFurnitureId]
              : null;

            return (
              <div
                key={trophy.id}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 transition ${
                  isUnlocked
                    ? 'border-amber-300 bg-white shadow-sm'
                    : 'border-[#E6D7C1] bg-[#FAF6EE]/80 opacity-90'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${
                    isUnlocked ? tierMeta.gradient : 'from-stone-300 to-stone-400'
                  } text-white shadow-inner`}
                >
                  {isUnlocked ? (
                    trophy.tier === 'platinum' ? (
                      <Sparkles className="h-6 w-6" />
                    ) : (
                      <Trophy className="h-6 w-6" />
                    )
                  ) : (
                    <Lock className="h-5 w-5 text-white/90" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold uppercase ${tierMeta.badgeBg}`}
                    >
                      {tierMeta.label}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
                      <Coins className="h-3.5 w-3.5 text-yellow-600" />+{trophy.coinReward}
                    </span>
                  </div>

                  <h3 className="mt-1 font-display text-sm font-bold text-[#2D2A26]">
                    {trophy.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#6E6356]">
                    {trophy.description}
                  </p>

                  {/* Progress bar */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-[11px] font-extrabold text-[#5C442E]">
                      <span>
                        {isUnlocked ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Unlocked
                          </span>
                        ) : (
                          'Progress'
                        )}
                      </span>
                      <span>
                        {prog.current} / {prog.target}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E9DEC9]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isUnlocked ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {rewardItem && (
                    <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#E6D7C1] bg-[#FAF4E8] px-2.5 py-1.5">
                      <ItemSpriteSvg itemId={rewardItem.id} size={24} />
                      <span className="text-[11px] font-extrabold text-[#6B4428]">
                        Unlocks Display: {rewardItem.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
