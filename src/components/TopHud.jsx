import React from 'react';
import { BookOpen, Flame, Hammer, Home, ShoppingBag, Trees, Trophy, Users } from 'lucide-react';
import { TROPHIES } from '../data/trophies.js';
import { getLocalDateKey, useGameStore } from '../state/useGameStore.js';
import AvatarPortrait from './three/character/Portrait.jsx';
import { Coins } from './ui.jsx';
import { JobsPanel, ViewControls } from './WorldOverlay.jsx';

export function AvatarHead({ avatar, previewOverride, size = 44, className = 'bg-mist' }) {
  return (
    <AvatarPortrait
      avatar={avatar}
      previewOverride={previewOverride}
      frame="head"
      size={size}
      className={`overflow-hidden rounded-full ${className}`}
    />
  );
}

export default function TopHud() {
  const {
    studentName,
    coins,
    loginStreak,
    lastLoginDate,
    unlockedTrophies,
    avatar,
    isDecorating,
    openModal,
    visitState,
  } = useGameStore();
  const trophyCount = Object.keys(unlockedTrophies || {}).length;
  const claimedToday = lastLoginDate === getLocalDateKey();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 grid gap-2.5 p-3 pt-[max(12px,env(safe-area-inset-top))] sm:p-5">
      <div className="flex items-start justify-between gap-2">
        {!visitState ? (
          <div className="float pointer-events-auto flex items-center rounded-full p-1">
            <button
              id="btn-hud-appearance"
              type="button"
              title="Change your character"
              onClick={() => openModal('appearance')}
              className="flex items-center gap-2.5 rounded-full pr-3 hover:bg-mist"
            >
              <AvatarHead avatar={avatar} size={46} />
              <span className="max-w-32 truncate font-display text-lg font-bold max-sm:hidden">{studentName}</span>
            </button>
            <button
              id="btn-hud-daily"
              type="button"
              title="Daily sign-in"
              onClick={() => openModal('daily')}
              className="relative flex h-11 items-center gap-1 rounded-full px-3 font-display text-lg font-semibold hover:bg-mist"
            >
              <Flame className="h-5 w-5 fill-[#FF8A3D] text-[#E5641A]" aria-hidden="true" />
              {loginStreak}
              <span className="sr-only"> day streak</span>
              {!claimedToday && <span className="absolute right-1 top-1.5 h-3 w-3 rounded-full border-2 border-white bg-coral" />}
            </button>
          </div>
        ) : (
          <span />
        )}
        <div className="float pointer-events-auto flex items-center rounded-full p-1">
          <span id="hud-coin-balance" className="px-3 text-lg">
            <Coins n={coins} className="text-lg" />
          </span>
          <button
            id="btn-hud-trophies"
            type="button"
            title="Trophies"
            onClick={() => openModal('trophies')}
            className="flex h-11 items-center gap-1.5 rounded-full px-3 font-display text-lg font-semibold tabular-nums hover:bg-mist"
          >
            <Trophy className="h-5 w-5" aria-hidden="true" />
            {trophyCount}/{TROPHIES.length}
            <span className="sr-only"> trophies</span>
          </button>
        </div>
      </div>
      <div className="flex items-start justify-between gap-2">
        {!visitState && !isDecorating ? <JobsPanel /> : <span />}
        <ViewControls />
      </div>
    </header>
  );
}

export function DockButton({ icon: Icon, label, tone = '', ...rest }) {
  return (
    <button
      type="button"
      className={`flex h-[60px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl font-display text-[13px] font-semibold leading-none sm:h-[66px] sm:w-[84px] sm:flex-none sm:text-[15px] ${
        tone || 'hover:bg-mist'
      }`}
      {...rest}
    >
      <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.1} aria-hidden="true" />
      <span className="max-w-full truncate pt-0.5 pb-0.5">{label}</span>
    </button>
  );
}

export function ZoneSwitch() {
  const activeZone = useGameStore((s) => s.activeZone);
  const setActiveZone = useGameStore((s) => s.setActiveZone);
  return [
    ['indoor', 'Cottage', Home],
    ['garden', 'Garden', Trees],
  ].map(([zone, label, icon]) => (
    <DockButton
      key={zone}
      id={`btn-zone-${zone}`}
      icon={icon}
      label={label}
      aria-pressed={activeZone === zone}
      onClick={() => setActiveZone(zone)}
      tone={activeZone === zone ? 'bg-sea text-white' : 'hover:bg-mist'}
    />
  ));
}

export function DockBar({ children, label }) {
  return (
    <nav
      aria-label={label}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-2 pb-[max(8px,env(safe-area-inset-bottom))] sm:pb-5"
    >
      <div className="game-dock float pointer-events-auto flex w-full gap-1 rounded-[22px] p-1.5 sm:w-auto">{children}</div>
    </nav>
  );
}

export function Dock() {
  const openModal = useGameStore((s) => s.openModal);
  const toggleDecorating = useGameStore((s) => s.toggleDecorating);
  const hidden = useGameStore((s) => s.isDecorating || Boolean(s.visitState));
  if (hidden) return null;
  return (
    <DockBar label="Main">
      <ZoneSwitch />
      <DockButton id="btn-hud-bookshelf" icon={BookOpen} label="Study" tone="bg-sun hover:bg-[#FFD65F]" onClick={() => openModal('bookshelf')} />
      <DockButton id="btn-hud-shop" icon={ShoppingBag} label="Shop" onClick={() => openModal('shop')} />
      <DockButton id="btn-hud-decorate" icon={Hammer} label="Decorate" onClick={() => toggleDecorating(true)} />
      <DockButton id="btn-hud-share" icon={Users} label="Visit" onClick={() => openModal('share')} />
    </DockBar>
  );
}
