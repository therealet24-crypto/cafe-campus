import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { COVER_STICKERS } from '../../data/quests';
import { DieCutSticker } from '../layout/DieCutSticker';
import { QuestLog } from './QuestLog';
import { StampRally } from './StampRally';
import { MasteryVault } from './MasteryVault';
import { SquishyShelf } from './SquishyShelf';

export type HandbookTab = 'quests' | 'stamps' | 'mastery' | 'squishies';

interface CafeHandbookProps {
  initialTab?: HandbookTab;
  onJumpToCraftItem: (itemId: string) => void;
}

export const CafeHandbook: React.FC<CafeHandbookProps> = ({
  initialTab = 'quests',
  onJumpToCraftItem,
}) => {
  const { state } = useCampus();
  const [activeTab, setActiveTab] = useState<HandbookTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const tabs: { id: HandbookTab; label: string }[] = [
    { id: 'quests', label: 'Quests' },
    { id: 'stamps', label: 'Passport' },
    { id: 'mastery', label: '10x Free' },
    { id: 'squishies', label: 'Squishies' },
  ];

  return (
    <div className="space-y-3 pb-3">
      {/* Pocket Field-Guide Cover Header + Unlocked Social Stickers */}
      <div className="game-card p-3.5 bg-[#5B2C6F] text-white relative overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#F7E8B5]">
              <BookOpen className="w-3 h-3" /> Campus Friends Compendium
            </div>
            <h2 className="font-display text-xl font-extrabold mt-0.5">
              Café Handbook
            </h2>
          </div>

          <div className="flex items-center -space-x-2.5">
            {COVER_STICKERS.filter(
              (s) => state.stamps[s.outletId] || state.unlockedStickers.includes(s.id)
            ).map((sticker, idx) => (
              <DieCutSticker
                key={sticker.id}
                assetKey={sticker.assetKey}
                alt={sticker.label}
                className={`w-10 h-10 ${idx % 2 === 0 ? '-rotate-6' : 'rotate-6'}`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 mt-3">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-1 rounded-xl font-display font-bold text-[11px] border-2 border-[#2C1E16] transition-transform ${
                  active
                    ? 'bg-[#D4AF37] text-[#2C1E16] shadow-[0_2px_0_#2C1E16]'
                    : 'bg-[#FFFDF9]/95 text-[#2C1E16] opacity-85'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'quests' && <QuestLog />}
      {activeTab === 'stamps' && <StampRally />}
      {activeTab === 'mastery' && <MasteryVault onJumpToCraftItem={onJumpToCraftItem} />}
      {activeTab === 'squishies' && <SquishyShelf />}
    </div>
  );
};
