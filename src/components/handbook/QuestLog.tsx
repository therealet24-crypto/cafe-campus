import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { DAILY_QUESTS } from '../../data/quests';
import { sfx } from '../../utils/soundEffects';

export const QuestLog: React.FC = () => {
  const { state, claimQuest } = useCampus();
  const [burstQuestId, setBurstQuestId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState('08:42:19');

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setTimeLeft(`${h}:${m}:${s}`);
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleClaim = (questId: string) => {
    const won = claimQuest(questId);
    if (won > 0) {
      sfx.playSuccessChime(true);
      setBurstQuestId(questId);
      setTimeout(() => setBurstQuestId(null), 900);
    }
  };

  return (
    <div className="space-y-3">
      {/* Daily Timer Strip */}
      <div className="flex items-center justify-between bg-[#F3ECE1] border-2 border-[#2C1E16] rounded-xl px-3 py-2">
        <span className="text-xs font-extrabold text-[#2C1E16] uppercase tracking-wide">
          Day {state.dayNumber} Daily Quests
        </span>
        <span className="flex items-center gap-1 text-xs font-bold text-[#5B2C6F] tabular-nums">
          <Clock className="w-3.5 h-3.5" /> Resets in {timeLeft}
        </span>
      </div>

      {DAILY_QUESTS.map((quest) => {
        const progress = Math.min(quest.target, state.questProgress[quest.id] ?? 0);
        const claimed = Boolean(state.questClaimed[quest.id]);
        const canClaim = progress >= quest.target && !claimed;

        return (
          <div
            key={quest.id}
            className="game-card p-3.5 relative overflow-hidden"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h4 className="font-display font-bold text-sm text-[#2C1E16]">
                  {quest.title}
                </h4>
                <p className="text-xs text-[#6B5548] mt-0.5">{quest.description}</p>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-[#F7E8B5] border-2 border-[#2C1E16] text-xs font-extrabold text-[#2C1E16] shrink-0 tabular-nums">
                +{quest.rewardBeans} Beans
              </span>
            </div>

            {/* Progress + Tactile Claim Button */}
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1">
                <div className="w-full h-3 bg-[#F3ECE1] border-2 border-[#2C1E16] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(progress / quest.target) * 100}%` }}
                    className="h-full bg-[#5B2C6F]"
                  />
                </div>
                <span className="text-[10px] font-bold text-[#6B5548] tabular-nums">
                  Progress: {progress}/{quest.target}
                </span>
              </div>

              {claimed ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E9E2D8] border-2 border-[#2C1E16]/40 text-xs font-bold text-[#6B5548]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32]" /> Claimed
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canClaim}
                  onClick={() => handleClaim(quest.id)}
                  className={`tactile-btn px-3.5 py-2 rounded-xl font-display font-extrabold text-xs flex items-center gap-1.5 ${
                    canClaim
                      ? 'bg-[#D4AF37] text-[#2C1E16]'
                      : 'bg-[#F3ECE1] text-[#6B5548]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  CLAIM REWARD
                </button>
              )}
            </div>

            {/* SVG Confetti / Bean Burst on Claim */}
            {burstQuestId === quest.id && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 300 100"
              >
                {[
                  { cx: 220, cy: 50, dx: -40, dy: -30, fill: '#D4AF37' },
                  { cx: 230, cy: 50, dx: 35, dy: -35, fill: '#5B2C6F' },
                  { cx: 225, cy: 55, dx: -25, dy: 28, fill: '#2E7D32' },
                  { cx: 240, cy: 55, dx: 40, dy: 22, fill: '#D4AF37' },
                  { cx: 215, cy: 45, dx: 5, dy: -40, fill: '#C84B31' },
                ].map((p, idx) => (
                  <motion.circle
                    key={idx}
                    cx={p.cx}
                    cy={p.cy}
                    r="5"
                    fill={p.fill}
                    stroke="#2C1E16"
                    strokeWidth="1.5"
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{ x: p.dx, y: p.dy, opacity: 0, scale: 0.4 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  />
                ))}
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
