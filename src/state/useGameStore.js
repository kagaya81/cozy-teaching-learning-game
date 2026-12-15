import { create } from 'zustand';
import { CATALOG_BY_ID, CHARACTERS, characterAvatar, lookAvatar } from '../data/catalog.js';
import { DAILY_REWARDS } from '../data/dailyRewards.js';
import {
  BOT_COINS,
  BOT_DAILY_QUESTIONS,
  FRIEND_COINS,
  FRIEND_DAILY_QUESTIONS,
  GROWTH_COINS,
  GROWTH_MAX,
  JOB_BONUS,
  JOB_COINS,
  WATER_DAILY_MIN,
  WATER_MAX,
  createDailyJobs,
  growthOf,
  isPlant,
} from '../data/dailyJobs.js';
import { MODULES } from '../data/modules/index.js';
import { play } from '../utils/sfx.js';
import { arrivalSpots, safeSpot } from '../utils/spots.js';
import { TROPHIES, getTrophyProgress } from '../data/trophies.js';

export const STORAGE_KEY = 'cozy_be_learning_game_v1';

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayKey(date = new Date()) {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

function createPlotId() {
  return `plot-${Math.random().toString(36).slice(2, 10)}`;
}

function createInstanceId(prefix = 'item') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function createInitialModuleProgress() {
  const map = {};
  for (const mod of MODULES) {
    map[mod.code] = {
      readCards: [],
      quizAttempts: 0,
      bestQuizScore: 0,
      quizCompleted: false,
      challengeCompleted: false,
    };
  }
  return map;
}

export function createInitialPersistentState() {
  return {
    studentName: 'Alex',
    character: null, // 'alex' or 'chloe'; 'custom' for saves from before the characters existed
    plotId: createPlotId(),
    coins: 150,
    loginStreak: 0,
    maxLoginStreak: 0,
    lastLoginDate: null,
    lastStudyActionDate: null,
    wateredPlotsToday: { date: getLocalDateKey(), plotIds: [] },
    visitNote: '',
    friendQuiz: { date: null, plotIds: [] },
    moduleProgress: createInitialModuleProgress(),
    waterCan: 3,
    storedGrowth: {},
    dailyJobs: null,
    bot: { date: null, askedToday: [], missed: [] },
    unlockedTrophies: {},
    inventory: {
      top_base_hoodie: 1,
      top_base_zip: 1,
      bottom_base_khaki: 1,
      bottom_base_denim: 1,
      shoes_base_brown: 1,
      shoes_base_tan: 1,
      top_starter_polo: 1,
      bottom_starter_chinos: 1,
      shoes_starter_sneakers: 1,
      station_bookshelf: 1,
      station_wardrobe: 1,
      station_vanity: 1,
      furn_starter_bed: 1,
      furn_starter_rug: 1,
      wall_cream: 1,
      floor_honey_oak: 1,
      garden_stone_path: 3,
      garden_sapling: 1,
      roof_terracotta: 1,
      walls_cedar: 1,
      door_oak: 1,
      mailbox_red: 1,
    },
    unlockedHairstyles: [
      'tousled',
      'low_pigtails',
      'short_crop',
      'cozy_bob',
      'side_part',
      'curly_puff',
      'ponytail',
    ],
    placedItems: {
      indoor: [
        { instanceId: 'core_bookshelf', itemId: 'station_bookshelf', x: 0, y: 0, variantIndex: 0 },
        { instanceId: 'core_wardrobe', itemId: 'station_wardrobe', x: 2, y: 0, variantIndex: 0 },
        { instanceId: 'core_vanity', itemId: 'station_vanity', x: 4, y: 0, variantIndex: 0 },
        { instanceId: 'start_bed', itemId: 'furn_starter_bed', x: 5, y: 1, variantIndex: 0 },
        { instanceId: 'start_rug', itemId: 'furn_starter_rug', x: 2, y: 2, variantIndex: 0 },
      ],
      garden: [
        { instanceId: 'start_path_1', itemId: 'garden_stone_path', x: 5, y: 3, variantIndex: 0 },
        { instanceId: 'start_path_2', itemId: 'garden_stone_path', x: 5, y: 4, variantIndex: 0 },
        { instanceId: 'start_path_3', itemId: 'garden_stone_path', x: 5, y: 5, variantIndex: 0 },
        { instanceId: 'start_sapling', itemId: 'garden_sapling', x: 2, y: 5, variantIndex: 0, growth: 0 },
      ],
    },
    plotTier: {
      cottageSize: 6,
      gardenSize: 12,
      ecoPatio: false,
    },
    houseExterior: {
      roof: 'roof_terracotta',
      walls: 'walls_cedar',
      door: 'door_oak',
      mailbox: 'mailbox_red',
    },
    equippedIndoor: {
      wallpaper: 'wall_cream',
      flooring: 'floor_honey_oak',
    },
    avatar: characterAvatar(CHARACTERS[0]),
  };
}

function pickPersistedState(state) {
  return {
    studentName: state.studentName,
    character: state.character,
    plotId: state.plotId,
    coins: state.coins,
    loginStreak: state.loginStreak,
    maxLoginStreak: state.maxLoginStreak,
    lastLoginDate: state.lastLoginDate,
    lastStudyActionDate: state.lastStudyActionDate,
    wateredPlotsToday: state.wateredPlotsToday,
    visitNote: state.visitNote,
    friendQuiz: state.friendQuiz,
    moduleProgress: state.moduleProgress,
    waterCan: state.waterCan,
    storedGrowth: state.storedGrowth,
    dailyJobs: state.dailyJobs,
    bot: state.bot,
    unlockedTrophies: state.unlockedTrophies,
    inventory: state.inventory,
    unlockedHairstyles: state.unlockedHairstyles,
    placedItems: state.placedItems,
    plotTier: state.plotTier,
    houseExterior: state.houseExterior,
    equippedIndoor: state.equippedIndoor,
    avatar: state.avatar,
  };
}

function saveToStorage(state) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pickPersistedState(state)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const OLD_LOOK = { skinTone: 'peach', hairStyle: 'short_crop', hairColor: 'espresso', eyeStyle: 'bright', blush: 'peach' };
const OLD_STARTERS = {
  top: ['top_starter_polo', 'top_base_hoodie'],
  bottom: ['bottom_starter_chinos', 'bottom_base_khaki'],
  shoes: ['shoes_starter_sneakers', 'shoes_base_brown'],
};

// Saves from before Alex and Chloe: anything the student chose stays. Only the untouched
// starter look and starter clothes change to Alex's.
function upgradeAvatar(raw) {
  if (raw.character !== undefined || !raw.avatar) return raw;
  const { appearance = {}, equipped = {}, equippedVariants = {} } = raw.avatar;
  const untouched = Object.entries(OLD_LOOK).every(([k, v]) => (appearance[k] ?? v) === v);
  const worn = { ...equipped };
  for (const [slot, [before, after]] of Object.entries(OLD_STARTERS)) {
    if (worn[slot] === before && !equippedVariants[before]) worn[slot] = after;
  }
  return {
    ...raw,
    character: 'custom',
    avatar: {
      appearance: untouched ? { ...CHARACTERS[0].appearance } : { nose: 'button', ...appearance },
      equipped: worn,
      equippedVariants,
    },
  };
}

function mergeWithDefaults(save) {
  const base = createInitialPersistentState();
  if (!save || typeof save !== 'object') return base;
  const raw = upgradeAvatar(save);
  return {
    ...base,
    ...raw,
    wateredPlotsToday: raw.wateredPlotsToday?.date
      ? raw.wateredPlotsToday
      : base.wateredPlotsToday,
    moduleProgress: {
      ...base.moduleProgress,
      ...(raw.moduleProgress || {}),
    },
    unlockedTrophies: raw.unlockedTrophies || {},
    inventory: {
      ...base.inventory,
      ...(raw.inventory || {}),
    },
    unlockedHairstyles: Array.isArray(raw.unlockedHairstyles)
      ? raw.unlockedHairstyles
      : base.unlockedHairstyles,
    placedItems: {
      indoor: Array.isArray(raw.placedItems?.indoor)
        ? raw.placedItems.indoor
        : base.placedItems.indoor,
      garden: Array.isArray(raw.placedItems?.garden)
        ? raw.placedItems.garden
        : base.placedItems.garden,
    },
    plotTier: {
      ...base.plotTier,
      ...(raw.plotTier || {}),
    },
    houseExterior: {
      ...base.houseExterior,
      ...(raw.houseExterior || {}),
    },
    equippedIndoor: {
      ...base.equippedIndoor,
      ...(raw.equippedIndoor || {}),
    },
    avatar: {
      appearance: {
        ...base.avatar.appearance,
        ...(raw.avatar?.appearance || {}),
      },
      equipped: {
        ...base.avatar.equipped,
        ...(raw.avatar?.equipped || {}),
      },
      equippedVariants: {
        ...base.avatar.equippedVariants,
        ...(raw.avatar?.equippedVariants || {}),
      },
    },
  };
}

function loadFromStorage() {
  if (typeof window === 'undefined') return createInitialPersistentState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPersistentState();
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return createInitialPersistentState();
  }
}

function evaluateTrophies(state) {
  let working = {
    ...state,
    unlockedTrophies: { ...(state.unlockedTrophies || {}) },
    inventory: { ...(state.inventory || {}) },
  };
  const newlyUnlocked = [];

  for (const trophy of TROPHIES) {
    if (trophy.tier === 'platinum') continue;
    if (working.unlockedTrophies[trophy.id]) continue;
    const progress = getTrophyProgress(trophy, working);
    if (progress.completed) {
      working.unlockedTrophies[trophy.id] = {
        id: trophy.id,
        unlockedAt: new Date().toISOString(),
      };
      working.coins += trophy.coinReward;
      if (trophy.unlockFurnitureId) {
        working.inventory[trophy.unlockFurnitureId] = Math.max(
          working.inventory[trophy.unlockFurnitureId] || 0,
          1
        );
      }
      newlyUnlocked.push(trophy);
    }
  }

  const platinum = TROPHIES.find((t) => t.tier === 'platinum');
  if (platinum && !working.unlockedTrophies[platinum.id]) {
    const platProgress = getTrophyProgress(platinum, working);
    if (platProgress.completed) {
      working.unlockedTrophies[platinum.id] = {
        id: platinum.id,
        unlockedAt: new Date().toISOString(),
      };
      working.coins += platinum.coinReward;
      if (platinum.unlockFurnitureId) {
        working.inventory[platinum.unlockFurnitureId] = Math.max(
          working.inventory[platinum.unlockFurnitureId] || 0,
          1
        );
      }
      newlyUnlocked.push(platinum);
    }
  }

  return { working, newlyUnlocked };
}

const addWater = (state, n) => Math.min(WATER_MAX, (state.waterCan ?? 0) + n);

// Starts a new day once: fresh jobs, Pip's questions reset, and a minimum of water in the can.
function rollOverDay(state) {
  const today = getLocalDateKey();
  if (state.dailyJobs?.date === today) return state;
  return {
    ...state,
    dailyJobs: createDailyJobs(state, today),
    bot: { date: today, askedToday: [], missed: state.bot?.missed || [] },
    waterCan: Math.max(state.waterCan ?? 0, WATER_DAILY_MIN),
  };
}

// Marks today's job of this type as done and pays it. `jobFlash` drives the on-screen notice.
function progressJob(state, type) {
  const next = rollOverDay(state);
  const job = next.dailyJobs.jobs.find((j) => j.type === type && !j.done);
  if (!job) return next;
  const jobs = next.dailyJobs.jobs.map((j) => (j === job ? { ...j, done: true } : j));
  const allDone = jobs.every((j) => j.done);
  const coins = JOB_COINS + (allDone ? JOB_BONUS : 0);
  return {
    ...next,
    coins: next.coins + coins,
    dailyJobs: { ...next.dailyJobs, jobs },
    jobFlash: { id: Date.now(), type, coins, allDone },
  };
}

const initialPersisted = loadFromStorage();

export const useGameStore = create((set, get) => {
  // Shared tail for new actions: trophies, save, publish.
  const commit = (updated) => {
    const { working, newlyUnlocked } = evaluateTrophies(updated);
    saveToStorage(working);
    set((state) => ({
      ...pickPersistedState(working),
      jobFlash: working.jobFlash ?? state.jobFlash,
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    }));
  };

  return {
  ...initialPersisted,

  // Transient UI state
  activeZone: 'indoor',
  avatarPos: {
    indoor: { x: 2, y: 3, facing: 'down' },
    garden: { x: 5, y: 5, facing: 'down' },
  },
  activeModal: null,
  selectedModuleCode: null,
  moduleTab: 'notes',
  isDecorating: false,
  selectedDecorItemId: null,
  selectedDecorVariant: 0,
  trophyToastQueue: [],
  actionToast: null,
  visitState: null,
  jobFlash: null,
  plantFx: null,
  skyMode: 'auto',

  setSkyMode: (skyMode) => set({ skyMode }),
  clearJobFlash: () => set({ jobFlash: null }),

  startDay: () => {
    const state = get();
    const next = rollOverDay(state);
    if (next !== state) commit(next);
  },

  waterPlant: (instanceId) => {
    const state = rollOverDay(get());
    if (state.visitState) return { ok: false, reason: 'Visiting a plot.' };
    const today = getLocalDateKey();
    const plant = state.placedItems.garden.find((p) => p.instanceId === instanceId);
    if (!plant || !isPlant(plant.itemId)) return { ok: false, reason: 'Not a plant.' };
    if (plant.wateredOn === today) {
      return { ok: false, reason: 'Already watered today. It will be thirsty again tomorrow.' };
    }
    if ((state.waterCan ?? 0) < 1) {
      return {
        ok: false,
        reason: 'Your watering can is empty. Read a card or answer a question to refill it.',
      };
    }
    const before = growthOf(plant);
    const after = Math.min(GROWTH_MAX, before + 1);
    const bloomed = after === GROWTH_MAX && before < GROWTH_MAX;
    const coinsEarned = bloomed
      ? GROWTH_COINS.bloom
      : before === GROWTH_MAX
      ? GROWTH_COINS.tend
      : GROWTH_COINS.step;
    commit(
      progressJob(
        {
          ...state,
          coins: state.coins + coinsEarned,
          waterCan: state.waterCan - 1,
          placedItems: {
            ...state.placedItems,
            garden: state.placedItems.garden.map((p) =>
              p.instanceId === instanceId ? { ...p, growth: after, wateredOn: today } : p
            ),
          },
        },
        'water'
      )
    );
    set({ plantFx: { id: Date.now(), instanceId, bloomed } });
    play(bloomed ? 'bloom' : 'water');
    return { ok: true, coinsEarned, growth: after, bloomed };
  },

  answerBot: (questionId, correct) => {
    const state = rollOverDay(get());
    const bot = state.bot;
    if (bot.askedToday.length >= BOT_DAILY_QUESTIONS || bot.askedToday.includes(questionId)) {
      return { ok: false, coinsEarned: 0 };
    }
    const missed = bot.missed.filter((id) => id !== questionId);
    const coinsEarned = correct ? BOT_COINS : 0;
    commit(
      progressJob(
        {
          ...state,
          coins: state.coins + coinsEarned,
          waterCan: correct ? addWater(state, 1) : state.waterCan,
          bot: {
            ...bot,
            askedToday: [...bot.askedToday, questionId],
            missed: correct ? missed : [...missed, questionId],
          },
        },
        'bot'
      )
    );
    play(correct ? 'good' : 'bad');
    return { ok: true, coinsEarned };
  },

  rotatePlacedItem: (zone, instanceId) => {
    const state = get();
    if (state.visitState) return;
    commit({
      ...state,
      placedItems: {
        ...state.placedItems,
        [zone]: (state.placedItems[zone] || []).map((p) =>
          p.instanceId === instanceId ? { ...p, rot: ((p.rot || 0) + 1) % 4 } : p
        ),
      },
    });
  },

  setActiveZone: (zone) =>
    set((state) => {
      if (zone === state.activeZone) return {};
      const plot = state.visitState || state;
      return {
        activeZone: zone,
        selectedDecorItemId: null,
        avatarPos: {
          ...state.avatarPos,
          [zone]: zone === 'garden' ? arrivalSpots(plot).garden : safeSpot('indoor', plot, state.avatarPos.indoor),
        },
      };
    }),

  setAvatarPosition: (zone, pos) =>
    set((state) => ({
      avatarPos: {
        ...state.avatarPos,
        [zone]: { ...state.avatarPos[zone], ...pos },
      },
    })),

  setStudentName: (name) =>
    set((state) => {
      const cleaned = name.trim().slice(0, 24) || 'Alex';
      const next = { ...state, studentName: cleaned };
      saveToStorage(next);
      return { studentName: cleaned };
    }),

  openModal: (modalName, extra = {}) =>
    set({
      activeModal: modalName,
      ...(extra.moduleCode !== undefined ? { selectedModuleCode: extra.moduleCode } : {}),
      moduleTab: extra.tab || 'notes',
    }),

  closeModal: () => set({ activeModal: null }),

  toggleDecorating: (forceValue) =>
    set((state) => {
      if (state.visitState) return {};
      const nextVal = typeof forceValue === 'boolean' ? forceValue : !state.isDecorating;
      return {
        isDecorating: nextVal,
        selectedDecorItemId: null,
      };
    }),

  setSelectedDecorItem: (itemId, variantIndex = 0) =>
    set({ selectedDecorItemId: itemId, selectedDecorVariant: variantIndex }),

  showActionToast: (message) => {
    set({ actionToast: { id: Date.now(), message } });
  },

  clearActionToast: () => set({ actionToast: null }),

  dismissFrontTrophyToast: () =>
    set((state) => ({
      trophyToastQueue: state.trophyToastQueue.slice(1),
    })),

  chooseCharacter: (id, name = '') => {
    const character = CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
    const state = get();
    commit({
      ...state,
      character: character.id,
      studentName: name.trim().slice(0, 24) || character.name,
      avatar: characterAvatar(character),
    });
    set({ activeModal: null });
    get().checkDailyLoginOnBoot();
  },

  addCoins: (amount) => {
    const state = get();
    commit({ ...state, coins: state.coins + amount });
  },

  // Buys whatever is missing from a complete outfit, then puts it on.
  wearLook: (look) => {
    const missing = look.items.filter(([id]) => !(get().inventory[id] > 0)).map(([id]) => CATALOG_BY_ID[id]);
    const price = missing.reduce((sum, item) => sum + item.price, 0);
    if (get().coins < price) return { ok: false, reason: `You need ${price - get().coins} more Coins.` };
    missing.forEach((item) => get().buyCatalogItem(item.id));
    const state = get();
    commit({ ...state, avatar: lookAvatar(state.avatar, look) });
    return { ok: true, price };
  },

  checkDailyLoginOnBoot: () => {
    const state = get();
    if (state.visitState) return;
    if (!state.character) {
      set({ activeModal: 'character' });
      return;
    }
    const today = getLocalDateKey();
    if (state.lastLoginDate !== today) {
      set({ activeModal: 'daily' });
    }
  },

  getNextStreakPreview: () => {
    const state = get();
    const today = getLocalDateKey();
    const yesterday = getYesterdayKey();
    if (state.lastLoginDate === today) {
      return {
        alreadyClaimed: true,
        streakDay: state.loginStreak || 1,
        rewardCycleDay: ((Math.max(1, state.loginStreak) - 1) % 7) + 1,
      };
    }
    const nextStreak = state.lastLoginDate === yesterday ? state.loginStreak + 1 : 1;
    return {
      alreadyClaimed: false,
      streakDay: nextStreak,
      rewardCycleDay: ((nextStreak - 1) % 7) + 1,
    };
  },

  claimDailyReward: () => {
    const state = get();
    const today = getLocalDateKey();
    const yesterday = getYesterdayKey();
    if (state.lastLoginDate === today) {
      return { alreadyClaimed: true };
    }

    const nextStreak = state.lastLoginDate === yesterday ? state.loginStreak + 1 : 1;
    const cycleIndex = (nextStreak - 1) % 7;
    const reward = DAILY_REWARDS[cycleIndex];

    const updated = {
      ...state,
      coins: state.coins + reward.coins,
      loginStreak: nextStreak,
      maxLoginStreak: Math.max(state.maxLoginStreak || 0, nextStreak),
      lastLoginDate: today,
      inventory: { ...state.inventory },
    };

    if (reward.bonusItemId) {
      updated.inventory[reward.bonusItemId] = (updated.inventory[reward.bonusItemId] || 0) + 1;
    }

    const { working, newlyUnlocked } = evaluateTrophies(updated);
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });

    return { alreadyClaimed: false, reward, nextStreak };
  },

  markCardRead: (moduleCode, cardId) => {
    const state = get();
    const prevMod = state.moduleProgress[moduleCode] || {
      readCards: [],
      quizAttempts: 0,
      bestQuizScore: 0,
      quizCompleted: false,
      challengeCompleted: false,
    };

    if (prevMod.readCards.includes(cardId)) {
      return { firstTime: false, coinsEarned: 0 };
    }

    const coinsEarned = 15;
    const updated = {
      ...state,
      coins: state.coins + coinsEarned,
      waterCan: addWater(state, 1),
      moduleProgress: {
        ...state.moduleProgress,
        [moduleCode]: {
          ...prevMod,
          readCards: [...prevMod.readCards, cardId],
        },
      },
    };

    const { working, newlyUnlocked } = evaluateTrophies(progressJob(updated, 'read'));
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      jobFlash: working.jobFlash ?? state.jobFlash,
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });
    return { firstTime: true, coinsEarned };
  },

  submitQuizAttempt: (moduleCode, correctCount, totalCount) => {
    const state = get();
    const today = getLocalDateKey();
    const prevMod = state.moduleProgress[moduleCode] || {
      readCards: [],
      quizAttempts: 0,
      bestQuizScore: 0,
      quizCompleted: false,
      challengeCompleted: false,
    };

    const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const baseCoins = 10;
    const correctCoins = correctCount * 15;
    const masteryBonus = scorePct >= 80 ? 30 : 0;
    const coinsEarned = baseCoins + correctCoins + masteryBonus;

    const updated = {
      ...state,
      coins: state.coins + coinsEarned,
      waterCan: addWater(state, correctCount),
      lastStudyActionDate: today,
      moduleProgress: {
        ...state.moduleProgress,
        [moduleCode]: {
          ...prevMod,
          quizAttempts: (prevMod.quizAttempts || 0) + 1,
          bestQuizScore: Math.max(prevMod.bestQuizScore || 0, scorePct),
          quizCompleted: prevMod.quizCompleted || scorePct >= 60,
        },
      },
    };

    const { working, newlyUnlocked } = evaluateTrophies(scorePct >= 60 ? progressJob(updated, 'quiz') : updated);
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      jobFlash: working.jobFlash ?? state.jobFlash,
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });

    return {
      scorePct,
      coinsEarned,
      baseCoins,
      correctCoins,
      masteryBonus,
      passed: scorePct >= 60,
    };
  },

  completeChallenge: (moduleCode, coinReward = 90) => {
    const state = get();
    const today = getLocalDateKey();
    const prevMod = state.moduleProgress[moduleCode] || {
      readCards: [],
      quizAttempts: 0,
      bestQuizScore: 0,
      quizCompleted: false,
      challengeCompleted: false,
    };

    const firstTime = !prevMod.challengeCompleted;
    const coinsEarned = firstTime ? coinReward : 25;

    const updated = {
      ...state,
      coins: state.coins + coinsEarned,
      waterCan: addWater(state, 2),
      lastStudyActionDate: today,
      moduleProgress: {
        ...state.moduleProgress,
        [moduleCode]: {
          ...prevMod,
          challengeCompleted: true,
        },
      },
    };

    const { working, newlyUnlocked } = evaluateTrophies(progressJob(updated, 'challenge'));
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      jobFlash: working.jobFlash ?? state.jobFlash,
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });

    return { firstTime, coinsEarned };
  },

  buyCatalogItem: (itemId) => {
    const state = get();
    const item = CATALOG_BY_ID[itemId];
    if (!item || item.unlockOnly) return { ok: false, reason: 'Item unavailable' };
    if (state.coins < item.price) return { ok: false, reason: 'Not enough Coins' };

    if (item.subCategory === 'expansion') {
      const currentVal = state.plotTier?.[item.expansionKey];
      if (currentVal === item.expansionValue || (typeof currentVal === 'number' && currentVal >= item.expansionValue)) {
        return { ok: false, reason: 'Already unlocked' };
      }
      const updated = {
        ...state,
        coins: state.coins - item.price,
        plotTier: {
          ...state.plotTier,
          [item.expansionKey]: item.expansionValue,
        },
      };
      const { working, newlyUnlocked } = evaluateTrophies(updated);
      saveToStorage(working);
      set({
        ...pickPersistedState(working),
        // A bigger garden moves the cottage, possibly onto the tile the student is standing on.
        avatarPos: {
          indoor: safeSpot('indoor', working, state.avatarPos.indoor),
          garden: safeSpot('garden', working, state.avatarPos.garden),
        },
        trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
      });
      return { ok: true, item };
    }

    const ownedCount = state.inventory[itemId] || 0;
    if (!item.repeatable && ownedCount >= 1) {
      return { ok: false, reason: 'Already owned' };
    }

    const updated = {
      ...state,
      coins: state.coins - item.price,
      inventory: {
        ...state.inventory,
        [itemId]: ownedCount + 1,
      },
    };

    const { working, newlyUnlocked } = evaluateTrophies(updated);
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });
    return { ok: true, item };
  },

  buyHairstyle: (hairId, price) => {
    const state = get();
    if (state.unlockedHairstyles.includes(hairId)) {
      return { ok: true, alreadyOwned: true };
    }
    if (state.coins < price) {
      return { ok: false, reason: 'Not enough Coins' };
    }
    const updated = {
      ...state,
      coins: state.coins - price,
      unlockedHairstyles: [...state.unlockedHairstyles, hairId],
      avatar: {
        ...state.avatar,
        appearance: {
          ...state.avatar.appearance,
          hairStyle: hairId,
        },
      },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
    return { ok: true };
  },

  equipOutfit: (slot, itemId, variantIndex = null) => {
    const state = get();
    const nextEquipped = { ...state.avatar.equipped, [slot]: itemId };
    const nextVariants = { ...state.avatar.equippedVariants };

    if (itemId && variantIndex !== null) {
      nextVariants[itemId] = variantIndex;
    }

    // Equipping a top or bottom clears fullBody costume automatically for intuitive mix & match
    if ((slot === 'top' || slot === 'bottom') && itemId) {
      nextEquipped.fullBody = null;
    }

    const updated = {
      ...state,
      avatar: {
        ...state.avatar,
        equipped: nextEquipped,
        equippedVariants: nextVariants,
      },
    };

    const { working, newlyUnlocked } = evaluateTrophies(updated);
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });
  },

  setOutfitVariant: (itemId, variantIndex) => {
    const state = get();
    const updated = {
      ...state,
      avatar: {
        ...state.avatar,
        equippedVariants: {
          ...state.avatar.equippedVariants,
          [itemId]: variantIndex,
        },
      },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
  },

  updateAppearance: (partial) => {
    const state = get();
    const updated = {
      ...state,
      avatar: {
        ...state.avatar,
        appearance: {
          ...state.avatar.appearance,
          ...partial,
        },
      },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
  },

  applySurfaceOrExterior: (itemId) => {
    const state = get();
    const item = CATALOG_BY_ID[itemId];
    if (!item || !(state.inventory[itemId] > 0)) return;

    let updated = { ...state };
    if (item.subCategory === 'wallpaper') {
      updated.equippedIndoor = { ...state.equippedIndoor, wallpaper: itemId };
    } else if (item.subCategory === 'flooring') {
      updated.equippedIndoor = { ...state.equippedIndoor, flooring: itemId };
    } else if (['roof', 'walls', 'door', 'mailbox'].includes(item.subCategory)) {
      updated.houseExterior = { ...state.houseExterior, [item.subCategory]: itemId };
    }
    saveToStorage(updated);
    set(pickPersistedState(updated));
  },

  placeItem: (zone, itemId, x, y, variantIndex = 0) => {
    const state = get();
    if (state.visitState) return false;
    const item = CATALOG_BY_ID[itemId];
    if (!item) return false;

    const currentPlaced = state.placedItems[zone] || [];
    const totalPlacedAcrossZones =
      (state.placedItems.indoor || []).filter((p) => p.itemId === itemId).length +
      (state.placedItems.garden || []).filter((p) => p.itemId === itemId).length;
    const owned = state.inventory[itemId] || 0;
    if (totalPlacedAcrossZones >= owned) return false;

    const layer = item.layer === 'floor' ? 'floor' : 'object';
    const occupied = currentPlaced.some(
      (p) =>
        p.x === x &&
        p.y === y &&
        (CATALOG_BY_ID[p.itemId]?.layer === 'floor' ? 'floor' : 'object') === layer
    );
    if (occupied) return false;

    const newEntry = {
      instanceId: createInstanceId(zone),
      itemId,
      x,
      y,
      variantIndex,
    };
    // A plant taken out of storage keeps the growth it had when it was put away.
    const storedGrowth = { ...(state.storedGrowth || {}) };
    if (isPlant(itemId)) {
      const [saved, ...rest] = storedGrowth[itemId] || [];
      Object.assign(newEntry, saved || { growth: 0 });
      storedGrowth[itemId] = rest;
    }

    const updated = {
      ...state,
      storedGrowth,
      placedItems: {
        ...state.placedItems,
        [zone]: [...currentPlaced, newEntry],
      },
    };

    const { working, newlyUnlocked } = evaluateTrophies(progressJob(updated, 'decorate'));
    saveToStorage(working);
    set({
      ...pickPersistedState(working),
      jobFlash: working.jobFlash ?? state.jobFlash,
      trophyToastQueue: [...state.trophyToastQueue, ...newlyUnlocked],
    });
    return true;
  },

  movePlacedItem: (zone, instanceId, x, y) => {
    const state = get();
    if (state.visitState) return false;
    const list = state.placedItems[zone] || [];
    const target = list.find((p) => p.instanceId === instanceId);
    if (!target) return false;

    const targetLayer = CATALOG_BY_ID[target.itemId]?.layer === 'floor' ? 'floor' : 'object';
    const collision = list.some(
      (p) =>
        p.instanceId !== instanceId &&
        p.x === x &&
        p.y === y &&
        (CATALOG_BY_ID[p.itemId]?.layer === 'floor' ? 'floor' : 'object') === targetLayer
    );
    if (collision) return false;

    const updated = {
      ...state,
      placedItems: {
        ...state.placedItems,
        [zone]: list.map((p) => (p.instanceId === instanceId ? { ...p, x, y } : p)),
      },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
    return true;
  },

  cyclePlacedItemVariant: (zone, instanceId) => {
    const state = get();
    if (state.visitState) return;
    const list = state.placedItems[zone] || [];
    const updatedList = list.map((p) => {
      if (p.instanceId !== instanceId) return p;
      const variants = CATALOG_BY_ID[p.itemId]?.variants || [];
      if (variants.length <= 1) return p;
      return { ...p, variantIndex: (p.variantIndex + 1) % variants.length };
    });
    const updated = {
      ...state,
      placedItems: { ...state.placedItems, [zone]: updatedList },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
  },

  removePlacedItem: (zone, instanceId) => {
    const state = get();
    if (state.visitState) return false;
    const list = state.placedItems[zone] || [];
    const target = list.find((p) => p.instanceId === instanceId);
    if (!target) return false;
    if (CATALOG_BY_ID[target.itemId]?.isCoreStation) {
      return false;
    }
    const storedGrowth = { ...(state.storedGrowth || {}) };
    if (isPlant(target.itemId)) {
      storedGrowth[target.itemId] = [
        ...(storedGrowth[target.itemId] || []),
        { growth: growthOf(target), ...(target.wateredOn ? { wateredOn: target.wateredOn } : {}) },
      ];
    }
    const updated = {
      ...state,
      storedGrowth,
      placedItems: {
        ...state.placedItems,
        [zone]: list.filter((p) => p.instanceId !== instanceId),
      },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
    return true;
  },

  enterVisitMode: (snapshot) => {
    if (!snapshot) return;
    set({
      visitState: snapshot,
      activeZone: 'garden',
      activeModal: null,
      isDecorating: false,
      selectedDecorItemId: null,
      avatarPos: arrivalSpots(snapshot),
    });
  },

  exitVisitMode: () => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#visit=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    set({
      visitState: null,
      activeZone: 'indoor',
      avatarPos: arrivalSpots(get()),
      activeModal: get().character ? null : 'character',
    });
  },

  setVisitNote: (visitNote) => commit({ ...get(), visitNote }),

  // Whether this friend still has a question today: 'ready', 'asked' or 'limit'.
  friendQuizStatus: () => {
    const { friendQuiz, visitState } = get();
    const plotIds = friendQuiz?.date === getLocalDateKey() ? friendQuiz.plotIds : [];
    if (plotIds.includes(visitState?.plotId)) return 'asked';
    return plotIds.length >= FRIEND_DAILY_QUESTIONS ? 'limit' : 'ready';
  },

  answerFriend: (questionId, correct) => {
    if (!get().visitState || get().friendQuizStatus() !== 'ready') return { ok: false };
    const state = rollOverDay(get());
    const today = getLocalDateKey();
    const plotIds = state.friendQuiz?.date === today ? state.friendQuiz.plotIds : [];
    const missed = state.bot.missed.filter((id) => id !== questionId);
    commit({
      ...state,
      coins: state.coins + (correct ? FRIEND_COINS : 0),
      waterCan: correct ? addWater(state, 1) : state.waterCan,
      friendQuiz: { date: today, plotIds: [...plotIds, state.visitState.plotId] },
      // Pip brings a missed question back another day, whoever asked it.
      bot: { ...state.bot, missed: correct ? missed : [...missed, questionId] },
    });
    play(correct ? 'good' : 'bad');
    return { ok: true };
  },

  waterVisitedGarden: () => {
    const state = get();
    if (!state.visitState) return { ok: false, reason: 'Not visiting a plot.' };
    const today = getLocalDateKey();

    if (state.lastStudyActionDate !== today) {
      return {
        ok: false,
        reason: 'Complete at least 1 Quiz or Applied Challenge today to unlock classmate watering!',
      };
    }

    const tracker =
      state.wateredPlotsToday?.date === today
        ? state.wateredPlotsToday
        : { date: today, plotIds: [] };

    if (tracker.plotIds.includes(state.visitState.plotId)) {
      return { ok: false, reason: 'You already watered this classmate plot today!' };
    }

    if (tracker.plotIds.length >= 2) {
      return { ok: false, reason: 'Daily limit reached (max 2 classmate plots per day).' };
    }

    const updated = {
      ...state,
      coins: state.coins + 15,
      wateredPlotsToday: {
        date: today,
        plotIds: [...tracker.plotIds, state.visitState.plotId],
      },
    };
    saveToStorage(updated);
    set(pickPersistedState(updated));
    return { ok: true, coinsEarned: 15, remainingToday: 2 - updated.wateredPlotsToday.plotIds.length };
  },

  exportSaveJson: () => {
    const state = get();
    return JSON.stringify(pickPersistedState(state), null, 2);
  },

  importSaveJson: (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object' || !parsed.moduleProgress) {
        return { ok: false, reason: 'Invalid save JSON format.' };
      }
      const merged = rollOverDay(mergeWithDefaults(parsed));
      saveToStorage(merged);
      set({
        ...merged,
        avatarPos: arrivalSpots(merged),
        activeModal: null,
        visitState: null,
        isDecorating: false,
      });
      return { ok: true };
    } catch {
      return { ok: false, reason: 'Could not parse JSON file.' };
    }
  },

  resetProgress: () => {
    const fresh = rollOverDay(createInitialPersistentState());
    saveToStorage(fresh);
    set({
      ...fresh,
      activeZone: 'indoor',
      avatarPos: arrivalSpots(fresh),
      activeModal: 'character',
      isDecorating: false,
      trophyToastQueue: [],
      visitState: null,
    });
  },
  };
});
