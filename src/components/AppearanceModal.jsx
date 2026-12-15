import React from 'react';
import { APPEARANCE_OPTIONS, CHARACTERS } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import CharacterSheet from './CharacterSheet.jsx';
import { AvatarHead } from './TopHud.jsx';
import { Coins } from './ui.jsx';

// Bare head, so hats and glasses don't hide the choice.
const BARE = { hat: null, glasses: null, fullBody: null };

function ColourRow({ title, options, value, onPick }) {
  return (
    <section>
      <h3 className="text-lg">{title}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            title={o.name}
            aria-label={o.name}
            aria-pressed={value === o.id}
            onClick={() => onPick(o.id)}
            className={`h-11 w-11 rounded-full border-4 ${value === o.id ? 'border-ink' : 'border-white ring-1 ring-line'}`}
            style={{ backgroundColor: o.hex }}
          />
        ))}
      </div>
    </section>
  );
}

function FaceGrid({ title, field, options, onPick, renderNote }) {
  const avatar = useGameStore((s) => s.avatar);
  return (
    <section>
      <h3 className="text-lg">{title}</h3>
      <div className="mt-2 grid grid-cols-2 gap-2.5 min-[430px]:grid-cols-4">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={avatar.appearance[field] === o.id}
            onClick={() => onPick(o)}
            className="choice flex flex-col items-center gap-1.5 px-1.5 pb-2 pt-2.5 !text-center"
          >
            <AvatarHead avatar={avatar} size={76} previewOverride={{ appearance: { [field]: o.id }, equipped: BARE }} />
            <span className="text-[15px] font-semibold leading-tight">{o.name}</span>
            {renderNote?.(o)}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function AppearanceModal() {
  const {
    activeModal,
    studentName,
    setStudentName,
    avatar,
    unlockedHairstyles,
    updateAppearance,
    buyHairstyle,
    showActionToast,
  } = useGameStore();
  if (activeModal !== 'appearance') return null;

  const owned = (hair) => hair.price === 0 || unlockedHairstyles.includes(hair.id);
  const pickHair = (hair) => {
    if (owned(hair)) {
      updateAppearance({ hairStyle: hair.id });
      return;
    }
    const res = buyHairstyle(hair.id, hair.price);
    showActionToast(res.ok ? `${hair.name} is yours.` : `You need ${hair.price} Coins for the ${hair.name}.`);
  };

  return (
    <CharacterSheet
      view="appearance"
      stage={
        <label className="block">
          <span className="font-display font-semibold">Your name</span>
          <input
            id="input-student-name"
            type="text"
            maxLength={24}
            defaultValue={studentName}
            onBlur={(e) => {
              setStudentName(e.target.value);
              e.target.value = e.target.value.trim() || 'Alex';
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="field mt-1 font-semibold"
          />
        </label>
      }
    >
      <div className="space-y-7">
        <section>
          <h3 className="text-lg">Start from</h3>
          <div className="mt-2 flex gap-2.5">
            {CHARACTERS.map((c) => (
              <button
                key={c.id}
                id={`btn-look-${c.id}`}
                type="button"
                onClick={() => updateAppearance(c.appearance)}
                className="choice flex items-center gap-2 py-1.5 pl-2 pr-4 font-display text-lg font-semibold"
              >
                <AvatarHead avatar={{ ...avatar, appearance: c.appearance }} previewOverride={{ equipped: BARE }} size={52} />
                {c.name}
              </button>
            ))}
          </div>
        </section>
        <ColourRow title="Skin" options={APPEARANCE_OPTIONS.skinTones} value={avatar.appearance.skinTone} onPick={(skinTone) => updateAppearance({ skinTone })} />
        <FaceGrid
          title="Hair"
          field="hairStyle"
          options={APPEARANCE_OPTIONS.hairStyles}
          onPick={pickHair}
          renderNote={(hair) => !owned(hair) && <Coins n={hair.price} />}
        />
        <ColourRow title="Hair colour" options={APPEARANCE_OPTIONS.hairColors} value={avatar.appearance.hairColor} onPick={(hairColor) => updateAppearance({ hairColor })} />
        <FaceGrid title="Eyes" field="eyeStyle" options={APPEARANCE_OPTIONS.eyeStyles} onPick={(o) => updateAppearance({ eyeStyle: o.id })} />
        <FaceGrid title="Nose" field="nose" options={APPEARANCE_OPTIONS.noses} onPick={(o) => updateAppearance({ nose: o.id })} />
        <FaceGrid title="Cheeks" field="blush" options={APPEARANCE_OPTIONS.blushStyles} onPick={(o) => updateAppearance({ blush: o.id })} />
      </div>
    </CharacterSheet>
  );
}
