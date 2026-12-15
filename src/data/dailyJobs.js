import { CATALOG_BY_ID } from './catalog.js';
import { MODULES } from './modules/index.js';

/* Living-garden and daily-loop tuning. Everything that affects balance is here. */
export const WATER_MAX = 5;
export const WATER_DAILY_MIN = 2;
export const GROWTH_MAX = 3;
export const GROWTH_COINS = { step: 5, bloom: 30, tend: 5 };
export const BOT_DAILY_QUESTIONS = 3;
export const BOT_COINS = 15;
export const FRIEND_COINS = 15;
export const FRIEND_DAILY_QUESTIONS = 2; // one per friend, two friends a day
export const JOB_COINS = 20;
export const JOB_BONUS = 40;

export const GROWING_ITEMS = new Set([
  'garden_sapling',
  'garden_frangipani',
  'garden_flowerbed',
  'garden_rain_bioswale',
  'garden_bamboo',
  'special_mystery_planter',
]);

// Plants saved before growth existed have no `growth` field: they count as fully grown.
export const growthOf = (placed) =>
  Number.isFinite(placed?.growth) ? Math.min(GROWTH_MAX, Math.max(0, placed.growth)) : GROWTH_MAX;

export const JOB_TEXT = {
  read: 'Read new notes',
  quiz: 'Pass a quiz',
  challenge: 'Solve a challenge',
  bot: 'Answer Pip’s question',
  water: 'Water a garden plant',
  decorate: 'Place something at home',
};

export function createDailyJobs(state, dateKey) {
  const progress = state.moduleProgress || {};
  const hasUnreadCard = MODULES.some(
    (m) => (progress[m.code]?.readCards?.length || 0) < m.contentCards.length
  );
  const dayNumber = Number(dateKey.slice(-2));
  const study = ['read', 'quiz', 'challenge'][dayNumber % 3];
  const hasPlant = (state.placedItems?.garden || []).some((p) => GROWING_ITEMS.has(p.itemId));
  return {
    date: dateKey,
    jobs: [
      { type: study === 'read' && !hasUnreadCard ? 'quiz' : study, done: false },
      { type: 'bot', done: false },
      { type: hasPlant ? 'water' : 'decorate', done: false },
    ],
  };
}

/* Pip's questions: every multiple-choice quiz question, drawn from the module data. */
export const BOT_QUESTIONS = MODULES.flatMap((m) =>
  m.quizzes
    .filter((q) => Array.isArray(q.options) && Number.isInteger(q.correctIndex))
    .map((q) => ({ ...q, moduleCode: m.code, moduleTitle: m.title, color: m.spineColor }))
);

// Missed questions come back first, then modules the student has opened, then anything else.
export function pickBotQuestion(state) {
  const { missed = [], askedToday = [] } = state.bot || {};
  const fresh = BOT_QUESTIONS.filter((q) => !askedToday.includes(q.id));
  const review = fresh.filter((q) => missed.includes(q.id));
  const studied = fresh.filter((q) => {
    const mp = state.moduleProgress?.[q.moduleCode];
    return (mp?.readCards?.length || 0) > 0 || (mp?.quizAttempts || 0) > 0;
  });
  const pool = review.length ? review : studied.length ? studied : fresh;
  const q = pool[Math.floor(Math.random() * pool.length)];
  return q ? { ...q, isReview: review.length > 0 } : null;
}

export const isPlant = (itemId) => GROWING_ITEMS.has(itemId) && Boolean(CATALOG_BY_ID[itemId]);

// A friend asks about a book they have mastered, or any book if they have none yet.
export function pickFriendQuestion(friend) {
  const mastered = BOT_QUESTIONS.filter((q) => friend.unlockedTrophies?.includes(`gold_${q.moduleCode.toLowerCase()}`));
  const pool = mastered.length ? mastered : BOT_QUESTIONS;
  return pool[Math.floor(Math.random() * pool.length)];
}
