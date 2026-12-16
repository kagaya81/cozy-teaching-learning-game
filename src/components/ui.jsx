import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/* Shared interface parts, so every screen opens, closes and reads the same way. */

export function Coin({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#D99A00" />
      <circle cx="10" cy="9.3" r="8.3" fill="#FFC93C" />
      <path d="M6.3 10.4 10 7.2l3.7 3.2M7.6 9.6v3h4.8v-3" fill="none" stroke="#8F6200" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CoinBurst() {
  return (
    <span className="coin-burst" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} style={{ '--angle': `${i * 36}deg`, '--distance': i % 2 ? '78px' : '105px' }}>
          <Coin />
        </span>
      ))}
    </span>
  );
}

export function Coins({ n, plus = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 align-middle font-display font-semibold tabular-nums ${className}`}>
      <Coin className="h-[1.15em] w-[1.15em]" />
      {plus && '+'}
      {n.toLocaleString()}
      <span className="sr-only"> coins</span>
    </span>
  );
}

export function Sheet({ label, title, lead, onClose, closeId, width = 'max-w-4xl', tone, headExtra, children, footer }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const list = [...ref.current.querySelectorAll('button, input, textarea, a[href]')].filter(
        (el) => !el.disabled && el.offsetParent
      );
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-ink/45 sm:items-center sm:p-6"
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`sheet-in flex max-h-[94dvh] w-full ${width} flex-col overflow-hidden rounded-t-[28px] bg-white outline-none sm:max-h-[90dvh] sm:rounded-[28px]`}
      >
        <div
          className={`flex items-start gap-3 px-5 pb-3 pt-5 sm:px-7 sm:pt-6 ${tone ? 'text-white' : ''}`}
          style={tone ? { backgroundColor: tone } : undefined}
        >
          <div className="min-w-0 flex-1">
            {title && <h2 className="text-[26px] sm:text-[30px]">{title}</h2>}
            {lead && <p className={`mt-1 max-w-[62ch] ${tone ? 'text-white/90' : 'text-ink-soft'}`}>{lead}</p>}
          </div>
          {headExtra}
          <button
            id={closeId}
            type="button"
            aria-label="Close"
            onClick={onClose}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              tone ? 'bg-white/20 hover:bg-white/30' : 'bg-mist hover:bg-line'
            }`}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        {children}
        {footer}
      </div>
    </div>
  );
}

export function Swatches({ variants, value, onPick, size = 'h-8 w-8' }) {
  if (!variants || variants.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Colour">
      {variants.map((v, i) => (
        <button
          key={v.name}
          type="button"
          title={v.name}
          aria-label={v.name}
          aria-pressed={value === i}
          onClick={() => onPick(i)}
          className={`${size} rounded-full border-[3px] ${value === i ? 'border-ink' : 'border-white ring-1 ring-line'}`}
          style={{ backgroundColor: v.swatch || v.primary }}
        />
      ))}
    </div>
  );
}

/* "I_L = P / (√3 × V_L × cos φ)" shows real subscripts. */
export function MathText({ children }) {
  const parts = String(children).split(/\b([A-Za-z]{1,2})_([A-Za-z0-9]+(?:_[a-z]+)*)\b/g);
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 1) return <i key={i}>{part}</i>;
    return <sub key={i}>{part.replace(/_/g, ' ')}</sub>;
  });
}

// Module colours, deepened so white text on them is always readable.
export const bookColor = (mod) => `color-mix(in oklab, ${mod.spineColor} 70%, black)`;

// What the student should do next in a module, or null when it is finished.
export function nextStep(mod, progress = {}) {
  if ((progress.readCards?.length || 0) < mod.contentCards.length) return { tab: 'notes', label: 'read the notes' };
  if (!progress.quizCompleted) return { tab: 'quiz', label: 'take the quiz' };
  if (!progress.challengeCompleted) return { tab: 'challenge', label: 'solve the challenge' };
  return null;
}

// One flag per milestone: each card, the quiz, the challenge.
export const milestones = (mod, progress = {}) => [
  ...mod.contentCards.map((c) => Boolean(progress.readCards?.includes(c.id))),
  Boolean(progress.quizCompleted),
  Boolean(progress.challengeCompleted),
];
