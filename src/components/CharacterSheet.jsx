import React from 'react';
import { useGameStore } from '../state/useGameStore.js';
import { CharacterStage } from './three/character/Portrait.jsx';
import { Sheet } from './ui.jsx';

/* Shared frame for the wardrobe and the mirror: the student on the left, choices on the right. */
export default function CharacterSheet({ view, children, stage }) {
  const avatar = useGameStore((s) => s.avatar);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  return (
    <Sheet
      label={view === 'wardrobe' ? 'Wardrobe' : 'Mirror'}
      title="Your character"
      onClose={closeModal}
      closeId={`btn-close-${view}`}
      width="max-w-[960px]"
    >
      <div className="scroll-row gap-1 px-4 pb-3 sm:px-6" role="tablist" aria-label="Your character">
        {[
          ['wardrobe', 'Clothes'],
          ['appearance', 'Face and hair'],
        ].map(([id, label]) => (
          <button key={id} id={`tab-character-${id}`} type="button" role="tab" aria-selected={view === id} onClick={() => openModal(id)} className="tab">
            {label}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col border-t-2 border-mist md:h-[560px] md:flex-row">
        <div className="flex shrink-0 items-center gap-4 bg-mist px-5 py-3 md:w-72 md:flex-col md:justify-center md:p-6">
          <CharacterStage avatar={avatar} className="h-36 w-28 shrink-0 md:h-80 md:w-full" />
          <div className="min-w-0 flex-1 md:w-full md:flex-none">{stage}</div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </Sheet>
  );
}
