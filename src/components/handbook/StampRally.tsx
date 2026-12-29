import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Compass,
  MapPin,
  QrCode,
  Share2,
  Sparkles,
  Stamp,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { OUTLETS } from '../../data/outlets';
import { STAMP_MILESTONES } from '../../data/quests';
import { CompassRegion, OutletId } from '../../types/campus';
import { CutoutSprite } from '../layout/CutoutSprite';
import { DieCutSticker } from '../layout/DieCutSticker';
import { sfx } from '../../utils/soundEffects';

const REGION_ORDER: CompassRegion[] = ['North', 'West', 'Central', 'East'];

const REGION_BADGE_SHORT: Record<CompassRegion, string> = {
  North: 'N',
  West: 'W',
  Central: 'C',
  East: 'E',
};

// Curved hand-inked Singapore trail segments connecting the 4 regional outlets
const MAP_TRAIL_SEGMENTS: {
  from: OutletId;
  to: OutletId;
  d: string;
}[] = [
  {
    from: 'le-quest',
    to: 'amk-hub',
    d: 'M 92 112 Q 128 72 184 66',
  },
  {
    from: 'amk-hub',
    to: 'downtown-east',
    d: 'M 184 66 Q 238 62 286 94',
  },
  {
    from: 'le-quest',
    to: 'forum',
    d: 'M 92 112 Q 132 146 180 148',
  },
  {
    from: 'forum',
    to: 'downtown-east',
    d: 'M 180 148 Q 242 142 286 94',
  },
  {
    from: 'amk-hub',
    to: 'forum',
    d: 'M 184 66 Q 174 108 180 148',
  },
];

export const StampRally: React.FC = () => {
  const { state, slamOutletStamp, claimSocialShareBonus, setSelectedOutlet } = useCampus();
  const [activeOutletId, setActiveOutletId] = useState<OutletId>(
    state.selectedOutletId || 'forum'
  );
  const [hopCount, setHopCount] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [justPasted, setJustPasted] = useState<OutletId | null>(null);
  const [wigglingSticker, setWigglingSticker] = useState<OutletId | null>(null);
  const [justUnlockedAllFour, setJustUnlockedAllFour] = useState(false);

  const journalRef = useRef<HTMLDivElement>(null);

  const orderedOutlets = REGION_ORDER.map(
    (reg) => OUTLETS.find((o) => o.region === reg) ?? OUTLETS[0]
  );
  const activeOutlet =
    OUTLETS.find((o) => o.id === activeOutletId) ?? orderedOutlets[0];

  const totalStamps = Object.values(state.stamps).filter(Boolean).length;
  const allFourUnlocked = totalStamps >= 4;

  const handleTravelToOutlet = (outletId: OutletId) => {
    if (outletId !== activeOutletId) {
      sfx.playMapHop();
      setActiveOutletId(outletId);
      setSelectedOutlet(outletId);
      setHopCount((c) => c + 1);
    } else {
      sfx.playClick(540, 0.04);
    }
  };

  const handlePasteStickerAtOutlet = (outletId: OutletId) => {
    if (outletId !== activeOutletId) {
      setActiveOutletId(outletId);
      setSelectedOutlet(outletId);
    }

    const prevStamps = Object.values(state.stamps).filter(Boolean).length;
    const res = slamOutletStamp(outletId);
    if (!res.alreadyStamped) {
      sfx.playStickerPaste();
      setJustPasted(outletId);

      const targetOutlet = OUTLETS.find((o) => o.id === outletId);
      if (prevStamps + 1 >= 4) {
        setJustUnlockedAllFour(true);
        setToastMsg(
          `4/4 Stickers Pasted! Golden Bean & 3-Month Espresso Elite Unlocked!`
        );
      } else {
        const bonusPrefix = res.milestoneTitle?.includes('Beans')
          ? ''
          : `+${res.bonusBeans} Beans • `;
        setToastMsg(
          `${targetOutlet?.region ?? 'Outlet'} Sticker Pasted! ${bonusPrefix}${res.milestoneTitle ?? ''}`
        );
      }

      setTimeout(() => setJustPasted(null), 1200);
    }
  };

  const handleStickerWiggle = (outletId: OutletId) => {
    handleTravelToOutlet(outletId);
    if (state.stamps[outletId]) {
      setWigglingSticker(outletId);
      setTimeout(() => setWigglingSticker(null), 450);
    }
  };

  const handleOptionalShare = (outletId: OutletId) => {
    const ok = claimSocialShareBonus(outletId);
    if (ok) {
      sfx.playSuccessChime(true);
      setToastMsg('Journal Page Shared to IG/TikTok! +100 Bonus Beans!');
    }
  };

  // Convert SVG viewBox (360 x 228) coords to percentage for crisp responsive HTML overlays
  const toPctX = (x: number) => `${((x / 360) * 100).toFixed(2)}%`;
  const toPctY = (y: number) => `${((y / 228) * 100).toFixed(2)}%`;

  const isCurrentStamped = state.stamps[activeOutlet.id];
  const isCurrentShared = state.socialSharedOutlets[activeOutlet.id];

  return (
    <div className="space-y-3.5 relative pb-2">
      {/* =====================================================================
          1. HANDMADE TRAVEL JOURNAL HEADER & COMPASS PROGRESS
         ===================================================================== */}
      <div className="journal-paper rounded-[22px] border-[2.5px] border-[#2C1E16] shadow-[0_4px_0_#2C1E16] p-3 relative overflow-hidden">
        {/* Decorative Coffee Cup Stain Ring in Corner */}
        <svg
          className="absolute -right-5 -bottom-6 w-24 h-24 pointer-events-none opacity-[0.13]"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#8B5A2B"
            strokeWidth="5"
            strokeDasharray="68 8 34 6"
          />
          <circle
            cx="52"
            cy="49"
            r="36"
            fill="none"
            stroke="#8B5A2B"
            strokeWidth="1.5"
          />
        </svg>

        <div className="flex items-start justify-between gap-2 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E8D8BE] border border-[#2C1E16]/50 text-[9px] font-extrabold uppercase tracking-wider text-[#4E3524]">
              <Compass className="w-3 h-3 text-[#5B2C6F]" />
              Field Journal • Singapore Trail
            </div>
            <h3 className="font-display font-extrabold text-[15px] text-[#2C1E16] mt-1 leading-tight">
              Café Campus Sticker Passport
            </h3>
            <p className="font-handwriting text-[15px] font-bold text-[#6B5548] leading-tight mt-0.5">
              {allFourUnlocked
                ? 'All 4 Singapore stops explored & stickers pasted! ★'
                : 'Guide your buddy across North, West, Central & East to paste stickers!'}
            </p>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-[#D4AF37] border-2 border-[#2C1E16] text-center shrink-0 shadow-[0_2px_0_#2C1E16] -rotate-2">
            <div className="text-[8px] font-extrabold uppercase text-[#2C1E16]">
              Golden Bean
            </div>
            <div className="font-display font-extrabold text-xs text-[#2C1E16] tabular-nums">
              {state.goldenBeanClaimedCount}/100
            </div>
          </div>
        </div>

        {/* 4-Region Stamp Track Bar (North / West / Central / East) */}
        <div className="grid grid-cols-4 gap-1.5 mt-2.5 relative z-10">
          {orderedOutlets.map((outlet) => {
            const stamped = state.stamps[outlet.id];
            const selected = outlet.id === activeOutlet.id;
            return (
              <button
                key={outlet.id}
                type="button"
                onClick={() => handleTravelToOutlet(outlet.id)}
                className={`py-1.5 px-1 rounded-xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  selected
                    ? 'bg-[#5B2C6F] text-white border-[#2C1E16] shadow-[0_2px_0_#2C1E16] -translate-y-0.5'
                    : stamped
                    ? 'bg-[#F7E8B5] text-[#2C1E16] border-[#2C1E16]'
                    : 'bg-[#FFFDF8]/90 text-[#2C1E16] border-[#2C1E16]/40 border-dashed'
                }`}
              >
                <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-tight">
                  <span>{outlet.region}</span>
                  {stamped && (
                    <span
                      className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border border-[#2C1E16] ${
                        selected ? 'bg-[#D4AF37] text-[#2C1E16]' : 'bg-[#2E7D32] text-white'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <span
                  className={`text-[9px] font-semibold truncate max-w-full px-0.5 ${
                    selected ? 'text-[#F7E8B5]' : 'text-[#6B5548]'
                  }`}
                >
                  {outlet.mall}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-2.5 px-2.5 py-1.5 rounded-xl bg-[#5B2C6F] border-2 border-[#2C1E16] text-white text-[11px] font-bold flex items-center gap-1.5 relative z-10"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="leading-snug">{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* =====================================================================
          2. TAPED-IN HAND-DRAWN SINGAPORE JOURNEY MAP
         ===================================================================== */}
      <div className="journal-paper rounded-[24px] border-[2.5px] border-[#2C1E16] shadow-[0_4px_0_#2C1E16] p-3 pt-4 relative">
        {/* Washi Tape Corners holding the Fold-Out Map into the Journal */}
        <div
          className="washi-tape absolute -top-2 left-5 w-16 h-4 rounded-[3px] border border-[#2C1E16]/25 -rotate-6 z-20 pointer-events-none"
          style={{ backgroundColor: '#E5D4F0' }}
        />
        <div
          className="washi-tape absolute -top-2 right-5 w-16 h-4 rounded-[3px] border border-[#2C1E16]/25 rotate-6 z-20 pointer-events-none"
          style={{ backgroundColor: '#F5DFBB' }}
        />

        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C84B31]" />
            <span className="font-display font-extrabold text-xs text-[#2C1E16]">
              Singapore Island Journey Map
            </span>
          </div>
          <span className="font-handwriting text-sm font-bold text-[#5B2C6F]">
            Tap a region to travel!
          </span>
        </div>

        {/* Fold-Out Illustrated Map Frame */}
        <div className="relative w-full aspect-[360/228] rounded-2xl border-2 border-[#2C1E16] overflow-hidden bg-[#DCEBE5] shadow-inner select-none">
          {/* Illustrated SVG Singapore Island, Sea Ripples, Trails & Compass Rose */}
          <svg
            viewBox="0 0 360 228"
            className="w-full h-full block"
            aria-label="Hand-drawn Singapore café journey map"
          >
            <defs>
              <pattern
                id="mapGrid"
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 36 0 L 0 0 0 36"
                  fill="none"
                  stroke="#2C1E16"
                  strokeOpacity="0.06"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
              </pattern>
            </defs>

            {/* Vintage Sea Wash + Chart Grid */}
            <rect width="360" height="228" fill="#DCEBE5" />
            <rect width="360" height="228" fill="url(#mapGrid)" />

            {/* Subtle Hand-Drawn Sea Wave Lines */}
            <g stroke="#8BB0A6" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.65">
              <path d="M 16 32 Q 24 28 32 32 T 48 32" />
              <path d="M 26 40 Q 34 37 42 40" />
              <path d="M 302 28 Q 310 24 318 28 T 334 28" />
              <path d="M 28 196 Q 38 192 48 196 T 68 196" />
              <path d="M 248 198 Q 258 194 268 198 T 288 198" />
            </g>

            {/* Straits Labels */}
            <text
              x="82"
              y="24"
              fontSize="8.5"
              fontStyle="italic"
              fill="#557A71"
              fontFamily="Georgia, serif"
              opacity="0.85"
            >
              Straits of Johor
            </text>
            <text
              x="116"
              y="214"
              fontSize="9"
              fontStyle="italic"
              fill="#557A71"
              fontFamily="Georgia, serif"
              opacity="0.85"
            >
              Singapore Strait
            </text>

            {/* Soft Coastal Shallow-Water Halo around Mainland Singapore */}
            <path
              d="M 28 148
                 C 24 128, 34 102, 50 84
                 C 64 68, 80 54, 104 46
                 C 128 38, 152 30, 178 34
                 C 202 38, 222 50, 244 58
                 C 268 66, 294 68, 318 82
                 C 334 92, 338 112, 326 126
                 C 312 140, 286 148, 260 156
                 C 234 164, 210 176, 182 180
                 C 156 184, 134 174, 110 168
                 C 84 162, 56 168, 36 158 Z"
              fill="#CBE0D8"
            />

            {/* Mainland Singapore Silhouette — Warm Parchment Landmass + Sage Hills */}
            <path
              d="M 32 146
                 C 28 128, 38 104, 54 87
                 C 68 72, 82 58, 106 50
                 C 130 42, 154 34, 178 38
                 C 200 42, 220 54, 242 62
                 C 266 70, 292 71, 314 84
                 C 328 93, 331 110, 320 123
                 C 306 136, 282 144, 256 152
                 C 232 160, 208 171, 182 175
                 C 156 179, 134 170, 110 164
                 C 86 158, 58 164, 40 154 Z"
              fill="#F7EED8"
              stroke="#2C1E16"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* Central Catchment / Bukit Timah Nature Reserve Green Watercolor Patch */}
            <ellipse
              cx="158"
              cy="98"
              rx="34"
              ry="20"
              fill="#CFE0BE"
              opacity="0.72"
            />
            <ellipse
              cx="76"
              cy="118"
              rx="22"
              ry="14"
              fill="#DAE6CA"
              opacity="0.65"
            />
            <ellipse
              cx="274"
              cy="104"
              rx="24"
              ry="14"
              fill="#DAE6CA"
              opacity="0.65"
            />

            {/* Surrounding Singapore Islands: Pulau Ubin, Pulau Tekong, Sentosa, Jurong Island */}
            {/* Pulau Ubin */}
            <path
              d="M 258 50 C 266 45, 282 46, 288 53 C 284 59, 266 59, 258 54 Z"
              fill="#EFE4CA"
              stroke="#2C1E16"
              strokeWidth="1.6"
            />
            {/* Pulau Tekong */}
            <path
              d="M 304 44 C 316 38, 336 42, 340 54 C 334 64, 314 63, 304 54 Z"
              fill="#EFE4CA"
              stroke="#2C1E16"
              strokeWidth="1.6"
            />
            {/* Sentosa */}
            <path
              d="M 152 184 C 164 180, 184 182, 190 190 C 180 196, 160 195, 152 189 Z"
              fill="#F3E5C8"
              stroke="#2C1E16"
              strokeWidth="1.6"
            />
            {/* Jurong Island */}
            <path
              d="M 64 167 C 76 163, 94 166, 98 175 C 86 181, 70 179, 64 173 Z"
              fill="#EFE4CA"
              stroke="#2C1E16"
              strokeWidth="1.6"
            />

            {/* Tiny Hand-Sketched Trees & Reservoir Ripples */}
            <g stroke="#4E6B48" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.75">
              <path d="M 146 95 L 150 87 L 154 95 Z" fill="#A9C89A" />
              <path d="M 158 92 L 162 83 L 166 92 Z" fill="#A9C89A" />
              <path d="M 136 104 L 140 97 L 144 104 Z" fill="#A9C89A" />
            </g>

            {/* Hand-Inked Journey Trails Connecting North, West, Central & East */}
            {MAP_TRAIL_SEGMENTS.map((seg, idx) => {
              const bothStamped = state.stamps[seg.from] && state.stamps[seg.to];
              const touchesActive =
                seg.from === activeOutlet.id || seg.to === activeOutlet.id;
              return (
                <path
                  key={idx}
                  d={seg.d}
                  fill="none"
                  stroke={
                    bothStamped
                      ? '#5B2C6F'
                      : touchesActive
                      ? '#B87333'
                      : '#7B6554'
                  }
                  strokeWidth={bothStamped ? 2.8 : touchesActive ? 2.2 : 1.7}
                  strokeDasharray={bothStamped ? 'none' : '5 5'}
                  strokeLinecap="round"
                  opacity={bothStamped ? 0.92 : touchesActive ? 0.85 : 0.45}
                />
              );
            })}

            {/* Hand-Drawn Vintage Compass Rose (Bottom-Right Corner) */}
            <g transform="translate(324, 190)">
              <circle
                cx="0"
                cy="0"
                r="19"
                fill="#FAF3E3"
                fillOpacity="0.9"
                stroke="#2C1E16"
                strokeWidth="1.5"
              />
              <polygon points="0,-14 3.5,-3 0,-5 -3.5,-3" fill="#C84B31" />
              <polygon points="0,14 3,-3 0,5 -3,-3" fill="#2C1E16" opacity="0.55" />
              <polygon points="-13,0 -3,-3 0,0 -3,3" fill="#2C1E16" opacity="0.45" />
              <polygon points="13,0 3,-3 0,0 3,3" fill="#2C1E16" opacity="0.45" />
              <circle cx="0" cy="0" r="2.2" fill="#D4AF37" stroke="#2C1E16" strokeWidth="1" />
              <text
                x="0"
                y="-15.5"
                textAnchor="middle"
                fontSize="6.5"
                fontWeight="800"
                fill="#2C1E16"
              >
                N
              </text>
            </g>
          </svg>

          {/* Interactive Location Pins & Mini Pasted Stickers on the Map */}
          {orderedOutlets.map((outlet) => {
            const isStamped = state.stamps[outlet.id];
            const isSelected = outlet.id === activeOutlet.id;

            return (
              <button
                key={outlet.id}
                type="button"
                onClick={() => handleTravelToOutlet(outlet.id)}
                style={{
                  left: toPctX(outlet.mapPos.x),
                  top: toPctY(outlet.mapPos.y),
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus:outline-none ${
                  isSelected ? 'z-20' : 'z-10'
                }`}
                aria-label={`Choose ${outlet.region}: ${outlet.mall}`}
              >
                {/* Pulsing Selection Halo */}
                {isSelected && (
                  <motion.span
                    layoutId="mapActiveHalo"
                    className="absolute -inset-2 rounded-full bg-[#D4AF37]/45 border-2 border-[#5B2C6F] pointer-events-none"
                    transition={{ type: 'spring', stiffness: 360, damping: 25 }}
                  />
                )}

                {isStamped ? (
                  <motion.div
                    initial={
                      justPasted === outlet.id
                        ? { scale: 2.1, rotate: -20, opacity: 0 }
                        : false
                    }
                    animate={{
                      scale: isSelected ? 1.12 : 1,
                      rotate: outlet.stickerTilt,
                      opacity: 1,
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    className="relative flex flex-col items-center"
                  >
                    <DieCutSticker
                      assetKey={outlet.stickerAssetKey}
                      alt={outlet.stickerLabel}
                      className="w-11 h-11"
                    />
                    <span className="px-1.5 py-0.2 -mt-1.5 rounded-full bg-[#2E7D32] text-white border border-[#2C1E16] text-[8px] font-extrabold uppercase tracking-tight shadow-sm whitespace-nowrap">
                      ✓ {outlet.region}
                    </span>
                  </motion.div>
                ) : (
                  <div
                    className={`relative flex flex-col items-center transition-transform ${
                      isSelected ? 'scale-110' : 'group-hover:scale-105'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full border-2 border-[#2C1E16] flex items-center justify-center font-display font-extrabold text-xs shadow-[0_2px_0_#2C1E16] ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#2C1E16]'
                          : 'bg-[#FFFDF9] text-[#5B2C6F] border-dashed'
                      }`}
                    >
                      {REGION_BADGE_SHORT[outlet.region]}
                    </div>
                    <span
                      className={`mt-0.5 px-1.5 py-0.2 rounded-md border border-[#2C1E16] text-[8px] font-extrabold whitespace-nowrap shadow-xs ${
                        isSelected
                          ? 'bg-[#5B2C6F] text-white'
                          : 'bg-[#FFFDF9]/95 text-[#2C1E16]'
                      }`}
                    >
                      {outlet.region}
                    </span>
                  </div>
                )}
              </button>
            );
          })}

          {/* Travelling Player Character Sprite — Hops smoothly between North, West, Central & East! */}
          <motion.div
            animate={{
              left: toPctX(
                activeOutlet.region === 'East'
                  ? activeOutlet.mapPos.x - 36
                  : activeOutlet.mapPos.x + 34
              ),
              top: toPctY(activeOutlet.mapPos.y - 10),
            }}
            transition={{ type: 'spring', stiffness: 230, damping: 20 }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none flex flex-col items-center"
          >
            <motion.div
              key={hopCount}
              initial={{ y: -14, scale: 1.08, rotate: -6 }}
              animate={{ y: [0, -4, 0], scale: 1, rotate: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="relative flex flex-col items-center"
            >
              <div className="px-1.5 py-0.5 mb-0.5 rounded-full bg-[#2C1E16] text-[#FFFDF9] text-[8px] font-extrabold whitespace-nowrap shadow-sm">
                You • {activeOutlet.region}!
              </div>
              <CutoutSprite
                assetKey={`mascot-${state.assignedMascot}`}
                className="w-12 h-12"
              />
              {/* Ground shadow oval beneath character */}
              <div className="w-6 h-1.5 -mt-1 rounded-full bg-[#2C1E16]/30 blur-[0.5px]" />
            </motion.div>
          </motion.div>
        </div>

        {/* Active Stop Field-Desk Card right under the Map */}
        <div className="mt-2.5 p-2.5 rounded-2xl bg-[#FFFDF8] border-2 border-[#2C1E16] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#FAF3E3] border border-[#2C1E16]/35 flex items-center justify-center shrink-0 overflow-hidden">
              {isCurrentStamped ? (
                <DieCutSticker
                  assetKey={activeOutlet.stickerAssetKey}
                  className="w-10 h-10"
                />
              ) : (
                <CutoutSprite
                  assetKey={`mascot-${activeOutlet.mascotId}`}
                  className="w-10 h-10"
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="px-1.5 py-0.2 rounded bg-[#5B2C6F] text-white text-[9px] font-extrabold uppercase">
                  {activeOutlet.region}
                </span>
                <span className="text-[10px] font-bold text-[#6B5548] truncate">
                  {activeOutlet.areaName}
                </span>
              </div>
              <div className="font-display font-extrabold text-xs text-[#2C1E16] truncate mt-0.5">
                {activeOutlet.name}
              </div>
              <div className="text-[10px] font-semibold text-[#6B5548] truncate">
                Host: {activeOutlet.mascotName}
              </div>
            </div>
          </div>

          {!isCurrentStamped ? (
            <button
              type="button"
              onClick={() => handlePasteStickerAtOutlet(activeOutlet.id)}
              className="tactile-btn px-3 py-2 rounded-xl bg-[#5B2C6F] text-white font-display font-extrabold text-[11px] flex items-center gap-1.5 shrink-0"
            >
              <QrCode className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Stamp &amp; Paste</span>
            </button>
          ) : !isCurrentShared ? (
            <button
              type="button"
              onClick={() => handleOptionalShare(activeOutlet.id)}
              className="tactile-btn px-2.5 py-2 rounded-xl bg-[#F7E8B5] text-[#2C1E16] font-extrabold text-[10px] flex items-center gap-1 shrink-0"
            >
              <Share2 className="w-3 h-3 text-[#5B2C6F]" />
              <span>Share (+100B)</span>
            </button>
          ) : (
            <div className="px-2.5 py-1.5 rounded-xl bg-[#E8F3E8] border border-[#2E7D32] text-[#2E7D32] text-[10px] font-extrabold shrink-0">
              Pasted + Shared ★
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          3. GOLDEN BEAN CELEBRATION VIDEO BANNER (UNLOCKS AT 4/4 STICKERS!)
             Shown alongside the completed handmade sticker journal!
         ===================================================================== */}
      <AnimatePresence>
        {allFourUnlocked && (
          <motion.div
            key="golden-bean-celebration"
            initial={{ scale: 0.9, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="game-card overflow-hidden bg-[#FFFDF9]"
          >
            <div className="relative w-full aspect-video bg-[#FAF2DC] border-b-[2.5px] border-[#2C1E16] overflow-hidden">
              <video
                src="/assets/videos/masterpiece-celebration.mp4?v=2"
                autoPlay
                playsInline
                muted={!justUnlockedAllFour || sfx.muted}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-3 bg-[#FFFDF9]">
              <span className="text-[10px] font-extrabold uppercase text-[#5B2C6F]">
                4/4 Singapore Stickers Pasted!
              </span>
              <h4 className="font-display font-extrabold text-sm text-[#2C1E16]">
                Limited-Edition Golden Bean Unlocked!
              </h4>
              <p className="text-[11px] text-[#6B5548]">
                +750 Beans &amp; 3-Month Free Espresso Elite active
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          4. HANDMADE 4-REGION STICKER JOURNAL SPREAD (PASTED STICKER BOOK)
         ===================================================================== */}
      <div
        ref={journalRef}
        className="journal-paper rounded-[24px] border-[2.5px] border-[#2C1E16] shadow-[0_5px_0_#2C1E16] p-3 pl-5 relative overflow-hidden"
      >
        {/* Left Notebook Wire-O / Stitched Binder Holes */}
        <div className="absolute left-1.5 top-5 bottom-5 flex flex-col justify-between pointer-events-none z-20">
          {[0, 1, 2, 3, 4, 5, 6].map((ring) => (
            <div key={ring} className="flex items-center">
              <div className="w-2.5 h-2.5 rounded-full bg-[#E5DCD0] border-[1.5px] border-[#2C1E16] shadow-inner" />
              <div className="w-2 h-[2px] -ml-3 bg-[#6B5548] rounded-full" />
            </div>
          ))}
        </div>

        {/* Handmade Scrapbook Spread Header */}
        <div className="flex items-end justify-between border-b-2 border-dashed border-[#2C1E16]/25 pb-2 mb-3">
          <div>
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#7E4A35]">
              Handmade Scrapbook • {totalStamps}/4 Filled
            </span>
            <h4 className="font-display font-extrabold text-sm text-[#2C1E16]">
              My Pasted Outlet Stickers
            </h4>
          </div>
          <span className="font-handwriting text-[15px] font-bold text-[#5B2C6F]">
            ~ Class of &apos;26 ~
          </span>
        </div>

        {/* 2x2 Handmade Scrapbook Sticker Slots (North, West, Central, East) */}
        <div className="grid grid-cols-2 gap-3">
          {orderedOutlets.map((outlet, idx) => {
            const isStamped = state.stamps[outlet.id];
            const isSelected = outlet.id === activeOutlet.id;
            const isNewlyPasted = justPasted === outlet.id;
            const isWiggling = wigglingSticker === outlet.id;

            return (
              <div
                key={outlet.id}
                onClick={() => handleStickerWiggle(outlet.id)}
                className={`journal-ruled rounded-2xl p-2.5 pt-3.5 border-2 transition-all relative flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'border-[#5B2C6F] shadow-[0_3px_0_#5B2C6F]'
                    : 'border-[#2C1E16]/35 shadow-[0_2px_0_rgba(44,30,22,0.16)]'
                } ${idx % 2 === 0 ? '-rotate-[0.8deg]' : 'rotate-[0.8deg]'}`}
              >
                {/* Colored Washi Tape Strip Holding Each Scrapbook Entry */}
                <div
                  className={`washi-tape absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-[3px] border border-[#2C1E16]/20 pointer-events-none ${
                    idx % 2 === 0 ? 'rotate-2' : '-rotate-2'
                  }`}
                  style={{ backgroundColor: outlet.washiColor }}
                />

                {/* Top Region Label & Area */}
                <div className="flex items-center justify-between gap-1">
                  <span className="px-1.5 py-0.5 rounded-md bg-[#F3ECE1] border border-[#2C1E16]/40 text-[9px] font-extrabold uppercase text-[#2C1E16]">
                    {outlet.region}
                  </span>
                  <span className="font-handwriting text-[13px] font-bold text-[#6B5548] truncate">
                    {outlet.mall}
                  </span>
                </div>

                {/* Center Sticker Paste Frame */}
                <div className="my-2 h-24 rounded-xl border-[1.8px] border-dashed border-[#8B735B]/45 bg-[#FAF4E6]/70 flex items-center justify-center relative overflow-visible">
                  {isStamped ? (
                    <>
                      <motion.div
                        initial={
                          isNewlyPasted
                            ? {
                                scale: 2.25,
                                rotate: outlet.stickerTilt - 22,
                                y: -22,
                                opacity: 0,
                              }
                            : false
                        }
                        animate={
                          isWiggling
                            ? {
                                scale: [1, 1.14, 0.95, 1.04, 1],
                                rotate: [
                                  outlet.stickerTilt,
                                  outlet.stickerTilt + 7,
                                  outlet.stickerTilt - 5,
                                  outlet.stickerTilt,
                                ],
                              }
                            : {
                                scale: 1,
                                rotate: outlet.stickerTilt,
                                y: 0,
                                opacity: 1,
                              }
                        }
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 16,
                        }}
                        className="relative z-10 flex items-center justify-center"
                      >
                        <DieCutSticker
                          assetKey={outlet.stickerAssetKey}
                          alt={outlet.stickerLabel}
                          className="w-22 h-22"
                        />
                      </motion.div>

                      {/* Inked Postmark Rubber Stamp Overlapping Bottom-Right Corner */}
                      <motion.div
                        initial={
                          isNewlyPasted ? { scale: 1.8, opacity: 0 } : false
                        }
                        animate={{ scale: 1, opacity: 0.88 }}
                        transition={{ delay: 0.12, duration: 0.22 }}
                        className="absolute -bottom-1.5 -right-1 z-20 px-1.5 py-0.5 rounded-md border-[1.5px] border-[#5B2C6F] bg-[#FFFDF9]/90 text-[#5B2C6F] -rotate-12 pointer-events-none"
                      >
                        <div className="flex items-center gap-0.5 text-[7.5px] font-extrabold uppercase tracking-wider">
                          <Stamp className="w-2.5 h-2.5" />
                          PASTED
                        </div>
                      </motion.div>

                      {/* Celebratory Paper Sparkles on Fresh Paste */}
                      {isNewlyPasted && (
                        <svg
                          className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible"
                          viewBox="0 0 100 100"
                        >
                          {[
                            { dx: -36, dy: -28, fill: '#D4AF37' },
                            { dx: 38, dy: -26, fill: '#5B2C6F' },
                            { dx: -34, dy: 28, fill: '#C84B31' },
                            { dx: 36, dy: 26, fill: '#2E7D32' },
                          ].map((p, i) => (
                            <motion.circle
                              key={i}
                              cx="50"
                              cy="50"
                              r="4.5"
                              fill={p.fill}
                              stroke="#2C1E16"
                              strokeWidth="1.2"
                              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                              animate={{
                                x: p.dx,
                                y: p.dy,
                                opacity: 0,
                                scale: 0.3,
                              }}
                              transition={{ duration: 0.65, ease: 'easeOut' }}
                            />
                          ))}
                        </svg>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center px-1">
                      <DieCutSticker
                        assetKey={outlet.stickerAssetKey}
                        alt={`${outlet.stickerLabel} outline`}
                        className="w-15 h-15"
                        ghost
                      />
                      <span className="font-handwriting text-[12px] font-bold text-[#8B735B] -mt-1">
                        Sticker slot empty
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom Handwritten Journal Caption OR Paste Button */}
                {isStamped ? (
                  <div className="min-h-[34px] flex flex-col justify-between">
                    <p className="font-handwriting text-[13.5px] font-bold leading-[1.15] text-[#3B2417]">
                      “{outlet.journalNote}”
                    </p>
                    <div className="text-[8.5px] font-extrabold uppercase tracking-wide text-[#5B2C6F] mt-1">
                      ★ {outlet.stickerLabel}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePasteStickerAtOutlet(outlet.id);
                    }}
                    className="tactile-btn w-full py-1.5 px-2 rounded-xl bg-[#F3ECE1] hover:bg-[#F7E8B5] text-[#2C1E16] font-display font-extrabold text-[10px] flex items-center justify-center gap-1"
                  >
                    <QrCode className="w-3 h-3 text-[#5B2C6F]" />
                    <span>Scan &amp; Paste Sticker</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          5. RALLY MILESTONE REWARDS PUNCH-CARD
         ===================================================================== */}
      <div className="game-card p-3 space-y-2 bg-[#FFFDF9]">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-[#2C1E16] uppercase tracking-wide">
            Passport Milestones ({totalStamps}/4 Stickers)
          </div>
          <span className="font-handwriting text-sm font-bold text-[#5B2C6F]">
            Collect all 4!
          </span>
        </div>

        {STAMP_MILESTONES.map((m) => {
          const unlocked = totalStamps >= m.stampCount;
          return (
            <div
              key={m.stampCount}
              className={`p-2 rounded-xl border-2 flex items-center justify-between gap-2 ${
                unlocked
                  ? 'bg-[#F7E8B5] border-[#2C1E16]'
                  : 'bg-[#FAF6F0] border-[#2C1E16]/25'
              }`}
            >
              <div>
                <div className="text-[11px] font-extrabold text-[#2C1E16]">
                  Stop {m.stampCount}: {m.rewardTitle}
                </div>
                <div className="text-[10px] text-[#6B5548]">{m.rewardDetail}</div>
              </div>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-lg border border-[#2C1E16] bg-white shrink-0">
                {unlocked ? 'Unlocked' : `${m.stampCount}/4`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
