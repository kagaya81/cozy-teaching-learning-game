import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Droplet,
  Moon,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { JOB_BONUS, JOB_COINS, JOB_TEXT, WATER_MAX } from '../data/dailyJobs.js';
import { useGameStore } from '../state/useGameStore.js';
import { Coins } from './ui.jsx';
import { isMuted, play, setMuted } from '../utils/sfx.js';

/* Today's three jobs and the watering can, over the top-left of the world view. */
export function JobsPanel() {
  const dailyJobs = useGameStore((s) => s.dailyJobs);
  const waterCan = useGameStore((s) => s.waterCan) ?? 0;
  const openModal = useGameStore((s) => s.openModal);
  const setActiveZone = useGameStore((s) => s.setActiveZone);
  const toggleDecorating = useGameStore((s) => s.toggleDecorating);
  const [open, setOpen] = useState(() => window.innerWidth >= 768 && window.innerHeight >= 620);
  if (!dailyJobs) return null;

  const doneCount = dailyJobs.jobs.filter((j) => j.done).length;
  const go = (type) => {
    if (type === 'bot' || type === 'water') setActiveZone('garden');
    else if (type === 'decorate') toggleDecorating(true);
    else openModal('bookshelf');
  };

  return (
    <div className="float pointer-events-auto w-[min(264px,calc(100vw-140px))] overflow-hidden rounded-2xl">
      <button
        id="btn-toggle-jobs"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center gap-2 px-3.5 text-left font-display text-lg font-bold hover:bg-mist"
      >
        Today&rsquo;s jobs
        <span className="ml-auto font-semibold tabular-nums text-ink-soft">{doneCount}/3</span>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <>
          <ul className="px-1.5">
            {dailyJobs.jobs.map((job) => (
              <li key={job.type}>
                <button
                  type="button"
                  disabled={job.done}
                  onClick={() => go(job.type)}
                  className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-[15px] leading-tight enabled:hover:bg-mist"
                >
                  {job.done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 fill-leaf text-white" aria-label="Done" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-ink-soft" aria-hidden="true" />
                  )}
                  <span className={`flex-1 ${job.done ? 'text-ink-soft line-through' : ''}`}>{JOB_TEXT[job.type]}</span>
                  {!job.done && <Coins n={JOB_COINS} />}
                </button>
              </li>
            ))}
          </ul>
          <p className="flex flex-wrap items-center gap-1 px-3.5 pb-2.5 pt-1 text-sm text-ink-soft">
            {doneCount === 3 ? (
              'All done. New jobs tomorrow.'
            ) : (
              <>
                Finish all three for <Coins n={JOB_BONUS} /> more
              </>
            )}
          </p>
        </>
      )}
      <div
        id="hud-water-can"
        className="flex items-center gap-0.5 bg-mist px-3.5 py-2"
        title="Read new notes and answer questions correctly to refill it"
        role="img"
        aria-label={`Watering can: ${waterCan} of ${WATER_MAX}`}
      >
        <span className="mr-auto text-sm max-sm:hidden">Watering can</span>
        {Array.from({ length: WATER_MAX }, (_, i) => (
          <Droplet key={i} className={`h-5 w-5 ${i < waterCan ? 'fill-[#36A9E1] text-[#1B7FB3]' : 'fill-white text-[#9DBBC0]'}`} />
        ))}
      </div>
    </div>
  );
}

const SKY = {
  auto: { icon: Clock, label: 'Sky: your local time', next: 'day' },
  day: { icon: Sun, label: 'Sky: day', next: 'sunset' },
  sunset: { icon: Sunset, label: 'Sky: sunset', next: 'night' },
  night: { icon: Moon, label: 'Sky: night', next: 'auto' },
};

export function ViewControls() {
  const skyMode = useGameStore((s) => s.skyMode);
  const setSkyMode = useGameStore((s) => s.setSkyMode);
  const [muted, setMutedState] = useState(isMuted);
  const sky = SKY[skyMode];
  const btn = 'float pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full hover:bg-mist';
  return (
    <div className="flex gap-2">
      <button id="btn-sky" type="button" title={sky.label} aria-label={sky.label} onClick={() => setSkyMode(sky.next)} className={btn}>
        <sky.icon className="h-5 w-5" />
      </button>
      <button
        id="btn-mute"
        type="button"
        title={muted ? 'Turn sound on' : 'Turn sound off'}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        onClick={() => {
          setMuted(!muted);
          setMutedState(!muted);
          if (muted) play('good');
        }}
        className={btn}
      >
        {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>
    </div>
  );
}

/* Short notice when one of today's jobs is finished. */
export function JobToast() {
  const jobFlash = useGameStore((s) => s.jobFlash);
  const clearJobFlash = useGameStore((s) => s.clearJobFlash);
  useEffect(() => {
    if (!jobFlash) return undefined;
    if (jobFlash.allDone) play('bloom');
    const t = setTimeout(clearJobFlash, 4200);
    return () => clearTimeout(t);
  }, [jobFlash?.id, clearJobFlash]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!jobFlash) return null;
  return (
    <div id="job-toast" role="status" className="toast-in float flex items-center gap-3 rounded-2xl px-4 py-3">
      <CheckCircle2 className="h-7 w-7 shrink-0 fill-leaf text-white" aria-hidden="true" />
      <span className="font-display text-lg font-semibold leading-tight">
        {jobFlash.allDone ? 'All of today’s jobs done!' : `Job done: ${JOB_TEXT[jobFlash.type].toLowerCase().replace('pip', 'Pip')}`}
      </span>
      <Coins n={jobFlash.coins} plus className="ml-auto text-lg" />
    </div>
  );
}
