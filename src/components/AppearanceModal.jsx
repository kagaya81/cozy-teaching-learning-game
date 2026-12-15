import React from 'react';
import { Check, Coins, Lock, Sparkles, X } from 'lucide-react';
import { APPEARANCE_OPTIONS } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import AvatarSvg from './AvatarSvg.jsx';

export default function AppearanceModal() {
  const {
    activeModal,
    closeModal,
    studentName,
    setStudentName,
    coins,
    avatar,
    unlockedHairstyles,
    updateAppearance,
    buyHairstyle,
    showActionToast,
  } = useGameStore();

  if (activeModal !== 'appearance') return null;

  const { appearance } = avatar;

  const handleHairClick = (hair) => {
    const unlocked = hair.price === 0 || unlockedHairstyles.includes(hair.id);
    if (unlocked) {
      updateAppearance({ hairStyle: hair.id });
      return;
    }
    const res = buyHairstyle(hair.id, hair.price);
    if (res.ok) {
      showActionToast(`Unlocked "${hair.name}" hairstyle!`);
    } else {
      showActionToast(res.reason || 'Not enough Coins for this hairstyle.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Vanity Mirror Appearance"
    >
      <div className="cozy-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E3D3BA] bg-[#EDF5FA] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D2A26]">
                Vanity Mirror
              </h2>
              <p className="text-xs font-semibold text-[#5E6A75]">
                Free base look customization + unlockable special studio hairstyles
              </p>
            </div>
          </div>

          <button
            id="btn-close-appearance"
            type="button"
            onClick={closeModal}
            className="rounded-xl border border-[#CBD5E1] bg-white p-2 text-[#475569] hover:bg-slate-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Mirror Preview */}
          <div className="flex flex-col items-center justify-center border-b border-[#E2E8F0] bg-gradient-to-b from-[#F4FAFE] to-[#E2EFF7] p-6 md:col-span-5 md:border-r md:border-b-0">
            <div className="flex h-60 w-52 items-center justify-center rounded-[999px] border-8 border-[#9E6B43] bg-gradient-to-b from-white to-[#EEF7FC] shadow-lg">
              <AvatarSvg avatar={avatar} size={180} />
            </div>

            <div className="mt-5 w-full max-w-xs">
              <label
                htmlFor="input-student-name"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#5C442E]"
              >
                Student Nameplate
              </label>
              <input
                id="input-student-name"
                type="text"
                maxLength={24}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="mt-1 w-full rounded-xl border-2 border-[#C8D7E3] bg-white px-3 py-2 text-sm font-extrabold text-[#2D2A26] focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Options */}
          <div className="space-y-5 p-5 md:col-span-7">
            {/* Skin Tone */}
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4428]">
                Skin Tone
              </h3>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {APPEARANCE_OPTIONS.skinTones.map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    title={tone.name}
                    onClick={() => updateAppearance({ skinTone: tone.id })}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                      appearance.skinTone === tone.id
                        ? 'scale-110 border-[#2D2A26] ring-2 ring-sky-400'
                        : 'border-white shadow-sm'
                    }`}
                    style={{ backgroundColor: tone.hex }}
                  >
                    {appearance.skinTone === tone.id && (
                      <Check className="h-4 w-4 text-[#2D2A26]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Hairstyle */}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4428]">
                  Hairstyle
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800">
                  <Coins className="h-3.5 w-3.5 text-yellow-600" />
                  {coins} Coins
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {APPEARANCE_OPTIONS.hairStyles.map((hair) => {
                  const unlocked = hair.price === 0 || unlockedHairstyles.includes(hair.id);
                  const active = appearance.hairStyle === hair.id;
                  return (
                    <button
                      key={hair.id}
                      type="button"
                      onClick={() => handleHairClick(hair)}
                      className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition ${
                        active
                          ? 'border-sky-500 bg-sky-50 text-sky-950'
                          : unlocked
                          ? 'border-[#E6D7C1] bg-white text-[#2D2A26] hover:bg-[#FAF4E8]'
                          : 'border-amber-200 bg-amber-50/70 text-amber-950 hover:bg-amber-100'
                      }`}
                    >
                      <span>{hair.name}</span>
                      {unlocked ? (
                        active && <Check className="h-4 w-4 text-sky-600" />
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-200 px-2 py-0.5 text-[10px] font-extrabold text-yellow-950">
                          <Lock className="h-3 w-3" /> {hair.price}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hair Color */}
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4428]">
                Hair Color
              </h3>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {APPEARANCE_OPTIONS.hairColors.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    title={col.name}
                    onClick={() => updateAppearance({ hairColor: col.id })}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                      appearance.hairColor === col.id
                        ? 'scale-110 border-[#2D2A26] ring-2 ring-sky-400'
                        : 'border-white shadow-sm'
                    }`}
                    style={{ backgroundColor: col.hex }}
                  >
                    {appearance.hairColor === col.id && <Check className="h-4 w-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Eyes & Blush */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4428]">
                  Eye Style
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {APPEARANCE_OPTIONS.eyeStyles.map((eye) => (
                    <button
                      key={eye.id}
                      type="button"
                      onClick={() => updateAppearance({ eyeStyle: eye.id })}
                      className={`rounded-xl border-2 px-2.5 py-2 text-xs font-extrabold transition ${
                        appearance.eyeStyle === eye.id
                          ? 'border-sky-500 bg-sky-50 text-sky-950'
                          : 'border-[#E6D7C1] bg-white text-[#2D2A26]'
                      }`}
                    >
                      {eye.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B4428]">
                  Cheek Blush
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {APPEARANCE_OPTIONS.blushStyles.map((bl) => (
                    <button
                      key={bl.id}
                      type="button"
                      onClick={() => updateAppearance({ blush: bl.id })}
                      className={`rounded-xl border-2 px-2.5 py-2 text-xs font-extrabold transition ${
                        appearance.blush === bl.id
                          ? 'border-sky-500 bg-sky-50 text-sky-950'
                          : 'border-[#E6D7C1] bg-white text-[#2D2A26]'
                      }`}
                    >
                      {bl.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
