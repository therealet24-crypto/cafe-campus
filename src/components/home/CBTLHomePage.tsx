import React from 'react';
import {
  Award,
  ChevronRight,
  Coffee,
  Crown,
  Flame,
  MapPin,
  Sparkles,
  Stamp,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CBTL_MENU_ITEMS } from '../../data/menuItems';
import { OUTLETS } from '../../data/outlets';
import { DAILY_SHIFT_LIMIT } from '../../utils/gameScoring';
import { AssetImage } from '../layout/AssetImage';

interface CBTLHomePageProps {
  onGoBarista: (itemId?: string) => void;
  onGoHandbook: (subTab?: 'quests' | 'stamps' | 'mastery' | 'squishies') => void;
  onGoCampusHub: () => void;
}

export const CBTLHomePage: React.FC<CBTLHomePageProps> = ({
  onGoBarista,
  onGoHandbook,
  onGoCampusHub,
}) => {
  const { state } = useCampus();

  const stampCount = Object.values(state.stamps).filter(Boolean).length;
  const assignedOutlet =
    OUTLETS.find((o) => o.mascotId === state.assignedMascot) ?? OUTLETS[0];
  const activeOutlet =
    OUTLETS.find((o) => o.id === state.selectedOutletId) ?? OUTLETS[0];
  const freeSeats = activeOutlet.totalSeats - activeOutlet.occupiedSeats;
  const favSku =
    CBTL_MENU_ITEMS.find((i) => i.isStudentFavourite) ?? CBTL_MENU_ITEMS[0];

  return (
    <div className="space-y-3 pb-3">
      {/* 1. Official CBTL Brand Hero Card */}
      <div className="game-card overflow-hidden bg-[#FFFDF9]">
        <div className="relative h-28 w-full border-b-2 border-[#2C1E16] bg-[#F3ECE1]">
          <video
            src="/assets/videos/counter-hero-loop.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C1E16]/65 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between text-white">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#F7E8B5]">
                Est. 1963 • Singapore Campus Club
              </span>
              <h2 className="font-display text-lg font-extrabold leading-tight">
                Brewing Your Study Vibe
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[10px] font-extrabold text-[#2C1E16] flex items-center gap-1">
              <Flame className="w-3 h-3 text-[#C84B31] fill-current" />
              {state.streakDays}d Streak
            </span>
          </div>
        </div>

        <div className="p-3 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/images/cbtl-logo.png"
              alt="The Coffee Bean & Tea Leaf"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-extrabold text-[#5B2C6F]">
                {assignedOutlet.mascotName} Member
              </div>
              <p className="text-[11px] text-[#6B5548] leading-snug line-clamp-2">
                {assignedOutlet.perkDescription}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onGoBarista()}
            className="tactile-btn w-full py-2.5 px-3 rounded-2xl bg-[#5B2C6F] text-white font-display font-extrabold text-xs flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Coffee className="w-4 h-4 text-[#D4AF37]" />
              Play Barista Mama Shift ({Math.min(state.shiftsPlayedToday, DAILY_SHIFT_LIMIT)}/{DAILY_SHIFT_LIMIT} Today)
            </span>
            <ChevronRight className="w-4 h-4 text-[#D4AF37]" />
          </button>
        </div>
      </div>

      {/* 2. 2×2 Mobile Quick-Action O2O Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onGoHandbook('stamps')}
          className="tactile-btn p-2.5 rounded-2xl bg-[#FFFDF9] text-left flex flex-col justify-between gap-1.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-7 h-7 rounded-xl bg-[#5B2C6F]/12 border border-[#2C1E16] flex items-center justify-center">
              <Stamp className="w-4 h-4 text-[#5B2C6F]" />
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F7E8B5] border border-[#2C1E16] tabular-nums">
              {stampCount}/4
            </span>
          </div>
          <div>
            <div className="font-display font-bold text-xs text-[#2C1E16]">
              4-Outlet Passport
            </div>
            <div className="text-[10px] text-[#6B5548]">Win Golden Bean</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onGoHandbook('mastery')}
          className="tactile-btn p-2.5 rounded-2xl bg-[#FFFDF9] text-left flex flex-col justify-between gap-1.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-7 h-7 rounded-xl bg-[#D4AF37]/30 border border-[#2C1E16] flex items-center justify-center">
              <Award className="w-4 h-4 text-[#2C1E16]" />
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F3ECE1] border border-[#2C1E16] tabular-nums">
              {Math.min(state.skuMastery[favSku.id] ?? 0, 10)}/10
            </span>
          </div>
          <div>
            <div className="font-display font-bold text-xs text-[#2C1E16]">
              10x Free Menu
            </div>
            <div className="text-[10px] text-[#6B5548]">Craft 10 = Free Item</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onGoCampusHub}
          className="tactile-btn p-2.5 rounded-2xl bg-[#FFFDF9] text-left flex flex-col justify-between gap-1.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-7 h-7 rounded-xl bg-[#2E7D32]/15 border border-[#2C1E16] flex items-center justify-center">
              <MapPin className="w-4 h-4 text-[#2E7D32]" />
            </div>
            <span className="text-[10px] font-extrabold text-[#2E7D32] tabular-nums">
              {freeSeats} Free
            </span>
          </div>
          <div>
            <div className="font-display font-bold text-xs text-[#2C1E16]">
              Grab a Seat
            </div>
            <div className="text-[10px] text-[#6B5548] truncate">{activeOutlet.mall}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onGoCampusHub}
          className="tactile-btn p-2.5 rounded-2xl bg-[#FFFDF9] text-left flex flex-col justify-between gap-1.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-7 h-7 rounded-xl bg-[#5B2C6F]/12 border border-[#2C1E16] flex items-center justify-center">
              <Crown className="w-4 h-4 text-[#5B2C6F]" />
            </div>
            <span className="text-[10px] font-extrabold text-[#5B2C6F]">$3.99/mo</span>
          </div>
          <div>
            <div className="font-display font-bold text-xs text-[#2C1E16]">
              Espresso Elite
            </div>
            <div className="text-[10px] text-[#6B5548]">.edu.sg Perks & Squad</div>
          </div>
        </button>
      </div>

      {/* 3. Student's Favourite 10% Off Promo Card */}
      <div className="game-card-parchment p-3 flex items-center gap-3">
        <AssetImage
          assetKey={favSku.assetKey}
          className="w-13 h-13"
          fallbackBadge={favSku.name}
          compact
        />
        <div className="flex-1 min-w-0">
          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase text-[#5B2C6F]">
            <Sparkles className="w-3 h-3" /> Student’s Favourite • 10% Off
          </span>
          <div className="font-display font-bold text-xs text-[#2C1E16] truncate">
            {favSku.name}
          </div>
          <div className="text-[11px] font-extrabold text-[#2E7D32] tabular-nums">
            ${(favSku.priceSGD * 0.9).toFixed(2)}{' '}
            <span className="text-[#6B5548] line-through font-normal">
              ${favSku.priceSGD.toFixed(2)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onGoBarista(favSku.id)}
          className="tactile-btn px-3 py-1.5 rounded-xl bg-[#D4AF37] text-[#2C1E16] font-display font-extrabold text-[11px] shrink-0"
        >
          Brew
        </button>
      </div>

      {/* 4. Horizontal Swipeable CBTL Singapore Signatures */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="font-display font-bold text-xs text-[#2C1E16] uppercase tracking-wide">
            CBTL Singapore Menu (10x = Free)
          </h3>
          <button
            type="button"
            onClick={() => onGoHandbook('mastery')}
            className="text-[11px] font-extrabold text-[#5B2C6F]"
          >
            See All →
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1.5 mobile-scroll">
          {CBTL_MENU_ITEMS.slice(0, 6).map((item) => {
            const count = state.skuMastery[item.id] ?? 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onGoBarista(item.id)}
                className="game-card p-2.5 w-32 shrink-0 flex flex-col items-center text-center bg-[#FFFDF9] active:translate-y-0.5"
              >
                <AssetImage
                  assetKey={item.assetKey}
                  className="w-14 h-14"
                  fallbackBadge={item.name}
                  compact
                />
                <div className="font-display font-bold text-[11px] text-[#2C1E16] line-clamp-1 mt-1.5 w-full">
                  {item.name}
                </div>
                <div className="text-[10px] font-bold text-[#6B5548] tabular-nums">
                  ${item.priceSGD.toFixed(2)} • {Math.min(count, 10)}/10
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
