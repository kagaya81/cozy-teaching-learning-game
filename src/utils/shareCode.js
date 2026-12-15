import LZString from 'lz-string';

export const NOTE_MAX = 80;

// Links can be edited by anyone, so text from them is always cut to one short plain line.
const plainText = (value, max) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');

export function buildVisitSnapshot(state) {
  return {
    v: 1,
    plotId: state.plotId,
    studentName: state.studentName || 'Studio Scholar',
    loginStreak: state.loginStreak || 0,
    plotTier: state.plotTier,
    houseExterior: state.houseExterior,
    equippedIndoor: state.equippedIndoor,
    avatar: state.avatar,
    placedItems: state.placedItems,
    unlockedTrophies: Object.keys(state.unlockedTrophies || {}),
    note: plainText(state.visitNote, NOTE_MAX),
    exportedAt: new Date().toISOString(),
  };
}

export function encodeVisitSnapshot(state) {
  const snapshot = buildVisitSnapshot(state);
  const json = JSON.stringify(snapshot);
  return LZString.compressToEncodedURIComponent(json);
}

export function decodeVisitSnapshot(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return null;
  let code = rawInput.trim();
  const hashIdx = code.indexOf('#visit=');
  if (hashIdx !== -1) {
    code = code.slice(hashIdx + '#visit='.length);
  } else {
    const queryIdx = code.indexOf('visit=');
    if (queryIdx !== -1) {
      code = code.slice(queryIdx + 'visit='.length).split('&')[0];
    }
  }
  if (!code) return null;

  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(code);
    if (!decompressed) return null;
    const parsed = JSON.parse(decompressed);
    if (!parsed || typeof parsed !== 'object' || !parsed.avatar || !parsed.placedItems) {
      return null;
    }
    return {
      v: parsed.v || 1,
      plotId: parsed.plotId || 'classmate-plot',
      studentName: plainText(parsed.studentName, 32) || 'Classmate',
      note: plainText(parsed.note, NOTE_MAX),
      loginStreak: parsed.loginStreak || 1,
      plotTier: parsed.plotTier || { cottageSize: 6, gardenSize: 12, ecoPatio: false },
      houseExterior: parsed.houseExterior || {
        roof: 'roof_terracotta',
        walls: 'walls_cedar',
        door: 'door_oak',
        mailbox: 'mailbox_red',
      },
      equippedIndoor: parsed.equippedIndoor || {
        wallpaper: 'wall_cream',
        flooring: 'floor_honey_oak',
      },
      avatar: parsed.avatar,
      placedItems: {
        indoor: Array.isArray(parsed.placedItems?.indoor) ? parsed.placedItems.indoor : [],
        garden: Array.isArray(parsed.placedItems?.garden) ? parsed.placedItems.garden : [],
      },
      unlockedTrophies: Array.isArray(parsed.unlockedTrophies) ? parsed.unlockedTrophies : [],
    };
  } catch {
    return null;
  }
}

export function buildVisitUrl(state) {
  const code = encodeVisitSnapshot(state);
  if (typeof window === 'undefined') return `#visit=${code}`;
  return `${window.location.origin}${window.location.pathname}#visit=${code}`;
}

export function extractVisitCodeFromLocation() {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (hash.startsWith('#visit=')) {
    return hash.slice('#visit='.length);
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('visit');
}

export const SAMPLE_CLASSMATE_SNAPSHOT = {
  v: 1,
  plotId: 'maya-green-studio-01',
  studentName: 'Maya (Green Mark Studio)',
  note: 'Welcome! Have you seen my green roof? It keeps the cottage cool all day.',
  loginStreak: 7,
  plotTier: { cottageSize: 8, gardenSize: 16, ecoPatio: true },
  houseExterior: {
    roof: 'roof_green_sedum',
    walls: 'walls_bamboo',
    door: 'door_sage_dutch',
    mailbox: 'mailbox_solar',
  },
  equippedIndoor: {
    wallpaper: 'wall_sage_botanical',
    flooring: 'floor_terrazzo',
  },
  avatar: {
    appearance: {
      skinTone: 'honey',
      hairStyle: 'hair_architect_bun',
      hairColor: 'espresso',
      eyeStyle: 'lashes',
      nose: 'button',
      blush: 'peach',
    },
    equipped: {
      hat: 'hat_hardhat',
      glasses: 'glasses_ar',
      top: 'top_blazer',
      bottom: 'bottom_cargo',
      shoes: 'shoes_boots',
      bag: 'bag_blueprint_tube',
      handheld: 'hand_tablet',
      fullBody: null,
    },
    equippedVariants: {
      hat_hardhat: 1,
      glasses_ar: 1,
      top_blazer: 1,
      bottom_cargo: 0,
      shoes_boots: 0,
      bag_blueprint_tube: 1,
      hand_tablet: 1,
    },
  },
  placedItems: {
    indoor: [
      { instanceId: 'm_bs', itemId: 'station_bookshelf', x: 0, y: 0, variantIndex: 0 },
      { instanceId: 'm_wr', itemId: 'station_wardrobe', x: 2, y: 0, variantIndex: 1 },
      { instanceId: 'm_vn', itemId: 'station_vanity', x: 4, y: 0, variantIndex: 0 },
      { instanceId: 'm_bed', itemId: 'furn_starter_bed', x: 7, y: 1, variantIndex: 0 },
      { instanceId: 'm_desk', itemId: 'furn_cad_desk', x: 1, y: 2, variantIndex: 1 },
      { instanceId: 'm_chair', itemId: 'furn_drafting_chair', x: 1, y: 3, variantIndex: 0 },
      { instanceId: 'm_rug', itemId: 'furn_plush_rug', x: 3, y: 3, variantIndex: 0 },
      { instanceId: 'm_t388', itemId: 'trophy_item_e388', x: 5, y: 2, variantIndex: 0 },
      { instanceId: 'm_t227', itemId: 'trophy_item_e227', x: 6, y: 3, variantIndex: 0 },
      { instanceId: 'm_mon', itemId: 'furn_monstera', x: 0, y: 5, variantIndex: 1 },
    ],
    garden: [
      { instanceId: 'mg_p1', itemId: 'garden_stone_path', x: 7, y: 3, variantIndex: 0 },
      { instanceId: 'mg_p2', itemId: 'garden_stone_path', x: 7, y: 4, variantIndex: 0 },
      { instanceId: 'mg_p3', itemId: 'garden_stone_path', x: 7, y: 5, variantIndex: 0 },
      { instanceId: 'mg_p4', itemId: 'garden_stone_path', x: 8, y: 5, variantIndex: 0 },
      { instanceId: 'mg_t1', itemId: 'garden_frangipani', x: 2, y: 4, variantIndex: 0 },
      { instanceId: 'mg_t2', itemId: 'garden_rain_bioswale', x: 3, y: 7, variantIndex: 0 },
      { instanceId: 'mg_t3', itemId: 'garden_pond', x: 10, y: 8, variantIndex: 0 },
      { instanceId: 'mg_t4', itemId: 'trophy_item_e315', x: 12, y: 4, variantIndex: 0 },
      { instanceId: 'mg_t5', itemId: 'trophy_item_e384', x: 13, y: 7, variantIndex: 0 },
      { instanceId: 'mg_t6', itemId: 'garden_solar_lamp', x: 6, y: 5, variantIndex: 0 },
      { instanceId: 'mg_t7', itemId: 'garden_flowerbed', x: 4, y: 4, variantIndex: 0 },
      { instanceId: 'mg_t8', itemId: 'garden_bench', x: 9, y: 6, variantIndex: 1 },
    ],
  },
  unlockedTrophies: [
    'bronze_first_steps',
    'bronze_bookworm',
    'bronze_green_thumb',
    'bronze_consistent_learner',
    'bronze_style_check',
    'silver_ace_engineer',
    'silver_problem_solver',
    'silver_weekly_regular',
    'silver_interior_designer',
    'gold_e315',
    'gold_e384',
    'gold_e388',
  ],
};
