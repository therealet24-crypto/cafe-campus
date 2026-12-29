import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Battery,
  BookOpen,
  Coffee,
  Compass,
  FastForward,
  Flame,
  Home,
  RotateCcw,
  SlidersHorizontal,
  Ticket,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CBTL_MENU_ITEMS } from '../../data/menuItems';

export type MainTab = 'home' | 'barista' | 'handbook' | 'hub';

interface AppShellProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  children: React.ReactNode;
}

/**
 * Native Mobile UI/UX Frame:
 * - On Laptop/Desktop (`sm:`): Renders a centered iPhone-proportioned mobile bezel
 *   (`h-[min(94dvh,820px)] w-[396px]`) inside a `h-dvh overflow-hidden` screen so
 *   you NEVER need to scroll the browser window on laptop!
 * - On Mobile Phones (`< sm`): Fills `h-dvh w-full` edge-to-edge like a native app.
 */
export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  children,
}) => {
  const { state, simulateNextDay, boostItemMasteryDemo, resetDemoState } = useCampus();
  const [showDemoModal, setShowDemoModal] = useState(false);

  const activeVouchers =
    state.masteryVouchers.filter((v) => !v.redeemed).length + state.freeDrinkTokens;

  const navItems: { id: MainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'barista', label: 'Barista', icon: <Coffee className="w-4 h-4" /> },
    { id: 'handbook', label: 'Handbook', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'hub', label: 'Campus', icon: <Compass className="w-4 h-4" /> },
  ];

  const isLockedGameTab = activeTab === 'barista';

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#E5DCD0] paper-grain flex items-center justify-center">
      {/* Centered Mobile Phone Device Frame (67% zoomed-out iPhone 393x852 POV on Laptop; transform scopes fixed modals inside the bezel!) */}
      <div className="w-full h-dvh laptop-phone-pov sm:rounded-[44px] sm:border-[7px] border-[#2C1E16] bg-[#FAF6F0] sm:shadow-[0_24px_60px_rgba(44,30,22,0.32)] flex flex-col overflow-hidden relative">
        {/* Subtle Mobile Status Bar on Laptop Frame */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-2 pb-1 bg-[#FAF6F0] text-[10px] font-extrabold text-[#2C1E16] shrink-0 select-none">
          <span className="tabular-nums">9:41</span>
          <div className="w-20 h-4 rounded-full bg-[#2C1E16]" />
          <div className="flex items-center gap-1">
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Official CBTL App Header */}
        <header className="shrink-0 bg-[#FAF6F0] border-b-[2px] border-[#2C1E16] px-3 py-2 flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2 text-left cursor-pointer min-w-0"
          >
            <img
              src="/assets/images/cbtl-logo.png"
              alt="The Coffee Bean & Tea Leaf"
              className="w-8 h-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-xs leading-tight text-[#2C1E16] truncate">
                Café Campus
              </h1>
              <span className="text-[9px] font-bold text-[#5B2C6F] block truncate">
                Coffee Bean & Tea Leaf
              </span>
            </div>
          </button>

          {/* Compact Mobile Status Pills + Demo Gear */}
          <div className="flex items-center gap-1 tabular-nums shrink-0">
            <div className="px-2 py-0.5 rounded-xl bg-[#F7E8B5] border-2 border-[#2C1E16] text-[11px] font-extrabold text-[#2C1E16]">
              {state.beans}B
            </div>
            <div
              className="px-1.5 py-0.5 rounded-xl bg-[#FFFDF9] border-2 border-[#2C1E16] text-[11px] font-extrabold text-[#C84B31] flex items-center gap-0.5"
              title="7-Day Streak"
            >
              <Flame className="w-3 h-3 fill-current" />
              {state.streakDays}d
            </div>
            {activeVouchers > 0 && (
              <button
                type="button"
                onClick={() => onSelectTab('handbook')}
                className="px-1.5 py-0.5 rounded-xl bg-[#5B2C6F] border-2 border-[#2C1E16] text-[11px] font-extrabold text-white flex items-center gap-0.5"
                title="Unlocked Vouchers"
              >
                <Ticket className="w-3 h-3 text-[#D4AF37]" />
                {activeVouchers}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="p-1 rounded-xl bg-[#F3ECE1] border-2 border-[#2C1E16] text-[#5B2C6F]"
              title="Reviewer Demo Controls"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Internal App Screen Viewport (Zero Browser Scroll!) */}
        <main
          className={`flex-1 min-h-0 px-3 py-2.5 ${
            isLockedGameTab
              ? 'overflow-hidden flex flex-col'
              : 'overflow-y-auto overscroll-contain mobile-scroll'
          }`}
        >
          {children}
        </main>

        {/* Pinned Native Mobile Bottom Tab Bar */}
        <nav className="shrink-0 bg-[#FFFDF9] border-t-[2px] border-[#2C1E16] px-2.5 py-1.5 sm:pb-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="relative py-1.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 font-display font-bold cursor-pointer"
                >
                  {active && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      className="absolute inset-0 rounded-2xl bg-[#D4AF37] border-2 border-[#2C1E16] shadow-[0_2px_0_#2C1E16]"
                    />
                  )}
                  <span className="relative z-10 text-[#2C1E16]">{item.icon}</span>
                  <span className="relative z-10 text-[10px] text-[#2C1E16]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Clean Reviewer Demo Controls Sheet inside Phone Frame */}
        {showDemoModal && (
          <div className="absolute inset-0 z-50 bg-[#2C1E16]/60 flex items-end justify-center p-3">
            <div className="game-card w-full p-4 bg-[#FFFDF9] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-sm text-[#2C1E16]">
                  Reviewer Demo Controls (Day {state.dayNumber})
                </span>
                <button
                  type="button"
                  onClick={() => setShowDemoModal(false)}
                  className="p-1 rounded-lg border-2 border-[#2C1E16] bg-[#FAF6F0]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] font-extrabold">
                <button
                  type="button"
                  onClick={() => {
                    simulateNextDay();
                    setShowDemoModal(false);
                  }}
                  className="tactile-btn p-2.5 rounded-xl bg-[#FAF6F0] flex flex-col items-center gap-1 text-[#2C1E16]"
                >
                  <FastForward className="w-4 h-4 text-[#5B2C6F]" />
                  Next Day
                </button>
                <button
                  type="button"
                  onClick={() => {
                    boostItemMasteryDemo(CBTL_MENU_ITEMS[0].id);
                    setShowDemoModal(false);
                  }}
                  className="tactile-btn p-2.5 rounded-xl bg-[#FAF6F0] flex flex-col items-center gap-1 text-[#2C1E16]"
                >
                  <Zap className="w-4 h-4 text-[#D4AF37]" />
                  Mocha 9/10
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoState();
                    setShowDemoModal(false);
                  }}
                  className="tactile-btn p-2.5 rounded-xl bg-[#FAF6F0] flex flex-col items-center gap-1 text-[#C84B31]"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset All
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
