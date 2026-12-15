import React, { useMemo, useState } from 'react';
import { CHARACTERS, characterAvatar } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import { CharacterStage } from './three/character/Portrait.jsx';

/* First screen of a new game: start as Alex or Chloe, in their everyday clothes. */
export default function CharacterPicker() {
  const open = useGameStore((s) => s.activeModal === 'character');
  return open ? <Picker /> : null;
}

function Picker() {
  const chooseCharacter = useGameStore((s) => s.chooseCharacter);
  const [picked, setPicked] = useState(CHARACTERS[0]);
  const [name, setName] = useState('');
  const cast = useMemo(
    () => CHARACTERS.map((c) => ({ avatar: characterAvatar(c), waving: c.id === picked.id })),
    [picked]
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-mist" role="dialog" aria-modal="true" aria-label="Choose your character">
      <form
        className="mx-auto flex min-h-full max-w-[860px] flex-col px-4 pb-6 pt-8 sm:justify-center sm:px-8"
        onSubmit={(e) => {
          e.preventDefault();
          chooseCharacter(picked.id, name);
        }}
      >
        <h2 className="text-center text-[32px] sm:text-[42px]">Choose your character</h2>
        <p className="mt-2 text-center text-lg text-ink-soft">You can change your look and clothes whenever you like.</p>

        <CharacterStage cast={cast} label="Alex and Chloe" className="mt-4 h-[min(46dvh,430px)] w-full" />

        <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Character">
          {CHARACTERS.map((c) => (
            <button
              key={c.id}
              id={`btn-pick-${c.id}`}
              type="button"
              role="radio"
              aria-checked={picked.id === c.id}
              onClick={() => setPicked(c)}
              className={`min-h-14 rounded-2xl border-[3px] bg-white font-display text-2xl font-bold ${
                picked.id === c.id ? 'border-sea text-sea-deep' : 'border-transparent hover:border-line'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-center">
          <label className="sm:w-72">
            <span className="font-display font-semibold">Your name</span>
            <input
              id="input-new-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={picked.name}
              autoComplete="off"
              className="field mt-1 !text-lg font-semibold"
            />
          </label>
          <button id="btn-start-game" type="submit" className="btn btn-go !min-h-12 !px-8 !text-xl">
            Start playing
          </button>
        </div>
      </form>
    </div>
  );
}
