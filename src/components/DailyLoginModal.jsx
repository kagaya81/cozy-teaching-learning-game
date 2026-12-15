import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, Coins, Flame, Gift, Sparkles, X } from 'lucide-react';
import { DAILY_REWARDS } from '../data/dailyRewards.js';
import { useGameStore } from '../state/useGameStore.js';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';

export default function DailyLoginModal() {
  const {
    activeModal,
    closeModal,
    loginStreak,
    getNextStreakPreview,
    claimDailyReward,
    showActionToast,
  } = useGameStore();

  const [justClaimed, setJustClaimed] = useState(null);

  if (activeModal !== 'daily') return null;

  const preview = getNextStreakPreview();

  const handleClaim = () => {
    const res = claimDailyReward();
    if (!res.alreadyClaimed && res.reward) {
      setJustClaimed(res);
      showActionToast(`Day ${res.nextStreak} Daily Check-In: +${res.reward.coins} Coins!`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Daily Sign-In Streak"
    >
      <div className="cozy-panel w-full max-w-2xl overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E3D3BA] bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D2A26]">
                Daily Studio Sign-In
              </h2>
              <p className="text-xs font-semibold text-[#6E6356]">
                Check in every day to grow your Coin stipend and earn the Day 7 Mystery Garden Planter!
              </p>
            </div>
          </div>

          <button
            id="btn-close-daily"
            type="button"
            onClick={() => {
              setJustClaimed(null);
              closeModal();
            }}
            className="rounded-xl border border-[#DFC9AE] bg-white p-2 text-[#5C442E] hover:bg-amber-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Streak Grid */}
        <div className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-2.5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <Flame className="h-5 w-5 text-orange-500" />
              <span>
                Current Streak: {loginStreak} {loginStreak === 1 ? 'Day' : 'Days'}
              </span>
            </div>
            <span className="text-xs font-bold text-amber-800">
              {preview.alreadyClaimed
                ? 'Today’s bonus is claimed — see you tomorrow!'
                : `Ready to claim Day ${preview.rewardCycleDay} of 7`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {DAILY_REWARDS.map((item) => {
              const isDay7 = item.day === 7;
              const isPastOrClaimed = preview.alreadyClaimed
                ? item.day <= preview.rewardCycleDay
                : item.day < preview.rewardCycleDay;
              const isCurrentReady = !preview.alreadyClaimed && item.day === preview.rewardCycleDay;

              return (
                <div
                  key={item.day}
                  className={`relative flex flex-col items-center justify-between rounded-2xl border-2 p-3 text-center transition ${
                    isDay7 ? 'col-span-2' : ''
                  } ${
                    isCurrentReady
                      ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300 shadow-md'
                      : isPastOrClaimed
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-[#E6D7C1] bg-white'
                  }`}
                >
                  <div className="flex w-full items-center justify-between text-[11px] font-extrabold">
                    <span className="rounded-md bg-[#F3E9D8] px-2 py-0.5 text-[#6B4428]">
                      Day {item.day}
                    </span>
                    {isPastOrClaimed && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    {isCurrentReady && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] text-white">
                        Today!
                      </span>
                    )}
                  </div>

                  <div className="my-2 flex items-center justify-center gap-2">
                    {isDay7 ? (
                      <>
                        <ItemSpriteSvg itemId="special_mystery_planter" size={44} />
                        <Gift className="h-6 w-6 text-amber-500" />
                      </>
                    ) : (
                      <Coins className="h-7 w-7 text-yellow-500" />
                    )}
                  </div>

                  <div>
                    <div className="font-display text-base font-bold text-[#2D2A26]">
                      +{item.coins} Coins
                    </div>
                    <div className="text-[11px] font-bold text-[#6E6356]">
                      {isDay7 ? `+ ${item.bonusItemName}` : item.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {justClaimed?.reward && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-3 text-xs font-extrabold text-emerald-950">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>
                Claimed +{justClaimed.reward.coins} Coins!
                {justClaimed.reward.bonusItemName
                  ? ` Unlocked ${justClaimed.reward.bonusItemName} in Decorate storage!`
                  : ''}
              </span>
            </div>
          )}

          <div className="mt-5 flex justify-end gap-2">
            {preview.alreadyClaimed ? (
              <button
                id="btn-daily-continue"
                type="button"
                onClick={() => {
                  setJustClaimed(null);
                  closeModal();
                }}
                className="cozy-btn rounded-xl border border-[#8C5E3C] bg-[#8C5E3C] px-5 py-2.5 text-sm font-extrabold text-white"
              >
                Enter Studio
              </button>
            ) : (
              <button
                id="btn-claim-daily"
                type="button"
                onClick={handleClaim}
                className="cozy-btn flex items-center gap-2 rounded-xl border border-amber-600 bg-amber-500 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-amber-600"
              >
                <Coins className="h-4 w-4 text-yellow-200" />
                <span>Claim Day {preview.rewardCycleDay} Reward</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
