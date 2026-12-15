import React, { useState } from 'react';
import { Check, Palette, Shirt, ShoppingBag, Sparkles, X } from 'lucide-react';
import { CATALOG_BY_ID, CATALOG_ITEMS } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import AvatarSvg from './AvatarSvg.jsx';

const WEARABLE_SLOTS = [
  { id: 'hat', label: 'Hat', optional: true },
  { id: 'glasses', label: 'Glasses', optional: true },
  { id: 'top', label: 'Top', optional: false },
  { id: 'bottom', label: 'Bottom', optional: false },
  { id: 'fullBody', label: 'Full-Body', optional: true },
  { id: 'shoes', label: 'Shoes', optional: false },
  { id: 'bag', label: 'Bag', optional: true },
  { id: 'handheld', label: 'Handheld', optional: true },
];

export default function WardrobeModal() {
  const {
    activeModal,
    closeModal,
    openModal,
    avatar,
    inventory,
    equipOutfit,
    setOutfitVariant,
  } = useGameStore();

  const [activeSlot, setActiveSlot] = useState('hat');

  if (activeModal !== 'wardrobe') return null;

  const ownedInSlot = CATALOG_ITEMS.filter(
    (item) =>
      item.category === 'outfits' &&
      item.slot === activeSlot &&
      (inventory[item.id] || 0) > 0
  );

  const equippedInSlot = avatar.equipped[activeSlot];
  const fullBodyActiveId = avatar.equipped.fullBody;
  const fullBodyMeta = fullBodyActiveId ? CATALOG_BY_ID[fullBodyActiveId] : null;
  const currentSlotMeta = WEARABLE_SLOTS.find((s) => s.id === activeSlot);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Wardrobe Closet"
    >
      <div className="cozy-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E3D3BA] bg-[#F7EFE1] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C86D51] text-white shadow-sm">
              <Shirt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D2A26]">
                Wardrobe Closet
              </h2>
              <p className="text-xs font-semibold text-[#6E6356]">
                Mix & match across 7 wearable slots + Full-Body costumes and color variants
              </p>
            </div>
          </div>

          <button
            id="btn-close-wardrobe"
            type="button"
            onClick={closeModal}
            className="rounded-xl border border-[#D8C5AA] bg-white p-2 text-[#5C442E] hover:bg-[#FAF4E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Left Preview Stage */}
          <div className="flex flex-col items-center justify-center border-b border-[#E6D7C1] bg-gradient-to-b from-[#F4ECE0] to-[#EADCC7] p-6 md:col-span-5 md:border-r md:border-b-0">
            <div className="relative flex h-56 w-56 items-center justify-center rounded-full border-4 border-white bg-[#FAF6EE] shadow-inner">
              <AvatarSvg avatar={avatar} size={185} />
            </div>

            {fullBodyMeta && (
              <div className="mt-4 w-full rounded-2xl border border-amber-300 bg-amber-50 p-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-amber-950">
                  <Sparkles className="h-4 w-4 text-amber-600" />
                  <span>Full-Body Override Active: {fullBodyMeta.name}</span>
                </div>
                <p className="mt-0.5 text-[11px] font-semibold text-amber-800">
                  Temporarily overrides Top + Bottom while worn.
                </p>
                <button
                  type="button"
                  onClick={() => equipOutfit('fullBody', null)}
                  className="mt-2 rounded-lg bg-amber-200 px-3 py-1 text-[11px] font-extrabold text-amber-950 hover:bg-amber-300"
                >
                  Remove Full-Body Costume
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => openModal('shop')}
              className="cozy-btn mt-4 flex items-center gap-2 rounded-xl border border-[#C86D51] bg-[#D97A5C] px-4 py-2 text-xs font-extrabold text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Browse More Outfits in Shop</span>
            </button>
          </div>

          {/* Right Slot Selector & Owned Garments */}
          <div className="flex flex-col p-5 md:col-span-7">
            <div className="flex flex-wrap gap-1.5">
              {WEARABLE_SLOTS.map((slot) => (
                <button
                  key={slot.id}
                  id={`btn-wardrobe-slot-${slot.id}`}
                  type="button"
                  onClick={() => setActiveSlot(slot.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    activeSlot === slot.id
                      ? 'bg-[#8C5E3C] text-white shadow-sm'
                      : 'border border-[#E3D3BA] bg-[#FAF4E8] text-[#5C442E] hover:bg-[#F2E6D2]'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#2D2A26]">
                Owned {currentSlotMeta?.label} ({ownedInSlot.length})
              </h3>
              {currentSlotMeta?.optional && equippedInSlot && (
                <button
                  type="button"
                  onClick={() => equipOutfit(activeSlot, null)}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
                >
                  Unequip {currentSlotMeta.label}
                </button>
              )}
            </div>

            <div className="mt-3 space-y-2.5 overflow-y-auto pr-1">
              {ownedInSlot.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-[#DFC9AE] bg-[#FAF4E8] p-6 text-center text-xs font-bold text-[#756A5E]">
                  No items owned in your {currentSlotMeta?.label} slot yet — visit the Catalog Shop!
                </div>
              ) : (
                ownedInSlot.map((item) => {
                  const isEquipped = equippedInSlot === item.id;
                  const activeVarIdx = avatar.equippedVariants?.[item.id] ?? 0;

                  return (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-3 transition ${
                        isEquipped
                          ? 'border-[#5E8C61] bg-[#EFF7EE]'
                          : 'border-[#E6D7C1] bg-white hover:border-[#C9B393]'
                      }`}
                    >
                      <div className="min-w-[180px] flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#2D2A26]">
                            {item.name}
                          </span>
                          {item.isFullBody && (
                            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-extrabold text-purple-900">
                              Full-Body
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] font-semibold text-[#756A5E]">
                          {item.description}
                        </p>

                        {/* Color Variant Swatches */}
                        {item.variants && item.variants.length > 0 && (
                          <div className="mt-2 flex items-center gap-1.5">
                            <Palette className="h-3.5 w-3.5 text-[#756A5E]" />
                            {item.variants.map((variant, vIdx) => (
                              <button
                                key={variant.name}
                                type="button"
                                title={variant.name}
                                onClick={() => {
                                  if (!isEquipped) {
                                    equipOutfit(activeSlot, item.id, vIdx);
                                  } else {
                                    setOutfitVariant(item.id, vIdx);
                                  }
                                }}
                                className={`h-5 w-5 rounded-full border-2 transition ${
                                  activeVarIdx === vIdx
                                    ? 'scale-110 border-[#2D2A26] ring-2 ring-amber-400'
                                    : 'border-stone-200 hover:scale-105'
                                }`}
                                style={{ backgroundColor: variant.primary }}
                              />
                            ))}
                            <span className="ml-1 text-[10px] font-bold text-[#6E6356]">
                              {item.variants[activeVarIdx]?.name}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => equipOutfit(activeSlot, item.id, activeVarIdx)}
                        className={`cozy-btn flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                          isEquipped
                            ? 'border border-emerald-400 bg-emerald-600 text-white'
                            : 'border border-[#8C5E3C] bg-[#FAF4E8] text-[#5C442E] hover:bg-[#F1E4CF]'
                        }`}
                      >
                        {isEquipped && <Check className="h-3.5 w-3.5" />}
                        <span>{isEquipped ? 'Equipped' : 'Wear'}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
