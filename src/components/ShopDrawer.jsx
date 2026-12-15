import React, { useState } from 'react';
import {
  Check,
  Coins,
  Home,
  Palette,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import { CATALOG_ITEMS } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import AvatarSvg from './AvatarSvg.jsx';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';

const SHOP_TABS = [
  { id: 'outfits', label: 'Outfits & Gear', icon: Shirt },
  { id: 'indoor', label: 'Indoor Furniture', icon: Home },
  { id: 'garden', label: 'Garden & Eco-Tech', icon: Trees },
  { id: 'exteriors', label: 'Exteriors & Expansions', icon: Sparkles },
];

const OUTFIT_SLOTS = [
  { id: 'all', label: 'All' },
  { id: 'hat', label: 'Hats' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'fullBody', label: 'Full-Body' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'bag', label: 'Bags' },
  { id: 'handheld', label: 'Props' },
];

export default function ShopDrawer() {
  const {
    activeModal,
    closeModal,
    coins,
    inventory,
    plotTier,
    houseExterior,
    equippedIndoor,
    avatar,
    buyCatalogItem,
    equipOutfit,
    applySurfaceOrExterior,
    toggleDecorating,
    setActiveZone,
    showActionToast,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState('outfits');
  const [slotFilter, setSlotFilter] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);
  const [variantMap, setVariantMap] = useState({});

  if (activeModal !== 'shop') return null;

  const items = CATALOG_ITEMS.filter((item) => {
    if (item.unlockOnly) return false;
    if (item.starter && item.price === 0) return false;
    if (item.category !== activeTab) return false;
    if (activeTab === 'outfits' && slotFilter !== 'all' && item.slot !== slotFilter) {
      return false;
    }
    return true;
  });

  const isExpansionOwned = (item) => {
    if (item.subCategory !== 'expansion') return false;
    const current = plotTier?.[item.expansionKey];
    return (
      current === item.expansionValue ||
      (typeof current === 'number' && current >= item.expansionValue)
    );
  };

  const isSurfaceOrExteriorApplied = (item) => {
    if (item.subCategory === 'wallpaper') return equippedIndoor.wallpaper === item.id;
    if (item.subCategory === 'flooring') return equippedIndoor.flooring === item.id;
    if (['roof', 'walls', 'door', 'mailbox'].includes(item.subCategory)) {
      return houseExterior[item.subCategory] === item.id;
    }
    return false;
  };

  const handleBuy = (item) => {
    const res = buyCatalogItem(item.id);
    if (!res.ok) {
      showActionToast(res.reason || 'Purchase failed.');
      return;
    }

    const vIdx = variantMap[item.id] || 0;
    if (item.category === 'outfits') {
      equipOutfit(item.slot, item.id, vIdx);
      showActionToast(`Bought & equipped ${item.name}!`);
    } else if (
      ['wallpaper', 'flooring', 'roof', 'walls', 'door', 'mailbox'].includes(item.subCategory)
    ) {
      applySurfaceOrExterior(item.id);
      showActionToast(`Bought & applied ${item.name}!`);
    } else if (item.subCategory === 'expansion') {
      showActionToast(`Unlocked ${item.name}!`);
    } else {
      showActionToast(`Bought ${item.name}! Open Decorate Mode to place it.`);
    }
  };

  const previewOverride =
    previewItem && previewItem.category === 'outfits'
      ? {
          equipped: {
            [previewItem.slot]: previewItem.id,
            ...(previewItem.slot === 'top' || previewItem.slot === 'bottom'
              ? { fullBody: null }
              : {}),
          },
          equippedVariants: {
            [previewItem.id]: variantMap[previewItem.id] || 0,
          },
        }
      : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Catalog Shop"
    >
      <div className="cozy-panel flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-none border-l-4 border-[#C9B393] sm:rounded-l-3xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#E3D3BA] bg-[#FFF5E8] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D97A5C] text-white shadow-sm">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D2A26]">
                Studio Catalog Shop
              </h2>
              <p className="text-xs font-semibold text-[#6E6356]">
                Outfits, indoor furniture, eco-tech garden items, exteriors & plot expansions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-xl border border-yellow-400 bg-yellow-100 px-3 py-1.5 text-sm font-extrabold text-yellow-950">
              <Coins className="h-4 w-4 text-yellow-600" />
              <span>{coins.toLocaleString()}</span>
            </div>
            <button
              id="btn-close-shop"
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-[#D8C5AA] bg-white p-2 text-[#5C442E] hover:bg-[#FAF4E8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#E6D7C1] bg-[#FAF4E8] px-5 py-2.5">
          {SHOP_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                id={`tab-shop-${tab.id}`}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setPreviewItem(null);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  activeTab === tab.id
                    ? 'bg-[#D97A5C] text-white shadow-sm'
                    : 'bg-white text-[#5C442E] hover:bg-[#F1E4CF]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Outfits live preview & slot chips */}
        {activeTab === 'outfits' && (
          <div className="flex flex-wrap items-center gap-4 border-b border-[#E6D7C1] bg-[#F7EFE2] px-5 py-3">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-[#FAF6EE] shadow-inner">
              <AvatarSvg avatar={avatar} previewOverride={previewOverride} size={86} />
            </div>
            <div className="min-w-[200px] flex-1">
              <div className="text-xs font-extrabold text-[#2D2A26]">
                {previewItem
                  ? `Previewing: ${previewItem.name}`
                  : 'Click "Preview" on any outfit to test it live on your chibi!'}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {OUTFIT_SLOTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlotFilter(s.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                      slotFilter === s.id
                        ? 'bg-[#8C5E3C] text-white'
                        : 'bg-white text-[#5C442E] hover:bg-[#EFE2CE]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Catalog Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {items.map((item) => {
              const ownedCount = inventory[item.id] || 0;
              const expansionOwned = isExpansionOwned(item);
              const isSingleUnlock =
                !item.repeatable &&
                (item.category === 'outfits' ||
                  ['wallpaper', 'flooring', 'roof', 'walls', 'door', 'mailbox'].includes(
                    item.subCategory
                  ));
              const alreadyOwned = expansionOwned || (isSingleUnlock && ownedCount >= 1);
              const isApplied = isSurfaceOrExteriorApplied(item);
              const isEquipped =
                item.category === 'outfits' && avatar.equipped[item.slot] === item.id;
              const vIdx = variantMap[item.id] || 0;
              const canAfford = coins >= item.price;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-[#E6D7C1] bg-white p-3.5 shadow-xs transition hover:border-[#C9B393]"
                >
                  <div className="flex items-start gap-3">
                    {item.zone || item.subCategory === 'wallpaper' || item.subCategory === 'flooring' ? (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FAF4E8] border border-[#E6D7C1]">
                        {item.subCategory === 'wallpaper' || item.subCategory === 'flooring' ? (
                          <div
                            className="h-9 w-9 rounded-lg border-2 border-[#6B4428]"
                            style={{ backgroundColor: item.variants?.[0]?.primary || '#E5D3B3' }}
                          />
                        ) : (
                          <ItemSpriteSvg itemId={item.id} variantIndex={vIdx} size={44} />
                        )}
                      </div>
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F4ECE0] border border-[#E6D7C1]">
                        {item.category === 'outfits' ? (
                          <AvatarSvg
                            avatar={avatar}
                            size={52}
                            previewOverride={{
                              equipped: { [item.slot]: item.id },
                              equippedVariants: { [item.id]: vIdx },
                            }}
                          />
                        ) : (
                          <Sparkles className="h-6 w-6 text-amber-600" />
                        )}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-bold leading-snug text-[#2D2A26]">
                          {item.name}
                        </h3>
                        {ownedCount > 0 && !isSingleUnlock && (
                          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                            Owned ×{ownedCount}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#756A5E]">
                        {item.description}
                      </p>

                      {item.variants && item.variants.length > 1 && (
                        <div className="mt-2 flex items-center gap-1.5">
                          <Palette className="h-3 w-3 text-[#756A5E]" />
                          {item.variants.map((v, idx) => (
                            <button
                              key={v.name}
                              type="button"
                              title={v.name}
                              onClick={() =>
                                setVariantMap((prev) => ({ ...prev, [item.id]: idx }))
                              }
                              className={`h-4 w-4 rounded-full border transition ${
                                vIdx === idx
                                  ? 'scale-110 border-[#2D2A26] ring-2 ring-amber-400'
                                  : 'border-stone-300'
                              }`}
                              style={{ backgroundColor: v.primary }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E8D8] pt-2.5">
                    {item.category === 'outfits' ? (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="rounded-lg border border-[#D8C5AA] bg-[#FAF4E8] px-2.5 py-1 text-[11px] font-extrabold text-[#5C442E] hover:bg-[#F0E3CC]"
                      >
                        Preview
                      </button>
                    ) : (
                      <span className="text-[11px] font-extrabold uppercase text-[#756A5E]">
                        {item.subCategory || item.category}
                      </span>
                    )}

                    {alreadyOwned ? (
                      item.category === 'outfits' ? (
                        <button
                          type="button"
                          onClick={() => equipOutfit(item.slot, item.id, vIdx)}
                          className={`cozy-btn flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                            isEquipped
                              ? 'border border-emerald-400 bg-emerald-600 text-white'
                              : 'border border-[#8C5E3C] bg-[#FAF4E8] text-[#5C442E]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{isEquipped ? 'Equipped' : 'Equip'}</span>
                        </button>
                      ) : ['wallpaper', 'flooring', 'roof', 'walls', 'door', 'mailbox'].includes(
                          item.subCategory
                        ) ? (
                        <button
                          type="button"
                          onClick={() => applySurfaceOrExterior(item.id)}
                          className={`cozy-btn flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                            isApplied
                              ? 'border border-emerald-400 bg-emerald-600 text-white'
                              : 'border border-[#8C5E3C] bg-[#FAF4E8] text-[#5C442E]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{isApplied ? 'Active' : 'Apply'}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
                          <Check className="h-3.5 w-3.5" /> Unlocked
                        </span>
                      )
                    ) : (
                      <div className="flex items-center gap-1.5">
                        {item.zone && ownedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveZone(item.zone === 'garden' ? 'garden' : 'indoor');
                              toggleDecorating(true);
                              closeModal();
                            }}
                            className="rounded-xl border border-[#C6D9C3] bg-[#EBF5E9] px-2.5 py-1.5 text-[11px] font-extrabold text-[#2F5A33]"
                          >
                            Place
                          </button>
                        )}
                        <button
                          id={`btn-buy-${item.id}`}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleBuy(item)}
                          className={`cozy-btn flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold ${
                            canAfford
                              ? 'border border-amber-600 bg-amber-500 text-white hover:bg-amber-600'
                              : 'cursor-not-allowed border border-stone-200 bg-stone-100 text-stone-400'
                          }`}
                        >
                          <Coins className="h-3.5 w-3.5" />
                          <span>{item.price}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
