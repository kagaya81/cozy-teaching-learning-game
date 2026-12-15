import React, { useState } from 'react';
import { CATALOG_BY_ID, CATALOG_ITEMS } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import AvatarPortrait, { frameFor } from './three/character/Portrait.jsx';
import CharacterSheet from './CharacterSheet.jsx';
import { Swatches } from './ui.jsx';

const SLOTS = [
  { id: 'top', label: 'Tops', empty: 'tops' },
  { id: 'bottom', label: 'Bottoms', empty: 'bottoms' },
  { id: 'shoes', label: 'Shoes', empty: 'shoes' },
  { id: 'fullBody', label: 'Costumes', empty: 'costumes', optional: true },
  { id: 'hat', label: 'Hats', empty: 'hats', optional: true },
  { id: 'glasses', label: 'Glasses', empty: 'glasses', optional: true },
  { id: 'bag', label: 'Bags', empty: 'bags', optional: true },
  { id: 'handheld', label: 'To hold', empty: 'things to hold', optional: true },
];

export default function WardrobeModal() {
  const { activeModal, openModal, avatar, inventory, equipOutfit, setOutfitVariant } = useGameStore();
  const [activeSlot, setActiveSlot] = useState('top');
  if (activeModal !== 'wardrobe') return null;

  const slot = SLOTS.find((s) => s.id === activeSlot);
  const owned = CATALOG_ITEMS.filter(
    (item) => item.category === 'outfits' && item.slot === activeSlot && (inventory[item.id] || 0) > 0
  );
  const wearing = avatar.equipped[activeSlot];
  const costume = CATALOG_BY_ID[avatar.equipped.fullBody];

  return (
    <CharacterSheet
      view="wardrobe"
      stage={
        <div className="flex flex-col items-start gap-2 md:items-center md:text-center">
          {costume && (
            <>
              <p className="text-[15px] leading-snug">The {costume.name} covers your top and bottoms.</p>
              <button type="button" onClick={() => equipOutfit('fullBody', null)} className="btn btn-quiet !bg-white">
                Take it off
              </button>
            </>
          )}
          <button type="button" onClick={() => openModal('shop')} className="btn btn-quiet !bg-white">
            Buy more clothes
          </button>
        </div>
      }
    >
      <div className="scroll-row -mx-5 gap-1.5 px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {SLOTS.map((s) => (
          <button
            key={s.id}
            id={`btn-wardrobe-slot-${s.id}`}
            type="button"
            aria-pressed={activeSlot === s.id}
            onClick={() => setActiveSlot(s.id)}
            className="choice min-h-11 shrink-0 px-3.5 font-display font-semibold"
          >
            {s.label}
          </button>
        ))}
      </div>

      {owned.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-lg">You don’t have any {slot.empty} yet.</p>
          <button type="button" onClick={() => openModal('shop')} className="btn btn-go mt-4">
            Look in the shop
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {slot.optional && (
            <li>
              <button
                type="button"
                aria-pressed={!wearing}
                onClick={() => equipOutfit(activeSlot, null)}
                className="choice flex h-full min-h-40 w-full items-center justify-center p-3 font-display text-lg font-semibold"
              >
                None
              </button>
            </li>
          )}
          {owned.map((item) => {
            const on = wearing === item.id;
            const vIdx = avatar.equippedVariants?.[item.id] ?? 0;
            return (
              <li key={item.id} className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => equipOutfit(activeSlot, item.id, vIdx)}
                  className="choice flex flex-1 flex-col items-center p-3 !text-center"
                >
                  <AvatarPortrait
                    avatar={avatar}
                    size={116}
                    frame={frameFor(item)}
                    previewOverride={{
                      equipped: {
                        [activeSlot]: item.id,
                        ...(['top', 'bottom'].includes(activeSlot) ? { fullBody: null } : {}),
                      },
                      equippedVariants: { [item.id]: vIdx },
                    }}
                  />
                  <span className="mt-1.5 font-display text-base font-semibold leading-tight">{item.name}</span>
                </button>
                <Swatches
                  variants={item.variants}
                  value={vIdx}
                  onPick={(i) => (on ? setOutfitVariant(item.id, i) : equipOutfit(activeSlot, item.id, i))}
                />
              </li>
            );
          })}
        </ul>
      )}
    </CharacterSheet>
  );
}
