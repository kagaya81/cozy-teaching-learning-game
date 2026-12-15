import { CATALOG_BY_ID } from './catalog.js';
import { MODULES } from './modules/index.js';

export const TROPHY_TIERS = {
  bronze: {
    id: 'bronze',
    label: 'Bronze',
    color: '#CD7F32',
    gradient: 'from-amber-700 via-amber-600 to-orange-800',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  silver: {
    id: 'silver',
    label: 'Silver',
    color: '#94A3B8',
    gradient: 'from-slate-300 via-slate-400 to-slate-600',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  gold: {
    id: 'gold',
    label: 'Gold',
    color: '#EAB308',
    gradient: 'from-yellow-300 via-amber-400 to-yellow-600',
    badgeBg: 'bg-yellow-100 text-yellow-900 border-yellow-400',
  },
  platinum: {
    id: 'platinum',
    label: 'Platinum',
    color: '#38BDF8',
    gradient: 'from-sky-300 via-indigo-300 to-cyan-500',
    badgeBg: 'bg-sky-100 text-sky-900 border-sky-400',
  },
};

const GOLD_DESCRIPTIONS = {
  E225: {
    title: 'E225 Master: High-Voltage Hero',
    description: 'Complete all study cards, quiz, and applied challenge in E225 Building Electrical Systems.',
  },
  E226: {
    title: 'E226 Master: Smart Ops Specialist',
    description: 'Complete all study cards, quiz, and applied challenge in E226 Smart Facilities Management.',
  },
  E227: {
    title: 'E227 Master: IDD Integrator',
    description: 'Complete all study cards, quiz, and applied challenge in E227 Technologies for IDD.',
  },
  E229: {
    title: 'E229 Master: Services Modeller',
    description: 'Complete all study cards, quiz, and applied challenge in E229 Design & Modelling for Building Services.',
  },
  E301: {
    title: 'E301 Master: Intelligent Controls Architect',
    description: 'Complete all study cards, quiz, and applied challenge in E301 Intelligent Systems for Building.',
  },
  E315: {
    title: 'E315 Master: Sustainability Champion',
    description: 'Complete all study cards, quiz, and applied challenge in E315 Energy Management & Sustainability.',
  },
  E382: {
    title: 'E382 Master: Climate & Airflow Pro',
    description: 'Complete all study cards, quiz, and applied challenge in E382 Building ACMV.',
  },
  E384: {
    title: 'E384 Master: Green Building Pioneer',
    description: 'Complete all study cards, quiz, and applied challenge in E384 Green Building Technology & Design.',
  },
  E388: {
    title: 'E388 Master: BIM Coordinator',
    description: 'Complete all study cards, quiz, and applied challenge in E388 Building Information Modelling.',
  },
};

export const TROPHIES = [
  // ============================================================================
  // BRONZE TROPHIES (5)
  // ============================================================================
  {
    id: 'bronze_first_steps',
    tier: 'bronze',
    title: 'First Steps on Site',
    description: 'Complete your very first module quiz or applied challenge.',
    coinReward: 25,
    unlockFurnitureId: null,
    conditionType: 'first_quiz_or_challenge',
    targetValue: 1,
  },
  {
    id: 'bronze_bookworm',
    tier: 'bronze',
    title: 'Bookworm',
    description: 'Read at least 1 content card from 5 different module books.',
    coinReward: 25,
    unlockFurnitureId: null,
    conditionType: 'books_read_distinct',
    targetValue: 5,
  },
  {
    id: 'bronze_green_thumb',
    tier: 'bronze',
    title: 'Green Thumb',
    description: 'Plant or place 3 garden trees, flowers, or eco-tech units outdoors.',
    coinReward: 25,
    unlockFurnitureId: null,
    conditionType: 'garden_items_planted',
    targetValue: 3,
  },
  {
    id: 'bronze_consistent_learner',
    tier: 'bronze',
    title: 'Consistent Learner',
    description: 'Reach a 3-day daily sign-in streak.',
    coinReward: 25,
    unlockFurnitureId: null,
    conditionType: 'login_streak',
    targetValue: 3,
  },
  {
    id: 'bronze_style_check',
    tier: 'bronze',
    title: 'Style Check',
    description: 'Equip your first purchased outfit, hat, glasses, bag, or prop.',
    coinReward: 25,
    unlockFurnitureId: null,
    conditionType: 'purchased_outfit_equipped',
    targetValue: 1,
  },

  // ============================================================================
  // SILVER TROPHIES (4)
  // ============================================================================
  {
    id: 'silver_ace_engineer',
    tier: 'silver',
    title: 'Ace Engineer',
    description: 'Score 100% on any module quiz.',
    coinReward: 60,
    unlockFurnitureId: null,
    conditionType: 'perfect_quiz',
    targetValue: 1,
  },
  {
    id: 'silver_problem_solver',
    tier: 'silver',
    title: 'Problem Solver',
    description: 'Complete applied challenges across any 3 modules.',
    coinReward: 60,
    unlockFurnitureId: null,
    conditionType: 'challenges_completed',
    targetValue: 3,
  },
  {
    id: 'silver_weekly_regular',
    tier: 'silver',
    title: 'Weekly Regular',
    description: 'Reach a 7-day daily sign-in streak.',
    coinReward: 60,
    unlockFurnitureId: null,
    conditionType: 'login_streak',
    targetValue: 7,
  },
  {
    id: 'silver_interior_designer',
    tier: 'silver',
    title: 'Interior Designer',
    description: 'Expand either your cottage room or outdoor garden.',
    coinReward: 60,
    unlockFurnitureId: null,
    conditionType: 'plot_expanded',
    targetValue: 1,
  },

  // ============================================================================
  // GOLD TROPHIES (1 per Module — 9 Total)
  // ============================================================================
  ...MODULES.map((mod) => ({
    id: mod.masteryTrophyId,
    tier: 'gold',
    title: GOLD_DESCRIPTIONS[mod.code].title,
    description: GOLD_DESCRIPTIONS[mod.code].description,
    coinReward: 150,
    unlockFurnitureId: mod.masteryItemId,
    conditionType: 'module_mastery',
    targetValue: mod.code,
  })),

  // ============================================================================
  // PLATINUM TROPHY (1 Ultimate)
  // ============================================================================
  {
    id: 'platinum_master',
    tier: 'platinum',
    title: 'Master of the Built Environment',
    description: 'Earn every Bronze, Silver, and all 9 Module Gold Trophies.',
    coinReward: 500,
    unlockFurnitureId: 'trophy_item_platinum',
    conditionType: 'all_other_trophies',
    targetValue: 18,
  },
];

export const TROPHIES_BY_ID = Object.fromEntries(TROPHIES.map((t) => [t.id, t]));

export function getTrophyProgress(trophy, state) {
  const progressMap = state.moduleProgress || {};
  const unlockedMap = state.unlockedTrophies || {};

  if (unlockedMap[trophy.id]) {
    const numericTarget = typeof trophy.targetValue === 'number' ? trophy.targetValue : 1;
    return { current: numericTarget, target: numericTarget, completed: true };
  }

  switch (trophy.conditionType) {
    case 'first_quiz_or_challenge': {
      const done = Object.values(progressMap).some(
        (m) => m.quizCompleted || m.challengeCompleted
      );
      return { current: done ? 1 : 0, target: 1, completed: done };
    }
    case 'books_read_distinct': {
      const count = Object.values(progressMap).filter(
        (m) => (m.readCards?.length || 0) >= 1
      ).length;
      return {
        current: Math.min(count, trophy.targetValue),
        target: trophy.targetValue,
        completed: count >= trophy.targetValue,
      };
    }
    case 'garden_items_planted': {
      const gardenPlaced = state.placedItems?.garden || [];
      const count = gardenPlaced.filter(
        (p) => CATALOG_BY_ID[p.itemId]?.layer !== 'floor'
      ).length;
      return {
        current: Math.min(count, trophy.targetValue),
        target: trophy.targetValue,
        completed: count >= trophy.targetValue,
      };
    }
    case 'login_streak': {
      const streak = Math.max(state.loginStreak || 0, state.maxLoginStreak || 0);
      return {
        current: Math.min(streak, trophy.targetValue),
        target: trophy.targetValue,
        completed: streak >= trophy.targetValue,
      };
    }
    case 'purchased_outfit_equipped': {
      const equipped = state.avatar?.equipped || {};
      const hasPurchased = Object.values(equipped).some((itemId) => {
        if (!itemId) return false;
        const item = CATALOG_BY_ID[itemId];
        return Boolean(item && !item.starter);
      });
      return { current: hasPurchased ? 1 : 0, target: 1, completed: hasPurchased };
    }
    case 'perfect_quiz': {
      const hasPerfect = Object.values(progressMap).some((m) => (m.bestQuizScore || 0) >= 100);
      return { current: hasPerfect ? 1 : 0, target: 1, completed: hasPerfect };
    }
    case 'challenges_completed': {
      const count = Object.values(progressMap).filter((m) => m.challengeCompleted).length;
      return {
        current: Math.min(count, trophy.targetValue),
        target: trophy.targetValue,
        completed: count >= trophy.targetValue,
      };
    }
    case 'plot_expanded': {
      const tier = state.plotTier || {};
      const expanded = (tier.cottageSize || 6) > 6 || (tier.gardenSize || 12) > 12;
      return { current: expanded ? 1 : 0, target: 1, completed: expanded };
    }
    case 'module_mastery': {
      const mod = MODULES.find((m) => m.code === trophy.targetValue);
      const mp = progressMap[trophy.targetValue] || {};
      if (!mod) return { current: 0, target: 4, completed: false };
      const totalCards = mod.contentCards.length;
      const cardsDone = Math.min(mp.readCards?.length || 0, totalCards);
      const quizDone = mp.quizCompleted ? 1 : 0;
      const challengeDone = mp.challengeCompleted ? 1 : 0;
      const totalSteps = totalCards + 2;
      const current = cardsDone + quizDone + challengeDone;
      return { current, target: totalSteps, completed: current >= totalSteps };
    }
    case 'all_other_trophies': {
      const nonPlatinum = TROPHIES.filter((t) => t.tier !== 'platinum');
      const count = nonPlatinum.filter((t) => Boolean(unlockedMap[t.id])).length;
      return {
        current: count,
        target: nonPlatinum.length,
        completed: count >= nonPlatinum.length,
      };
    }
    default:
      return { current: 0, target: 1, completed: false };
  }
}
