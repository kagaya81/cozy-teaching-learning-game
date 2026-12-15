import React, { useState } from 'react';
import { Droplets, LogOut, Shirt } from 'lucide-react';
import { CATALOG_BY_ID } from '../data/catalog.js';
import { TROPHIES_BY_ID } from '../data/trophies.js';
import { getLocalDateKey, useGameStore } from '../state/useGameStore.js';
import { CharacterStage } from './three/character/Portrait.jsx';
import { AvatarHead, DockBar, DockButton, ZoneSwitch } from './TopHud.jsx';
import { Medal } from './TrophyCabinetModal.jsx';
import { Sheet } from './ui.jsx';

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
        `You watered ${visitState.studentName}’s garden. +${res.coinsEarned} Coins.`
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

  const blocked = alreadyWateredThisPlot || dailyCapReached || !studiedToday;
  const waterNote = alreadyWateredThisPlot
    ? 'You watered this garden today.'
    : dailyCapReached
    ? 'You’ve watered two gardens today. Come back tomorrow.'
    : !studiedToday
    ? 'Pass a quiz or challenge today to water this garden.'
    : 'Water the garden to earn 15 Coins.';

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-start p-3 pt-[max(12px,env(safe-area-inset-top))] sm:p-5">
        <div className="float flex max-w-[calc(100vw-210px)] items-center gap-3 rounded-[22px] p-2 pr-4">
          <AvatarHead avatar={visitState.avatar} size={48} />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-lg font-bold">{visitState.studentName}&rsquo;s place</p>
            <p className="text-[15px] text-ink-soft max-sm:hidden">{waterNote}</p>
          </div>
        </div>
      </div>

      <DockBar label="Visiting">
        <ZoneSwitch />
        <DockButton id="btn-visit-inspect" icon={Shirt} label="About them" onClick={() => setInspectOpen(true)} />
        <DockButton
          id="btn-water-garden"
          icon={Droplets}
          label={alreadyWateredThisPlot ? 'Watered' : 'Water'}
          title={waterNote}
          aria-disabled={blocked}
          onClick={() => (blocked ? showActionToast(waterNote) : handleWater())}
          tone={blocked ? 'text-ink-soft hover:bg-mist' : 'bg-sun hover:bg-[#FFD65F]'}
        />
        <DockButton id="btn-exit-visit" icon={LogOut} label="Go home" onClick={exitVisitMode} />
      </DockBar>

      {inspectOpen && (
        <Sheet label="About them" title={visitState.studentName} lead={`${visitState.loginStreak || 1} day streak`} onClose={() => setInspectOpen(false)} width="max-w-[640px]">
          <div className="flex flex-col gap-6 overflow-y-auto px-5 pb-7 pt-2 sm:flex-row sm:px-7">
            <CharacterStage
              avatar={visitState.avatar}
              waving
              label={`${visitState.studentName}. Drag to turn.`}
              className="h-64 shrink-0 rounded-2xl bg-mist sm:w-52"
            />
            <div className="min-w-0 flex-1 space-y-5">
              <section>
                <h3 className="text-lg">Wearing</h3>
                <ul className="mt-1">
                  {equippedEntries.map(([slot, itemId]) => (
                    <li key={slot}>{CATALOG_BY_ID[itemId]?.name || itemId}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="text-lg">Trophies</h3>
                {trophyList.length === 0 ? (
                  <p className="mt-1 text-ink-soft">None yet.</p>
                ) : (
                  <ul className="mt-1.5 space-y-2">
                    {trophyList.map((t) => (
                      <li key={t.id} className="flex items-center gap-2.5">
                        <Medal tier={t.tier} size={34} />
                        {t.title}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </Sheet>
      )}
    </>
  );
}
