import React, { useState } from 'react';
import { Check, Gift } from 'lucide-react';
import { DAILY_REWARDS } from '../data/dailyRewards.js';
import { useGameStore } from '../state/useGameStore.js';
import { Coin, CoinBurst, Coins, Sheet } from './ui.jsx';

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
      showActionToast(`+${res.reward.coins} Coins for signing in.`);
    }
  };

  const close = () => {
    setJustClaimed(null);
    closeModal();
  };
  const reward = DAILY_REWARDS[preview.rewardCycleDay - 1];
  const tomorrow = DAILY_REWARDS[preview.rewardCycleDay % 7];

  return (
    <Sheet
      label="Daily sign-in"
      title={preview.alreadyClaimed ? `Day ${loginStreak} collected` : 'Welcome back'}
      lead={
        preview.alreadyClaimed
          ? `${justClaimed?.reward?.bonusItemName ? `Your ${justClaimed.reward.bonusItemName} is waiting in Decorate. ` : ''}Come back tomorrow for ${tomorrow.coins} Coins.`
          : 'Sign in every day and the reward grows. Day 7 comes with a mystery planter.'
      }
      onClose={close}
      closeId="btn-close-daily"
      width="max-w-[720px]"
    >
      <div className="overflow-y-auto px-5 pb-6 pt-3 sm:px-7 sm:pb-7">
        {/* A week as seven steps that climb with the reward */}
        <ol className="grid grid-cols-7 items-end gap-1 sm:gap-2">
          {DAILY_REWARDS.map((item) => {
            const collected = preview.alreadyClaimed
              ? item.day <= preview.rewardCycleDay
              : item.day < preview.rewardCycleDay;
            const today = !preview.alreadyClaimed && item.day === preview.rewardCycleDay;
            return (
              <li key={item.day} className="flex flex-col items-center text-center">
                <span className="relative mb-1.5 flex h-12 items-end">
                  {justClaimed && item.day === preview.rewardCycleDay && <CoinBurst />}
                  {item.day === 7 ? <Gift aria-label="Mystery planter" className="h-8 w-8 fill-sun text-ink sm:h-10 sm:w-10" /> : <Coin className="h-6 w-6 sm:h-8 sm:w-8" />}
                </span>
                <span
                  className={`flex w-full flex-col items-center justify-between rounded-t-xl pb-2 pt-2.5 ${
                    today ? 'daily-prize bg-sun' : collected ? 'bg-sea text-white' : 'bg-mist'
                  }`}
                  style={{ height: 76 + item.day * 13 }}
                >
                  <span className="font-display text-lg font-bold leading-none sm:text-2xl">{item.coins}</span>
                  {collected ? (
                    <Check className="h-6 w-6" strokeWidth={3} aria-label="Collected" />
                  ) : (
                    <span className="text-[13px] sm:text-[15px]">
                      {today ? 'Today' : <><span className="max-sm:hidden">Day </span>{item.day}</>}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="h-2 rounded-b-md bg-ink" />

        <div className="mt-6 flex justify-center">
          {preview.alreadyClaimed ? (
            <button id="btn-daily-continue" type="button" onClick={close} className="btn btn-go min-w-52">
              Go to my cottage
            </button>
          ) : (
            <button id="btn-claim-daily" type="button" onClick={handleClaim} className="btn btn-go min-w-60 !min-h-13 !text-xl">
              Collect <Coins n={reward.coins} />
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}
