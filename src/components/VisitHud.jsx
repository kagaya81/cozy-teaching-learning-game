import React, { useState } from 'react';
import { Award, Droplets, Eye, Flame, Home, Trophy, X } from 'lucide-react';
import { CATALOG_BY_ID } from '../data/catalog.js';
import { TROPHIES_BY_ID, TROPHY_TIERS } from '../data/trophies.js';
import { getLocalDateKey, useGameStore } from '../state/useGameStore.js';
import AvatarSvg from './AvatarSvg.jsx';

export default function VisitHud({ onWaterSuccess }) {
  const {
    visitState,
    exitVisitMode,
    waterVisitedGarden,
    lastStudyActionDate,
    wateredPlotsToday,
    showActionToast,
  } = useGameStore();

  const [inspectOpen, setInspectOpen] = useState(false);

  if (!visitState) return null;

  const today = getLocalDateKey();
  const studiedToday = lastStudyActionDate === today;
  const wateredIds =
    wateredPlotsToday?.date === today ? wateredPlotsToday.plotIds : [];
  const alreadyWateredThisPlot = wateredIds.includes(visitState.plotId);
  const dailyCapReached = wateredIds.length >= 2;

  const handleWater = () => {
    const res = waterVisitedGarden();
    if (res.ok) {
      onWaterSuccess?.();
      showActionToast(
        `Watered ${visitState.studentName}'s garden! +${res.coinsEarned} Coins (${res.remainingToday} visits left today)`
      );
    } else {
      showActionToast(res.reason);
    }
  };

  const equippedEntries = Object.entries(visitState.avatar?.equipped || {}).filter(
    ([, itemId]) => Boolean(itemId)
  );
  const trophyList = (visitState.unlockedTrophies || [])
    .map((id) => TROPHIES_BY_ID[id])
    .filter(Boolean);

  return (
    <div className="mx-auto mt-3 w-full max-w-5xl px-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-sky-400 bg-gradient-to-r from-sky-50 via-emerald-50 to-sky-50 px-4 py-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-sky-300 bg-white">
            <AvatarSvg avatar={visitState.avatar} size={42} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Read-Only Visit Mode
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {visitState.loginStreak || 1}d Streak
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-700">
                <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                {trophyList.length} Trophies
              </span>
            </div>
            <div className="font-display text-base font-bold text-[#2D2A26]">
              Visiting {visitState.studentName}&rsquo;s Plot
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-visit-inspect"
            type="button"
            onClick={() => setInspectOpen((v) => !v)}
            className="cozy-btn flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-50"
          >
            <Eye className="h-4 w-4 text-sky-600" />
            <span>{inspectOpen ? 'Hide Inspector' : 'Inspect Outfit & Trophies'}</span>
          </button>

          <button
            id="btn-water-garden"
            type="button"
            onClick={handleWater}
            disabled={alreadyWateredThisPlot || dailyCapReached || !studiedToday}
            title={
              !studiedToday
                ? 'Complete at least 1 Quiz or Applied Challenge today to unlock watering!'
                : alreadyWateredThisPlot
                ? 'Already watered today'
                : dailyCapReached
                ? 'Daily cap of 2 classmate plots reached'
                : 'Water garden for +15 Coins'
            }
            className={`cozy-btn flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
              alreadyWateredThisPlot || dailyCapReached || !studiedToday
                ? 'cursor-not-allowed border border-stone-300 bg-stone-100 text-stone-500'
                : 'border border-sky-600 bg-sky-500 text-white hover:bg-sky-600'
            }`}
          >
            <Droplets className="h-4 w-4" />
            <span>
              {alreadyWateredThisPlot
                ? 'Watered Today ✓'
                : !studiedToday
                ? 'Study 1 Quiz/Case to Water'
                : dailyCapReached
                ? 'Daily Cap (2/2)'
                : 'Water Garden (+15 Coins)'}
            </span>
          </button>

          <button
            id="btn-exit-visit"
            type="button"
            onClick={exitVisitMode}
            className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#8C5E3C] bg-[#8C5E3C] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#744C2F]"
          >
            <Home className="h-4 w-4" />
            <span>Return Home</span>
          </button>
        </div>
      </div>

      {/* Expandable Outfit & Trophy Inspector */}
      {inspectOpen && (
        <div className="cozy-panel mt-2.5 grid grid-cols-1 gap-4 rounded-2xl p-4 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#2D2A26]">
                Equipped Outfit & Gear ({equippedEntries.length})
              </h3>
              <button
                type="button"
                onClick={() => setInspectOpen(false)}
                className="rounded-lg p-1 text-[#6E6356] hover:bg-[#FAF4E8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {equippedEntries.map(([slot, itemId]) => (
                <span
                  key={slot}
                  className="rounded-xl border border-[#DFC9AE] bg-[#FAF4E8] px-2.5 py-1 text-xs font-bold text-[#5C442E]"
                >
                  <span className="uppercase text-[10px] text-[#8C5E3C]">{slot}: </span>
                  {CATALOG_BY_ID[itemId]?.name || itemId}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-display text-sm font-bold text-[#2D2A26]">
              Unlocked Trophies ({trophyList.length})
            </h3>
            {trophyList.length === 0 ? (
              <p className="text-xs font-semibold text-[#6E6356]">
                No trophies unlocked on this snapshot yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {trophyList.map((t) => (
                  <span
                    key={t.id}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-extrabold ${
                      TROPHY_TIERS[t.tier]?.badgeBg || ''
                    }`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    {t.title}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
