import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { StationGrade } from '../../types/campus';
import { sfx } from '../../utils/soundEffects';

/**
 * 1. Precision Cake Slice Server (for Refrigerated Sliced Cakes: Chicago Cheesecake, Speculoos, Chocolate Cake)
 * Uses an actual TRIANGULAR WEDGE cake design — zero coffee circles and zero unneeded drizzle!
 */
export const CakeSliceStation: React.FC<{
  itemName: string;
  cakeColor: string;
  crustColor: string;
  onComplete: (grade: StationGrade) => void;
}> = ({ itemName, cakeColor, crustColor, onComplete }) => {
  const [cutPct, setCutPct] = useState(0);
  const [doneGrade, setDoneGrade] = useState<StationGrade | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);

  const updateSliceFromPointer = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || doneGrade) return;
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    // Diagonal cut progresses from center-left (0.28, 0.45) to outer-right rim (0.78, 0.72)
    const raw = Math.max(0, Math.min(1, (relX - 0.22) / 0.55 + (relY - 0.35) * 0.25));
    const pct = Math.min(100, Math.round(raw * 100));
    if (pct > cutPct) {
      setCutPct(pct);
      if (pct % 25 === 0) sfx.playClick(500 + pct * 2, 0.03);
      if (pct >= 96) {
        finishSlice('Perfect');
      }
    }
  };

  const finishSlice = (grade: StationGrade) => {
    if (doneGrade) return;
    setDoneGrade(grade);
    sfx.playSuccessChime(grade === 'Perfect');
    setTimeout(() => onComplete(grade), 900);
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="text-center">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[#2C1E16] text-[10px] font-extrabold uppercase">
          Pastry Showcase • Precision Slice
        </span>
        <h3 className="font-display text-lg font-extrabold text-[#2C1E16] mt-0.5">
          Portion a Clean Cake Wedge!
        </h3>
        <p className="text-[11px] text-[#6B5548]">
          Drag the cake knife along the dashed wedge line for <strong>{itemName}</strong>
        </p>
      </div>

      {/* Triangular Cake Wedge SVG (Not a circle!) */}
      <svg
        ref={svgRef}
        viewBox="0 0 240 135"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          updateSliceFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateSliceFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
          if (cutPct >= 55 && !doneGrade) {
            finishSlice(cutPct >= 82 ? 'Perfect' : 'Good');
          }
        }}
        className="w-56 h-32 touch-none cursor-ew-resize"
      >
        {/* Oval Porcelain Dessert Plate */}
        <ellipse cx="120" cy="100" rx="98" ry="26" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="3" />
        <ellipse cx="120" cy="100" rx="76" ry="18" fill="#F3ECE1" stroke="#2C1E16" strokeWidth="1.5" />

        {/* 3D Isometric Triangular Cake Slice Wedge */}
        {/* Bottom Crust Layer */}
        <polygon
          points="56,82 178,96 178,106 56,92"
          fill={crustColor}
          stroke="#2C1E16"
          strokeWidth="2.5"
        />
        {/* Side Filling Layer */}
        <polygon
          points="56,58 178,72 178,96 56,82"
          fill={cakeColor}
          stroke="#2C1E16"
          strokeWidth="2.5"
        />
        {/* Triangular Top Wedge Surface */}
        <polygon
          points="56,58 164,36 178,72"
          fill={cakeColor}
          stroke="#2C1E16"
          strokeWidth="2.5"
        />

        {/* Dashed Slice Guide Line */}
        <line
          x1="56"
          y1="58"
          x2="178"
          y2="72"
          stroke="#5B2C6F"
          strokeWidth="4"
          strokeDasharray="6 5"
        />

        {/* Progress Cut Line + Cake Server Spatula */}
        <line
          x1="56"
          y1="58"
          x2={56 + (cutPct / 100) * 122}
          y2={58 + (cutPct / 100) * 14}
          stroke="#2E7D32"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle
          cx={56 + (cutPct / 100) * 122}
          cy={58 + (cutPct / 100) * 14}
          r="8"
          fill="#D4AF37"
          stroke="#2C1E16"
          strokeWidth="2.5"
        />
      </svg>

      {doneGrade ? (
        <motion.div
          initial={{ scale: 0.75 }}
          animate={{ scale: 1 }}
          className="w-full py-2.5 rounded-2xl bg-[#2E7D32] text-white font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 border-[#2C1E16]"
        >
          <CheckCircle2 className="w-4 h-4" />
          STEP COMPLETE • {doneGrade.toUpperCase()} WEDGE!
        </motion.div>
      ) : (
        <div className="text-xs font-extrabold text-[#5B2C6F] tabular-nums">
          Wedge Cut: {cutPct}% (Drag left → right across slice)
        </div>
      )}
    </div>
  );
};

/**
 * 2. Ice Blended® Whipped Cream Dome Swirl + Signature Purple Straw
 * Uses an authentic tall clear dome-cup top silhouette rather than a flat coffee circle!
 */
export const WhipDomeStation: React.FC<{
  itemName: string;
  onComplete: (grade: StationGrade) => void;
}> = ({ itemName, onComplete }) => {
  const [swirlCount, setSwirlCount] = useState(0);
  const [strawAdded, setStrawAdded] = useState(false);
  const draggingRef = useRef(false);
  const lastXRef = useRef<number | null>(null);

  const handleMove = (clientX: number) => {
    if (!draggingRef.current || strawAdded) return;
    if (lastXRef.current !== null) {
      const dx = Math.abs(clientX - lastXRef.current);
      if (dx > 12) {
        setSwirlCount((prev) => {
          const next = Math.min(100, prev + 8);
          if (next % 24 === 0) sfx.playClick(580, 0.03);
          return next;
        });
        lastXRef.current = clientX;
      }
    } else {
      lastXRef.current = clientX;
    }
  };

  const handlePopStraw = () => {
    if (strawAdded) return;
    setStrawAdded(true);
    const grade: StationGrade = swirlCount >= 75 ? 'Perfect' : swirlCount >= 40 ? 'Good' : 'Miss';
    sfx.playSuccessChime(grade === 'Perfect');
    setTimeout(() => onComplete(grade), 900);
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="text-center">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#D4AF37] border border-[#2C1E16] text-[#2C1E16] text-[10px] font-extrabold uppercase">
          Prep Bar • Whipped Dome & Straw
        </span>
        <h3 className="font-display text-lg font-extrabold text-[#2C1E16] mt-0.5">
          Pipe Whipped Cream & Purple Straw!
        </h3>
        <p className="text-[11px] text-[#6B5548]">
          Zig-zag across the dome lid to pipe cream on <strong>{itemName}</strong>
        </p>
      </div>

      {/* Clear Ice Blended Dome Lid + Growing Whipped Cream Cone */}
      <svg
        viewBox="0 0 200 135"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          lastXRef.current = e.clientX;
        }}
        onPointerMove={(e) => handleMove(e.clientX)}
        onPointerUp={() => {
          draggingRef.current = false;
          lastXRef.current = null;
        }}
        className="w-52 h-32 touch-none cursor-ew-resize"
      >
        {/* Cup Rim */}
        <rect x="46" y="96" width="108" height="32" rx="4" fill="#6B422B" stroke="#2C1E16" strokeWidth="3" />
        {/* Clear Plastic Dome Arch */}
        <path
          d="M44 96 C44 34 156 34 156 96 Z"
          fill="#E8F4F8"
          fillOpacity="0.6"
          stroke="#2C1E16"
          strokeWidth="3"
        />
        {/* Whipped Cream Layers Appearing as Swirl Increases */}
        {swirlCount >= 20 && (
          <ellipse cx="100" cy="88" rx="44" ry="12" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.5" />
        )}
        {swirlCount >= 50 && (
          <ellipse cx="100" cy="72" rx="34" ry="11" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.5" />
        )}
        {swirlCount >= 80 && (
          <path
            d="M78 60 Q100 34 122 60 Z"
            fill="#FFFDF9"
            stroke="#2C1E16"
            strokeWidth="2.5"
          />
        )}
        {/* Iconic CBTL Royal Purple Straw */}
        {strawAdded && (
          <line
            x1="106"
            y1="62"
            x2="124"
            y2="6"
            stroke="#5B2C6F"
            strokeWidth="10"
            strokeLinecap="round"
          />
        )}
      </svg>

      {strawAdded ? (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="w-full py-2.5 rounded-2xl bg-[#2E7D32] text-white font-display font-extrabold text-xs flex items-center justify-center gap-1.5 border-2 border-[#2C1E16]"
        >
          <CheckCircle2 className="w-4 h-4" />
          STEP COMPLETE • ICE BLENDED® READY!
        </motion.div>
      ) : (
        <button
          type="button"
          disabled={swirlCount < 25}
          onClick={handlePopStraw}
          className="tactile-btn w-full py-2.5 rounded-2xl bg-[#5B2C6F] text-white font-display font-extrabold text-xs flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          {swirlCount < 25
            ? `Zig-Zag to Pipe Cream (${swirlCount}%)`
            : 'Pop In CBTL Purple Straw!'}
        </button>
      )}
    </div>
  );
};
