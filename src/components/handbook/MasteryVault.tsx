import React from 'react';
import { Award, Check, Play, Ticket } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CBTL_MENU_ITEMS } from '../../data/menuItems';
import { MASTERY_TARGET_COUNT } from '../../utils/gameScoring';
import { AssetImage } from '../layout/AssetImage';
import { sfx } from '../../utils/soundEffects';

interface MasteryVaultProps {
  onJumpToCraftItem: (itemId: string) => void;
}

export const MasteryVault: React.FC<MasteryVaultProps> = ({ onJumpToCraftItem }) => {
  const { state, redeemMasteryVoucher } = useCampus();

  return (
    <div className="space-y-4">
      {/* Explanation Header */}
      <div className="game-card-parchment p-3.5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#D4AF37] border-2 border-[#2C1E16] flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-[#2C1E16]" />
        </div>
        <div>
          <h3 className="font-display font-bold text-sm text-[#2C1E16]">
            10-Craft CBTL Menu Mastery
          </h3>
          <p className="text-xs text-[#6B5548]">
            Make any real CBTL drink or cake <strong>10 times</strong> in Barista Mama to unlock a <strong>FREE / Heavily Discounted Voucher</strong>!
          </p>
        </div>
      </div>

      {/* Active Unlocked Vouchers Wallet */}
      {state.masteryVouchers.length > 0 && (
        <div className="game-card p-3.5 bg-[#FFFDF9] space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#5B2C6F] uppercase">
            <Ticket className="w-4 h-4" /> Unlocked Free Item Vouchers
          </div>
          {state.masteryVouchers.map((v) => (
            <div
              key={v.id}
              className="p-3 rounded-xl bg-[#F7E8B5] border-2 border-[#2C1E16] flex items-center justify-between gap-2"
            >
              <div>
                <div className="font-display font-extrabold text-xs text-[#2C1E16]">
                  {v.rewardTitle}
                </div>
                <div className="text-[10px] font-semibold text-[#6B5548]">
                  Earned on {v.unlockedAt} • Show at any SG counter
                </div>
              </div>
              {v.redeemed ? (
                <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-[#2C1E16] text-[10px] font-bold text-[#2E7D32] flex items-center gap-1">
                  <Check className="w-3 h-3" /> Redeemed
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sfx.playSuccessChime(true);
                    redeemMasteryVoucher(v.id);
                  }}
                  className="tactile-btn px-3 py-1.5 rounded-xl bg-[#5B2C6F] text-white text-[11px] font-extrabold"
                >
                  Use QR
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* All 11 Authentic CBTL Menu Items Mastery Progress */}
      <div className="space-y-2.5">
        {CBTL_MENU_ITEMS.map((item) => {
          const count = state.skuMastery[item.id] ?? 0;
          const mastered = count >= MASTERY_TARGET_COUNT;

          return (
            <div key={item.id} className="game-card p-3 flex items-center gap-3">
              <AssetImage
                assetKey={item.assetKey}
                className="w-14 h-14"
                fallbackBadge={item.name}
                compact
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display font-bold text-xs text-[#2C1E16] truncate">
                    {item.name}
                  </h4>
                  <span className="text-xs font-extrabold text-[#5B2C6F] tabular-nums shrink-0">
                    {Math.min(count, 10)}/10
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-[#6B5548] truncate mt-0.5">
                  Reward: {item.masteryRewardTitle}
                </p>
                <div className="w-full h-2.5 bg-[#F3ECE1] border border-[#2C1E16] rounded-full overflow-hidden mt-1.5">
                  <div
                    className={`h-full ${mastered ? 'bg-[#2E7D32]' : 'bg-[#D4AF37]'}`}
                    style={{ width: `${Math.min(100, (count / 10) * 100)}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onJumpToCraftItem(item.id)}
                className="tactile-btn px-2.5 py-2 rounded-xl bg-[#FAF6F0] text-[#2C1E16] text-[10px] font-extrabold flex items-center gap-1 shrink-0"
              >
                <Play className="w-3 h-3 fill-[#5B2C6F] text-[#5B2C6F]" />
                Craft
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
