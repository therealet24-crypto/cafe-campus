import { StationGrade } from '../types/campus';

export const DAILY_SHIFT_LIMIT = 3;
export const DAILY_GAME_POINTS_CAP = 150;
export const MASTERY_TARGET_COUNT = 10;
export const STUDY_SQUAD_THRESHOLD = 3;
export const ESPRESSO_ELITE_REGULAR_PRICE = 6.99;
export const ESPRESSO_ELITE_EDU_PRICE = 3.99;

export interface ShiftScoreResult {
  overallGrade: StationGrade;
  stars: 1 | 2 | 3;
  isMasterpiece: boolean;
  rawPoints: number;
  awardedBeans: number;
  isJustForFun: boolean;
  multiplier: number;
}

/**
 * Evaluates station grades (Miss / Good / Perfect) into a forgiving overall result.
 * Never hard-fails: even all Misses yields 1 star & base practice credit.
 */
export function evaluateShiftScore(
  stationGrades: StationGrade[],
  basePoints: number,
  shiftsPlayedToday: number,
  gamePointsToday: number
): ShiftScoreResult {
  const perfectCount = stationGrades.filter((g) => g === 'Perfect').length;
  const goodOrPerfectCount = stationGrades.filter((g) => g !== 'Miss').length;
  const total = Math.max(1, stationGrades.length);

  let overallGrade: StationGrade = 'Good';
  let stars: 1 | 2 | 3 = 2;

  if (perfectCount >= Math.ceil(total * 0.65) && goodOrPerfectCount === total) {
    overallGrade = 'Perfect';
    stars = 3;
  } else if (goodOrPerfectCount < Math.ceil(total * 0.5)) {
    overallGrade = 'Miss';
    stars = 1;
  }

  const isMasterpiece = stars === 3;
  const multiplier = isMasterpiece ? 1.5 : stars === 2 ? 1.0 : 0.6;
  const rawPoints = Math.round(basePoints * multiplier);

  const isJustForFun =
    shiftsPlayedToday >= DAILY_SHIFT_LIMIT || gamePointsToday >= DAILY_GAME_POINTS_CAP;

  const remainingCap = Math.max(0, DAILY_GAME_POINTS_CAP - gamePointsToday);
  const awardedBeans = isJustForFun ? 0 : Math.min(rawPoints, remainingCap);

  return {
    overallGrade,
    stars,
    isMasterpiece,
    rawPoints,
    awardedBeans,
    isJustForFun,
    multiplier,
  };
}

/**
 * Computes next 7-day punch card state when completing an order on the current day.
 */
export function advanceStreak(
  currentStreak: number,
  completedShiftToday: boolean
): { nextStreak: number; unlockedFreeDrink: boolean } {
  if (completedShiftToday) {
    return { nextStreak: currentStreak, unlockedFreeDrink: false };
  }
  const next = currentStreak + 1;
  if (next >= 7) {
    return { nextStreak: 7, unlockedFreeDrink: true };
  }
  return { nextStreak: next, unlockedFreeDrink: false };
}

/**
 * Increments a CBTL SKU's 10-craft Mastery count and checks if 10/10 was just reached.
 */
export function incrementSkuMastery(currentCount: number): {
  nextCount: number;
  unlockedVoucher: boolean;
} {
  const nextCount = currentCount + 1;
  const unlockedVoucher = currentCount < MASTERY_TARGET_COUNT && nextCount >= MASTERY_TARGET_COUNT;
  return { nextCount, unlockedVoucher };
}

export function getStudySquadDiscount(friendCount: number): number {
  return friendCount >= STUDY_SQUAD_THRESHOLD ? 15 : 0;
}

export function getEspressoElitePrice(isEduVerified: boolean): number {
  return isEduVerified ? ESPRESSO_ELITE_EDU_PRICE : ESPRESSO_ELITE_REGULAR_PRICE;
}
