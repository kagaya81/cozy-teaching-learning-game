import React from 'react';
import { CATALOG_BY_ID } from '../../data/catalog.js';
import { cottageTiles } from '../../utils/spots.js';
import { Picture, usePicture } from './character/Portrait.jsx';
import ItemModel from './models.jsx';
import { CottageExterior, EcoPatio, LawnSample, RoomSample } from './WorldScene.jsx';

/*
  Shop picture of a prop, drawn from the same 3D model that gets placed. Props need nothing extra
  here: the picture frames itself. VIEWS is only for items that read better from another side.
*/
const FLAT = { turn: 0.5, tilt: 0.85 };
const ON_WALL = { turn: 0.35, tilt: 0.12 };
const VIEWS = {
  furn_starter_rug: FLAT,
  furn_plush_rug: FLAT,
  garden_stone_path: FLAT,
  garden_wood_deck: FLAT,
  garden_pond: { turn: 0.5, tilt: 0.7 },
  garden_telescope: { turn: -0.12, tilt: 0.22 },
  furn_ac_split: ON_WALL,
  furn_green_poster: ON_WALL,
  furn_cad_desk: { turn: 0.5, tilt: 0.35 },
};

// The house stands at the middle of its own little plot in these pictures.
const HOUSE = { g: 3, footprint: { startX: -0.5 } };
const HOUSE_VIEWS = {
  roof: { turn: 0.6, tilt: 0.5, focus: [[-2.4, 0, -1.9], [2.4, 3, 1.9]] },
  walls: { turn: 0.6, tilt: 0.16, focus: [[-2.2, 0, -1.6], [2.2, 2.5, 1.8]] },
  door: { turn: 0.22, tilt: 0.12, focus: [[-0.95, 0, 1.4], [0.95, 1.5, 1.7]], margin: 1 },
  mailbox: { turn: 0.35, tilt: 0.2, focus: [[2.6, 0, 1.6], [3.2, 1.35, 2.2]] },
};

function drawing(item, variantIndex, home) {
  const part = item.subCategory;
  if (part === 'wallpaper' || part === 'flooring') {
    return {
      extra: home.equippedIndoor?.[part === 'wallpaper' ? 'flooring' : 'wallpaper'],
      fit: part === 'wallpaper' ? { turn: 0.72, tilt: 0.3 } : { turn: 0.72, tilt: 0.62 },
      draw: () => <RoomSample {...home.equippedIndoor} {...{ [part]: item.id }} />,
    };
  }
  if (HOUSE_VIEWS[part]) {
    const ext = { ...home.houseExterior, [part]: item.id };
    return {
      extra: ext,
      fit: HOUSE_VIEWS[part],
      draw: () => <CottageExterior {...HOUSE} ext={ext} onClick={() => {}} canClick={false} mailboxOnly={part === 'mailbox'} />,
    };
  }
  if (item.expansionKey === 'gardenSize') {
    const g = item.expansionValue;
    return {
      extra: home.houseExterior,
      fit: { turn: 0.5, tilt: 0.6 },
      draw: () => (
        <>
          <LawnSample g={g} />
          <CottageExterior g={g} footprint={cottageTiles(g)} ext={home.houseExterior} onClick={() => {}} canClick={false} />
        </>
      ),
    };
  }
  if (item.expansionKey === 'cottageSize') {
    return {
      extra: home.equippedIndoor,
      fit: { turn: 0.72, tilt: 0.55 },
      draw: () => <RoomSample {...home.equippedIndoor} g={item.expansionValue} windows={[1, 3.5, 6]} />,
    };
  }
  if (item.expansionKey === 'ecoPatio') return { fit: { turn: 0.7, tilt: 0.3 }, draw: () => <EcoPatio g={0} /> };
  return { fit: VIEWS[item.id] || {}, draw: () => <ItemModel itemId={item.id} variantIndex={variantIndex} /> };
}

const NO_HOME = {};

// `home` is the student's own house and room, so new parts are shown on their home.
export default function ItemPicture({ itemId, variantIndex = 0, size = 96, home = NO_HOME, className }) {
  const { extra, ...job } = drawing(CATALOG_BY_ID[itemId], variantIndex, home);
  const src = usePicture(JSON.stringify(['item', itemId, variantIndex, extra]), () => job);
  const closeUp = CATALOG_BY_ID[itemId].subCategory === 'door'; // fills its frame, so soften the edges
  return <Picture src={src} size={size} className={className || (closeUp ? 'overflow-hidden rounded-xl' : '')} />;
}
