import React, { useState } from 'react';
import { CATALOG_BY_ID, CATALOG_ITEMS, LOOKS, lookAvatar } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import AvatarPortrait, { CharacterStage, frameFor, mergeLook } from './three/character/Portrait.jsx';
import ItemSpriteSvg from './ItemSpriteSvg.jsx';
import { Coins, Sheet, Swatches } from './ui.jsx';

const SHOP_TABS = [
  { id: 'outfits', label: 'Clothes' },
  { id: 'indoor', label: 'Furniture' },
  { id: 'garden', label: 'Garden' },
  { id: 'exteriors', label: 'House' },
];

const SURFACES = ['wallpaper', 'flooring', 'roof', 'walls', 'door', 'mailbox'];

/* Picture for things with no sprite: wall and floor samples, house parts, and plot extensions. */
function PartPicture({ item, variantIndex }) {
  const v = item.variants?.[variantIndex] || item.variants?.[0] || {};
  if (item.subCategory === 'wallpaper' || item.subCategory === 'flooring') {
    return (
      <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
        <rect x="6" y="8" width="52" height="34" fill={item.subCategory === 'wallpaper' ? v.primary : '#F4F8F8'} />
        <rect x="6" y="30" width="52" height="12" fill={item.subCategory === 'wallpaper' ? v.secondary : '#F4F8F8'} opacity="0.5" />
        <path d="M6 42h52l5 14H1z" fill={item.subCategory === 'flooring' ? v.primary : '#C9D8D8'} />
        {item.subCategory === 'flooring' && <path d="M19 42l-4 14M32 42v14M45 42l4 14M3 49h58" stroke={v.secondary} strokeWidth="1.5" />}
      </svg>
    );
  }
  if (item.subCategory === 'expansion') {
    return (
      <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
        <rect x="8" y="8" width="48" height="48" rx="4" fill="#BFE3C2" stroke="#2B7F4B" strokeWidth="2" strokeDasharray="5 4" />
        <rect x="8" y="26" width="30" height="30" rx="3" fill="#5FAF6D" />
        <path d="M42 22l8-8m0 0h-7m7 0v7" stroke="#143C46" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (item.subCategory === 'mailbox') {
    return (
      <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
        <rect x="29" y="34" width="6" height="24" fill="#8C5E3C" />
        <path d="M14 38V24a10 10 0 0 1 10-10h16a10 10 0 0 1 10 10v14z" fill={v.primary} />
        <path d="M14 38V24a8 8 0 0 1 16 0v14z" fill={v.secondary} />
      </svg>
    );
  }
  const part = (key, rest) => (item.subCategory === key ? v.primary : rest);
  return (
    <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
      <rect x="12" y="28" width="40" height="28" fill={part('walls', '#DCE8E8')} />
      {item.subCategory === 'walls' && <path d="M12 36h40M12 44h40M12 51h40" stroke={v.secondary} strokeWidth="1.5" />}
      <path d="M5 30 32 8l27 22z" fill={part('roof', '#B5C9CB')} />
      {item.subCategory === 'roof' && <path d="M17 27 32 15l15 12" fill="none" stroke={v.secondary} strokeWidth="3" />}
      <path d="M25 56V42a7 7 0 0 1 14 0v14z" fill={part('door', '#93ADB1')} />
      {item.subCategory === 'door' && <circle cx="35.5" cy="48" r="1.6" fill={v.secondary} />}
    </svg>
  );
}

const OUTFIT_SLOTS = [
  { id: 'all', label: 'All' },
  { id: 'hat', label: 'Hats' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'fullBody', label: 'Costumes' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'bag', label: 'Bags' },
  { id: 'handheld', label: 'To hold' },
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
    wearLook,
    applySurfaceOrExterior,
    toggleDecorating,
    setActiveZone,
    showActionToast,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState('outfits');
  const [slotFilter, setSlotFilter] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);
  const [previewLook, setPreviewLook] = useState(null);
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
      showActionToast(res.reason || 'That didn’t go through. Try again.');
      return;
    }

    const vIdx = variantMap[item.id] || 0;
    if (item.category === 'outfits') {
      equipOutfit(item.slot, item.id, vIdx);
      showActionToast(`You’re wearing the ${item.name}.`);
    } else if (
      ['wallpaper', 'flooring', 'roof', 'walls', 'door', 'mailbox'].includes(item.subCategory)
    ) {
      applySurfaceOrExterior(item.id);
      showActionToast(`${item.name} is on your home now.`);
    } else if (item.subCategory === 'expansion') {
      showActionToast(`${item.name} is built.`);
    } else {
      showActionToast(`${item.name} bought. Use Decorate to place it.`);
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

  const tryOn = (item, idx) => {
    setVariantMap((prev) => ({ ...prev, [item.id]: idx }));
    if (item.category === 'outfits') {
      setPreviewLook(null);
      setPreviewItem(item);
    }
  };
  const stageAvatar = previewLook ? lookAvatar(avatar, previewLook) : mergeLook(avatar, previewOverride);
  const trying = previewLook || previewItem;

  return (
    <Sheet
      label="Shop"
      title="Shop"
      onClose={closeModal}
      closeId="btn-close-shop"
      width="max-w-[1000px]"
      headExtra={
        <span className="flex h-11 items-center rounded-full bg-sun-pale px-4">
          <Coins n={coins} className="text-xl" />
        </span>
      }
    >
      <div className="scroll-row gap-1 px-4 pb-3 sm:px-6" role="tablist" aria-label="Departments">
        {SHOP_TABS.map((tab) => (
          <button
            key={tab.id}
            id={`tab-shop-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setPreviewItem(null);
              document.getElementById('shop-body')?.scrollTo(0, 0);
            }}
            className="tab"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col border-t-2 border-mist md:flex-row">
        {activeTab === 'outfits' && (
          <div className="flex shrink-0 items-center gap-3 bg-mist px-4 py-2 md:w-64 md:flex-col md:justify-center md:p-5">
            <CharacterStage avatar={stageAvatar} className="h-32 w-28 shrink-0 md:h-80 md:w-full" />
            <p className="text-[15px] leading-snug md:text-center" role="status">
              {trying ? (
                <>
                  Trying on: <strong>{trying.name}</strong>
                </>
              ) : (
                'Pick a picture to try it on. Drag to turn.'
              )}
            </p>
          </div>
        )}

        <div id="shop-body" className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {activeTab === 'outfits' && (
            <div className="scroll-row -mx-4 mb-4 gap-1.5 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {OUTFIT_SLOTS.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  aria-pressed={slotFilter === slot.id}
                  onClick={() => setSlotFilter(slot.id)}
                  className="choice min-h-11 shrink-0 px-3.5 font-display font-semibold"
                >
                  {slot.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'outfits' && slotFilter === 'all' && (
            <section className="mb-8">
              <h3 className="text-xl">Complete outfits</h3>
              <ul className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {LOOKS.map((look) => {
                  const price = look.items.reduce((sum, [id]) => sum + (inventory[id] > 0 ? 0 : CATALOG_BY_ID[id].price), 0);
                  const wearing = look.items.every(([id]) => avatar.equipped[CATALOG_BY_ID[id].slot] === id) && !avatar.equipped.fullBody;
                  return (
                    <li key={look.id} className="flex flex-col">
                      <button
                        type="button"
                        aria-label={`Try on ${look.name}`}
                        onClick={() => {
                          setPreviewItem(null);
                          setPreviewLook(look);
                        }}
                        className={`flex h-40 items-center justify-center rounded-2xl bg-sun-pale hover:bg-[#FFE9A6] ${
                          previewLook?.id === look.id ? 'ring-3 ring-sea' : ''
                        }`}
                      >
                        <AvatarPortrait avatar={lookAvatar(avatar, look)} size={152} />
                      </button>
                      <h4 className="mb-2.5 mt-2 font-display text-base font-bold leading-tight">{look.name}</h4>
                      <div className="mt-auto">
                        {wearing ? (
                          <span className="flex min-h-11 items-center font-semibold text-leaf">Wearing it</span>
                        ) : (
                          <button
                            id={`btn-look-${look.id}`}
                            type="button"
                            disabled={price > coins}
                            onClick={() => {
                              const res = wearLook(look);
                              showActionToast(res.ok ? `You’re wearing ${look.name}.` : res.reason);
                            }}
                            className={`btn !px-3 ${price ? 'btn-go' : 'btn-quiet'}`}
                          >
                            {price > coins ? (
                              <>
                                Need <Coins n={price - coins} /> more
                              </>
                            ) : price ? (
                              <>
                                Buy <Coins n={price} />
                              </>
                            ) : (
                              'Wear'
                            )}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <h3 className="mt-9 text-xl">Single pieces</h3>
            </section>
          )}

          <ul className="grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-3">
            {items.map((item) => {
              const ownedCount = inventory[item.id] || 0;
              const isSurface = SURFACES.includes(item.subCategory);
              const isOutfit = item.category === 'outfits';
              const isSingle = !item.repeatable && (isOutfit || isSurface);
              const expansionOwned = isExpansionOwned(item);
              const inUse = isOutfit ? avatar.equipped[item.slot] === item.id : isSurfaceOrExteriorApplied(item);
              const vIdx = variantMap[item.id] || 0;
              const short = item.price - coins;

              return (
                <li key={item.id} className="flex min-w-0 flex-col">
                  <button
                    type="button"
                    disabled={!isOutfit}
                    onClick={() => tryOn(item, vIdx)}
                    aria-label={isOutfit ? `Try on ${item.name}` : item.name}
                    className={`relative flex h-32 items-center justify-center overflow-hidden rounded-2xl bg-mist ${
                      isOutfit ? 'hover:bg-line' : ''
                    } ${previewItem?.id === item.id ? 'ring-3 ring-sea' : ''}`}
                  >
                    {isOutfit ? (
                      <AvatarPortrait
                        avatar={avatar}
                        size={128}
                        frame={frameFor(item)}
                        previewOverride={{
                          equipped: {
                            [item.slot]: item.id,
                            ...(['top', 'bottom'].includes(item.slot) ? { fullBody: null } : {}),
                          },
                          equippedVariants: { [item.id]: vIdx },
                        }}
                      />
                    ) : item.zone ? (
                      <ItemSpriteSvg itemId={item.id} variantIndex={vIdx} size={92} />
                    ) : (
                      <PartPicture item={item} variantIndex={vIdx} />
                    )}
                    {ownedCount > 0 && !isSingle && (
                      <span className="absolute right-2 top-2 rounded-full bg-white px-2.5 font-display text-[15px] font-semibold">
                        You have {ownedCount}
                      </span>
                    )}
                  </button>

                  <h3 className="mt-2.5 text-lg">{item.name}</h3>
                  <p className="mt-0.5 text-[15px] leading-snug text-ink-soft max-sm:hidden">{item.description}</p>
                  <div className="mb-3 mt-2">
                    <Swatches variants={item.variants} value={vIdx} onPick={(i) => tryOn(item, i)} />
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2">
                    {expansionOwned ? (
                      <span className="flex min-h-11 items-center font-semibold text-leaf">Built</span>
                    ) : isSingle && ownedCount > 0 ? (
                      inUse ? (
                        <span className="flex min-h-11 items-center font-semibold text-leaf">
                          {isOutfit ? 'Wearing it' : 'On your home'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => (isOutfit ? equipOutfit(item.slot, item.id, vIdx) : applySurfaceOrExterior(item.id))}
                          className="btn btn-quiet"
                        >
                          {isOutfit ? 'Wear' : 'Use'}
                        </button>
                      )
                    ) : (
                      <>
                        <button
                          id={`btn-buy-${item.id}`}
                          type="button"
                          disabled={short > 0}
                          onClick={() => handleBuy(item)}
                          aria-label={`Buy ${item.name} for ${item.price} coins`}
                          className="btn btn-go"
                        >
                          {short > 0 ? (
                            <>
                              Need <Coins n={short} /> more
                            </>
                          ) : (
                            <>
                              Buy <Coins n={item.price} />
                            </>
                          )}
                        </button>
                        {item.zone && ownedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveZone(item.zone === 'garden' ? 'garden' : 'indoor');
                              toggleDecorating(true);
                              closeModal();
                            }}
                            className="btn btn-quiet"
                          >
                            Place
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Sheet>
  );
}
