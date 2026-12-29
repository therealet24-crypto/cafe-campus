import React from 'react';
import { motion } from 'motion/react';

export type CameraTarget =
  | 'counter'
  | 'grinder'
  | 'tamper'
  | 'prep'
  | 'espresso'
  | 'blender'
  | 'bakery';

interface CafeEnvironmentPOVProps {
  cameraTarget: CameraTarget;
  activeRightAppliance: 'espresso' | 'blender' | 'bakery';
  hideCustomers?: boolean;
  children?: React.ReactNode;
}

/**
 * Panoramic width = 200% (-left-[50%]).
 * Front Counter visible window (scale 1, x 0%) spans 25% -> 75%:
 * - Left edge (25%-33%): Knock-Box, Walnut Tamper & Burr Grinder edge
 * - Mid-left (35%): Brass Service Bell & Mini Tent Card
 * - Center (42%-58%): Open window for Customer & Centered Served Item Coaster
 * - Mid-right (60%): Napkin & CBTL Purple Straw Caddy
 * - Right edge (66.5%-75%): Dual-Group CBTL Espresso Machine / Appliance!
 * - Far-right wing (81.5%): Syrup Shelf & Milk Pitcher Prep Bar (pans in on 'prep')
 */
const CAMERA_TRANSFORMS: Record<
  CameraTarget,
  { x: string; y: string; scale: number; stationName: string }
> = {
  counter: {
    x: '0%',
    y: '0%',
    scale: 1,
    stationName: 'Front Counter • Customer Queue',
  },
  grinder: {
    x: '46%',
    y: '-25%',
    scale: 1.48,
    stationName: 'Burr Bean Grinder',
  },
  tamper: {
    x: '31%',
    y: '-27%',
    scale: 1.5,
    stationName: 'Knock-Box & Tamper Mat',
  },
  espresso: {
    x: '-33.5%',
    y: '-25%',
    scale: 1.46,
    stationName: 'Dual-Group Espresso Machine',
  },
  blender: {
    x: '-33.5%',
    y: '-25%',
    scale: 1.46,
    stationName: 'Sound-Shielded Ice Blender',
  },
  bakery: {
    x: '-33.5%',
    y: '-25%',
    scale: 1.45,
    stationName: 'Pastry Showcase & Speed Oven',
  },
  prep: {
    x: '-53%',
    y: '-27%',
    scale: 1.48,
    stationName: 'Prep Bar & Syrup Caddy',
  },
};

export const CafeEnvironmentPOV: React.FC<CafeEnvironmentPOVProps> = ({
  cameraTarget,
  activeRightAppliance,
  hideCustomers = false,
  children,
}) => {
  const cam = CAMERA_TRANSFORMS[cameraTarget];

  return (
    <div className="relative w-full h-full rounded-2xl border-[3px] border-[#2C1E16] bg-[#F5EBDD] overflow-hidden shadow-[0_5px_0_#2C1E16]">
      {/* Station Location Pill */}
      <div className="absolute top-2.5 left-2.5 z-30 px-3 py-1 rounded-full bg-[#2C1E16]/92 text-[#FFFDF9] text-[10px] font-extrabold tracking-wide uppercase shadow-sm">
        {cam.stationName}
      </div>

      {/* Camera-Controlled Panoramic Café World (200% width — all stations persistently visible!) */}
      <motion.div
        animate={{ x: cam.x, y: cam.y, scale: cam.scale }}
        transition={{ type: 'spring', stiffness: 115, damping: 21 }}
        className="relative w-[200%] -left-[50%] h-full origin-center flex flex-col justify-between"
      >
        {/* 1. Café Back Wall, Tile Backsplash, Shelving, Chalkboard & Windows */}
        <div className="relative flex-1 w-full bg-[#F4EAD9] overflow-hidden">
          <div
            className="absolute inset-x-0 bottom-0 h-44 opacity-50 border-t-2 border-[#2C1E16]/30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(44,30,22,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(44,30,22,0.16) 1px, transparent 1px)',
              backgroundSize: '30px 18px',
              backgroundColor: '#EBE0CE',
            }}
          />

          {/* Wooden Wall Shelf above Grinder */}
          <div className="absolute top-14 left-[12%] w-44 h-3 bg-[#8C583A] border-2 border-[#2C1E16] rounded-sm">
            <div className="absolute -top-9 left-3 w-7 h-9 rounded-t-md bg-[#5B2C6F] border-2 border-[#2C1E16]" />
            <div className="absolute -top-8 left-12 w-7 h-8 rounded-t-md bg-[#D4AF37] border-2 border-[#2C1E16]" />
            <div className="absolute -top-10 left-22 w-8 h-10 rounded-t-md bg-[#FFFDF9] border-2 border-[#2C1E16]" />
          </div>

          {/* CBTL Purple Menu Chalkboard */}
          <div className="absolute top-6 left-[28.5%] w-32 h-24 rounded-xl bg-[#3B1E47] border-[3px] border-[#8C583A] p-2 text-[#FFFDF9] shadow-md">
            <div className="text-[7px] font-extrabold tracking-widest text-[#D4AF37] uppercase">
              The Coffee Bean
            </div>
            <div className="font-display text-[10px] font-bold border-b border-white/20 pb-0.5">
              Campus Menu
            </div>
            <div className="mt-1 space-y-0.5 text-[6.5px] text-[#F3ECE1]/90">
              <div className="flex justify-between">
                <span>Mocha IB®</span>
                <span>$8.5</span>
              </div>
              <div className="flex justify-between">
                <span>Spiced Mocha</span>
                <span>$7.4</span>
              </div>
              <div className="flex justify-between">
                <span>Cheesecake</span>
                <span>$7.9</span>
              </div>
            </div>
          </div>

          {/* Sunlit Arched Café Window (Centered behind customer) */}
          <div className="absolute top-5 left-[44%] w-48 h-40 rounded-t-full bg-[#FFFDF7] border-[3px] border-[#2C1E16] overflow-hidden shadow-inner">
            <div className="w-full h-full bg-gradient-to-b from-[#FDEFC8] to-[#FFFDF9] relative">
              <div className="absolute inset-y-0 left-1/2 w-[2.5px] bg-[#2C1E16]" />
              <div className="absolute inset-x-0 top-1/2 h-[2.5px] bg-[#2C1E16]" />
              <div className="absolute -top-4 left-6 w-16 h-52 bg-white/45 rotate-12" />
            </div>
          </div>

          {/* Hanging Brass Cafe Lamps */}
          {[20, 48, 72].map((leftPct) => (
            <div
              key={leftPct}
              className="absolute top-0 flex flex-col items-center pointer-events-none"
              style={{ left: `${leftPct}%` }}
            >
              <div className="w-[2px] h-6 bg-[#2C1E16]" />
              <div className="w-12 h-4.5 rounded-t-full bg-[#D4AF37] border-2 border-[#2C1E16]" />
            </div>
          ))}

          {/* Dynamic Customer Layer */}
          {!hideCustomers && (
            <div className="absolute inset-0 z-10 flex items-end justify-center pointer-events-none">
              {children}
            </div>
          )}
        </div>

        {/* 2. Continuous Wooden Espresso Bar Countertop & Persistent Café Appliances */}
        <div className="relative h-40 w-full bg-[#B98352] border-t-[3.5px] border-[#2C1E16] z-20 shadow-[inset_0_8px_0_#CE9B6B]">
          <div className="absolute inset-x-0 bottom-0 h-6 bg-[#8D5B34] border-t-2 border-[#2C1E16]" />

          {/* STATION 1A (left ~13%): Conical Burr Grinder */}
          <div className="absolute -top-44 left-[13%] pointer-events-none">
            <svg className="w-36 h-52" viewBox="0 0 130 180">
              <rect x="24" y="6" width="82" height="8" rx="4" fill="#2C1E16" />
              <circle cx="65" cy="4" r="3" fill="#D4AF37" stroke="#2C1E16" strokeWidth="1.5" />
              <polygon points="28,14 102,14 86,68 44,68" fill="#E6F2F7" stroke="#2C1E16" strokeWidth="3" />
              <path d="M36 40 Q65 28 94 40 L86 67 L44 67 Z" fill="#4A2C1D" />
              <ellipse cx="65" cy="40" rx="28" ry="8" fill="#6B3F26" />
              <polygon points="34,18 42,18 50,62 45,62" fill="#FFFFFF" opacity="0.55" />
              <rect x="40" y="68" width="50" height="10" rx="2" fill="#D8D4CE" stroke="#2C1E16" strokeWidth="2.5" />
              <line x1="48" y1="70" x2="48" y2="76" stroke="#2C1E16" strokeWidth="1.5" />
              <line x1="56" y1="70" x2="56" y2="76" stroke="#2C1E16" strokeWidth="1.5" />
              <line x1="65" y1="70" x2="65" y2="76" stroke="#C84B31" strokeWidth="2" />
              <line x1="74" y1="70" x2="74" y2="76" stroke="#2C1E16" strokeWidth="1.5" />
              <line x1="82" y1="70" x2="82" y2="76" stroke="#2C1E16" strokeWidth="1.5" />
              <rect x="38" y="78" width="54" height="82" rx="8" fill="#5B2C6F" stroke="#2C1E16" strokeWidth="3" />
              <rect x="48" y="86" width="34" height="16" rx="3" fill="#1E272C" stroke="#2C1E16" strokeWidth="2" />
              <text x="65" y="97" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#69F0AE">
                18.0g
              </text>
              <polygon points="55,106 75,106 71,132 59,132" fill="#D8D4CE" stroke="#2C1E16" strokeWidth="2.5" />
              <path d="M48 140 L58 140 M72 140 L82 140" stroke="#D8D4CE" strokeWidth="4" strokeLinecap="round" />
              <rect x="26" y="156" width="78" height="14" rx="4" fill="#2C1E16" />
              <rect x="36" y="159" width="58" height="6" rx="2" fill="#9E9890" />
            </svg>
          </div>

          {/* STATION 1B (left ~24% — peeks cleanly onto left side of Front Counter!): Knock-Box & Tamper */}
          <div className="absolute -top-24 left-[24%] flex items-end gap-2 pointer-events-none">
            <svg className="w-36 h-32" viewBox="0 0 140 115">
              <rect x="6" y="84" width="128" height="18" rx="5" fill="#2C1E16" />
              <polygon points="14,52 68,52 62,86 20,86" fill="#C9C4BC" stroke="#2C1E16" strokeWidth="2.5" />
              <ellipse cx="41" cy="52" rx="27" ry="6" fill="#3B2518" stroke="#2C1E16" strokeWidth="2.5" />
              <line x1="16" y1="52" x2="66" y2="52" stroke="#2C1E16" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="102" cy="84" rx="18" ry="5" fill="#9E9890" stroke="#2C1E16" strokeWidth="2" />
              <rect x="86" y="70" width="32" height="12" rx="2" fill="#E2DFDA" stroke="#2C1E16" strokeWidth="2.5" />
              <path d="M95 70 L97 44 C94 30 110 30 107 44 L109 70 Z" fill="#7B482B" stroke="#2C1E16" strokeWidth="2.5" />
              <circle cx="102" cy="34" r="6" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2" />
            </svg>
          </div>

          {/* COZY COUNTER PROP LEFT (35.5%): Brass Service Bell & Wooden Menu Tent */}
          <div className="absolute -top-9 left-[35.5%] flex items-end gap-2 pointer-events-none">
            <svg className="w-16 h-14" viewBox="0 0 68 56">
              {/* Brass Service Bell */}
              <rect x="4" y="44" width="28" height="6" rx="2" fill="#2C1E16" />
              <path d="M7 44 C7 28 29 28 29 44 Z" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2.5" />
              <circle cx="18" cy="27" r="3" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2" />
              {/* Mini Table Tent Sign */}
              <polygon points="38,48 46,20 62,48" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.2" />
              <line x1="44" y1="34" x2="55" y2="34" stroke="#5B2C6F" strokeWidth="2" />
              <line x1="42" y1="40" x2="57" y2="40" stroke="#D4AF37" strokeWidth="2" />
            </svg>
          </div>

          {/* CENTER (42% -> 58%): CLEAR FOR CUSTOMER & SERVED DRINK COASTER */}

          {/* COZY COUNTER PROP RIGHT (59.5%): Napkin & CBTL Purple Straw Dispenser */}
          <div className="absolute -top-14 left-[59.5%] pointer-events-none">
            <svg className="w-16 h-20" viewBox="0 0 68 80">
              {/* Purple Straws Fanning Out */}
              <line x1="20" y1="36" x2="14" y2="10" stroke="#5B2C6F" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="26" y1="36" x2="26" y2="8" stroke="#5B2C6F" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="32" y1="36" x2="38" y2="11" stroke="#5B2C6F" strokeWidth="4.5" strokeLinecap="round" />
              {/* Wooden Straw & Napkin Box */}
              <rect x="10" y="34" width="34" height="36" rx="4" fill="#7B482B" stroke="#2C1E16" strokeWidth="2.5" />
              <rect x="44" y="44" width="18" height="26" rx="3" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.2" />
              <rect x="42" y="54" width="22" height="16" rx="2" fill="#5B2C6F" stroke="#2C1E16" strokeWidth="2.2" />
            </svg>
          </div>

          {/* STATION 2 (left ~66% — Prominently visible on the right side of the Front Counter!): Espresso Machine / Blender / Bakery */}
          <div className="absolute -top-48 left-[66%] pointer-events-none">
            {activeRightAppliance === 'espresso' && (
              <svg className="w-56 h-56" viewBox="0 0 210 195">
                <path d="M38 14 L56 14 L53 26 L41 26 Z" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2" />
                <path d="M62 14 L80 14 L77 26 L65 26 Z" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2" />
                <path d="M132 14 L150 14 L147 26 L135 26 Z" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2" />
                <rect x="26" y="24" width="158" height="8" rx="3" fill="#D8D4CE" stroke="#2C1E16" strokeWidth="2.5" />
                <rect x="18" y="32" width="174" height="136" rx="10" fill="#5B2C6F" stroke="#2C1E16" strokeWidth="3.5" />
                <rect x="26" y="42" width="158" height="38" rx="6" fill="#EAE3D7" stroke="#2C1E16" strokeWidth="2.5" />
                <circle cx="92" cy="61" r="12" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.5" />
                <line x1="92" y1="61" x2="99" y2="54" stroke="#2E7D32" strokeWidth="2" />
                <circle cx="120" cy="61" r="12" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.5" />
                <line x1="120" y1="61" x2="127" y2="55" stroke="#C84B31" strokeWidth="2" />
                {[40, 52, 64, 144, 156, 168].map((bx, idx) => (
                  <rect
                    key={bx}
                    x={bx}
                    y="57"
                    width="8"
                    height="8"
                    rx="2"
                    fill={idx % 3 === 0 ? '#D4AF37' : '#5B2C6F'}
                    stroke="#2C1E16"
                    strokeWidth="1.5"
                  />
                ))}
                <rect x="52" y="80" width="32" height="18" rx="3" fill="#2C1E16" />
                <line x1="68" y1="92" x2="96" y2="98" stroke="#2C1E16" strokeWidth="6" strokeLinecap="round" />
                <rect x="126" y="80" width="32" height="18" rx="3" fill="#2C1E16" />
                <line x1="142" y1="92" x2="170" y2="98" stroke="#2C1E16" strokeWidth="6" strokeLinecap="round" />
                <circle cx="34" cy="84" r="5" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2" />
                <path d="M34 89 L26 134 L34 140" fill="none" stroke="#E2DFDA" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M176 84 L178 122" fill="none" stroke="#E2DFDA" strokeWidth="4" strokeLinecap="round" />
                <rect x="22" y="150" width="166" height="18" rx="4" fill="#C4BFB6" stroke="#2C1E16" strokeWidth="2.5" />
                <line x1="36" y1="156" x2="174" y2="156" stroke="#2C1E16" strokeWidth="2" strokeDasharray="6 4" />
              </svg>
            )}

            {activeRightAppliance === 'blender' && (
              <svg className="w-48 h-56" viewBox="0 0 175 195">
                <path
                  d="M34 16 Q88 6 142 16 L136 122 L40 122 Z"
                  fill="#EBF5FA"
                  fillOpacity="0.72"
                  stroke="#2C1E16"
                  strokeWidth="3"
                />
                <rect x="72" y="22" width="32" height="6" rx="3" fill="#2C1E16" />
                <polygon points="50,34 126,34 116,114 60,114" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="2.5" />
                <polygon points="55,58 121,58 114,112 62,112" fill="#6B422B" />
                <line x1="106" y1="52" x2="116" y2="52" stroke="#2C1E16" strokeWidth="1.5" />
                <line x1="104" y1="72" x2="114" y2="72" stroke="#2C1E16" strokeWidth="1.5" />
                <line x1="102" y1="92" x2="112" y2="92" stroke="#2C1E16" strokeWidth="1.5" />
                <path d="M76 108 L100 102 M76 102 L100 108" stroke="#E2DFDA" strokeWidth="3" strokeLinecap="round" />
                <rect x="46" y="28" width="84" height="8" rx="3" fill="#2C1E16" />
                <rect x="42" y="122" width="92" height="54" rx="9" fill="#5B2C6F" stroke="#2C1E16" strokeWidth="3.5" />
                <rect x="54" y="132" width="42" height="16" rx="3" fill="#1E272C" stroke="#2C1E16" strokeWidth="2" />
                <text x="75" y="143" fontSize="7" fontWeight="bold" textAnchor="middle" fill="#69F0AE">
                  ICE BLEND
                </text>
                <circle cx="114" cy="144" r="10" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2.5" />
              </svg>
            )}

            {activeRightAppliance === 'bakery' && (
              <svg className="w-60 h-56" viewBox="0 0 225 190">
                <path
                  d="M10 42 Q14 18 42 18 L112 18 L112 132 L10 132 Z"
                  fill="#FFF9EA"
                  stroke="#2C1E16"
                  strokeWidth="3.5"
                />
                <line x1="14" y1="76" x2="110" y2="76" stroke="#2C1E16" strokeWidth="2.5" />
                <ellipse cx="46" cy="66" rx="20" ry="8" fill="#F2C96B" stroke="#2C1E16" strokeWidth="2" />
                <rect x="26" y="54" width="40" height="12" fill="#F7DC88" stroke="#2C1E16" strokeWidth="2" />
                <circle cx="46" cy="51" r="4" fill="#C84B31" />
                <rect x="74" y="52" width="28" height="16" rx="2" fill="#4A2C1D" stroke="#2C1E16" strokeWidth="2" />
                <ellipse cx="42" cy="112" rx="14" ry="7" fill="#D99441" stroke="#2C1E16" strokeWidth="2" />
                <ellipse cx="80" cy="112" rx="14" ry="7" fill="#D99441" stroke="#2C1E16" strokeWidth="2" />
                <rect x="8" y="132" width="106" height="36" rx="4" fill="#5B2C6F" stroke="#2C1E16" strokeWidth="3" />
                <rect x="122" y="54" width="94" height="114" rx="10" fill="#CFCAC2" stroke="#2C1E16" strokeWidth="3.5" />
                <rect x="132" y="68" width="56" height="58" rx="5" fill="#FFE08C" stroke="#2C1E16" strokeWidth="2.5" />
                <line x1="136" y1="76" x2="184" y2="76" stroke="#E65100" strokeWidth="2.5" />
                <line x1="134" y1="102" x2="186" y2="102" stroke="#5D4037" strokeWidth="2.5" />
                <rect x="134" y="136" width="52" height="7" rx="3" fill="#2C1E16" />
                <circle cx="201" cy="82" r="7" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2" />
                <circle cx="201" cy="106" r="7" fill="#D4AF37" stroke="#2C1E16" strokeWidth="2" />
              </svg>
            )}
          </div>

          {/* STATION 3 PREP BAR (left ~81% — tucked right of the Espresso Machine, pans in on 'prep'!): Syrup Caddy & Pitcher */}
          <div className="absolute -top-28 left-[81%] flex items-end gap-2.5 pointer-events-none">
            <svg className="w-24 h-32" viewBox="0 0 96 120">
              {[12, 40, 68].map((bx, i) => (
                <g key={bx}>
                  <path d={`M${bx + 8} 26 L${bx + 8} 12 L${bx + 18} 14`} fill="none" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
                  <rect x={bx + 4} y="26" width="8" height="8" rx="1" fill="#2C1E16" />
                  <rect
                    x={bx}
                    y="34"
                    width="18"
                    height="68"
                    rx="4"
                    fill={i === 0 ? '#D99B52' : i === 1 ? '#5E3622' : '#E8D5B5'}
                    stroke="#2C1E16"
                    strokeWidth="2.5"
                  />
                  <rect x={bx + 2} y="54" width="14" height="22" rx="1" fill="#FFFDF9" stroke="#2C1E16" strokeWidth="1.2" />
                </g>
              ))}
              <rect x="6" y="92" width="86" height="16" rx="3" fill="#7B482B" stroke="#2C1E16" strokeWidth="2.5" />
            </svg>

            <svg className="w-32 h-28" viewBox="0 0 128 105">
              <rect x="4" y="68" width="118" height="28" rx="6" fill="#36261E" stroke="#2C1E16" strokeWidth="2.5" />
              <circle cx="24" cy="82" r="3" fill="#2C1E16" />
              <circle cx="44" cy="82" r="3" fill="#2C1E16" />
              <circle cx="64" cy="82" r="3" fill="#2C1E16" />
              <circle cx="84" cy="82" r="3" fill="#2C1E16" />
              <circle cx="104" cy="82" r="3" fill="#2C1E16" />
              <path d="M22 24 L58 24 L54 74 L26 74 Z" fill="#E4E1DC" stroke="#2C1E16" strokeWidth="2.5" />
              <path d="M58 34 C70 34 70 60 55 60" fill="none" stroke="#2C1E16" strokeWidth="3.5" />
              <polygon points="20,24 26,20 28,26" fill="#E4E1DC" stroke="#2C1E16" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
