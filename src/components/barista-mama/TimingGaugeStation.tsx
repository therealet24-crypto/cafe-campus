import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { StationGrade } from '../../types/campus';
import { sfx } from '../../utils/soundEffects';

export type TimingMode =
  | 'tamp'
  | 'extract'
  | 'scoop-ice'
  | 'blend'
  | 'steam'
  | 'warm'
  | 'plate-steady';

interface TimingGaugeStationProps {
  mode: TimingMode;
  stepLabel: string;
  itemName: string;
  isCroissant?: boolean;
  onComplete: (grade: StationGrade) => void;
}

const MODE_CONFIG: Record<
  TimingMode,
  {
    title: string;
    subtitle: string;
    holdLabel: string;
    unitSuffix: string;
    sweetMin: number;
    sweetMax: number;
    goodMin: number;
    goodMax: number;
    speed: number;
  }
> = {
  tamp: {
    title: 'Level & Tamp Puck!',
    subtitle: 'Hold calibrated tamper — release in the green 30lb PSI zone!',
    holdLabel: 'HOLD TO TAMP DOWN',
    unitSuffix: '% PSI',
    sweetMin: 68,
    sweetMax: 90,
    goodMin: 45,
    goodMax: 98,
    speed: 58,
  },
  extract: {
    title: 'Pull Golden Crema Shot!',
    subtitle: 'Hold group-head brew switch — stop inside the crema window!',
    holdLabel: 'HOLD TO EXTRACT',
    unitSuffix: '% CREMA',
    sweetMin: 66,
    sweetMax: 88,
    goodMin: 45,
    goodMax: 96,
    speed: 54,
  },
  'scoop-ice': {
    title: 'Dose Ice & Flavor Base!',
    subtitle: 'Hold ice chute & CBTL powder scoop — stop at the 500ml line!',
    holdLabel: 'HOLD TO FILL BLENDER JUG',
    unitSuffix: '% JUG',
    sweetMin: 66,
    sweetMax: 88,
    goodMin: 45,
    goodMax: 96,
    speed: 56,
  },
  blend: {
    title: 'High-Speed Ice Crush!',
    subtitle: 'Hold sound-shielded blender pulse until velvety smooth!',
    holdLabel: 'HOLD BLENDER PULSE',
    unitSuffix: '% SMOOTH',
    sweetMin: 68,
    sweetMax: 90,
    goodMin: 48,
    goodMax: 97,
    speed: 56,
  },
  steam: {
    title: 'Steam Silky Microfoam!',
    subtitle: 'Hold milk pitcher on wand — stop between 60–65°C!',
    holdLabel: 'HOLD STEAM WAND',
    unitSuffix: '°C',
    sweetMin: 60,
    sweetMax: 80,
    goodMin: 42,
    goodMax: 92,
    speed: 50,
  },
  warm: {
    title: 'Toast Flaky Croissant!',
    subtitle: 'Hold speed-oven timer — pull out when golden & crisp!',
    holdLabel: 'HOLD OVEN TIMER',
    unitSuffix: '% CRISP',
    sweetMin: 66,
    sweetMax: 88,
    goodMin: 45,
    goodMax: 96,
    speed: 55,
  },
  'plate-steady': {
    title: 'Center on Porcelain Plate!',
    subtitle: 'Hold pastry tongs steady — release to set neatly on the plate!',
    holdLabel: 'HOLD & RELEASE TO PLATE',
    unitSuffix: '% ALIGNED',
    sweetMin: 65,
    sweetMax: 90,
    goodMin: 44,
    goodMax: 97,
    speed: 56,
  },
};

export const TimingGaugeStation: React.FC<TimingGaugeStationProps> = ({
  mode,
  stepLabel,
  isCroissant = false,
  onComplete,
}) => {
  const cfg = MODE_CONFIG[mode];
  const [value, setValue] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [resultGrade, setResultGrade] = useState<StationGrade | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const valRef = useRef(0);

  useEffect(() => {
    if (!isHolding || resultGrade) return;

    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dt = (now - lastTimeRef.current) / 1000;
        valRef.current = Math.min(100, valRef.current + cfg.speed * dt);
        setValue(Math.round(valRef.current));

        if (valRef.current >= 100) {
          finishTiming(100);
          return;
        }
      }
      lastTimeRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isHolding, resultGrade]);

  const finishTiming = (finalVal: number) => {
    setIsHolding(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    let grade: StationGrade = 'Miss';
    if (finalVal >= cfg.sweetMin && finalVal <= cfg.sweetMax) {
      grade = 'Perfect';
    } else if (finalVal >= cfg.goodMin && finalVal <= cfg.goodMax) {
      grade = 'Good';
    }

    setResultGrade(grade);
    if (grade === 'Perfect') sfx.playSuccessChime(true);
    else sfx.playClick(grade === 'Good' ? 520 : 280, 0.08);

    // Hold 900ms on the completed stamp so the player clearly sees their grade before moving stations!
    setTimeout(() => onComplete(grade), 900);
  };

  const handlePressStart = (e: React.PointerEvent) => {
    if (resultGrade) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    sfx.playClick(420, 0.04);
    setIsHolding(true);
  };

  const handlePressEnd = () => {
    if (!isHolding || resultGrade) return;
    finishTiming(valRef.current);
  };

  const displayMetric = mode === 'steam' ? Math.round(22 + (value / 100) * 58) : value;
  const inSweetSpot = value >= cfg.sweetMin && value <= cfg.sweetMax;

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="text-center">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[#2C1E16] text-[10px] font-extrabold uppercase">
          {stepLabel}
        </span>
        <h3 className="font-display text-lg font-extrabold text-[#2C1E16] mt-0.5">
          {cfg.title}
        </h3>
        <p className="text-[11px] text-[#6B5548] leading-tight">{cfg.subtitle}</p>
      </div>

      {/* Category-Authentic Appliance / Item Visual inside Pop-Out */}
      <svg className="w-52 h-22 pointer-events-none" viewBox="0 0 210 90">
        {mode === 'tamp' && (
          <>
            <path d="M58 58 L138 58 L131 80 L65 80 Z" fill="#D8D4CE" stroke="#2C1E16" strokeWidth="3" />
            <rect x="138" y="62" width="52" height="8" rx="4" fill="#2C1E16" />
            <ellipse cx="98" cy="58" rx="34" ry="6" fill="#4A2C1D" />
            <g transform={`translate(0, ${(value / 100) * 24})`}>
              <rect x="68" y="22" width="60" height="11" rx="3" fill="#E2DFDA" stroke="#2C1E16" strokeWidth="2.5" />
              <path d="M88 22 L92 4 L104 4 L108 22 Z" fill="#7B482B" stroke="#2C1E16" strokeWidth="2.5" />
            </g>
          </>
        )}
        {mode === 'extract' && (
          <>
            <rect x="74" y="4" width="62" height="16" rx="3" fill="#2C1E16" />
            {isHolding && (
              <>
                <line x1="92" y1="20" x2="92" y2="68" stroke="#6B3F26" strokeWidth="5" />
                <line x1="118" y1="20" x2="118" y2="68" stroke="#C68B3C" strokeWidth="5" />
              </>
            )}
            <path d="M72 48 L138 48 L132 84 L78 84 Z" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="3" />
            <rect x="78" y={82 - (value / 100) * 28} width="54" height={(value / 100) * 28} fill="#6B3F26" />
            {value > 20 && <rect x="77" y={80 - (value / 100) * 28} width="56" height="4" fill="#D4AF37" />}
          </>
        )}
        {(mode === 'scoop-ice' || mode === 'blend') && (
          <>
            <polygon points="70,12 140,12 130,82 80,82" fill="#EBF5FA" stroke="#2C1E16" strokeWidth="3" />
            <polygon
              points={`78,${80 - (value / 100) * 56} 132,${80 - (value / 100) * 56} 128,80 82,80`}
              fill={mode === 'scoop-ice' ? '#B3E5FC' : '#6B422B'}
            />
            <line x1="122" y1="32" x2="134" y2="32" stroke="#2E7D32" strokeWidth="2.5" />
          </>
        )}
        {mode === 'steam' && (
          <>
            <line x1="88" y1="4" x2="88" y2="56" stroke="#D8D4CE" strokeWidth="5" strokeLinecap="round" />
            <path d="M72 28 L132 28 L126 82 L78 82 Z" fill="#E4E1DC" stroke="#2C1E16" strokeWidth="3" />
            {isHolding && (
              <>
                <circle cx="88" cy="18" r="6" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="1.5" />
                <circle cx="108" cy="14" r="8" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="1.5" />
              </>
            )}
          </>
        )}
        {mode === 'warm' && (
          <>
            {/* Speed-Oven Interior + Crescent Croissant */}
            <rect x="48" y="10" width="114" height="72" rx="8" fill="#FFE08C" stroke="#2C1E16" strokeWidth="3" />
            <line x1="54" y1="20" x2="156" y2="20" stroke="#E65100" strokeWidth="3" />
            <path
              d="M72 58 Q105 28 138 58 Q120 68 105 56 Q90 68 72 58 Z"
              fill={value > 60 ? '#D9822B' : '#F3C677'}
              stroke="#2C1E16"
              strokeWidth="2.5"
            />
          </>
        )}
        {mode === 'plate-steady' && (
          <>
            {/* Oval Dessert Plate + Triangular Cake Wedge OR Crescent Croissant */}
            <ellipse cx="105" cy="68" rx="76" ry="16" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="3" />
            {isCroissant ? (
              <path
                d="M74 62 Q105 34 136 62 Q118 70 105 58 Q92 70 74 62 Z"
                fill="#D9822B"
                stroke="#2C1E16"
                strokeWidth="2.5"
                transform={`translate(${(value - 76) * 0.35}, 0)`}
              />
            ) : (
              <g transform={`translate(${(value - 76) * 0.35}, 0)`}>
                <polygon points="74,56 136,64 136,72 74,64" fill="#8C583A" stroke="#2C1E16" strokeWidth="2" />
                <polygon points="74,40 136,48 136,64 74,56" fill="#F7DC88" stroke="#2C1E16" strokeWidth="2" />
                <polygon points="74,40 128,26 136,48" fill="#FCE8A6" stroke="#2C1E16" strokeWidth="2" />
              </g>
            )}
          </>
        )}
      </svg>

      {/* Precision Sweet-Spot Gauge */}
      <div className="w-full">
        <div className="w-full h-8 bg-[#F3ECE1] border-2 border-[#2C1E16] rounded-xl p-1 relative overflow-hidden">
          <div
            className="absolute top-1 bottom-1 bg-[#D4AF37]/30 rounded-md"
            style={{ left: `${cfg.goodMin}%`, width: `${cfg.goodMax - cfg.goodMin}%` }}
          />
          <div
            className="absolute top-1 bottom-1 bg-[#2E7D32]/40 border-x-2 border-[#2E7D32]"
            style={{ left: `${cfg.sweetMin}%`, width: `${cfg.sweetMax - cfg.sweetMin}%` }}
          />
          <div
            className="h-full rounded-lg flex items-center justify-end pr-0.5"
            style={{
              width: `${Math.max(4, value)}%`,
              backgroundColor: inSweetSpot ? '#2E7D32' : '#5B2C6F',
            }}
          >
            <div className="w-1.5 h-4 bg-white rounded-full border border-[#2C1E16]" />
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between text-xs font-extrabold">
          <span className="tabular-nums text-[#2C1E16]">
            {displayMetric}
            {cfg.unitSuffix}
          </span>
          <span className="text-[#2E7D32]">Release in Green Zone</span>
        </div>
      </div>

      {resultGrade ? (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className={`w-full py-2.5 rounded-2xl font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 border-[#2C1E16] ${
            resultGrade === 'Perfect'
              ? 'bg-[#2E7D32] text-white'
              : resultGrade === 'Good'
              ? 'bg-[#D4AF37] text-[#2C1E16]'
              : 'bg-[#C84B31] text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          STEP COMPLETE • {resultGrade.toUpperCase()}!
        </motion.div>
      ) : (
        <button
          type="button"
          onPointerDown={handlePressStart}
          onPointerUp={handlePressEnd}
          onPointerCancel={handlePressEnd}
          className={`tactile-btn w-full py-2.5 rounded-2xl font-display text-sm font-extrabold tracking-wide touch-none ${
            isHolding ? 'bg-[#D4AF37] text-[#2C1E16]' : 'bg-[#5B2C6F] text-white'
          }`}
        >
          {isHolding ? 'RELEASE IN GREEN ZONE!' : cfg.holdLabel}
        </button>
      )}
    </div>
  );
};
