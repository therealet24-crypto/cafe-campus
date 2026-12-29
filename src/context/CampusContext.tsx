import React, { createContext, useContext, useEffect, useState } from 'react';
import { CBTL_MENU_ITEMS } from '../data/menuItems';
import { DAILY_QUESTS, STAMP_MILESTONES } from '../data/quests';
import { OUTLETS } from '../data/outlets';
import { CampusState, MascotId, OutletId, StationGrade } from '../types/campus';
import {
  advanceStreak,
  evaluateShiftScore,
  incrementSkuMastery,
  ShiftScoreResult,
} from '../utils/gameScoring';

const STORAGE_KEY = 'cbtl_cafe_campus_state_v1';

const createInitialState = (): CampusState => ({
  beans: 180,
  dayNumber: 1,
  streakDays: 2,
  completedShiftToday: false,
  shiftsPlayedToday: 0,
  gamePointsToday: 0,
  freeDrinkTokens: 0,
  assignedMascot: 'locked-in-latte',
  hasCompletedQuiz: false,
  isEduVerified: false,
  isEspressoElite: false,
  studySquadFriends: ['Amir'],
  selectedOutletId: 'forum',
  stamps: {
    forum: false,
    'le-quest': false,
    'downtown-east': false,
    'amk-hub': false,
  },
  socialSharedOutlets: {
    forum: false,
    'le-quest': false,
    'downtown-east': false,
    'amk-hub': false,
  },
  unlockedStickers: [],
  unlockedSquishies: [],
  goldenBeanClaimedCount: 99,
  questProgress: {
    'q-barista-shift': 0,
    'q-check-seats': 0,
    'q-music-vote': 0,
    'q-outlet-stamp': 0,
  },
  questClaimed: {},
  skuMastery: {
    'original-mocha-ib': 8, // Pre-seeded close to 10/10 so reviewer can test 10-craft unlock fast!
    'chicago-cheesecake': 4,
  },
  masteryVouchers: [],
  musicVotes: {
    forum: 'Lo-Fi Study Beats',
    'le-quest': 'Indie Acoustic',
    'downtown-east': 'Jazz Hop',
    'amk-hub': 'K-Pop Chill',
  },
});

interface ShiftCompletionPayload {
  itemId: string;
  stationGrades: StationGrade[];
}

interface ShiftCompletionOutcome {
  score: ShiftScoreResult;
  unlockedMasteryVoucher: boolean;
  unlockedFreeDrinkFromStreak: boolean;
  newMasteryCount: number;
}

interface CampusContextValue {
  state: CampusState;
  completeBaristaShift: (payload: ShiftCompletionPayload) => ShiftCompletionOutcome;
  claimQuest: (questId: string) => number;
  slamOutletStamp: (outletId: OutletId) => {
    alreadyStamped: boolean;
    milestoneTitle?: string;
    bonusBeans: number;
  };
  claimSocialShareBonus: (outletId: OutletId) => boolean;
  redeemMasteryVoucher: (voucherId: string) => void;
  recordSeatCheck: () => void;
  voteMusic: (outletId: OutletId, genre: string) => void;
  toggleSquadFriend: (name: string) => void;
  toggleEduVerified: () => void;
  toggleEspressoElite: () => void;
  setAssignedMascot: (mascotId: MascotId) => void;
  setSelectedOutlet: (outletId: OutletId) => void;
  simulateNextDay: () => void;
  boostItemMasteryDemo: (itemId: string) => void;
  resetDemoState: () => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CampusState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...createInitialState(), ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return createInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const completeBaristaShift = ({
    itemId,
    stationGrades,
  }: ShiftCompletionPayload): ShiftCompletionOutcome => {
    const item = CBTL_MENU_ITEMS.find((i) => i.id === itemId) ?? CBTL_MENU_ITEMS[0];
    const score = evaluateShiftScore(
      stationGrades,
      item.basePoints,
      state.shiftsPlayedToday,
      state.gamePointsToday
    );
    const { nextStreak, unlockedFreeDrink } = advanceStreak(
      state.streakDays,
      state.completedShiftToday
    );
    const currentMastery = state.skuMastery[item.id] ?? 0;
    const { nextCount, unlockedVoucher } = incrementSkuMastery(currentMastery);

    setState((prev) => {
      const nextVouchers = [...prev.masteryVouchers];
      if (unlockedVoucher) {
        nextVouchers.unshift({
          id: `voucher-${item.id}-${Date.now()}`,
          itemId: item.id,
          itemName: item.name,
          rewardTitle: item.masteryRewardTitle,
          unlockedAt: `Day ${prev.dayNumber}`,
          redeemed: false,
        });
      }

      return {
        ...prev,
        beans: prev.beans + score.awardedBeans,
        shiftsPlayedToday: prev.shiftsPlayedToday + 1,
        gamePointsToday: prev.gamePointsToday + score.awardedBeans,
        completedShiftToday: true,
        streakDays: nextStreak,
        freeDrinkTokens: prev.freeDrinkTokens + (unlockedFreeDrink ? 1 : 0),
        skuMastery: {
          ...prev.skuMastery,
          [item.id]: nextCount,
        },
        masteryVouchers: nextVouchers,
        questProgress: {
          ...prev.questProgress,
          'q-barista-shift': (prev.questProgress['q-barista-shift'] ?? 0) + 1,
        },
      };
    });

    return {
      score,
      unlockedMasteryVoucher: unlockedVoucher,
      unlockedFreeDrinkFromStreak: unlockedFreeDrink,
      newMasteryCount: nextCount,
    };
  };

  const claimQuest = (questId: string): number => {
    const quest = DAILY_QUESTS.find((q) => q.id === questId);
    if (!quest) return 0;
    const progress = state.questProgress[questId] ?? 0;
    if (progress < quest.target || state.questClaimed[questId]) return 0;

    setState((prev) => ({
      ...prev,
      beans: prev.beans + quest.rewardBeans,
      questClaimed: { ...prev.questClaimed, [questId]: true },
    }));
    return quest.rewardBeans;
  };

  const slamOutletStamp = (outletId: OutletId) => {
    if (state.stamps[outletId]) {
      return { alreadyStamped: true, bonusBeans: 0 };
    }

    const currentStampTotal = Object.values(state.stamps).filter(Boolean).length;
    const nextStampTotal = currentStampTotal + 1;
    const milestone = STAMP_MILESTONES.find((m) => m.stampCount === nextStampTotal);
    const outlet = OUTLETS.find((o) => o.id === outletId);

    setState((prev) => {
      const nextSquishies = [...prev.unlockedSquishies];
      if (outlet && !nextSquishies.includes(outlet.squishyAssetKey)) {
        nextSquishies.push(outlet.squishyAssetKey);
      }
      if (milestone?.squishyUnlocked && !nextSquishies.includes(milestone.squishyUnlocked)) {
        nextSquishies.push(milestone.squishyUnlocked);
      }

      const isFourthStamp = nextStampTotal >= 4;
      const stickerId = `sticker-${outletId}`;
      const nextStickers = prev.unlockedStickers.includes(stickerId)
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, stickerId];

      return {
        ...prev,
        stamps: { ...prev.stamps, [outletId]: true },
        unlockedStickers: nextStickers,
        beans: prev.beans + (milestone?.bonusBeans ?? 50),
        unlockedSquishies: nextSquishies,
        isEspressoElite: prev.isEspressoElite || isFourthStamp,
        goldenBeanClaimedCount: isFourthStamp ? 100 : prev.goldenBeanClaimedCount,
        questProgress: {
          ...prev.questProgress,
          'q-outlet-stamp': (prev.questProgress['q-outlet-stamp'] ?? 0) + 1,
        },
      };
    });

    return {
      alreadyStamped: false,
      milestoneTitle: milestone?.rewardTitle,
      bonusBeans: milestone?.bonusBeans ?? 50,
    };
  };

  const claimSocialShareBonus = (outletId: OutletId): boolean => {
    if (!state.stamps[outletId] || state.socialSharedOutlets[outletId]) {
      return false;
    }
    const stickerId = `sticker-${outletId}`;
    setState((prev) => ({
      ...prev,
      beans: prev.beans + 100,
      socialSharedOutlets: { ...prev.socialSharedOutlets, [outletId]: true },
      unlockedStickers: prev.unlockedStickers.includes(stickerId)
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, stickerId],
    }));
    return true;
  };

  const redeemMasteryVoucher = (voucherId: string) => {
    setState((prev) => ({
      ...prev,
      masteryVouchers: prev.masteryVouchers.map((v) =>
        v.id === voucherId ? { ...v, redeemed: true } : v
      ),
    }));
  };

  const recordSeatCheck = () => {
    setState((prev) => ({
      ...prev,
      questProgress: {
        ...prev.questProgress,
        'q-check-seats': Math.max(1, prev.questProgress['q-check-seats'] ?? 0),
      },
    }));
  };

  const voteMusic = (outletId: OutletId, genre: string) => {
    setState((prev) => ({
      ...prev,
      musicVotes: { ...prev.musicVotes, [outletId]: genre },
      questProgress: {
        ...prev.questProgress,
        'q-music-vote': Math.max(1, prev.questProgress['q-music-vote'] ?? 0),
      },
    }));
  };

  const toggleSquadFriend = (name: string) => {
    setState((prev) => {
      const exists = prev.studySquadFriends.includes(name);
      return {
        ...prev,
        studySquadFriends: exists
          ? prev.studySquadFriends.filter((f) => f !== name)
          : [...prev.studySquadFriends, name],
      };
    });
  };

  const toggleEduVerified = () => {
    setState((prev) => ({ ...prev, isEduVerified: !prev.isEduVerified }));
  };

  const toggleEspressoElite = () => {
    setState((prev) => ({ ...prev, isEspressoElite: !prev.isEspressoElite }));
  };

  const setAssignedMascot = (mascotId: MascotId) => {
    setState((prev) => ({
      ...prev,
      assignedMascot: mascotId,
      hasCompletedQuiz: true,
    }));
  };

  const setSelectedOutlet = (outletId: OutletId) => {
    setState((prev) => ({ ...prev, selectedOutletId: outletId }));
  };

  const simulateNextDay = () => {
    setState((prev) => ({
      ...prev,
      dayNumber: prev.dayNumber + 1,
      completedShiftToday: false,
      shiftsPlayedToday: 0,
      gamePointsToday: 0,
      questProgress: {
        'q-barista-shift': 0,
        'q-check-seats': 0,
        'q-music-vote': 0,
        'q-outlet-stamp': 0,
      },
      questClaimed: {},
    }));
  };

  const boostItemMasteryDemo = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      skuMastery: {
        ...prev.skuMastery,
        [itemId]: Math.min(9, (prev.skuMastery[itemId] ?? 0) + 5),
      },
    }));
  };

  const resetDemoState = () => {
    const fresh = createInitialState();
    setState(fresh);
  };

  return (
    <CampusContext.Provider
      value={{
        state,
        completeBaristaShift,
        claimQuest,
        slamOutletStamp,
        claimSocialShareBonus,
        redeemMasteryVoucher,
        recordSeatCheck,
        voteMusic,
        toggleSquadFriend,
        toggleEduVerified,
        toggleEspressoElite,
        setAssignedMascot,
        setSelectedOutlet,
        simulateNextDay,
        boostItemMasteryDemo,
        resetDemoState,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
};

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used within CampusProvider');
  return ctx;
}
