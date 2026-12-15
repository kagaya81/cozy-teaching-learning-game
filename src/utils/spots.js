import { CATALOG_BY_ID } from '../data/catalog.js';

/* Where things stand on a plot, shared by the store and the world view. */

export const plotSize = (zone, plot) =>
  zone === 'indoor' ? plot?.plotTier?.cottageSize || 6 : plot?.plotTier?.gardenSize || 12;

export function cottageTiles(gardenSize) {
  const startX = Math.floor(gardenSize / 2) - 2;
  return { startX, endX: startX + 3, startY: 0, endY: 2, doorEntry: { x: startX + 1, y: 3 } };
}

export function isTaken(zone, plot, x, y) {
  if (zone === 'garden') {
    const c = cottageTiles(plotSize(zone, plot));
    if (x >= c.startX && x <= c.endX && y >= c.startY && y <= c.endY) return true;
  }
  return (plot?.placedItems?.[zone] || []).some((p) => {
    if (p.x !== x || p.y !== y) return false;
    const item = CATALOG_BY_ID[p.itemId];
    return item?.layer !== 'floor' && !item?.walkable;
  });
}

/*
  The free tile closest to where the student should stand. Every plot can have a different size
  and layout, so a position from one place must never be carried into another unchecked.
*/
export function safeSpot(zone, plot, wanted) {
  const size = plotSize(zone, plot);
  let best = null;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isTaken(zone, plot, x, y)) continue;
      const far = Math.abs(x - wanted.x) + Math.abs(y - wanted.y);
      if (!best || far < best.far) best = { x, y, far };
    }
  }
  return { x: best?.x ?? 0, y: best?.y ?? 0, facing: wanted.facing || 'down' };
}

// Where the student appears on arriving at a plot: mid-room, and outside the front door.
export const arrivalSpots = (plot) => ({
  indoor: safeSpot('indoor', plot, { x: 2, y: 3 }),
  garden: safeSpot('garden', plot, { x: Math.floor(plotSize('garden', plot) / 2) - 1, y: 4 }),
});
