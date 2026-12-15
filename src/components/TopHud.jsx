import React from 'react';
import {
  BookOpen,
  CalendarDays,
  Coins,
  Flame,
  Hammer,
  Home,
  Share2,
  ShoppingBag,
  Trees,
  Trophy,
} from 'lucide-react';
import AvatarSvg from './AvatarSvg.jsx';
import { TROPHIES } from '../data/trophies.js';
import { getLocalDateKey, useGameStore } from '../state/useGameStore.js';

export default function TopHud() {
  const {
    studentName,
    coins,
    loginStreak,
    lastLoginDate,
    unlockedTrophies,
    avatar,
    activeZone,
    setActiveZone,
    isDecorating,
    toggleDecorating,
    openModal,
    visitState,
  } = useGameStore();

  const unlockedCount = Object.keys(unlockedTrophies || {}).length;
  const totalTrophies = TROPHIES.length;
  const claimedToday = lastLoginDate === getLocalDateKey();

  return (
    <header className="sticky top-0 z-30 w-full px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-[#D9C7AC] bg-[#FFFDF8]/95 px-3.5 py-2.5 shadow-[0_8px_24px_rgba(72,46,24,0.1)] backdrop-blur-md">
        {/* Left: Player badge & Daily Streak */}
        <div className="flex items-center gap-2.5">
          <button
            id="btn-hud-appearance"
            type="button"
            onClick={() => !visitState && openModal('appearance')}
            disabled={Boolean(visitState)}
            title={visitState ? 'Inspecting in Visit Mode' : 'Customize avatar appearance'}
            className="flex items-center gap-2 rounded-xl border border-[#E5D5BC] bg-[#F7EFE2] px-2.5 py-1 text-left transition hover:bg-[#EFE4D1] disabled:cursor-default"
          >
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-[#E4EFE2] border border-[#C6D9C3]">
              <AvatarSvg avatar={avatar} size={40} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold text-[#2D2A26]">{studentName}</div>
              <div className="text-[11px] font-semibold text-[#6E6356]">Built Env Studio</div>
            </div>
          </button>

          <button
            id="btn-hud-daily"
            type="button"
            onClick={() => openModal('daily')}
            className="cozy-btn relative flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-100"
            title="Daily Sign-In Streak Calendar"
          >
            <Flame className="h-4 w-4 text-orange-500" />
            <span>{loginStreak}d Streak</span>
            {!claimedToday && !visitState && (
              <span className="ml-0.5 inline-flex h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>
        </div>

        {/* Center: Zone switcher + Quick shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#D8C5AA] bg-[#F3E9D8] p-1">
            <button
              id="btn-zone-indoor"
              type="button"
              onClick={() => setActiveZone('indoor')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                activeZone === 'indoor'
                  ? 'bg-[#8C5E3C] text-white shadow-sm'
                  : 'text-[#634832] hover:bg-white/60'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Cottage</span>
            </button>
            <button
              id="btn-zone-garden"
              type="button"
              onClick={() => setActiveZone('garden')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                activeZone === 'garden'
                  ? 'bg-[#5E8C61] text-white shadow-sm'
                  : 'text-[#426244] hover:bg-white/60'
              }`}
            >
              <Trees className="h-3.5 w-3.5" />
              <span>Garden</span>
            </button>
          </div>

          {!visitState && (
            <>
              <button
                id="btn-hud-bookshelf"
                type="button"
                onClick={() => openModal('bookshelf')}
                className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#C6D9C3] bg-[#EBF5E9] px-3 py-1.5 text-xs font-extrabold text-[#2F5A33] hover:bg-[#DCF0D9]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Modules (9)</span>
              </button>

              <button
                id="btn-hud-decorate"
                type="button"
                onClick={() => toggleDecorating()}
                className={`cozy-btn flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold ${
                  isDecorating
                    ? 'border-amber-500 bg-amber-400 text-stone-900'
                    : 'border-[#D9C7AC] bg-[#FAF4E8] text-[#5C442E] hover:bg-[#F3E8D3]'
                }`}
              >
                <Hammer className="h-3.5 w-3.5" />
                <span>{isDecorating ? 'Done Placing' : 'Decorate'}</span>
              </button>
            </>
          )}
        </div>

        {/* Right: Coins, Trophies, Shop, Visit/Save */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            id="hud-coin-balance"
            className="flex items-center gap-1.5 rounded-xl border border-yellow-400 bg-yellow-100 px-3 py-1.5 text-sm font-extrabold text-yellow-950 shadow-inner"
            title="Studio Coins"
          >
            <Coins className="h-4 w-4 text-yellow-600" />
            <span>{coins.toLocaleString()}</span>
          </div>

          <button
            id="btn-hud-trophies"
            type="button"
            onClick={() => openModal('trophies')}
            className="cozy-btn flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-slate-700"
          >
            <Trophy className="h-3.5 w-3.5 text-yellow-400" />
            <span>
              {unlockedCount}/{totalTrophies}
            </span>
          </button>

          {!visitState && (
            <>
              <button
                id="btn-hud-shop"
                type="button"
                onClick={() => openModal('shop')}
                className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#C86D51] bg-[#D97A5C] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#C86D51]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Shop</span>
              </button>

              <button
                id="btn-hud-share"
                type="button"
                onClick={() => openModal('share')}
                className="cozy-btn flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-900 hover:bg-sky-100"
                title="Share Plot Visit Link & Backup Save"
              >
                <Share2 className="h-3.5 w-3.5 text-sky-600" />
                <span className="hidden sm:inline">Visit / Save</span>
              </button>
            </>
          )}

          {visitState && (
            <button
              id="btn-hud-daily-visit"
              type="button"
              onClick={() => openModal('daily')}
              className="cozy-btn hidden items-center gap-1 rounded-xl border border-[#D9C7AC] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5C442E]"
            >
              <CalendarDays className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
