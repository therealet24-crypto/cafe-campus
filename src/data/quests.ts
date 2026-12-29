import { CoverSticker, QuestItem, StampMilestone } from '../types/campus';

export const DAILY_QUESTS: QuestItem[] = [
  {
    id: 'q-barista-shift',
    title: 'Complete 1 Barista Mama Shift',
    description: 'Craft any CBTL drink or cake for a student regular.',
    target: 1,
    rewardBeans: 40,
    actionType: 'barista-shift',
  },
  {
    id: 'q-check-seats',
    title: 'Check Seat Availability Before Visiting',
    description: 'Inspect live seat occupancy in Grab a Seat.',
    target: 1,
    rewardBeans: 25,
    actionType: 'check-seats',
  },
  {
    id: 'q-music-vote',
    title: 'Vote on In-Store Playlist',
    description: 'Cast a vibe vote on the Campus Jukebox.',
    target: 1,
    rewardBeans: 25,
    actionType: 'music-vote',
  },
  {
    id: 'q-outlet-stamp',
    title: 'Collect an Outlet Passport Stamp',
    description: 'Scan a table QR at any of the 4 themed outlets.',
    target: 1,
    rewardBeans: 60,
    actionType: 'outlet-stamp',
  },
];

export const STAMP_MILESTONES: StampMilestone[] = [
  {
    stampCount: 1,
    outletId: 'forum',
    rewardTitle: '15% Off Character Drink + Character Squishy',
    rewardDetail: 'Unlocks your first outlet plushie & character drink discount.',
    bonusBeans: 100,
    squishyUnlocked: 'squishy-latte',
  },
  {
    stampCount: 2,
    outletId: 'le-quest',
    rewardTitle: '+300 Beans + Character Squishy',
    rewardDetail: 'Instant Bean boost plus your second collectible plushie.',
    bonusBeans: 300,
    squishyUnlocked: 'squishy-brownie',
  },
  {
    stampCount: 3,
    outletId: 'downtown-east',
    rewardTitle: '+500 Beans + Character Squishy',
    rewardDetail: 'Big Bean drop & third outlet Squishy.',
    bonusBeans: 500,
    squishyUnlocked: 'squishy-frappe',
  },
  {
    stampCount: 4,
    outletId: 'amk-hub',
    rewardTitle: '3-Month Free Espresso Elite + Golden Bean Squishy',
    rewardDetail: 'Completes the 4-Outlet Rally! Unlocks Golden Bean Squishy.',
    bonusBeans: 750,
    squishyUnlocked: 'squishy-golden-bean',
  },
];

export const COVER_STICKERS: CoverSticker[] = [
  {
    id: 'sticker-forum',
    label: 'Forum Focus Star',
    outletId: 'forum',
    assetKey: 'sticker-forum',
  },
  {
    id: 'sticker-le-quest',
    label: 'Cozy Brownie Seal',
    outletId: 'le-quest',
    assetKey: 'sticker-le-quest',
  },
  {
    id: 'sticker-downtown-east',
    label: 'Flow-State Swirl',
    outletId: 'downtown-east',
    assetKey: 'sticker-downtown-east',
  },
  {
    id: 'sticker-amk-hub',
    label: 'AMK Squad Badge',
    outletId: 'amk-hub',
    assetKey: 'sticker-amk-hub',
  },
];
