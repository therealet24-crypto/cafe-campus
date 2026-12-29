import { describe, expect, it } from 'vitest';
import {
  advanceStreak,
  DAILY_GAME_POINTS_CAP,
  DAILY_SHIFT_LIMIT,
  evaluateShiftScore,
  getEspressoElitePrice,
  getStudySquadDiscount,
  incrementSkuMastery,
} from '../utils/gameScoring';

describe('Café Campus Scoring, Mastery & Utility Rules', () => {
  it('awards 1.5x Masterpiece multiplier on 3-star serves (20 * 1.5 = 30)', () => {
    const res = evaluateShiftScore(['Perfect', 'Perfect', 'Perfect'], 20, 0, 0);
    expect(res.isMasterpiece).toBe(true);
    expect(res.stars).toBe(3);
    expect(res.multiplier).toBe(1.5);
    expect(res.awardedBeans).toBe(30);
    expect(res.isJustForFun).toBe(false);
  });

  it('never hard-fails even when stations are missed', () => {
    const res = evaluateShiftScore(['Miss', 'Miss', 'Miss'], 20, 0, 0);
    expect(res.stars).toBe(1);
    expect(res.awardedBeans).toBeGreaterThan(0);
  });

  it('enforces 3 shifts/day limit and 150 game points/day cap (Just for Fun mode)', () => {
    const fourthShift = evaluateShiftScore(['Perfect', 'Perfect', 'Perfect'], 25, DAILY_SHIFT_LIMIT, 90);
    expect(fourthShift.isJustForFun).toBe(true);
    expect(fourthShift.awardedBeans).toBe(0);

    const nearCap = evaluateShiftScore(['Perfect', 'Perfect', 'Perfect'], 20, 2, 140);
    expect(nearCap.awardedBeans).toBe(DAILY_GAME_POINTS_CAP - 140);
  });

  it('unlocks Free Item Voucher exactly when reaching 10/10 SKU Mastery', () => {
    const ninth = incrementSkuMastery(8);
    expect(ninth.nextCount).toBe(9);
    expect(ninth.unlockedVoucher).toBe(false);

    const tenth = incrementSkuMastery(9);
    expect(tenth.nextCount).toBe(10);
    expect(tenth.unlockedVoucher).toBe(true);

    const eleventh = incrementSkuMastery(10);
    expect(eleventh.unlockedVoucher).toBe(false);
  });

  it('advances 7-day punch card once per day and unlocks Free Drink on Day 7', () => {
    const sameDay = advanceStreak(3, true);
    expect(sameDay.nextStreak).toBe(3);
    expect(sameDay.unlockedFreeDrink).toBe(false);

    const daySeven = advanceStreak(6, false);
    expect(daySeven.nextStreak).toBe(7);
    expect(daySeven.unlockedFreeDrink).toBe(true);
  });

  it('unlocks 15% Study Squad discount at 3+ friends and $3.99 .edu.sg Espresso Elite', () => {
    expect(getStudySquadDiscount(2)).toBe(0);
    expect(getStudySquadDiscount(3)).toBe(15);
    expect(getEspressoElitePrice(false)).toBe(6.99);
    expect(getEspressoElitePrice(true)).toBe(3.99);
  });
});
