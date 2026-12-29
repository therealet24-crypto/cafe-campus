export type OutletId = 'forum' | 'le-quest' | 'downtown-east' | 'amk-hub';

export type CompassRegion = 'North' | 'West' | 'East' | 'Central';

export type MascotId =
  | 'locked-in-latte'
  | 'burnt-out-brownie'
  | 'flow-state-frappe'
  | 'care-free-croissant';

export type CustomerId = 'stella' | 'yuki' | 'amir' | 'priya';

export type ItemCategory = 'hot-drink' | 'ice-blended' | 'cake-pastry';

export type LatteArtPattern = 'heart' | 'tulip' | 'rosetta' | 'drizzle';

export type StationGrade = 'Miss' | 'Good' | 'Perfect';

export interface OutletInfo {
  id: OutletId;
  name: string;
  mall: string;
  region: CompassRegion;
  areaName: string;
  mapPos: { x: number; y: number };
  stickerAssetKey: string;
  stickerLabel: string;
  stickerTilt: number;
  washiColor: string;
  journalNote: string;
  mascotId: MascotId;
  mascotName: string;
  vibeTag: 'Focus & Productivity' | 'Relax & Recharge' | 'Creativity & Inspiration' | 'Social & Connection';
  zoneLabel: 'Deep Focus Zone' | 'Cozy Recharge Zone' | 'Creator Lounge' | 'Social Hub';
  totalSeats: number;
  occupiedSeats: number;
  powerSockets: string;
  perkDescription: string;
  accentColor: string;
  squishyName: string;
  squishyAssetKey: string;
  currentTrack: string;
}

export interface CBTLMenuItem {
  id: string;
  name: string;
  category: ItemCategory;
  priceSGD: number;
  description: string;
  assetKey: string;
  basePoints: number;
  artPattern: LatteArtPattern;
  garnishLabel: string;
  isStudentFavourite?: boolean;
  masteryRewardTitle: string;
  masteryRewardDetail: string;
}

export interface CustomerProfile {
  id: CustomerId;
  name: string;
  schoolTag: string;
  assetKey: string;
  favoriteCategory: ItemCategory;
  quoteOrdering: string;
  quoteMasterpiece: string;
  quoteGood: string;
}

export interface QuestItem {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardBeans: number;
  actionType: 'barista-shift' | 'check-seats' | 'order-fav' | 'music-vote' | 'outlet-stamp';
}

export interface StampMilestone {
  stampCount: number;
  outletId: OutletId;
  rewardTitle: string;
  rewardDetail: string;
  bonusBeans: number;
  squishyUnlocked?: string;
}

export interface CoverSticker {
  id: string;
  label: string;
  outletId: OutletId;
  assetKey: string;
}

export interface MasteryVoucher {
  id: string;
  itemId: string;
  itemName: string;
  rewardTitle: string;
  unlockedAt: string;
  redeemed: boolean;
}

export interface CampusState {
  beans: number;
  dayNumber: number;
  streakDays: number;
  completedShiftToday: boolean;
  shiftsPlayedToday: number;
  gamePointsToday: number;
  freeDrinkTokens: number;
  assignedMascot: MascotId;
  hasCompletedQuiz: boolean;
  isEduVerified: boolean;
  isEspressoElite: boolean;
  studySquadFriends: string[];
  selectedOutletId: OutletId;
  stamps: Record<OutletId, boolean>;
  socialSharedOutlets: Record<OutletId, boolean>;
  unlockedStickers: string[];
  unlockedSquishies: string[];
  goldenBeanClaimedCount: number;
  questProgress: Record<string, number>;
  questClaimed: Record<string, boolean>;
  skuMastery: Record<string, number>;
  masteryVouchers: MasteryVoucher[];
  musicVotes: Record<OutletId, string>;
}
