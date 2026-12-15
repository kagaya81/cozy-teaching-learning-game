import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Move, RotateCw, Undo2 } from 'lucide-react';
import { CATALOG_BY_ID, CATALOG_ITEMS } from '../data/catalog.js';
import { BOT_DAILY_QUESTIONS, isPlant } from '../data/dailyJobs.js';
import { getLocalDateKey, useGameStore } from '../state/useGameStore.js';
import { play } from '../utils/sfx.js';
import { cottageTiles, hostSpot, isTaken } from '../utils/spots.js';
import { ZoneSwitch } from './TopHud.jsx';
import { Swatches } from './ui.jsx';
import ItemPicture from './three/ItemPicture.jsx';

class SceneBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center font-semibold">
          <span>The 3D view could not start. Try another browser, or turn on hardware acceleration. Studying and the shop still work below.</span>
          <span className="text-sm text-ink-soft">{String(this.state.error?.message || this.state.error)}</span>
        </div>
      );
    }
    return this.props.children;
  }
}

import WorldScene from './three/WorldScene.jsx';

const STATION_HINTS = {
  station_bookshelf: { label: 'Open the bookshelf', short: 'study', action: 'bookshelf' },
  station_wardrobe: { label: 'Open the wardrobe', short: 'get dressed', action: 'wardrobe' },
  station_vanity: { label: 'Look in the mirror', short: 'change your look', action: 'appearance' },
};

/*
  The character moves at a steady speed and reports how far it still has to go. The next tile is
  set shortly before it arrives, so long walks never pause and corners are slightly rounded.
*/
const NEXT_TILE_AT = 0.45; // tiles left when the next one is set
const ARRIVED_AT = 0.04;
const MIN_STEP_MS = 90; // lets the new tile reach the 3D view before asking again

const MOVE_KEYS = {
  arrowup: [0, 1],
  w: [0, 1],
  arrowdown: [0, -1],
  s: [0, -1],
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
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
    toggleDecorating,
    openModal,
    activeModal,
    visitState,
    showActionToast,
    rotatePlacedItem,
    waterPlant,
    bot: botState,
    plantFx,
    skyMode,
  } = useGameStore();

  const activePlot = useMemo(
    () => visitState || { plotTier, houseExterior, equippedIndoor, avatar, placedItems },
    [visitState, plotTier, houseExterior, equippedIndoor, avatar, placedItems]
  );

  const gridSize =
    activeZone === 'indoor'
      ? activePlot.plotTier?.cottageSize || 6
      : activePlot.plotTier?.gardenSize || 12;

  const currentPlaced = activePlot.placedItems?.[activeZone] || [];
  const currentPos = avatarPos[activeZone] || { x: 2, y: 3, facing: 'down' };

  const cottageFootprint = useMemo(() => cottageTiles(gridSize), [gridSize]);

  const indoorDoorTile = useMemo(
    () => ({ x: Math.floor(gridSize / 2) - 1, y: gridSize - 1 }),
    [gridSize]
  );

  const [walkQueue, setWalkQueue] = useState([]);
  const pendingActionRef = useRef(null);
  const leaving = useRef(null);
  const azimuthRef = useRef(0.6);
  const [selectedPlacedId, setSelectedPlacedId] = useState(null);
  const [movingInstanceId, setMovingInstanceId] = useState(null);
  const [hasWalked, setHasWalked] = useState(false);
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
    leaving.current?.();
    leaving.current = null;
    setSelectedPlacedId(null);
    setMovingInstanceId(null);
  }, [activeZone, isDecorating, Boolean(visitState)]);

  // Pip waits on a free garden tile and moves on after each question.
  const askedToday = botState?.date === getLocalDateKey() ? botState.askedToday.length : 0;
  const botTile = useMemo(() => {
    if (activeZone !== 'garden' || visitState || isDecorating) return null;
    const c = cottageFootprint.doorEntry;
    const spots = [[3, 2], [-3, 1], [2, 5], [-2, 4], [4, 4], [-4, 3], [1, 6], [3, 7]];
    for (let i = 0; i < spots.length; i++) {
      const [dx, dy] = spots[(i + askedToday) % spots.length];
      const x = c.x + dx;
      const y = c.y + dy;
      const free =
        x >= 0 && y >= 0 && x < gridSize && y < gridSize && !currentPlaced.some((p) => p.x === x && p.y === y);
      if (free) return { x, y };
    }
    return null;
  }, [activeZone, visitState, isDecorating, askedToday, currentPlaced, cottageFootprint, gridSize]);

  // When visiting, the friend is at home: outside to begin with, and indoors when you go in.
  const hostTile = useMemo(() => (visitState ? hostSpot(activeZone, visitState) : null), [visitState, activeZone]);

  const isSolidTile = (x, y) => {
    if (hostTile && hostTile.x === x && hostTile.y === y) return true;
    if (botTile && botTile.x === x && botTile.y === y) return true;
    return isTaken(activeZone, activePlot, x, y);
  };

  const tendPlant = (placed) => {
    const res = waterPlant(placed.instanceId);
    const name = CATALOG_BY_ID[placed.itemId]?.name;
    if (!res.ok) showActionToast(res.reason);
    else if (res.bloomed) showActionToast(`${name} is in full bloom! +${res.coinsEarned} Coins`);
    else showActionToast(`Watered ${name}. +${res.coinsEarned} Coins`);
  };

  // The one thing the student can act on from where they stand (stations, plants, Pip, the front door)
  const nearby = (() => {
    const near = (o) => Math.abs(o.x - currentPos.x) + Math.abs(o.y - currentPos.y) <= 1;
    if (visitState) {
      return near(hostTile)
        ? { kind: 'host', label: `Talk to ${visitState.studentName}`, run: () => openModal('host') }
        : null;
    }
    if (isDecorating) return null;
    if (activeZone === 'indoor') {
      const st = currentPlaced.find((p) => STATION_HINTS[p.itemId] && near(p));
      if (!st) return null;
      const hint = STATION_HINTS[st.itemId];
      return {
        kind: 'station',
        instanceId: st.instanceId,
        prompt: `E: ${hint.short}`,
        label: hint.label,
        run: () => openModal(hint.action),
      };
    }
    if (botTile && near(botTile)) {
      return { kind: 'bot', prompt: 'E: talk to Pip', label: 'Talk to Pip', run: () => openModal('bot') };
    }
    const today = getLocalDateKey();
    const plant = currentPlaced.find((p) => isPlant(p.itemId) && p.wateredOn !== today && near(p));
    if (plant) {
      return {
        kind: 'plant',
        instanceId: plant.instanceId,
        prompt: 'E: water',
        label: `Water the ${CATALOG_BY_ID[plant.itemId]?.name}`,
        run: () => tendPlant(plant),
      };
    }
    return null;
  })();

  const lastStepAt = useRef(0);
  useEffect(() => () => leaving.current?.(), []);

  const remaining = useRef(0);
  const readyFor = (distance) =>
    remaining.current <= distance && performance.now() - lastStepAt.current >= MIN_STEP_MS;
  // Runs `fn` once the character is that close to its tile. Returns a cancel function.
  const whenWithin = (distance, fn) => {
    const timer = setInterval(() => {
      if (!readyFor(distance)) return;
      clearInterval(timer);
      fn();
    }, 12);
    return () => clearInterval(timer);
  };

  // Walk onto the door tile first, then change rooms.
  const goThroughDoor = (zone) => {
    if (leaving.current) return;
    leaving.current = whenWithin(ARRIVED_AT, () => {
      leaving.current = null;
      play('door');
      setActiveZone(zone);
    });
  };

  // Step through click-to-walk queue
  useEffect(() => {
    if (walkQueue.length === 0) {
      if (!pendingActionRef.current) return undefined;
      return whenWithin(ARRIVED_AT, () => {
        const fn = pendingActionRef.current;
        pendingActionRef.current = null;
        fn?.();
      });
    }
    const takeStep = () => {
      const [nextStep, ...rest] = walkQueue;
      let facing = currentPos.facing;
      if (nextStep.x > currentPos.x) facing = 'right';
      else if (nextStep.x < currentPos.x) facing = 'left';
      else if (nextStep.y > currentPos.y) facing = 'down';
      else if (nextStep.y < currentPos.y) facing = 'up';

      lastStepAt.current = performance.now();
      remaining.current += 1; // until the 3D view reports the new distance
      setAvatarPosition(activeZone, { x: nextStep.x, y: nextStep.y, facing });
      play('step');
      setWalkQueue(rest);
      setHasWalked(true);

      // Doorway transition when stepping directly onto indoor doorway mat
      if (
        activeZone === 'indoor' &&
        nextStep.x === indoorDoorTile.x &&
        nextStep.y === indoorDoorTile.y &&
        rest.length === 0 &&
        !isDecorating
      ) {
        goThroughDoor('garden');
      }
    };
    if (readyFor(NEXT_TILE_AT)) {
      takeStep();
      return undefined;
    }
    return whenWithin(NEXT_TILE_AT, takeStep);
  }, [walkQueue, activeZone, currentPos, indoorDoorTile, isDecorating, setAvatarPosition, setActiveZone]);

  // One keyboard step. Held keys repeat on a steady timer, not the keyboard's own repeat delay.
  const heldKeys = useRef(new Set());
  const stepByKeys = () => {
    if (leaving.current) return;
    let sx = 0;
    let sy = 0;
    for (const key of heldKeys.current) {
      sx += MOVE_KEYS[key][0];
      sy += MOVE_KEYS[key][1];
    }
    if (!sx && !sy) return;
    lastStepAt.current = performance.now();

    // Screen-relative input (forward = away from the camera), snapped to the tile grid
    const az = azimuthRef.current;
    const wx = -Math.sin(az) * sy + Math.cos(az) * sx;
    const wz = -Math.cos(az) * sy - Math.sin(az) * sx;
    const dx = Math.abs(wx) > Math.abs(wz) ? Math.sign(wx) : 0;
    const dy = dx ? 0 : Math.sign(wz);
    const facing = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';

    if (walkQueue.length) setWalkQueue([]);
    pendingActionRef.current = null;

    const nx = currentPos.x + dx;
    const ny = currentPos.y + dy;
    const outside = nx < 0 || ny < 0 || nx >= gridSize || ny >= gridSize;

    // Entering the cottage from the outdoor door row
    if (
      !outside &&
      activeZone === 'garden' &&
      !isDecorating &&
      ny === cottageFootprint.endY &&
      (nx === cottageFootprint.startX + 1 || nx === cottageFootprint.startX + 2)
    ) {
      setAvatarPosition(activeZone, { facing });
      goThroughDoor('indoor');
      return;
    }
    if (outside || isSolidTile(nx, ny)) {
      setAvatarPosition(activeZone, { facing });
      return;
    }
    remaining.current += 1;
    setAvatarPosition(activeZone, { x: nx, y: ny, facing });
    setHasWalked(true);
    play('step');
    if (activeZone === 'indoor' && !isDecorating && nx === indoorDoorTile.x && ny === indoorDoorTile.y) {
      goThroughDoor('garden');
    }
  };

  const rotateSelected = () => {
    if (selectedPlacedId) rotatePlacedItem(activeZone, selectedPlacedId);
  };

  const keyApi = useRef({});
  keyApi.current = { stepByKeys, nearby, activeModal, rotateSelected, isDecorating };

  useEffect(() => {
    const typing = () => ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    const onDown = (e) => {
      const api = keyApi.current;
      if (api.activeModal || typing() || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (MOVE_KEYS[key]) {
        e.preventDefault();
        if (e.repeat) return;
        heldKeys.current.add(key);
        if (readyFor(NEXT_TILE_AT)) api.stepByKeys();
      } else if ((key === 'e' || key === ' ') && api.nearby && !e.repeat) {
        // Space on a focused button should still press that button.
        if (key === ' ' && document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        api.nearby.run();
      } else if (key === 'r' && api.isDecorating) {
        api.rotateSelected();
      }
    };
    const onUp = (e) => heldKeys.current.delete(e.key.toLowerCase());
    const release = () => heldKeys.current.clear();
    const timer = setInterval(() => {
      if (!heldKeys.current.size) return;
      if (keyApi.current.activeModal) release();
      else if (readyFor(NEXT_TILE_AT)) keyApi.current.stepByKeys();
    }, 16);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', release);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', release);
    };
  }, []);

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
          showActionToast('Something is already there. Pick an empty tile.');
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
          showActionToast('The cottage is in the way. Pick a tile on the grass.');
          return;
        }
        const ok = placeItem(activeZone, selectedDecorItemId, x, y, selectedDecorVariant);
        if (ok) {
          play('place');
          showActionToast(`Placed ${CATALOG_BY_ID[selectedDecorItemId]?.name}!`);
        } else {
          showActionToast('Something is already there. Pick an empty tile.');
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

    if (activeZone === 'garden' && isPlant(placed.itemId) && !visitState) {
      walkNearAndRun(placed.x, placed.y, () => tendPlant(placed));
      return;
    }

    const item = CATALOG_BY_ID[placed.itemId];
    if (item?.walkable) {
      handleTileClick(placed.x, placed.y);
    } else if (item) {
      showActionToast(`${item.name}. ${item.description}`);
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

  const selectedPlacedObj = currentPlaced.find((p) => p.instanceId === selectedPlacedId);
  const selectedPlacedMeta = selectedPlacedObj ? CATALOG_BY_ID[selectedPlacedObj.itemId] : null;
  const selectedDecorMeta = selectedDecorItemId ? CATALOG_BY_ID[selectedDecorItemId] : null;

  // Ghost preview for Decorate mode (selected storage item, or the item being moved)
  const movingPlaced = movingInstanceId ? currentPlaced.find((p) => p.instanceId === movingInstanceId) : null;
  const ghostItem = movingPlaced
    ? { itemId: movingPlaced.itemId, variantIndex: movingPlaced.variantIndex, rot: movingPlaced.rot }
    : selectedDecorItemId
    ? { itemId: selectedDecorItemId, variantIndex: selectedDecorVariant }
    : null;

  const canPlaceAt = (x, y) => {
    if (!ghostItem) return false;
    if (
      activeZone === 'garden' &&
      x >= cottageFootprint.startX &&
      x <= cottageFootprint.endX &&
      y >= cottageFootprint.startY &&
      y <= cottageFootprint.endY
    ) {
      return false;
    }
    const isFloorLayer = CATALOG_BY_ID[ghostItem.itemId]?.layer === 'floor';
    return !currentPlaced.some(
      (p) =>
        p.instanceId !== movingInstanceId &&
        p.x === x &&
        p.y === y &&
        (CATALOG_BY_ID[p.itemId]?.layer === 'floor') === isFloorLayer
    );
  };

  const handleCottageClick = () => {
    if (isDecorating && !visitState) return;
    walkNearAndRun(cottageFootprint.doorEntry.x, cottageFootprint.doorEntry.y - 1, () => {
      play('door');
      setActiveZone('indoor');
    });
  };

  // Same function every render, so the cottage model isn't rebuilt on each step.
  const cottageClick = useRef();
  cottageClick.current = handleCottageClick;
  const onCottageClick = useCallback(() => cottageClick.current(), []);

  const decorating = isDecorating && !visitState;
  const tray = selectedPlacedMeta ? 'selected' : 'storage';

  return (
    <>
      {/* The world fills the window; every control floats above it */}
      <div id="plot-grid" className="fixed inset-0 select-none">
          <SceneBoundary>
          <Suspense fallback={null}>
            <WorldScene
              zone={activeZone}
              placeId={visitState?.plotId || 'home'}
              gridSize={gridSize}
              plot={activePlot}
              placed={currentPlaced}
              pos={currentPos}
              walking={walkQueue.length > 0}
              footprint={cottageFootprint}
              doorTile={indoorDoorTile}
              canDecorate={isDecorating && !visitState}
              ghostItem={ghostItem}
              canPlaceAt={canPlaceAt}
              movingInstanceId={movingInstanceId}
              selectedPlacedId={selectedPlacedId}
              nearby={nearby}
              skyMode={skyMode}
              plantFx={plantFx}
              canTend={!visitState}
              remaining={remaining}
              greet={!activeModal && !visitState && !hasWalked}
              avatar={avatar}
              host={
                hostTile && {
                  ...hostTile,
                  name: visitState.studentName.split(' ')[0],
                  onClick: () => walkNearAndRun(hostTile.x, hostTile.y, () => openModal('host')),
                }
              }
              bot={
                botTile && {
                  ...botTile,
                  done: askedToday >= BOT_DAILY_QUESTIONS,
                  onClick: () => walkNearAndRun(botTile.x, botTile.y, () => openModal('bot')),
                }
              }
              stationHints={STATION_HINTS}
              azimuthRef={azimuthRef}
              onTileClick={handleTileClick}
              onItemClick={handleItemClick}
              onCottageClick={onCottageClick}
              canClickCottage={!(isDecorating && !visitState)}
            />
          </Suspense>
          </SceneBoundary>
      </div>

      {showSplash && (
        <div className="toast-in float pointer-events-none fixed left-1/2 top-1/3 z-20 -translate-x-1/2 rounded-2xl px-5 py-3 font-display text-xl font-bold">
          Garden watered
        </div>
      )}

      {nearby && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[92px] z-20 flex justify-center px-3 sm:bottom-[116px]">
          <button id="btn-interact-adjacent" type="button" onClick={nearby.run} className="btn btn-go toast-in pointer-events-auto !px-5 !text-lg">
            <kbd className="rounded-md bg-ink px-2 font-display text-base font-bold text-white max-sm:hidden">E</kbd>
            {nearby.label}
          </button>
        </div>
      )}

      {!decorating && !nearby && !visitState && !hasWalked && (
        <p className="pointer-events-none fixed bottom-[112px] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/75 px-4 py-1.5 text-[15px] text-white max-sm:hidden [@media(max-height:600px)]:hidden [@media(hover:none)]:hidden">
          Click a tile or use WASD to walk. Drag to look around.
        </p>
      )}

      {decorating && (
        <section
          aria-label="Decorate"
          className="float fixed inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-20 mx-auto max-w-4xl rounded-[22px] p-3 sm:bottom-5"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-nowrap">
            <div className="flex w-36 shrink-0 gap-1 sm:w-auto">
              <ZoneSwitch />
            </div>
            <p className="min-w-0 flex-1 text-[15px] max-sm:order-last max-sm:basis-full leading-snug sm:text-base">
              {movingInstanceId
                ? 'Pick an empty tile to move it to.'
                : selectedPlacedMeta
                ? <strong className="font-display text-lg">{selectedPlacedMeta.name}</strong>
                : selectedDecorMeta
                ? `Pick a tile for the ${selectedDecorMeta.name}.`
                : 'Pick something to place, or tap an item in the room to change it.'}
            </p>
            <button id="btn-hud-decorate" type="button" onClick={() => toggleDecorating(false)} className="btn btn-go max-sm:ml-auto">
              <Check className="h-5 w-5" aria-hidden="true" />
              Done
            </button>
          </div>

          <div className="mt-3 border-t-2 border-mist pt-3">
            {tray === 'selected' ? (
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setMovingInstanceId(selectedPlacedObj.instanceId)} className="btn btn-quiet">
                  <Move className="h-5 w-5" aria-hidden="true" />
                  Move
                </button>
                <button id="btn-rotate-item" type="button" onClick={rotateSelected} title="Rotate (R)" className="btn btn-quiet">
                  <RotateCw className="h-5 w-5" aria-hidden="true" />
                  Rotate
                </button>
                {!selectedPlacedMeta.isCoreStation && (
                  <button
                    type="button"
                    onClick={() => {
                      removePlacedItem(activeZone, selectedPlacedObj.instanceId);
                      setSelectedPlacedId(null);
                    }}
                    className="btn btn-quiet"
                  >
                    <Undo2 className="h-5 w-5" aria-hidden="true" />
                    Put away
                  </button>
                )}
                {(selectedPlacedMeta.variants?.length || 0) > 1 && (
                  <button type="button" onClick={() => cyclePlacedItemVariant(activeZone, selectedPlacedObj.instanceId)} className="btn btn-quiet">
                    <span
                      className="h-5 w-5 rounded-full border-2 border-white"
                      style={{ backgroundColor:
                          selectedPlacedMeta.variants[selectedPlacedObj.variantIndex || 0]?.swatch ||
                          selectedPlacedMeta.variants[selectedPlacedObj.variantIndex || 0]?.primary }}
                    />
                    Change colour
                  </button>
                )}
              </div>
            ) : availableDecorItems.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p>Everything you own for the {activeZone === 'indoor' ? 'cottage' : 'garden'} is already out.</p>
                <button type="button" onClick={() => openModal('shop')} className="btn btn-quiet">
                  Go to the shop
                </button>
              </div>
            ) : (
              <>
                <div className="scroll-row gap-2">
                  {availableDecorItems.map((item) => {
                    const active = selectedDecorItemId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedPlacedId(null);
                          setMovingInstanceId(null);
                          setSelectedDecorItem(active ? null : item.id, 0);
                        }}
                        className="choice relative flex w-28 shrink-0 flex-col items-center p-2 !text-center"
                      >
                        <ItemPicture itemId={item.id} variantIndex={active ? selectedDecorVariant : 0} size={68} />
                        <span className="mt-1 line-clamp-2 text-sm leading-tight">{item.name}</span>
                        {item.remaining > 1 && (
                          <span className="absolute right-1.5 top-1 font-display text-sm font-bold">×{item.remaining}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {(selectedDecorMeta?.variants?.length || 0) > 1 && (
                  <div className="mt-2.5">
                    <Swatches
                      variants={selectedDecorMeta.variants}
                      value={selectedDecorVariant}
                      onPick={(i) => setSelectedDecorItem(selectedDecorMeta.id, i)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}
    </>
  );
}
