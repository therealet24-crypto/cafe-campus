import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { LatteArtPattern, StationGrade } from '../../types/campus';
import { sfx } from '../../utils/soundEffects';

interface TracePourStationProps {
  pattern: LatteArtPattern;
  garnishLabel: string;
  isMatcha?: boolean;
  onComplete: (grade: StationGrade) => void;
}

const PATTERN_PATHS: Record<LatteArtPattern, { label: string; points: [number, number][] }> = {
  heart: {
    label: 'Pour Heart Latte Art!',
    points: [
      [90, 126],
      [60, 96],
      [50, 68],
      [68, 50],
      [90, 68],
      [112, 50],
      [130, 68],
      [120, 96],
      [90, 126],
    ],
  },
  tulip: {
    label: 'Pour Tulip Foam Art!',
    points: [
      [90, 130],
      [90, 96],
      [62, 76],
      [90, 60],
      [118, 76],
      [90, 96],
      [72, 48],
      [90, 38],
      [108, 48],
    ],
  },
  rosetta: {
    label: 'Pour Rosetta Leaf!',
    points: [
      [90, 132],
      [66, 112],
      [114, 100],
      [70, 86],
      [110, 72],
      [76, 58],
      [104, 46],
      [90, 36],
    ],
  },
  drizzle: {
    label: 'Pour Caramel Crosshatch!',
    points: [
      [48, 112],
      [132, 112],
      [56, 86],
      [124, 86],
      [66, 62],
      [114, 62],
      [90, 42],
    ],
  },
};

/**
 * Strictly used for Hot Ceramic Mug Drinks (Latte, Cappuccino, Macchiato, Matcha).
 */
export const TracePourStation: React.FC<TracePourStationProps> = ({
  pattern,
  garnishLabel,
  isMatcha = false,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [traceCoverage, setTraceCoverage] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [doneGrade, setDoneGrade] = useState<StationGrade | null>(null);
  const hitCheckpointsRef = useRef<Set<number>>(new Set());

  const cfg = PATTERN_PATHS[pattern];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Ceramic Mug Handle on right
    ctx.beginPath();
    ctx.roundRect(148, 70, 24, 32, 8);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2C1E16';
    ctx.stroke();

    // Ceramic Mug Rim + Espresso/Matcha Crema Surface
    ctx.beginPath();
    ctx.arc(90, 86, 68, 0, Math.PI * 2);
    ctx.fillStyle = isMatcha ? '#4E944F' : '#8D5836';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#FFFDF9';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(90, 86, 71, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2C1E16';
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    cfg.points.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.55)';
    ctx.stroke();
    ctx.restore();
  }, [pattern, isMatcha]);

  const getCanvasPoint = (e: React.PointerEvent): [number, number] => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return [
      ((e.clientX - rect.left) * canvas.width) / rect.width,
      ((e.clientY - rect.top) * canvas.height) / rect.height,
    ];
  };

  const drawRibbonSegment = (x: number, y: number, isStart = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (isStart) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#FFFDF7';
      ctx.stroke();
    }

    cfg.points.forEach(([px, py], idx) => {
      if (Math.hypot(x - px, y - py) < 22) {
        hitCheckpointsRef.current.add(idx);
      }
    });

    setTraceCoverage(
      Math.min(100, Math.round((hitCheckpointsRef.current.size / cfg.points.length) * 100))
    );
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (doneGrade) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    const [x, y] = getCanvasPoint(e);
    drawRibbonSegment(x, y, true);
    sfx.playClick(620, 0.03);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || doneGrade) return;
    const [x, y] = getCanvasPoint(e);
    drawRibbonSegment(x, y, false);
  };

  const handleFinishGarnish = () => {
    if (doneGrade) return;
    const grade: StationGrade =
      traceCoverage >= 70 ? 'Perfect' : traceCoverage >= 38 ? 'Good' : 'Miss';
    setDoneGrade(grade);
    sfx.playSuccessChime(grade === 'Perfect');
    setTimeout(() => onComplete(grade), 900);
  };

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div className="text-center">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[#2C1E16] text-[10px] font-extrabold uppercase">
          Prep Bar • Ceramic Mug Latte Art
        </span>
        <h3 className="font-display text-lg font-extrabold text-[#2C1E16] mt-0.5">
          {cfg.label}
        </h3>
      </div>

      <canvas
        ref={canvasRef}
        width={182}
        height={172}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDrawing(false)}
        onPointerCancel={() => setIsDrawing(false)}
        className="w-[148px] h-[140px] touch-none cursor-crosshair"
      />

      {doneGrade ? (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="w-full py-2.5 rounded-2xl bg-[#2E7D32] text-white font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 border-[#2C1E16]"
        >
          <CheckCircle2 className="w-4 h-4" />
          STEP COMPLETE • {doneGrade.toUpperCase()} ART!
        </motion.div>
      ) : (
        <>
          <div className="text-[11px] font-extrabold text-[#5B2C6F] tabular-nums">
            Foam Art Match: {traceCoverage}%
          </div>
          <button
            type="button"
            onClick={handleFinishGarnish}
            disabled={traceCoverage < 15}
            className="tactile-btn w-full py-2.5 rounded-2xl bg-[#D4AF37] text-[#2C1E16] font-display font-extrabold text-xs flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Finish w/ {garnishLabel}
          </button>
        </>
      )}
    </div>
  );
};
