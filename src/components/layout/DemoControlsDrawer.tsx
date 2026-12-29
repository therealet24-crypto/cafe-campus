import React, { useState } from 'react';
import { FastForward, RotateCcw, SlidersHorizontal, Zap } from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CBTL_MENU_ITEMS } from '../../data/menuItems';

export const DemoControlsDrawer: React.FC = () => {
  const { state, simulateNextDay, boostItemMasteryDemo, resetDemoState } = useCampus();
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full py-1.5 px-3 rounded-xl border border-dashed border-[#2C1E16]/40 bg-[#F3ECE1]/70 text-[11px] font-bold text-[#6B5548] flex items-center justify-between"
      >
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#5B2C6F]" />
          Reviewer Demo Controls (Day {state.dayNumber})
        </span>
        <span>{open ? 'Hide' : 'Expand'}</span>
      </button>

      {open && (
        <div className="mt-1.5 p-2.5 rounded-xl border-2 border-[#2C1E16] bg-[#FFFDF9] grid grid-cols-3 gap-1.5 text-[10px] font-extrabold">
          <button
            type="button"
            onClick={simulateNextDay}
            className="p-2 rounded-lg bg-[#FAF6F0] border border-[#2C1E16] flex flex-col items-center gap-1 text-[#2C1E16]"
          >
            <FastForward className="w-3.5 h-3.5 text-[#5B2C6F]" />
            Next Day
          </button>
          <button
            type="button"
            onClick={() => boostItemMasteryDemo(CBTL_MENU_ITEMS[0].id)}
            className="p-2 rounded-lg bg-[#FAF6F0] border border-[#2C1E16] flex flex-col items-center gap-1 text-[#2C1E16]"
          >
            <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
            Mocha 9/10
          </button>
          <button
            type="button"
            onClick={resetDemoState}
            className="p-2 rounded-lg bg-[#FAF6F0] border border-[#2C1E16] flex flex-col items-center gap-1 text-[#C84B31]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
        </div>
      )}
    </div>
  );
};
