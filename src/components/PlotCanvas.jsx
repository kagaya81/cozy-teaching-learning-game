import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  DoorOpen,
  Move,
  Palette,
  Package,
  Shirt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CATALOG_BY_ID, CATALOG_ITEMS, getItemVariant } from '../data/catalog.js';
import { useGameStore } from '../state/useGameStore.js';
import AvatarSvg from './AvatarSvg.jsx';
import ItemSpriteSvg, { CottageExteriorSvg } from './ItemSpriteSvg.jsx';

const STATION_HINTS = {
  station_bookshelf: { label: 'Study Bookshelf (9 Modules)', action: 'bookshelf' },
  station_wardrobe: { label: 'Wardrobe Closet (7 Slots)', action: 'wardrobe' },
  station_vanity: { label: 'Vanity Mirror (Appearance)', action: 'appearance' },
};

function computeBfsPath(start, goal, gridSize, isBlockedFn) {
  if (start.x === goal.x && start.y === goal.y) return [];
  const queue = [{ x: start.x, y: start.y, path: [] }];
  const visited = new Set([`${start.x},${start.y}`]);
  const dirs = [
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
  ];

  while (queue.length > 0) {
    const cur = queue.shift();
    for (const { dx, dy } of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize) continue;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      if (isBlockedFn(nx, ny)) continue;
      const nextPath = [...cur.path, { x: nx, y: ny }];
      if (nx === goal.x && ny === goal.y) return nextPath;
      visited.add(key);
      queue.push({ x: nx, y: ny, path: nextPath });
    }
  }
  return null;
}

export default function PlotCanvas({ waterSplashTrigger = 0 }) {
  const {
    activeZone,
    setActiveZone,
    avatarPos,
    setAvatarPosition,
    avatar,
    placedItems,
    plotTier,
    houseExterior,
    equippedIndoor,
    inventory,
    isDecorating,
    selectedDecorItemId,
    selectedDecorVariant,
    setSelectedDecorItem,
    placeItem,
    movePlacedItem,
    cyclePlacedItemVariant,
    removePlacedItem,
    openModal,
    activeModal,
    visitState,
    showActionToast,
  } = useGameStore();

  const activePlot = visitState || {
    plotTier,
    houseExterior,
    equippedIndoor,
    avatar,
    placedItems,
  };

  const gridSize =
    activeZone === 'indoor'
      ? activePlot.plotTier?.cottageSize || 6
      : activePlot.plotTier?.gardenSize || 12;

  const tileSize = useMemo(() => {
    if (activeZone === 'indoor') return gridSize === 6 ? 64 : 50;
    return gridSize === 12 ? 38 : 30;
  }, [activeZone, gridSize]);

  const currentPlaced = activePlot.placedItems?.[activeZone] || [];
  const currentPos = avatarPos[activeZone] || { x: 2, y: 3, facing: 'down' };

  const cottageFootprint = useMemo(() => {
    const startX = Math.floor(gridSize / 2) - 2;
    return {
      startX,
      endX: startX + 3,
      startY: 0,
      endY: 2,
      doorEntry: { x: startX + 1, y: 3 },
    };
  }, [gridSize]);

  const indoorDoorTile = useMemo(
    () => ({ x: Math.floor(gridSize / 2) - 1, y: gridSize - 1 }),
    [gridSize]
  );

  const [walkQueue, setWalkQueue] = useState([]);
  const pendingActionRef = useRef(null);
  const [selectedPlacedId, setSelectedPlacedId] = useState(null);
  const [movingInstanceId, setMovingInstanceId] = useState(null);
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    if (waterSplashTrigger > 0) {
      setShowSplash(true);
      const t = setTimeout(() => setShowSplash(false), 1100);
      return () => clearTimeout(t);
    }
  }, [waterSplashTrigger]);

  useEffect(() => {
    setWalkQueue([]);
    pendingActionRef.current = null;
    setSelectedPlacedId(null);
    setMovingInstanceId(null);
  }, [activeZone, isDecorating, Boolean(visitState)]);

  const isSolidTile = (x, y) => {
    if (activeZone === 'garden') {
      if (
        x >= cottageFootprint.startX &&
        x <= cottageFootprint.endX &&
        y >= cottageFootprint.startY &&
        y <= cottageFootprint.endY
      ) {
        return true;
      }
    }
    return currentPlaced.some((p) => {
      if (p.x !== x || p.y !== y) return false;
      const item = CATALOG_BY_ID[p.itemId];
      return item?.layer !== 'floor' && !item?.walkable;
    });
  };

  // Detect adjacent interactive station when indoors
  const adjacentStation = useMemo(() => {
    if (activeZone !== 'indoor' || visitState) return null;
    for (const p of currentPlaced) {
      const hint = STATION_HINTS[p.itemId];
      if (!hint) continue;
      const dist = Math.abs(p.x - currentPos.x) + Math.abs(p.y - currentPos.y);
      if (dist <= 1) return { ...p, ...hint };
    }
    return null;
  }, [activeZone, currentPlaced, currentPos.x, currentPos.y, visitState]);

  // Step through click-to-walk queue
  useEffect(() => {
    if (walkQueue.length === 0) {
      if (pendingActionRef.current) {
        const fn = pendingActionRef.current;
        pendingActionRef.current = null;
        fn();
      }
      return;
    }

    const timer = setTimeout(() => {
      const [nextStep, ...rest] = walkQueue;
      let facing = currentPos.facing;
      if (nextStep.x > currentPos.x) facing = 'right';
      else if (nextStep.x < currentPos.x) facing = 'left';
      else if (nextStep.y > currentPos.y) facing = 'down';
      else if (nextStep.y < currentPos.y) facing = 'up';

      setAvatarPosition(activeZone, { x: nextStep.x, y: nextStep.y, facing });
      setWalkQueue(rest);

      // Doorway transition when stepping directly onto indoor doorway mat
      if (
        activeZone === 'indoor' &&
        nextStep.x === indoorDoorTile.x &&
        nextStep.y === indoorDoorTile.y &&
        rest.length === 0 &&
        !isDecorating
      ) {
        setActiveZone('garden');
      }
    }, 115);

    return () => clearTimeout(timer);
  }, [walkQueue, activeZone, currentPos, indoorDoorTile, isDecorating, setAvatarPosition, setActiveZone]);

  // Keyboard WASD / Arrow movement + E/Space station interaction
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeModal) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
        if (adjacentStation) {
          e.preventDefault();
          openModal(adjacentStation.action);
        }
        return;
      }

      let dx = 0;
      let dy = 0;
      let facing = currentPos.facing;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        dy = -1;
        facing = 'up';
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        dy = 1;
        facing = 'down';
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        dx = -1;
        facing = 'left';
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        dx = 1;
        facing = 'right';
      } else {
        return;
      }

      e.preventDefault();
      setWalkQueue([]);
      pendingActionRef.current = null;

      const nx = currentPos.x + dx;
      const ny = currentPos.y + dy;
      if (nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize) {
        setAvatarPosition(activeZone, { facing });
        return;
      }

      // Entering cottage from outdoor door row
      if (
        activeZone === 'garden' &&
        !isDecorating &&
        ny === cottageFootprint.endY &&
        (nx === cottageFootprint.startX + 1 || nx === cottageFootprint.startX + 2)
      ) {
        setActiveZone('indoor');
        return;
      }

      if (isSolidTile(nx, ny)) {
        setAvatarPosition(activeZone, { facing });
        return;
      }

      setAvatarPosition(activeZone, { x: nx, y: ny, facing });

      if (
        activeZone === 'indoor' &&
        !isDecorating &&
        nx === indoorDoorTile.x &&
        ny === indoorDoorTile.y
      ) {
        setActiveZone('garden');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const walkNearAndRun = (targetX, targetY, callback) => {
    const candidates = [
      { x: targetX, y: targetY + 1 },
      { x: targetX - 1, y: targetY },
      { x: targetX + 1, y: targetY },
      { x: targetX, y: targetY - 1 },
    ].filter(
      (c) => c.x >= 0 && c.y >= 0 && c.x < gridSize && c.y < gridSize && !isSolidTile(c.x, c.y)
    );

    if (candidates.some((c) => c.x === currentPos.x && c.y === currentPos.y)) {
      callback();
      return;
    }

    let bestPath = null;
    for (const c of candidates) {
      const path = computeBfsPath(currentPos, c, gridSize, isSolidTile);
      if (path && (!bestPath || path.length < bestPath.length)) {
        bestPath = path;
      }
    }

    if (bestPath) {
      pendingActionRef.current = callback;
      setWalkQueue(bestPath);
    } else {
      callback();
    }
  };

  const handleTileClick = (x, y) => {
    if (isDecorating && !visitState) {
      if (movingInstanceId) {
        const ok = movePlacedItem(activeZone, movingInstanceId, x, y);
        if (ok) {
          setMovingInstanceId(null);
          setSelectedPlacedId(null);
        } else {
          showActionToast('That tile already has an item on the same layer.');
        }
        return;
      }

      if (selectedDecorItemId) {
        if (
          activeZone === 'garden' &&
          x >= cottageFootprint.startX &&
          x <= cottageFootprint.endX &&
          y >= cottageFootprint.startY &&
          y <= cottageFootprint.endY
        ) {
          showActionToast('Cannot place garden items directly on top of the cottage!');
          return;
        }
        const ok = placeItem(activeZone, selectedDecorItemId, x, y, selectedDecorVariant);
        if (ok) {
          showActionToast(`Placed ${CATALOG_BY_ID[selectedDecorItemId]?.name}!`);
        } else {
          showActionToast('Cannot place here (tile occupied or none left in storage).');
        }
        return;
      }
      setSelectedPlacedId(null);
      return;
    }

    if (isSolidTile(x, y)) return;
    const path = computeBfsPath(currentPos, { x, y }, gridSize, isSolidTile);
    if (path && path.length > 0) {
      pendingActionRef.current = null;
      setWalkQueue(path);
    }
  };

  const handleItemClick = (e, placed) => {
    e.stopPropagation();
    if (isDecorating && !visitState) {
      if (movingInstanceId && movingInstanceId !== placed.instanceId) {
        const targetItem = CATALOG_BY_ID[placed.itemId];
        if (targetItem?.layer === 'floor') {
          const ok = movePlacedItem(activeZone, movingInstanceId, placed.x, placed.y);
          if (ok) {
            setMovingInstanceId(null);
            setSelectedPlacedId(null);
          }
        }
        return;
      }
      setSelectedDecorItem(null, 0);
      setMovingInstanceId(null);
      setSelectedPlacedId(placed.instanceId === selectedPlacedId ? null : placed.instanceId);
      return;
    }

    const hint = STATION_HINTS[placed.itemId];
    if (hint && !visitState) {
      walkNearAndRun(placed.x, placed.y, () => openModal(hint.action));
      return;
    }

    const item = CATALOG_BY_ID[placed.itemId];
    if (item?.walkable) {
      handleTileClick(placed.x, placed.y);
    } else if (item) {
      showActionToast(`${item.name} — ${item.description}`);
    }
  };

  // Unplaced items available in Decorate Bar
  const availableDecorItems = useMemo(() => {
    if (!isDecorating || visitState) return [];
    const placedCounts = {};
    for (const p of [...(placedItems.indoor || []), ...(placedItems.garden || [])]) {
      placedCounts[p.itemId] = (placedCounts[p.itemId] || 0) + 1;
    }

    return CATALOG_ITEMS.filter((item) => {
      if (!item.zone) return false;
      if (item.zone !== activeZone && item.zone !== 'both') return false;
      const owned = inventory[item.id] || 0;
      const remaining = owned - (placedCounts[item.id] || 0);
      return remaining > 0;
    }).map((item) => ({
      ...item,
      remaining: (inventory[item.id] || 0) - (placedCounts[item.id] || 0),
    }));
  }, [isDecorating, visitState, activeZone, placedItems, inventory]);

  const wallpaperStyle = getItemVariant(activePlot.equippedIndoor?.wallpaper || 'wall_cream', 0);
  const flooringStyle = getItemVariant(activePlot.equippedIndoor?.flooring || 'floor_honey_oak', 0);

  const selectedPlacedObj = currentPlaced.find((p) => p.instanceId === selectedPlacedId);
  const selectedPlacedMeta = selectedPlacedObj ? CATALOG_BY_ID[selectedPlacedObj.itemId] : null;
  const selectedDecorMeta = selectedDecorItemId ? CATALOG_BY_ID[selectedDecorItemId] : null;

  const gridPx = gridSize * tileSize;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-3 pb-8 pt-4 sm:px-6">
      {/* Contextual interaction / mode banner */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        {adjacentStation && !isDecorating && (
          <button
            id="btn-interact-adjacent"
            type="button"
            onClick={() => openModal(adjacentStation.action)}
            className="animate-float-badge cozy-btn flex items-center gap-2 rounded-full border-2 border-amber-400 bg-amber-100 px-4 py-1.5 text-xs font-extrabold text-amber-950"
          >
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span>Press E or Click: Open {adjacentStation.label}</span>
          </button>
        )}

        {isDecorating && !visitState && (
          <div className="flex items-center gap-2 rounded-full border-2 border-amber-400 bg-amber-50 px-4 py-1.5 text-xs font-extrabold text-amber-950 shadow-sm">
            <Palette className="h-4 w-4 text-amber-600" />
            <span>
              {movingInstanceId
                ? 'Click any open tile to move this item there'
                : selectedDecorMeta
                ? `Click a tile to place ${selectedDecorMeta.name}`
                : 'Select an item below to place, or click placed furniture to edit'}
            </span>
          </div>
        )}
      </div>

      {/* Decorate Mode Storage Tray (above grid for effortless above-the-fold placing) */}
      {isDecorating && !visitState && (
        <div className="cozy-panel mb-3 w-full max-w-4xl rounded-2xl p-3">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#6B4428]">
              <Package className="h-4 w-4" />
              <span>
                Storage Ready to Place ({activeZone === 'indoor' ? 'Cottage' : 'Garden'})
              </span>
            </div>

            {selectedDecorMeta && (selectedDecorMeta.variants?.length || 0) > 1 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#6E6356]">Color:</span>
                {selectedDecorMeta.variants.map((variant, idx) => (
                  <button
                    key={variant.name}
                    type="button"
                    onClick={() => setSelectedDecorItem(selectedDecorMeta.id, idx)}
                    title={variant.name}
                    className={`h-5 w-5 rounded-full border-2 transition ${
                      selectedDecorVariant === idx
                        ? 'scale-110 border-[#2D2A26] ring-2 ring-amber-400'
                        : 'border-white'
                    }`}
                    style={{ backgroundColor: variant.primary }}
                  />
                ))}
              </div>
            )}
          </div>

          {availableDecorItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D9C7AC] bg-[#FAF4E8] p-2.5 text-center text-xs font-semibold text-[#6E6356]">
              No unplaced items in storage for this zone. Visit the{' '}
              <button
                type="button"
                onClick={() => openModal('shop')}
                className="font-extrabold text-[#C86D51] underline"
              >
                Catalog Shop
              </button>{' '}
              or earn Gold Module Trophies to unlock new displays!
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {availableDecorItems.map((item) => {
                const active = selectedDecorItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlacedId(null);
                      setMovingInstanceId(null);
                      setSelectedDecorItem(active ? null : item.id, 0);
                    }}
                    className={`flex min-w-[108px] shrink-0 flex-col items-center rounded-xl border-2 p-2 text-center transition ${
                      active
                        ? 'border-amber-500 bg-amber-50 shadow-sm'
                        : 'border-[#E6D7C1] bg-white hover:border-[#C6AF8E]'
                    }`}
                  >
                    <ItemSpriteSvg
                      itemId={item.id}
                      variantIndex={active ? selectedDecorVariant : 0}
                      size={34}
                    />
                    <span className="mt-1 line-clamp-1 text-[11px] font-extrabold text-[#2D2A26]">
                      {item.name}
                    </span>
                    <span className="mt-0.5 rounded-full bg-[#F3E9D8] px-2 py-0.5 text-[10px] font-bold text-[#6B4428]">
                      ×{item.remaining} left
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Selected Placed Item Floating Toolbar (Decorate Mode) */}
      {isDecorating && !visitState && selectedPlacedObj && selectedPlacedMeta && (
        <div className="mb-2.5 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-amber-300 bg-white px-4 py-2 shadow-md">
          <span className="text-xs font-extrabold text-[#2D2A26]">
            Selected: {selectedPlacedMeta.name}
          </span>
          {(selectedPlacedMeta.variants?.length || 0) > 1 && (
            <button
              type="button"
              onClick={() => cyclePlacedItemVariant(activeZone, selectedPlacedObj.instanceId)}
              className="cozy-btn flex items-center gap-1 rounded-xl border border-[#D8C5AA] bg-[#FAF4E8] px-3 py-1 text-xs font-bold text-[#5C442E]"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>
                Variant:{' '}
                {getItemVariant(selectedPlacedObj.itemId, selectedPlacedObj.variantIndex).name}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMovingInstanceId(selectedPlacedObj.instanceId)}
            className="cozy-btn flex items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-900"
          >
            <Move className="h-3.5 w-3.5" />
            <span>Move</span>
          </button>
          <button
            type="button"
            disabled={Boolean(selectedPlacedMeta.isCoreStation)}
            onClick={() => {
              removePlacedItem(activeZone, selectedPlacedObj.instanceId);
              setSelectedPlacedId(null);
            }}
            className="cozy-btn flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800 disabled:cursor-not-allowed disabled:opacity-45"
            title={
              selectedPlacedMeta.isCoreStation
                ? 'Core study/wardrobe stations stay inside your cottage'
                : 'Return item to storage'
            }
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{selectedPlacedMeta.isCoreStation ? 'Core Station' : 'Store'}</span>
          </button>
        </div>
      )}

      {/* Main 2.5D Isometric-Bevel Viewport */}
      <div className="isolate relative z-0 w-full overflow-x-auto pb-2">
        <div className="mx-auto flex w-fit items-start gap-4">
          <div
            className={`isolate relative z-0 rounded-3xl p-4 shadow-[0_18px_40px_rgba(68,45,24,0.2)] transition-all ${
              activeZone === 'indoor'
                ? 'border-4 border-[#6B4428] bg-[#4D301D]'
                : 'border-4 border-[#578852] bg-gradient-to-b from-[#A8D78F] to-[#84BD6E]'
            }`}
          >
            {/* Indoor Architectural Back Wall */}
            {activeZone === 'indoor' && (
              <div
                className="relative mb-0 overflow-hidden rounded-t-2xl border-b-4 border-[#6B4428]"
                style={{
                  width: `${gridPx}px`,
                  height: '72px',
                  backgroundColor: wallpaperStyle.primary,
                  backgroundImage:
                    activePlot.equippedIndoor?.wallpaper === 'wall_blueprint_grid'
                      ? 'linear-gradient(rgba(91,142,201,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(91,142,201,0.22) 1px, transparent 1px)'
                      : activePlot.equippedIndoor?.wallpaper === 'wall_sage_botanical'
                      ? `linear-gradient(180deg, ${wallpaperStyle.primary} 0%, ${wallpaperStyle.primary} 62%, ${wallpaperStyle.secondary} 62%, ${wallpaperStyle.secondary} 100%)`
                      : 'none',
                  backgroundSize: '20px 20px',
                }}
              >
                {/* Sunlit windows */}
                <div className="flex h-full items-center justify-around px-8">
                  <div className="h-11 w-16 rounded-lg border-4 border-[#7C5032] bg-gradient-to-b from-sky-200 to-emerald-100 shadow-inner">
                    <div className="grid h-full w-full grid-cols-2 grid-rows-2">
                      <div className="border-r border-b border-[#7C5032]/50" />
                      <div className="border-b border-[#7C5032]/50" />
                      <div className="border-r border-[#7C5032]/50" />
                      <div />
                    </div>
                  </div>
                  <div className="rounded-full border border-[#C6B194] bg-white/80 px-3 py-0.5 text-[11px] font-extrabold text-[#6B4428]">
                    {activePlot.plotTier?.cottageSize || 6}×{activePlot.plotTier?.cottageSize || 6} Studio Cottage
                  </div>
                  <div className="h-11 w-16 rounded-lg border-4 border-[#7C5032] bg-gradient-to-b from-sky-200 to-emerald-100 shadow-inner">
                    <div className="grid h-full w-full grid-cols-2 grid-rows-2">
                      <div className="border-r border-b border-[#7C5032]/50" />
                      <div className="border-b border-[#7C5032]/50" />
                      <div className="border-r border-[#7C5032]/50" />
                      <div />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tile Grid */}
            <div
              id="plot-grid"
              className={`isolate relative z-0 select-none ${
                activeZone === 'indoor' ? 'rounded-b-xl' : 'rounded-2xl'
              } overflow-hidden border-2 border-black/15`}
              style={{
                width: `${gridPx}px`,
                height: `${gridPx}px`,
              }}
            >
              {/* Grid cells */}
              <div
                className="grid h-full w-full"
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, ${tileSize}px)`,
                  gridTemplateRows: `repeat(${gridSize}, ${tileSize}px)`,
                }}
              >
                {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
                  const x = idx % gridSize;
                  const y = Math.floor(idx / gridSize);
                  const isAlt = (x + y) % 2 === 0;
                  const isDoorMat =
                    activeZone === 'indoor' && x === indoorDoorTile.x && y === indoorDoorTile.y;

                  let bgColor;
                  if (activeZone === 'indoor') {
                    bgColor = isAlt ? flooringStyle.primary : flooringStyle.secondary;
                  } else {
                    bgColor = isAlt ? '#96CE7D' : '#89C46F';
                  }

                  return (
                    <div
                      key={`${x}-${y}`}
                      onClick={() => handleTileClick(x, y)}
                      className={`relative border border-black/[0.045] transition-colors ${
                        isDecorating && !visitState
                          ? 'cursor-crosshair hover:bg-amber-200/45'
                          : 'cursor-pointer hover:brightness-[1.03]'
                      }`}
                      style={{ backgroundColor: bgColor }}
                    >
                      {isDoorMat && (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#C86D51]/85 text-[10px] font-extrabold text-white">
                          <DoorOpen className="h-4 w-4" />
                          <span>Garden</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Outdoor Cottage Exterior (4x3 footprint at north-center) */}
              {activeZone === 'garden' && (
                <button
                  id="btn-garden-cottage-door"
                  type="button"
                  onClick={() => {
                    if (isDecorating && !visitState) return;
                    walkNearAndRun(
                      cottageFootprint.doorEntry.x,
                      cottageFootprint.doorEntry.y - 1,
                      () => setActiveZone('indoor')
                    );
                  }}
                  title="Click Cottage to step inside"
                  className="group absolute z-20 cursor-pointer transition-transform hover:scale-[1.02]"
                  style={{
                    left: `${cottageFootprint.startX * tileSize}px`,
                    top: `${cottageFootprint.startY * tileSize - 10}px`,
                    width: `${tileSize * 4}px`,
                    height: `${tileSize * 3 + 10}px`,
                  }}
                >
                  <CottageExteriorSvg
                    houseExterior={activePlot.houseExterior}
                    className="h-full w-full drop-shadow-md"
                  />
                  {!isDecorating && (
                    <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#2D2A26]/80 px-2 py-0.5 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                      Enter Cottage
                    </span>
                  )}
                </button>
              )}

              {/* Placed Floor & Object Items */}
              {currentPlaced.map((placed) => {
                const item = CATALOG_BY_ID[placed.itemId];
                if (!item) return null;
                const isFloor = item.layer === 'floor';
                const isSelected = selectedPlacedId === placed.instanceId;
                const isMoving = movingInstanceId === placed.instanceId;
                const isStation = Boolean(STATION_HINTS[placed.itemId]);

                return (
                  <div
                    key={placed.instanceId}
                    onClick={(e) => handleItemClick(e, placed)}
                    title={item.name}
                    style={{
                      left: `${placed.x * tileSize}px`,
                      top: `${placed.y * tileSize}px`,
                      width: `${tileSize}px`,
                      height: `${tileSize}px`,
                      zIndex: isFloor ? 5 : placed.y * 10 + 10,
                    }}
                    className={`group absolute flex items-center justify-center transition-transform ${
                      isDecorating && !visitState
                        ? 'cursor-pointer hover:scale-105'
                        : isStation
                        ? 'cursor-pointer hover:scale-105'
                        : 'cursor-pointer'
                    } ${
                      isSelected
                        ? 'rounded-xl ring-3 ring-amber-400 bg-amber-200/35'
                        : isMoving
                        ? 'rounded-xl ring-3 ring-sky-400 animate-pulse'
                        : ''
                    }`}
                  >
                    <ItemSpriteSvg
                      itemId={placed.itemId}
                      variantIndex={placed.variantIndex}
                      size={Math.round(tileSize * (isFloor ? 0.94 : 0.92))}
                    />
                    {isStation && !isDecorating && !visitState && (
                      <span className="pointer-events-none -top-3 left-1/2 z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-[#2D2A26] px-2 py-0.5 text-[10px] font-bold text-white shadow group-hover:block absolute">
                        {item.name}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Walkable Chibi Avatar */}
              <div
                className="pointer-events-none absolute flex items-end justify-center transition-all duration-100"
                style={{
                  left: `${currentPos.x * tileSize - tileSize * 0.14}px`,
                  top: `${currentPos.y * tileSize - tileSize * 0.34}px`,
                  width: `${tileSize * 1.28}px`,
                  height: `${tileSize * 1.28}px`,
                  zIndex: currentPos.y * 10 + 14,
                }}
              >
                <AvatarSvg
                  avatar={activePlot.avatar}
                  facing={currentPos.facing}
                  isWalking={walkQueue.length > 0}
                  size={Math.round(tileSize * 1.18)}
                />
              </div>

              {/* Watering animation overlay in Visit Mode */}
              {showSplash && (
                <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-sky-200/20">
                  <div className="animate-water-drop rounded-2xl border-2 border-sky-400 bg-white/95 px-4 py-2 text-sm font-extrabold text-sky-800 shadow-lg">
                    💧 Watered Garden! +15 Coins
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Optional Outdoor Eco-Patio Add-on Annex */}
          {activeZone === 'garden' && activePlot.plotTier?.ecoPatio && (
            <div className="hidden w-36 flex-col items-center justify-between rounded-3xl border-4 border-[#8C5E3C] bg-gradient-to-b from-[#D7A97A] to-[#BC8855] p-3 text-center text-white shadow-xl lg:flex">
              <div className="rounded-full bg-[#4A3221]/40 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider">
                Eco-Patio Deck
              </div>
              <div className="my-4 space-y-3">
                <ItemSpriteSvg itemId="garden_solar_lamp" size={44} className="mx-auto" />
                <ItemSpriteSvg itemId="garden_bench" size={50} className="mx-auto" />
                <ItemSpriteSvg itemId="furn_monstera" size={44} className="mx-auto" />
              </div>
              <div className="text-[11px] font-bold text-amber-50">
                Solar Pergola & Rain Deck
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Dock & Movement Guide */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {!visitState && activeZone === 'indoor' && (
          <>
            <button
              id="btn-quick-bookshelf"
              type="button"
              onClick={() => openModal('bookshelf')}
              className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#C6D9C3] bg-white px-3.5 py-2 text-xs font-extrabold text-[#2F5A33] hover:bg-[#F1F8F0]"
            >
              <BookOpen className="h-4 w-4 text-[#5E8C61]" />
              <span>Study Bookshelf</span>
            </button>
            <button
              id="btn-quick-wardrobe"
              type="button"
              onClick={() => openModal('wardrobe')}
              className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#DFC9AE] bg-white px-3.5 py-2 text-xs font-extrabold text-[#6B4428] hover:bg-[#FAF4E8]"
            >
              <Shirt className="h-4 w-4 text-[#C86D51]" />
              <span>Wardrobe Closet</span>
            </button>
            <button
              id="btn-quick-vanity"
              type="button"
              onClick={() => openModal('appearance')}
              className="cozy-btn flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-50"
            >
              <Sparkles className="h-4 w-4 text-sky-500" />
              <span>Vanity Mirror</span>
            </button>
          </>
        )}

        <div className="rounded-xl border border-[#E2D3BC] bg-white/75 px-3 py-2 text-[11px] font-bold text-[#6B5D4D]">
          Walk with <span className="font-mono-tech text-[#2D2A26]">WASD / Arrows</span> or{' '}
          <span className="text-[#2D2A26]">Click any tile</span>
          {activeZone === 'indoor' && !visitState && ' • Press E near a station'}
        </div>
      </div>
    </div>
  );
}
