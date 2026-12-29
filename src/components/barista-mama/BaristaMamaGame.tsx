import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'motion/react';
import {
  ArrowUp,
  Award,
  ClipboardList,
  Clock,
  FastForward,
  Flame,
  Hand,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCampus } from '../../context/CampusContext';
import { CBTL_MENU_ITEMS, CUSTOMERS } from '../../data/menuItems';
import { CBTLMenuItem, CustomerProfile, StationGrade } from '../../types/campus';
import {
  DAILY_GAME_POINTS_CAP,
  DAILY_SHIFT_LIMIT,
  ShiftScoreResult,
} from '../../utils/gameScoring';
import { sfx } from '../../utils/soundEffects';
import { CutoutSprite } from '../layout/CutoutSprite';
import { CafeEnvironmentPOV, CameraTarget } from './CafeEnvironmentPOV';
import { GrindStation } from './GrindStation';
import { TimingGaugeStation } from './TimingGaugeStation';
import { TracePourStation } from './TracePourStation';
import { CakeSliceStation, WhipDomeStation } from './BakeryAndWhipStation';

type RecipeStepId =
  | 'grind-beans'
  | 'whisk-matcha'
  | 'tamp-puck'
  | 'pull-espresso'
  | 'steam-milk'
  | 'latte-art'
  | 'scoop-ice'
  | 'blend-ice'
  | 'whip-dome'
  | 'slice-cake'
  | 'warm-croissant'
  | 'plate-bakery';

interface RecipeStepSpec {
  id: RecipeStepId;
  camera: CameraTarget;
  banner: string;
}

/**
 * Returns realistic, category-accurate CBTL preparation steps for each menu item.
 * - Cakes use Triangular Wedge Slice + Steady Oval Plate (NO drizzle, NO circle!)
 * - Croissants use Convection Speed-Oven + Oval Plate
 * - Ice Blended® uses Ice Scoop + Sound-Shielded Blender + Dome Whip & Purple Straw
 * - Matcha Latte uses Bamboo Chasen Whisk + Steam Wand + Mug Pour
 * - Espresso Hot Drinks use Burr Grinder + Tamper + Dual-Group Machine + Mug Latte Art
 */
function buildRecipeSteps(item: CBTLMenuItem): RecipeStepSpec[] {
  if (item.id === 'butter-croissant') {
    return [
      { id: 'warm-croissant', camera: 'bakery', banner: 'Moving to Convection Speed-Oven...' },
      { id: 'plate-bakery', camera: 'prep', banner: 'Moving to Porcelain Plating Bar...' },
    ];
  }
  if (item.category === 'cake-pastry') {
    return [
      { id: 'slice-cake', camera: 'bakery', banner: 'Moving to Refrigerated Cake Showcase...' },
      { id: 'plate-bakery', camera: 'prep', banner: 'Setting Wedge onto Dessert Plate...' },
    ];
  }
  if (item.category === 'ice-blended') {
    return [
      { id: 'scoop-ice', camera: 'prep', banner: 'Moving to Ice & Flavor Base Caddy...' },
      { id: 'blend-ice', camera: 'blender', banner: 'Moving to Sound-Shielded Ice Blender...' },
      { id: 'whip-dome', camera: 'prep', banner: 'Moving to Whipped Cream & Straw Bar...' },
    ];
  }
  if (item.id === 'matcha-latte') {
    return [
      { id: 'whisk-matcha', camera: 'prep', banner: 'Moving to Ceremonial Matcha Bowl...' },
      { id: 'steam-milk', camera: 'espresso', banner: 'Moving to Brass Steam Wand...' },
      { id: 'latte-art', camera: 'prep', banner: 'Moving to Ceramic Mug Pour Mat...' },
    ];
  }
  return [
    { id: 'grind-beans', camera: 'grinder', banner: 'Moving to Conical Burr Grinder...' },
    { id: 'tamp-puck', camera: 'tamper', banner: 'Moving to Knock-Box & Tamper Mat...' },
    { id: 'pull-espresso', camera: 'espresso', banner: 'Moving to Dual-Group Espresso Machine...' },
    { id: 'latte-art', camera: 'prep', banner: 'Moving to Ceramic Mug Pour Mat...' },
  ];
}

type ServeStage = 'on-table' | 'collecting' | 'walking-out';

interface BaristaMamaGameProps {
  preselectedItemId?: string | null;
  onClearPreselected?: () => void;
}

export const BaristaMamaGame: React.FC<BaristaMamaGameProps> = ({
  preselectedItemId,
  onClearPreselected,
}) => {
  const { state, completeBaristaShift, simulateNextDay } = useCampus();

  const [customerIdx, setCustomerIdx] = useState(() => state.shiftsPlayedToday);
  const [mode, setMode] = useState<'counter-order' | 'station' | 'serve'>('counter-order');
  const [stepIndex, setStepIndex] = useState(0);
  const [stationPopoutVisible, setStationPopoutVisible] = useState(false);
  const [stationGrades, setStationGrades] = useState<StationGrade[]>([]);

  const [overrideItemId, setOverrideItemId] = useState<string | null>(
    preselectedItemId ?? null
  );
  const [showOrderDrawer, setShowOrderDrawer] = useState(false);
  const [muted, setMuted] = useState(false);
  const [resetClock, setResetClock] = useState('08:15:00');

  const [serveStage, setServeStage] = useState<ServeStage>('on-table');
  const [lastOutcome, setLastOutcome] = useState<{
    score: ShiftScoreResult;
    unlockedMasteryVoucher: boolean;
    unlockedFreeDrinkFromStreak: boolean;
    newMasteryCount: number;
  } | null>(null);

  const cupSlideY = useMotionValue(0);

  // Strict 3-customer daily shift limit! Resets daily.
  const isShiftClosedForToday =
    state.shiftsPlayedToday >= DAILY_SHIFT_LIMIT && mode === 'counter-order';

  useEffect(() => {
    if (preselectedItemId) {
      setOverrideItemId(preselectedItemId);
    }
  }, [preselectedItemId]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setResetClock(`${h}:${m}:${s}`);
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const activeCustomer: CustomerProfile = useMemo(
    () => CUSTOMERS[customerIdx % CUSTOMERS.length],
    [customerIdx]
  );

  const activeItem: CBTLMenuItem = useMemo(() => {
    if (overrideItemId) {
      return CBTL_MENU_ITEMS.find((i) => i.id === overrideItemId) ?? CBTL_MENU_ITEMS[0];
    }
    const matching = CBTL_MENU_ITEMS.filter(
      (i) => i.category === activeCustomer.favoriteCategory
    );
    const pool = matching.length > 0 ? matching : CBTL_MENU_ITEMS;
    return pool[customerIdx % pool.length];
  }, [overrideItemId, activeCustomer, customerIdx]);

  const recipeSteps = useMemo(() => buildRecipeSteps(activeItem), [activeItem]);
  const currentStep = recipeSteps[stepIndex] ?? recipeSteps[0];

  const cameraTarget: CameraTarget =
    mode === 'station' ? currentStep.camera : 'counter';

  const activeRightAppliance =
    activeItem.category === 'ice-blended'
      ? 'blender'
      : activeItem.category === 'cake-pastry'
      ? 'bakery'
      : 'espresso';

  // Deliberate 1,150ms camera travel & appliance showcase beat between steps so transitions feel super obvious!
  useEffect(() => {
    if (mode !== 'station') {
      setStationPopoutVisible(false);
      return;
    }
    setStationPopoutVisible(false);
    const timer = setTimeout(() => {
      setStationPopoutVisible(true);
    }, 1150);
    return () => clearTimeout(timer);
  }, [mode, stepIndex]);

  const handleTakeOrder = () => {
    if (isShiftClosedForToday) return;
    sfx.playClick(580, 0.06);
    setStationGrades([]);
    setLastOutcome(null);
    setServeStage('on-table');
    cupSlideY.set(0);
    if (onClearPreselected) onClearPreselected();
    setStepIndex(0);
    setMode('station');
  };

  const handleCompleteStep = (grade: StationGrade) => {
    setStationGrades((prev) => [...prev, grade]);
    if (stepIndex + 1 < recipeSteps.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      setMode('serve');
    }
  };

  const triggerCustomerCollectAndWalkOut = () => {
    if (serveStage !== 'on-table') return;

    const outcome = completeBaristaShift({
      itemId: activeItem.id,
      stationGrades,
    });
    setLastOutcome(outcome);
    setServeStage('collecting');
    sfx.playSuccessChime(outcome.score.isMasterpiece);

    setTimeout(() => {
      setServeStage('walking-out');
      sfx.playClick(380, 0.05);
    }, 1450);

    setTimeout(() => {
      setOverrideItemId(null);
      setCustomerIdx((prev) => prev + 1);
      setServeStage('on-table');
      setLastOutcome(null);
      cupSlideY.set(0);
      setMode('counter-order');
    }, 2300);
  };

  const handleDrinkDragEnd = (_: unknown, info: { offset: { y: number } }) => {
    if (info.offset.y < -30) {
      triggerCustomerCollectAndWalkOut();
    }
  };

  const toggleMute = () => {
    sfx.muted = !muted;
    setMuted(!muted);
  };

  const masteryCount = state.skuMastery[activeItem.id] ?? 0;
  const cakeFillColor =
    activeItem.id === 'classic-chocolate-cake'
      ? '#4E2F1E'
      : activeItem.id === 'speculoos-cheesecake'
      ? '#E5B578'
      : '#F7DC88';

  return (
    <div className="locked-game-viewport relative flex flex-col h-full flex-1 min-h-0 select-none">
      {/* Top Barista Shift Status Strip */}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <button
          type="button"
          onClick={() => setShowOrderDrawer(true)}
          className="tactile-btn px-3 py-1.5 rounded-xl bg-[#FFFDF9] text-xs font-extrabold text-[#2C1E16] flex items-center gap-1.5"
        >
          <ClipboardList className="w-3.5 h-3.5 text-[#5B2C6F]" />
          <span>
            Customers {Math.min(state.shiftsPlayedToday, DAILY_SHIFT_LIMIT)}/{DAILY_SHIFT_LIMIT} • Menu
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <div className="px-2.5 py-1.5 rounded-xl bg-[#F7E8B5] border-2 border-[#2C1E16] text-[11px] font-extrabold text-[#2C1E16] flex items-center gap-1 tabular-nums">
            <Flame className="w-3.5 h-3.5 text-[#C84B31] fill-current" />
            D{state.streakDays}/7
          </div>
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded-xl bg-[#FFFDF9] border-2 border-[#2C1E16]"
            aria-label="Toggle sound"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          {mode !== 'counter-order' && (
            <button
              type="button"
              onClick={() => setMode('counter-order')}
              className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF9] border-2 border-[#2C1E16] text-[11px] font-extrabold"
            >
              Abort
            </button>
          )}
        </div>
      </div>

      {/* MAIN FIRST-PERSON BARISTA POV STAGE */}
      <div className="relative flex-1 min-h-0">
        <CafeEnvironmentPOV
          cameraTarget={cameraTarget}
          activeRightAppliance={activeRightAppliance}
          hideCustomers={mode === 'station' || isShiftClosedForToday}
        >
          {!isShiftClosedForToday && (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeCustomer.id}-${customerIdx}`}
                initial={{ x: -210, opacity: 0 }}
                animate={
                  serveStage === 'walking-out'
                    ? {
                        x: 310,
                        y: [0, -12, 0, -12, 0],
                        opacity: [1, 1, 0],
                        transition: { duration: 0.75, ease: 'easeIn' },
                      }
                    : {
                        x: 0,
                        y: [0, -9, 0, -5, 0],
                        opacity: 1,
                        transition: { duration: 0.65, ease: 'easeOut' },
                      }
                }
                className="relative flex items-end justify-center -mb-2"
              >
                <CutoutSprite
                  assetKey={activeCustomer.assetKey}
                  alt={activeCustomer.name}
                  className="w-52 h-52 sm:w-56 sm:h-56"
                />

                {(serveStage === 'collecting' || serveStage === 'walking-out') && (
                  <motion.div
                    initial={{ scale: 0.6, y: 30, opacity: 0 }}
                    animate={{ scale: 1, y: -12, opacity: 1 }}
                    className="absolute bottom-6 -right-3 z-20"
                  >
                    <CutoutSprite assetKey={activeItem.assetKey} className="w-20 h-20" />
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </CafeEnvironmentPOV>

        {/* STATE A: SHIFT COMPLETE FOR TODAY (3/3 CUSTOMERS SERVED — RESETS DAILY) */}
        {isShiftClosedForToday && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute inset-x-4 top-12 z-30 bg-[#FFFDF9] border-[3px] border-[#2C1E16] rounded-3xl p-4 shadow-[0_6px_0_#2C1E16] text-center space-y-3"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-[#5B2C6F] text-[#F7E8B5] text-[10px] font-extrabold uppercase tracking-wider">
              Daily Shift Complete • 3/3 Served
            </span>

            <div className="flex items-center justify-center gap-3">
              <CutoutSprite assetKey="barista-mama" className="w-20 h-20 shrink-0" />
              <div className="text-left">
                <h3 className="font-display font-extrabold text-lg text-[#2C1E16] leading-tight">
                  Great Shift Today!
                </h3>
                <p className="text-xs text-[#6B5548] mt-0.5">
                  You served all <strong>3 daily customers</strong> and earned{' '}
                  <strong className="text-[#5B2C6F]">{state.gamePointsToday} Beans</strong>!
                </p>
              </div>
            </div>

            <div className="bg-[#F3ECE1] border-2 border-[#2C1E16] rounded-2xl p-2.5 flex items-center justify-between text-xs font-extrabold">
              <span className="text-[#2C1E16]">Next 3-Customer Shift:</span>
              <span className="text-[#5B2C6F] flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" /> {resetClock}
              </span>
            </div>

            <button
              type="button"
              onClick={simulateNextDay}
              className="tactile-btn w-full py-3 rounded-2xl bg-[#D4AF37] text-[#2C1E16] font-display font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <FastForward className="w-4 h-4" />
              Start Tomorrow’s Shift (Demo Reset)
            </button>
          </motion.div>
        )}

        {/* STATE B: FRONT COUNTER CUSTOMER ORDERING (WHEN < 3 CUSTOMERS SERVED TODAY) */}
        {mode === 'counter-order' && !isShiftClosedForToday && (
          <>
            <motion.div
              key={`bubble-${customerIdx}-${activeItem.id}`}
              initial={{ scale: 0.8, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ delay: 0.35, type: 'spring', stiffness: 320, damping: 22 }}
              className="absolute top-10 inset-x-3 z-30 bg-[#FFFDF9] border-[2.5px] border-[#2C1E16] rounded-2xl p-3 shadow-[0_4px_0_#2C1E16] flex items-center gap-3"
            >
              <div className="w-14 h-14 rounded-xl bg-[#FAF6F0] border-2 border-[#2C1E16] flex items-center justify-center p-1 shrink-0">
                <CutoutSprite assetKey={activeItem.assetKey} className="w-12 h-12" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-extrabold text-[#5B2C6F] truncate">
                    Customer {state.shiftsPlayedToday + 1}/3 • {activeCustomer.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F7E8B5] border border-[#2C1E16] text-[10px] font-extrabold text-[#2C1E16] shrink-0 tabular-nums">
                    {Math.min(masteryCount, 10)}/10 Free
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#2C1E16] leading-snug mt-0.5">
                  "{activeCustomer.quoteOrdering}"
                </p>
                <div className="text-[11px] font-extrabold text-[#2E7D32] mt-0.5 truncate">
                  Order: 1× {activeItem.name}
                </div>
              </div>
            </motion.div>

            <div className="absolute bottom-3 inset-x-3 z-30 flex items-end justify-between gap-2">
              <div className="flex items-center gap-1.5 bg-[#FFFDF9]/95 border-2 border-[#2C1E16] rounded-2xl px-2.5 py-1.5 shadow-[0_3px_0_#2C1E16] max-w-[55%]">
                <CutoutSprite assetKey="barista-mama" className="w-12 h-12 shrink-0" />
                <div className="text-[10px] font-bold text-[#2C1E16] leading-tight">
                  <span className="text-[#5B2C6F] font-extrabold block">Barista Mama</span>
                  Customer {state.shiftsPlayedToday + 1} of 3 is here! Ready at the bar?
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleTakeOrder}
                className="tactile-btn px-4 py-3.5 rounded-2xl bg-[#D4AF37] text-[#2C1E16] font-display font-extrabold text-sm shadow-[0_4px_0_#2C1E16] shrink-0"
              >
                TAKE ORDER! →
              </motion.button>
            </div>
          </>
        )}

        {/* STATE C: DELIBERATE CAMERA TRAVEL BANNER + COMPACT POP-OUT OVER ZOOMED APPLIANCE */}
        {mode === 'station' && (
          <>
            {/* Step Progress Dots + Obvious Transition Callout while Camera Moves */}
            <motion.div
              key={`step-banner-${stepIndex}`}
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="absolute top-10 inset-x-4 z-30 flex items-center justify-between px-3 py-1.5 rounded-2xl bg-[#FFFDF9]/95 border-2 border-[#2C1E16] shadow-[0_3px_0_#2C1E16]"
            >
              <span className="text-[11px] font-extrabold text-[#5B2C6F] truncate pr-2">
                Step {stepIndex + 1}/{recipeSteps.length} •{' '}
                {!stationPopoutVisible ? currentStep.banner : activeItem.name}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {recipeSteps.map((s, idx) => (
                  <span
                    key={s.id}
                    className={`w-2.5 h-2.5 rounded-full border border-[#2C1E16] ${
                      idx < stepIndex
                        ? 'bg-[#2E7D32]'
                        : idx === stepIndex
                        ? 'bg-[#D4AF37]'
                        : 'bg-[#F3ECE1]'
                    }`}
                  />
                ))}
              </div>
            </motion.div>

            <AnimatePresence>
              {stationPopoutVisible && (
                <motion.div
                  key={currentStep.id}
                  initial={{ scale: 0.75, opacity: 0, y: 24 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="absolute inset-x-4 bottom-13 z-30 bg-[#FFFDF9]/96 backdrop-blur-xs border-[3px] border-[#2C1E16] rounded-3xl p-3 shadow-[0_6px_0_#2C1E16]"
                >
                  {currentStep.id === 'grind-beans' && (
                    <GrindStation
                      itemName={activeItem.name}
                      variant="espresso-grind"
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'whisk-matcha' && (
                    <GrindStation
                      itemName={activeItem.name}
                      variant="matcha-whisk"
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'tamp-puck' && (
                    <TimingGaugeStation
                      mode="tamp"
                      stepLabel="Knock-Box & Tamper"
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'pull-espresso' && (
                    <TimingGaugeStation
                      mode="extract"
                      stepLabel="Dual-Group Espresso"
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'steam-milk' && (
                    <TimingGaugeStation
                      mode="steam"
                      stepLabel="Brass Steam Wand"
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'latte-art' && (
                    <TracePourStation
                      pattern={activeItem.artPattern}
                      garnishLabel={activeItem.garnishLabel}
                      isMatcha={activeItem.id === 'matcha-latte'}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'scoop-ice' && (
                    <TimingGaugeStation
                      mode="scoop-ice"
                      stepLabel="Ice & Base Caddy"
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'blend-ice' && (
                    <TimingGaugeStation
                      mode="blend"
                      stepLabel="Sound-Shielded Blender"
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'whip-dome' && (
                    <WhipDomeStation
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'slice-cake' && (
                    <CakeSliceStation
                      itemName={activeItem.name}
                      cakeColor={cakeFillColor}
                      crustColor="#8C583A"
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'warm-croissant' && (
                    <TimingGaugeStation
                      mode="warm"
                      stepLabel="Convection Speed-Oven"
                      itemName={activeItem.name}
                      onComplete={handleCompleteStep}
                    />
                  )}
                  {currentStep.id === 'plate-bakery' && (
                    <TimingGaugeStation
                      mode="plate-steady"
                      stepLabel="Porcelain Plating Bar"
                      itemName={activeItem.name}
                      isCroissant={activeItem.id === 'butter-croissant'}
                      onComplete={handleCompleteStep}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Barista Mama Coaching Bar */}
            <div className="absolute bottom-2 left-3 right-3 z-30 bg-[#FFFDF9]/95 border-2 border-[#2C1E16] rounded-xl px-2.5 py-1 flex items-center gap-2">
              <CutoutSprite assetKey="barista-mama" className="w-8 h-8 shrink-0" />
              <span className="text-[11px] font-bold text-[#2C1E16] truncate">
                <strong className="text-[#5B2C6F]">Mama:</strong>{' '}
                {!stationPopoutVisible
                  ? currentStep.banner
                  : 'Take your time — aim for a clean Perfect!'}
              </span>
            </div>
          </>
        )}

        {/* STATE D: PREPARED ORDER ON COUNTER -> CUSTOMER COLLECTS & WALKS OUT ("FO") */}
        {mode === 'serve' && (
          <>
            {lastOutcome && (
              <motion.div
                initial={{ scale: 0.7, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="absolute top-10 inset-x-3 z-30 bg-[#FFFDF9] border-[2.5px] border-[#2C1E16] rounded-2xl p-3 shadow-[0_4px_0_#2C1E16] space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= lastOutcome.score.stars
                            ? 'fill-[#D4AF37] text-[#2C1E16]'
                            : 'text-[#2C1E16]/20'
                        }`}
                      />
                    ))}
                    <span className="font-display font-extrabold text-xs text-[#5B2C6F] ml-1">
                      {lastOutcome.score.isMasterpiece
                        ? 'MASTERPIECE! (1.5x)'
                        : `${lastOutcome.score.overallGrade.toUpperCase()}!`}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-[#F7E8B5] border border-[#2C1E16] text-xs font-extrabold text-[#2C1E16] tabular-nums">
                    +{lastOutcome.score.awardedBeans} Beans • {lastOutcome.newMasteryCount}/10
                  </span>
                </div>

                <p className="text-xs font-semibold text-[#2C1E16]">
                  <strong>{activeCustomer.name}:</strong> "
                  {lastOutcome.score.isMasterpiece
                    ? activeCustomer.quoteMasterpiece
                    : activeCustomer.quoteGood}
                  "
                </p>

                {lastOutcome.unlockedMasteryVoucher && (
                  <div className="px-2.5 py-1 rounded-lg bg-[#5B2C6F] text-white text-[11px] font-bold flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                    10/10 Mastery! Unlocked {activeItem.masteryRewardTitle}!
                  </div>
                )}
              </motion.div>
            )}

            {serveStage === 'on-table' && (
              <>
                <div className="absolute top-11 inset-x-6 z-30 text-center pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D4AF37] border-2 border-[#2C1E16] font-display font-extrabold text-xs text-[#2C1E16] shadow-md">
                    <Hand className="w-3.5 h-3.5" /> Push {activeItem.name} to {activeCustomer.name}!
                  </span>
                </div>

                {/* Centered on the wooden table right in front of the customer's stomach! */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
                  <ArrowUp className="w-5 h-5 text-[#FFFDF9] drop-shadow animate-bounce mb-0.5 pointer-events-none" />

                  <div className="relative flex flex-col items-center justify-center">
                    {/* CBTL Serving Coaster on the Table */}
                    <div
                      onClick={triggerCustomerCollectAndWalkOut}
                      className="absolute bottom-3 w-28 h-8 rounded-full bg-[#5B2C6F] border-2 border-[#F7E8B5] shadow-md cursor-pointer"
                    />

                    {/* Prepared Drink / Cake Centered on the Coaster — Push Up or Tap to Hand Off */}
                    <motion.div
                      drag="y"
                      dragConstraints={{ top: -70, bottom: 0 }}
                      dragElastic={0.12}
                      style={{ y: cupSlideY }}
                      onDragEnd={handleDrinkDragEnd}
                      onClick={triggerCustomerCollectAndWalkOut}
                      whileTap={{ scale: 1.08 }}
                      className="relative z-10 cursor-grab active:cursor-grabbing touch-none flex flex-col items-center"
                    >
                      <CutoutSprite assetKey={activeItem.assetKey} className="w-28 h-28" />
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFFDF9] border-2 border-[#2C1E16] text-[10px] font-extrabold text-[#2C1E16] shadow-xs -mt-1">
                        Slide Up / Tap to Serve
                      </span>
                    </motion.div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* SHIFT CLIPBOARD & MENU PICKER MODAL */}
      {showOrderDrawer && (
        <div className="fixed inset-0 z-50 bg-[#2C1E16]/60 flex items-center justify-center p-4">
          <div className="game-card w-full max-w-sm p-4 bg-[#FFFDF9] max-h-[82dvh] flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-extrabold text-base text-[#2C1E16]">
                Shift Clipboard & Menu (10x = Free!)
              </h3>
              <button
                type="button"
                onClick={() => setShowOrderDrawer(false)}
                className="p-1 rounded-lg border-2 border-[#2C1E16] bg-[#FAF6F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F3ECE1] border-2 border-[#2C1E16] rounded-xl p-2.5 mb-3 text-xs font-bold flex items-center justify-between">
              <span>
                Shift: {Math.min(state.shiftsPlayedToday, DAILY_SHIFT_LIMIT)}/{DAILY_SHIFT_LIMIT} Customers ({state.gamePointsToday}/{DAILY_GAME_POINTS_CAP} pts)
              </span>
              <span className="text-[#5B2C6F] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> D{state.streakDays}/7
              </span>
            </div>

            <p className="text-[11px] font-semibold text-[#6B5548] mb-2">
              {isShiftClosedForToday
                ? 'Today’s 3-customer shift is finished! Start tomorrow’s shift to craft more:'
                : 'Tap any CBTL drink or cake below to practice it on the current customer:'}
            </p>

            <div className="space-y-1.5 overflow-y-auto pr-1 flex-1">
              {CBTL_MENU_ITEMS.map((item) => {
                const count = state.skuMastery[item.id] ?? 0;
                const isSelected = activeItem.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isShiftClosedForToday}
                    onClick={() => {
                      setOverrideItemId(item.id);
                      setMode('counter-order');
                      setShowOrderDrawer(false);
                    }}
                    className={`w-full p-2 rounded-xl border-2 flex items-center gap-2.5 text-left ${
                      isSelected
                        ? 'bg-[#F7E8B5] border-[#2C1E16]'
                        : 'bg-[#FAF6F0] border-[#2C1E16]/30'
                    } ${isShiftClosedForToday ? 'opacity-60' : ''}`}
                  >
                    <CutoutSprite assetKey={item.assetKey} className="w-10 h-10 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs font-extrabold text-[#2C1E16]">
                        <span className="truncate">{item.name}</span>
                        <span className="text-[#5B2C6F] ml-1 shrink-0">{Math.min(count, 10)}/10</span>
                      </div>
                      <div className="w-full h-1.5 bg-white border border-[#2C1E16] rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-[#5B2C6F]"
                          style={{ width: `${Math.min(100, (count / 10) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
