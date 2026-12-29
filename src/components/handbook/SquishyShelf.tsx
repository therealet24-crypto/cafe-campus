import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { AssetImage } from '../layout/AssetImage';
import { sfx } from '../../utils/soundEffects';

const ALL_SQUISHIES = [
  { key: 'squishy-latte', name: 'Locked-In Latte', source: 'Outlet 1 Stamp (Forum)' },
  { key: 'squishy-brownie', name: 'Burnt-Out Brownie', source: 'Outlet 2 Stamp (Le Quest)' },
  { key: 'squishy-frappe', name: 'Flow-State Frappé', source: 'Outlet 3 Stamp (Downtown East)' },
  { key: 'squishy-croissant', name: 'Care-Free Croissant', source: 'AMK Hub Stamp' },
  { key: 'squishy-golden-bean', name: 'Golden Bean (Limited)', source: 'Complete All 4 Stamps!' },
];

export const SquishyShelf: React.FC = () => {
  const { state } = useCampus();
  const [bouncingKey, setBouncingKey] = useState<string | null>(null);

  const handleSquishTap = (key: string, unlocked: boolean) => {
    if (!unlocked) return;
    sfx.playClick(680, 0.06);
    setBouncingKey(key);
    setTimeout(() => setBouncingKey(null), 420);
  };

  return (
    <div className="space-y-3">
      <div className="game-card-parchment p-3">
        <h3 className="font-display font-bold text-sm text-[#2C1E16]">
          Squishy Trophy Shelf
        </h3>
        <p className="text-[11px] text-[#6B5548]">
          Collect plushies from the 4-Outlet Stamp Rally. Tap any unlocked plushie to squish it!
        </p>
      </div>

      <div className="game-card p-3.5 bg-[#F3ECE1] grid grid-cols-2 gap-2.5">
        {ALL_SQUISHIES.map((sq) => {
          const unlocked = state.unlockedSquishies.includes(sq.key);
          const isBouncing = bouncingKey === sq.key;

          return (
            <motion.div
              key={sq.key}
              whileHover={unlocked ? { rotateX: 6, rotateY: -6 } : undefined}
              animate={
                isBouncing
                  ? { scaleX: [1, 1.24, 0.88, 1.06, 1], scaleY: [1, 0.76, 1.14, 0.96, 1] }
                  : { scaleX: 1, scaleY: 1 }
              }
              transition={{ duration: 0.4 }}
              onClick={() => handleSquishTap(sq.key, unlocked)}
              className={`p-3 rounded-2xl border-2 border-[#2C1E16] flex flex-col items-center text-center shadow-[0_4px_0_#8C6239] ${
                unlocked
                  ? 'bg-[#FFFDF9] cursor-pointer'
                  : 'bg-[#E5DDD0] opacity-75 cursor-not-allowed'
              } ${sq.key === 'squishy-golden-bean' ? 'col-span-2' : ''}`}
            >
              {unlocked ? (
                <AssetImage
                  assetKey={sq.key}
                  className="w-24 h-24"
                  fallbackBadge={sq.name}
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#2C1E16]/35 bg-[#FAF6F0]/60 flex flex-col items-center justify-center">
                  <Lock className="w-5 h-5 text-[#6B5548]" />
                  <span className="text-[9px] font-bold text-[#6B5548] mt-1">Locked</span>
                </div>
              )}
              <div className="font-display font-bold text-xs text-[#2C1E16] mt-1.5">
                {sq.name}
              </div>
              <div className="text-[10px] text-[#6B5548]">{sq.source}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
