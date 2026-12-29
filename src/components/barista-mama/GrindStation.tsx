import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, RotateCw } from 'lucide-react';
import { StationGrade } from '../../types/campus';
import { sfx } from '../../utils/soundEffects';

interface GrindStationProps {
  itemName: string;
  variant?: 'espresso-grind' | 'matcha-whisk';
  onComplete: (grade: StationGrade) => void;
}

export const GrindStation: React.FC<GrindStationProps> = ({
  itemName,
  variant = 'espresso-grind',
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [angleDeg, setAngleDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [finished, setFinished] = useState(false);

  const dialRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number | null>(null);
  const accumRef = useRef(0);

  const isMatcha = variant === 'matcha-whisk';

  const getPointerAngle = (clientX: number, clientY: number) => {
    const rect = dialRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (finished) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    lastAngleRef.current = getPointerAngle(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || finished) return;
    const current = getPointerAngle(e.clientX, e.clientY);
    if (lastAngleRef.current !== null) {
      let delta = current - lastAngleRef.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      const absDelta = Math.abs(delta);
      if (absDelta > 2 && absDelta < 75) {
        accumRef.current = Math.min(100, accumRef.current + absDelta * 0.18);
        const rounded = Math.round(accumRef.current);
        setProgress(rounded);
        setAngleDeg((prev) => prev + delta);
        if (rounded % 20 === 0) sfx.playClick(340 + rounded * 2, 0.03);

        if (accumRef.current >= 100 && !finished) {
          setFinished(true);
          setIsDragging(false);
          sfx.playSuccessChime(true);
          // Hold 900ms on completion badge so the player sees the step finish clearly!
          setTimeout(() => onComplete('Perfect'), 900);
        }
      }
    }
    lastAngleRef.current = current;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    lastAngleRef.current = null;
  };

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="text-center">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[#2C1E16] text-[10px] font-extrabold uppercase">
          {isMatcha ? 'Prep Bar • Bamboo Whisk' : 'Burr Grinder • Circular Scrub'}
        </span>
        <h3 className="font-display text-lg font-extrabold text-[#2C1E16] mt-0.5">
          {isMatcha ? 'Whisk Ceremonial Matcha!' : 'Grind 18g Espresso Beans!'}
        </h3>
        <p className="text-[11px] text-[#6B5548] leading-tight">
          {isMatcha
            ? 'Scrub in circles to froth emerald matcha in the chawan bowl'
            : `Scrub in circles to dose portafilter for ${itemName}`}
        </p>
      </div>

      {/* Circular Scrub Wheel */}
      <div
        ref={dialRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-32 h-32 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none"
      >
        <svg className="w-full h-full -rotate-90" viewBox="0 0 136 136">
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill={isMatcha ? '#DFEFE0' : '#F3ECE1'}
            stroke="#2C1E16"
            strokeWidth="3.5"
          />
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="none"
            stroke={isMatcha ? '#2E7D32' : '#5B2C6F'}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>

        <motion.div
          animate={{ rotate: angleDeg }}
          transition={{ type: 'tween', duration: 0.04 }}
          className="absolute w-22 h-22 rounded-full bg-[#FFFDF9] border-[2.5px] border-[#2C1E16] shadow-[0_3px_0_#2C1E16] flex flex-col items-center justify-center pointer-events-none"
        >
          <div
            className={`w-2.5 h-2.5 rounded-full border border-[#2C1E16] mb-0.5 ${
              isMatcha ? 'bg-[#2E7D32]' : 'bg-[#D4AF37]'
            }`}
          />
          <RotateCw className="w-4 h-4 text-[#2C1E16]" />
          <span className="font-display text-sm font-extrabold text-[#2C1E16] tabular-nums">
            {progress}%
          </span>
        </motion.div>
      </div>

      {finished ? (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="w-full py-2.5 rounded-2xl bg-[#2E7D32] text-white font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 border-[#2C1E16]"
        >
          <CheckCircle2 className="w-4 h-4" />
          STEP COMPLETE • {isMatcha ? 'SILKY MATCHA WHISKED!' : '18.0g DOSED PERFECTLY!'}
        </motion.div>
      ) : (
        <svg className="w-44 h-11 pointer-events-none" viewBox="0 0 180 44">
          <ellipse
            cx="72"
            cy="24"
            rx={Math.max(4, (progress / 100) * 24)}
            ry={Math.max(2, (progress / 100) * 10)}
            fill={isMatcha ? '#4CAF50' : '#4A2C1D'}
            stroke="#2C1E16"
            strokeWidth="1.5"
          />
          <path
            d="M44 24 L100 24 L94 39 L50 39 Z"
            fill={isMatcha ? '#FFFDF9' : '#D8D4CE'}
            stroke="#2C1E16"
            strokeWidth="2.5"
          />
          {!isMatcha && <rect x="100" y="27" width="60" height="7" rx="3.5" fill="#2C1E16" />}
        </svg>
      )}
    </div>
  );
};
