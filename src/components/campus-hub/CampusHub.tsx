import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Crown,
  GraduationCap,
  MapPin,
  Music,
  Plug,
  Sparkles,
  Users,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CBTL_MENU_ITEMS } from '../../data/menuItems';
import { OUTLETS, PLAYLIST_GENRES, SQUAD_PRESET_FRIENDS } from '../../data/outlets';
import {
  getEspressoElitePrice,
  getStudySquadDiscount,
  STUDY_SQUAD_THRESHOLD,
} from '../../utils/gameScoring';
import { AssetImage } from '../layout/AssetImage';
import { sfx } from '../../utils/soundEffects';
import { ArchetypeQuizModal } from './ArchetypeQuizModal';

interface CampusHubProps {
  onJumpToBarista: (itemId?: string) => void;
}

export const CampusHub: React.FC<CampusHubProps> = ({ onJumpToBarista }) => {
  const {
    state,
    recordSeatCheck,
    voteMusic,
    toggleSquadFriend,
    toggleEduVerified,
    toggleEspressoElite,
    setAssignedMascot,
    setSelectedOutlet,
  } = useCampus();

  const [showQuiz, setShowQuiz] = useState(false);

  const assignedOutlet =
    OUTLETS.find((o) => o.mascotId === state.assignedMascot) ?? OUTLETS[0];
  const activeOutlet =
    OUTLETS.find((o) => o.id === state.selectedOutletId) ?? OUTLETS[0];
  const studentFavItem =
    CBTL_MENU_ITEMS.find((i) => i.isStudentFavourite) ?? CBTL_MENU_ITEMS[0];

  const freeSeats = activeOutlet.totalSeats - activeOutlet.occupiedSeats;
  const occupancyPct = Math.round(
    (activeOutlet.occupiedSeats / activeOutlet.totalSeats) * 100
  );
  const squadDiscount = getStudySquadDiscount(state.studySquadFriends.length);
  const elitePrice = getEspressoElitePrice(state.isEduVerified);

  return (
    <div className="space-y-4 pb-4">
      {/* 1. Archetype Perk Badge + Student's Favourite 10% SKU */}
      <div className="game-card p-4 bg-[#FFFDF9] space-y-3">
        <div className="flex items-center gap-3">
          <AssetImage
            assetKey={`mascot-${assignedOutlet.mascotId}`}
            className="w-16 h-16"
            fallbackBadge={assignedOutlet.mascotName}
          />
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#5B2C6F] text-white text-[10px] font-extrabold uppercase">
              <Sparkles className="w-3 h-3 text-[#D4AF37]" /> Active Campus Archetype
            </div>
            <h2 className="font-display font-extrabold text-lg text-[#2C1E16] truncate mt-0.5">
              {assignedOutlet.mascotName}
            </h2>
            <p className="text-xs font-semibold text-[#6B5548] leading-snug">
              {assignedOutlet.perkDescription}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowQuiz(true)}
          className="tactile-btn w-full py-2 rounded-xl bg-[#F3ECE1] text-xs font-extrabold text-[#2C1E16]"
        >
          {state.hasCompletedQuiz ? 'Retake Campus Archetype Quiz' : 'Take 30s Campus Vibe Quiz'}
        </button>

        {/* Rotating 10% Off Student's Favourite SKU */}
        <div className="p-3 rounded-2xl bg-[#F7E8B5] border-2 border-[#2C1E16] flex items-center gap-3">
          <AssetImage
            assetKey={studentFavItem.assetKey}
            className="w-12 h-12"
            fallbackBadge={studentFavItem.name}
            compact
          />
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-extrabold uppercase text-[#5B2C6F]">
              Student’s Favourite • 10% Off Today
            </div>
            <div className="font-display font-bold text-xs text-[#2C1E16] truncate">
              {studentFavItem.name}
            </div>
            <div className="text-[11px] font-bold text-[#6B5548] tabular-nums">
              ${(studentFavItem.priceSGD * 0.9).toFixed(2)}{' '}
              <span className="line-through opacity-60">${studentFavItem.priceSGD.toFixed(2)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToBarista(studentFavItem.id)}
            className="tactile-btn px-3 py-1.5 rounded-xl bg-[#5B2C6F] text-white text-[11px] font-extrabold shrink-0"
          >
            Craft
          </button>
        </div>
      </div>

      {/* 2. Live Seat Availability ("Grab a Seat") */}
      <div className="game-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#5B2C6F]" />
            <h3 className="font-display font-bold text-base text-[#2C1E16]">
              Grab a Seat (Live O2O)
            </h3>
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F3ECE1] border border-[#2C1E16]">
            {activeOutlet.zoneLabel}
          </span>
        </div>

        {/* Outlet Filter Pills */}
        <div className="grid grid-cols-2 gap-1.5">
          {OUTLETS.map((outlet) => {
            const active = outlet.id === activeOutlet.id;
            return (
              <button
                key={outlet.id}
                type="button"
                onClick={() => {
                  sfx.playClick(480, 0.04);
                  setSelectedOutlet(outlet.id);
                  recordSeatCheck();
                }}
                className={`py-2 px-2.5 rounded-xl border-2 text-left transition-colors ${
                  active
                    ? 'bg-[#5B2C6F] text-white border-[#2C1E16]'
                    : 'bg-[#FAF6F0] text-[#2C1E16] border-[#2C1E16]/30'
                }`}
              >
                <div className="text-xs font-extrabold truncate">{outlet.mall}</div>
                <div className={`text-[10px] truncate ${active ? 'text-[#F7E8B5]' : 'text-[#6B5548]'}`}>
                  {outlet.vibeTag}
                </div>
              </button>
            );
          })}
        </div>

        {/* Occupancy Gauge */}
        <div className="bg-[#FAF6F0] border-2 border-[#2C1E16] rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-display font-extrabold text-sm text-[#2E7D32] tabular-nums">
              {freeSeats} seats free
            </span>
            <span className="text-xs font-bold text-[#6B5548] tabular-nums">
              {activeOutlet.occupiedSeats}/{activeOutlet.totalSeats} taken ({occupancyPct}%)
            </span>
          </div>
          <div className="w-full h-3 bg-[#E9E2D8] border border-[#2C1E16] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${occupancyPct}%` }}
              className={`h-full ${occupancyPct > 75 ? 'bg-[#C84B31]' : 'bg-[#2E7D32]'}`}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#2C1E16] pt-0.5">
            <span className="flex items-center gap-1">
              <Plug className="w-3.5 h-3.5 text-[#5B2C6F]" /> {activeOutlet.powerSockets}
            </span>
            <span className="text-[#5B2C6F] font-bold">{activeOutlet.mascotName}</span>
          </div>
        </div>
      </div>

      {/* 3. Study Squad Group Order (3+ Friends = 15% Off) */}
      <div className="game-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#5B2C6F]" />
            <h3 className="font-display font-bold text-base text-[#2C1E16]">
              Study Squad Run
            </h3>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full border border-[#2C1E16] text-[11px] font-extrabold tabular-nums ${
              squadDiscount > 0 ? 'bg-[#D4AF37] text-[#2C1E16]' : 'bg-[#F3ECE1] text-[#6B5548]'
            }`}
          >
            {squadDiscount > 0
              ? '15% OFF UNLOCKED!'
              : `${state.studySquadFriends.length}/${STUDY_SQUAD_THRESHOLD} for 15% Off`}
          </span>
        </div>

        <div className="w-full h-2.5 bg-[#F3ECE1] border border-[#2C1E16] rounded-full overflow-hidden">
          <motion.div
            animate={{
              width: `${Math.min(100, (state.studySquadFriends.length / STUDY_SQUAD_THRESHOLD) * 100)}%`,
            }}
            className="h-full bg-[#5B2C6F]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SQUAD_PRESET_FRIENDS.map((friend) => {
            const added = state.studySquadFriends.includes(friend);
            return (
              <button
                key={friend}
                type="button"
                onClick={() => {
                  sfx.playClick(added ? 380 : 600, 0.04);
                  toggleSquadFriend(friend);
                }}
                className={`px-3 py-1.5 rounded-full border-2 border-[#2C1E16] text-xs font-bold transition-transform active:scale-95 ${
                  added ? 'bg-[#5B2C6F] text-white' : 'bg-[#FAF6F0] text-[#2C1E16]'
                }`}
              >
                {added ? `✓ ${friend}` : `+ ${friend}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Espresso Elite (.edu.sg Student Pricing Toggle) */}
      <div className="game-card p-4 bg-[#F3ECE1] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#5B2C6F]">
              <Crown className="w-3.5 h-3.5" /> Student Membership
            </div>
            <h3 className="font-display font-extrabold text-lg text-[#2C1E16]">
              Espresso Elite
            </h3>
          </div>
          <div className="text-right tabular-nums">
            <div className="font-display font-extrabold text-xl text-[#5B2C6F]">
              ${elitePrice.toFixed(2)}
              <span className="text-xs font-sans text-[#6B5548]">/mo</span>
            </div>
            {state.isEduVerified && (
              <span className="text-[10px] font-bold text-[#6B5548] line-through">
                U.P. $6.99/mo
              </span>
            )}
          </div>
        </div>

        {/* .edu.sg Verification Switch */}
        <button
          type="button"
          onClick={() => {
            sfx.playClick(580, 0.05);
            toggleEduVerified();
          }}
          className={`w-full p-2.5 rounded-xl border-2 border-[#2C1E16] flex items-center justify-between text-xs font-bold ${
            state.isEduVerified ? 'bg-[#D4AF37] text-[#2C1E16]' : 'bg-[#FFFDF9] text-[#2C1E16]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-[#5B2C6F]" />
            {state.isEduVerified
              ? 'Verified Student (.edu.sg) — 43% Saved!'
              : 'Verify .edu.sg Email for $3.99/mo'}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-[#2C1E16] text-[10px] font-extrabold">
            {state.isEduVerified ? 'ON' : 'VERIFY'}
          </span>
        </button>

        <ul className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold text-[#2C1E16]">
          <li className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" /> 2x Bean Points
          </li>
          <li className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" /> Skip-the-Line Order
          </li>
          <li className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" /> 10% Off All Orders
          </li>
          <li className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" /> 2x Free Upgrades/mo
          </li>
        </ul>

        <button
          type="button"
          onClick={() => {
            sfx.playSuccessChime(false);
            toggleEspressoElite();
          }}
          className="tactile-btn w-full py-2.5 rounded-xl bg-[#5B2C6F] text-white font-display font-bold text-xs"
        >
          {state.isEspressoElite ? 'Espresso Elite Active ✓' : `Join Espresso Elite ($${elitePrice.toFixed(2)}/mo)`}
        </button>
      </div>

      {/* 5. In-Store Music Vote Jukebox */}
      <div className="game-card p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Music className="w-4 h-4 text-[#5B2C6F]" />
            <h3 className="font-display font-bold text-sm text-[#2C1E16]">
              {activeOutlet.mall} Jukebox Vote
            </h3>
          </div>
          <span className="text-[10px] font-bold text-[#5B2C6F]">Live Queue</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {PLAYLIST_GENRES.map((genre) => {
            const selected = state.musicVotes[activeOutlet.id] === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => {
                  sfx.playClick(520, 0.04);
                  voteMusic(activeOutlet.id, genre);
                }}
                className={`p-2 rounded-xl border-2 text-xs font-bold text-left ${
                  selected
                    ? 'bg-[#F7E8B5] border-[#2C1E16] shadow-[0_2px_0_#2C1E16]'
                    : 'bg-[#FAF6F0] border-[#2C1E16]/30 text-[#6B5548]'
                }`}
              >
                {selected ? `♪ ${genre}` : genre}
              </button>
            );
          })}
        </div>
      </div>

      {showQuiz && (
        <ArchetypeQuizModal
          onSelectMascot={setAssignedMascot}
          onClose={() => setShowQuiz(false)}
        />
      )}
    </div>
  );
};
