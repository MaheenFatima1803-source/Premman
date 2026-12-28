import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { HERO_IMAGES } from '../data/restaurantData';

interface ScrollToCookStageProps {
  /** Progress 0..1 synchronized with parent */
  progress: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSelectProgress: (value: number) => void;
  onJumpToMenu?: () => void;
}

type StageId =
  | 'intro'
  | 'uhoh'
  | 'fast'
  | 'mostly'
  | 'thin'
  | 'sauce'
  | 'cheese'
  | 'extra'
  | 'hot'
  | 'crispy'
  | 'basil'
  | 'box';

interface StoryBeat {
  id: StageId;
  min: number;
  max: number;
  stepLabel: string;
  headline: string;
  highlight?: string;
  subline: string;
  darkMode?: boolean;
  showMenuLink?: boolean;
}

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'intro',
    min: 0.0,
    max: 0.08,
    stepLabel: 'Intro',
    headline: 'Tiny chefs.',
    highlight: 'Big pizza.',
    subline: 'Hand-built right on your screen.',
    showMenuLink: true,
  },
  {
    id: 'uhoh',
    min: 0.08,
    max: 0.15,
    stepLabel: 'Dough',
    headline: 'Uh-oh.',
    subline: 'Here comes the 48-hour dough.',
  },
  {
    id: 'fast',
    min: 0.15,
    max: 0.23,
    stepLabel: 'Dough',
    headline: 'Fast',
    highlight: 'food?',
    subline: 'Not when the dough fights back.',
    showMenuLink: true,
  },
  {
    id: 'mostly',
    min: 0.23,
    max: 0.31,
    stepLabel: 'Dough',
    headline: 'Mostly.',
    subline: 'Brain used for whole body.',
  },
  {
    id: 'thin',
    min: 0.31,
    max: 0.40,
    stepLabel: 'Dough',
    headline: 'How',
    highlight: 'thin?',
    subline: 'Choose your crust bounce.',
  },
  {
    id: 'sauce',
    min: 0.40,
    max: 0.52,
    stepLabel: 'Sauce',
    headline: 'Too',
    highlight: 'saucy?',
    subline: "We'll take that as a compliment.",
  },
  {
    id: 'cheese',
    min: 0.52,
    max: 0.62,
    stepLabel: 'Cheese',
    headline: 'Say',
    highlight: 'cheese!',
    subline: 'Fresh Fior di Latte drops in.',
  },
  {
    id: 'extra',
    min: 0.62,
    max: 0.74,
    stepLabel: 'Pepperoni',
    headline: 'Who ordered',
    highlight: 'extra?',
    subline: 'Limited edition. Edible hat.',
  },
  {
    id: 'hot',
    min: 0.74,
    max: 0.80,
    stepLabel: 'Bake',
    headline: 'Getting',
    highlight: 'hot?',
    subline: 'Everyone behind the crust!',
    darkMode: true,
  },
  {
    id: 'crispy',
    min: 0.80,
    max: 0.87,
    stepLabel: 'Bake',
    headline: 'A little',
    highlight: 'crispy.',
    subline: '485°C oak flames kick in.',
    darkMode: true,
  },
  {
    id: 'basil',
    min: 0.87,
    max: 0.93,
    stepLabel: 'Basil',
    headline: 'A side',
    highlight: 'salad?',
    subline: 'One fresh leaf counts. Right?',
    darkMode: true,
  },
  {
    id: 'box',
    min: 0.93,
    max: 1.01,
    stepLabel: 'Box',
    headline: 'Crispy chefs.',
    highlight: 'Big pizza.',
    subline: 'Hot, blistered, and boxed for you.',
    showMenuLink: true,
  },
];

const NAV_CHAPTERS = [
  { label: 'Dough', target: 0.14 },
  { label: 'Sauce', target: 0.44 },
  { label: 'Cheese', target: 0.55 },
  { label: 'Pepperoni', target: 0.65 },
  { label: 'Bake', target: 0.81 },
  { label: 'Basil', target: 0.89 },
  { label: 'Box', target: 0.97 },
];

type Thickness = 'pita' | 'classic' | 'thick';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function getBeat(progress: number): StoryBeat {
  return (
    STORY_BEATS.find((b) => progress >= b.min && progress < b.max) ??
    STORY_BEATS[STORY_BEATS.length - 1]
  );
}

/**
 * Playful animated miniature SVG chef supporting multiple comedic poses,
 * arm waves, jumping, upside-down flip, hat pepperoni, and toasted soot state!
 */
function AnimatedChef({
  variant,
  pose,
  toasted,
  hasPepperoniHat = false,
  className = '',
}: {
  variant: 'tall' | 'master' | 'kid';
  pose: 'proud' | 'jump' | 'fall' | 'squish' | 'roll' | 'ladle' | 'cheer' | 'hide' | 'pop';
  toasted: boolean;
  hasPepperoniHat?: boolean;
  className?: string;
}) {
  const skin = toasted ? '#a87d63' : '#f2c6a0';
  const coat = toasted ? '#c5bbb0' : '#f9f6f0';
  const coatShadow = toasted ? '#9e9285' : '#e4d9ca';
  const hat = toasted ? '#bfb5aa' : '#fffdf8';
  const hair = toasted ? '#382a23' : '#5e3d28';

  const armLift =
    pose === 'jump' || pose === 'cheer' || pose === 'fall'
      ? -38
      : pose === 'ladle'
        ? -24
        : pose === 'roll'
          ? 20
          : 0;

  if (variant === 'tall') {
    return (
      <svg viewBox="0 0 110 180" className={className} aria-hidden="true">
        {/* Tall pleated toque hat */}
        <path
          d="M36 46 L34 14 Q42 2 55 8 Q68 2 76 14 L74 46 Z"
          fill={hat}
          stroke="#d1c3b2"
          strokeWidth="1.5"
        />
        <rect x="35" y="40" width="40" height="10" rx="2" fill={hat} stroke="#c8b9a6" strokeWidth="1" />
        {/* Head */}
        <ellipse cx="55" cy="64" rx="16" ry="18" fill={skin} />
        {/* Glasses & eyes */}
        <circle cx="49" cy="62" r="5" fill="none" stroke="#3c2618" strokeWidth="1.8" />
        <circle cx="61" cy="62" r="5" fill="none" stroke="#3c2618" strokeWidth="1.8" />
        <circle cx="49" cy="62" r="2" fill="#1a120e" />
        <circle cx="61" cy="62" r="2" fill="#1a120e" />
        {/* Nose */}
        <ellipse cx="55" cy="68" rx="4" ry="5" fill={toasted ? '#8f654d' : '#e39e7a'} />
        {/* Mouth */}
        <path
          d={pose === 'jump' || pose === 'hide' ? 'M50 76 Q55 82 60 76' : 'M49 76 Q55 80 61 75'}
          stroke="#4d2b18"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {/* Neck scarf */}
        <path d="M42 84 L68 84 L62 96 L48 96 Z" fill="#b83227" />
        {/* Arms */}
        <g transform={`rotate(${armLift} 36 96)`}>
          <path d="M36 94 L18 118" stroke={coat} strokeWidth="11" strokeLinecap="round" />
          <circle cx="16" cy="120" r="6" fill={skin} />
        </g>
        <g transform={`rotate(${-armLift} 74 96)`}>
          <path d="M74 94 L92 114" stroke={coat} strokeWidth="11" strokeLinecap="round" />
          <circle cx="94" cy="116" r="6" fill={skin} />
        </g>
        {/* Long lean coat torso */}
        <path d="M36 86 L74 86 L79 144 L31 144 Z" fill={coat} stroke={coatShadow} strokeWidth="1.5" />
        {/* Double-breasted buttons */}
        {[98, 110, 122].map((y) => (
          <g key={y}>
            <circle cx="49" cy={y} r="2" fill="#705849" />
            <circle cx="61" cy={y} r="2" fill="#705849" />
          </g>
        ))}
        {/* Apron */}
        <rect x="40" y="122" width="30" height="24" rx="2" fill={coatShadow} opacity="0.65" />
        {/* Legs */}
        <rect x="40" y="144" width="11" height="26" rx="4" fill="#2c211b" />
        <rect x="59" y="144" width="11" height="26" rx="4" fill="#2c211b" />
        <ellipse cx="44" cy="171" rx="8" ry="4" fill="#170f0b" />
        <ellipse cx="66" cy="171" rx="8" ry="4" fill="#170f0b" />
        {toasted && (
          <g opacity="0.55" fill="#24150d">
            <circle cx="44" cy="58" r="5" />
            <circle cx="66" cy="108" r="7" />
            <circle cx="42" cy="130" r="6" />
          </g>
        )}
      </svg>
    );
  }

  if (variant === 'kid') {
    return (
      <svg viewBox="0 0 110 140" className={className} aria-hidden="true">
        {/* Cute puffy hat */}
        <circle cx="42" cy="24" r="11" fill={hat} />
        <circle cx="55" cy="18" r="14" fill={hat} />
        <circle cx="68" cy="24" r="11" fill={hat} />
        <rect x="36" y="29" width="38" height="10" rx="2" fill={hat} stroke="#c8b9a6" strokeWidth="1" />
        {/* Curly tufts */}
        <circle cx="38" cy="48" r="6" fill={hair} />
        <circle cx="72" cy="48" r="6" fill={hair} />
        {/* Round smiling face */}
        <circle cx="55" cy="54" r="18" fill={skin} />
        <circle cx="48" cy="52" r="2.6" fill="#1a120e" />
        <circle cx="62" cy="52" r="2.6" fill="#1a120e" />
        <circle cx="42" cy="58" r="4" fill="#e07c67" opacity="0.45" />
        <circle cx="68" cy="58" r="4" fill="#e07c67" opacity="0.45" />
        <circle cx="55" cy="57" r="4" fill={toasted ? '#8f654d' : '#e39e7a'} />
        <path
          d={pose === 'jump' || pose === 'cheer' ? 'M47 64 Q55 72 63 64' : 'M49 64 Q55 69 61 64'}
          stroke="#4d2b18"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        {/* Arms */}
        <g transform={`rotate(${armLift} 35 80)`}>
          <path d="M35 80 L18 92" stroke={coat} strokeWidth="11" strokeLinecap="round" />
          <circle cx="16" cy="94" r="6" fill={skin} />
        </g>
        <g transform={`rotate(${-armLift} 75 80)`}>
          <path d="M75 80 L92 92" stroke={coat} strokeWidth="11" strokeLinecap="round" />
          <circle cx="94" cy="94" r="6" fill={skin} />
        </g>
        {/* Stocky little jacket */}
        <path d="M33 74 L77 74 L82 114 L28 114 Z" fill={coat} stroke={coatShadow} strokeWidth="1.5" />
        <path d="M40 74 L70 74 L55 88 Z" fill="#b83227" />
        {/* Tiny boots */}
        <rect x="38" y="112" width="12" height="16" rx="4" fill="#2c211b" />
        <rect x="60" y="112" width="12" height="16" rx="4" fill="#2c211b" />
        <ellipse cx="43" cy="130" rx="8" ry="4.5" fill="#170f0b" />
        <ellipse cx="67" cy="130" rx="8" ry="4.5" fill="#170f0b" />
        {toasted && (
          <g opacity="0.55" fill="#24150d">
            <circle cx="63" cy="48" r="5" />
            <circle cx="44" cy="94" r="7" />
            <circle cx="67" cy="100" r="5" />
          </g>
        )}
      </svg>
    );
  }

  // Center Master Chef (plump, handlebar mustache, dramatic expressions!)
  return (
    <svg viewBox="0 0 150 175" className={className} aria-hidden="true">
      {/* Classic voluminous toque */}
      <circle cx="52" cy="28" r="18" fill={hat} />
      <circle cx="75" cy="20" r="22" fill={hat} />
      <circle cx="98" cy="28" r="18" fill={hat} />
      <rect x="46" y="36" width="58" height="15" rx="3" fill={hat} stroke="#c8b9a6" strokeWidth="1.5" />

      {/* Funny pepperoni hat landing moment! */}
      {hasPepperoniHat && (
        <g transform="translate(75 26) rotate(-10)">
          <ellipse cx="0" cy="0" rx="22" ry="9" fill="#a8261e" stroke="#68120c" strokeWidth="2" />
          <circle cx="-7" cy="-1" r="2.5" fill="#f0b090" opacity="0.65" />
          <circle cx="6" cy="2" r="2" fill="#f0b090" opacity="0.55" />
          <circle cx="1" cy="-3" r="1.8" fill="#f0b090" opacity="0.5" />
        </g>
      )}

      {/* Ears */}
      <circle cx="46" cy="70" r="7" fill={skin} />
      <circle cx="104" cy="70" r="7" fill={skin} />
      {/* Round jovial head */}
      <ellipse cx="75" cy="68" rx="28" ry="24" fill={skin} />
      {/* Bushy eyebrows */}
      <path d="M56 56 Q63 51 69 57" stroke={hair} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M81 57 Q87 51 94 56" stroke={hair} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* Eyes */}
      <circle cx="63" cy="63" r={toasted || pose === 'jump' ? 4 : 3} fill="#fff" />
      <circle cx="87" cy="63" r={toasted || pose === 'jump' ? 4 : 3} fill="#fff" />
      <circle cx="63" cy="63" r="2.2" fill="#18100c" />
      <circle cx="87" cy="63" r="2.2" fill="#18100c" />
      {/* Big rosy nose */}
      <ellipse cx="75" cy="69" rx="8.5" ry="7" fill={toasted ? '#92654c' : '#df9572'} />
      {/* Iconic handlebar mustache */}
      <path
        d="M75 76 Q64 72 52 80 Q44 82 40 76 Q46 88 58 84 Q70 81 75 79 Q80 81 92 84 Q104 88 110 76 Q106 82 98 80 Q86 72 75 76 Z"
        fill={hair}
      />
      {/* Neckerchief */}
      <path d="M50 92 L100 92 L82 108 L68 108 Z" fill="#b83227" />
      {/* Arms */}
      <g transform={`rotate(${armLift} 42 108)`}>
        <path d="M44 106 L18 124" stroke={coat} strokeWidth="17" strokeLinecap="round" />
        <circle cx="15" cy="126" r="8" fill={skin} />
      </g>
      <g transform={`rotate(${-armLift} 108 108)`}>
        <path d="M106 106 L132 124" stroke={coat} strokeWidth="17" strokeLinecap="round" />
        <circle cx="135" cy="126" r="8" fill={skin} />
      </g>
      {/* Plump torso & belly */}
      <ellipse cx="75" cy="124" rx="40" ry="32" fill={coat} stroke={coatShadow} strokeWidth="1.5" />
      {/* Apron front */}
      <path d="M48 114 L102 114 L108 152 L42 152 Z" fill={coatShadow} opacity="0.55" />
      <circle cx="63" cy="112" r="2.6" fill="#6b5142" />
      <circle cx="87" cy="112" r="2.6" fill="#6b5142" />
      {/* Short legs & boots */}
      <rect x="52" y="148" width="16" height="18" rx="5" fill="#2c211b" />
      <rect x="82" y="148" width="16" height="18" rx="5" fill="#2c211b" />
      <ellipse cx="58" cy="168" rx="11" ry="5" fill="#160f0b" />
      <ellipse cx="92" cy="168" rx="11" ry="5" fill="#160f0b" />

      {toasted && (
        <g opacity="0.6" fill="#23140c">
          <circle cx="58" cy="28" r="8" />
          <circle cx="86" cy="120" r="11" />
          <circle cx="58" cy="136" r="8" />
          <circle cx="96" cy="64" r="5" />
        </g>
      )}
    </svg>
  );
}

export function ScrollToCookStage({
  progress,
  isPlaying,
  onTogglePlay,
  onSelectProgress,
  onJumpToMenu,
}: ScrollToCookStageProps) {
  const [thickness, setThickness] = useState<Thickness>('classic');
  const [bonusPepperoni, setBonusPepperoni] = useState(0);
  const autoScrollRef = useRef<HTMLDivElement | null>(null);

  const beat = getBeat(progress);
  const isOvenDark = Boolean(beat.darkMode);
  const isToasted = progress >= 0.92;
  const pct = Math.min(100, Math.round(progress * 100));

  // Derived choreography values (0..1 smooth easing across stages)
  const doughScaleX =
    progress < 0.08
      ? 0.0
      : progress < 0.16
        ? 0.56
        : progress < 0.30
          ? 0.56 + ((progress - 0.16) / 0.14) * 0.28
          : 0.98;
  const doughHeight =
    thickness === 'pita' ? 0.62 : thickness === 'thick' ? 1.32 : 1.0;

  const doughVisible = progress >= 0.075;
  const rollingVisible = progress >= 0.31 && progress < 0.41;
  const sauceVisible = progress >= 0.40;
  const sauceScale = clamp01((progress - 0.40) / 0.11);
  const ladleVisible = progress >= 0.39 && progress < 0.53;
  const cheeseVisible = progress >= 0.52;
  const cheeseProgress = clamp01((progress - 0.52) / 0.09);
  const pepperoniVisible = progress >= 0.61;
  const pepperProgress = clamp01((progress - 0.61) / 0.11);
  const fireVisible = progress >= 0.77 && progress < 0.91;
  const fireIntensity =
    progress < 0.80
      ? clamp01((progress - 0.77) / 0.03)
      : progress > 0.86
        ? clamp01((0.91 - progress) / 0.05)
        : 1;
  const basilVisible = progress >= 0.87;
  const basilDropped = progress >= 0.90;
  const boxVisible = progress >= 0.915;
  const chefsHide = progress >= 0.73 && progress < 0.925;
  const chefsPopInBox = progress >= 0.93;
  const pepperoniHatOn = progress >= 0.66 && progress < 0.76;

  // Dynamic positions for our three expressive tiny chefs
  const chefPose =
    beat.id === 'uhoh' || beat.id === 'fast'
      ? 'jump'
      : beat.id === 'mostly'
        ? 'squish'
        : beat.id === 'thin'
          ? 'roll'
          : beat.id === 'sauce'
            ? 'ladle'
            : beat.id === 'cheese' || beat.id === 'extra'
              ? 'cheer'
              : beat.id === 'hot' || beat.id === 'crispy' || beat.id === 'basil'
                ? 'hide'
                : beat.id === 'box'
                  ? 'pop'
                  : 'proud';

  const activeNavIdx = (() => {
    if (progress < 0.40) return 0;
    if (progress < 0.52) return 1;
    if (progress < 0.62) return 2;
    if (progress < 0.74) return 3;
    if (progress < 0.87) return 4;
    if (progress < 0.93) return 5;
    return 6;
  })();

  const totalPepperoni = 9 + bonusPepperoni;
  const pepPositions = [
    [50, 48],
    [32, 38],
    [68, 36],
    [24, 58],
    [76, 56],
    [38, 68],
    [62, 70],
    [48, 28],
    [54, 78],
    [18, 44],
    [82, 42],
    [34, 24],
    [66, 22],
    [28, 74],
    [72, 76],
  ];

  // Auto-advance bonus pepperoni visual reset when restarting
  useEffect(() => {
    if (progress < 0.1 && bonusPepperoni > 0) {
      setBonusPepperoni(0);
    }
  }, [progress, bonusPepperoni]);

  return (
    <div ref={autoScrollRef} className="relative mx-auto w-full max-w-5xl">
      {/* Warm wooden laptop studio frame over rustic brick oven backdrop */}
      <div className="relative overflow-hidden rounded-3xl border border-cream-200/18 bg-espresso-950 p-3 shadow-[0_36px_90px_-15px_rgba(0,0,0,0.8)] sm:p-5">
        {/* Background warm brick oven aura behind bezel */}
        <img
          src={HERO_IMAGES.diningHall}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso-950/60 via-espresso-950/45 to-espresso-950/85" />

        {/* Sleek MacBook-style display chassis */}
        <div className="relative z-10 mx-auto max-w-[920px]">
          <div className="rounded-t-2xl border-[3px] border-[#261c17] bg-[#140e0b] p-2 shadow-2xl sm:p-3">
            {/* Inner animated website viewport */}
            <div
              className="relative aspect-[16/10] w-full overflow-hidden rounded-lg transition-colors duration-700"
              style={{
                backgroundColor: isOvenDark ? '#1b110d' : '#fbf9f5',
                color: isOvenDark ? '#fbf6ee' : '#1f120b',
              }}
            >
              {/* Soft oven glow bloom inside viewport during bake beats */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{
                  opacity: isOvenDark ? 0.95 : 0,
                  background:
                    'radial-gradient(ellipse 68% 54% at 52% 62%, rgba(255, 114, 34, 0.42), rgba(184, 50, 39, 0.16) 55%, rgba(20, 11, 8, 0.96) 85%)',
                }}
              />

              {/* Inner mini header bar mimicking the live interactive website */}
              <div
                className="relative z-30 flex items-center justify-between px-4 py-2 text-[10px] sm:px-6 sm:py-2.5 sm:text-xs"
                style={{
                  borderBottom: isOvenDark
                    ? '1px solid rgba(255,244,228,0.12)'
                    : '1px solid rgba(31,18,11,0.08)',
                }}
              >
                <span className="font-display text-sm font-bold text-tomato-600 sm:text-base">
                  Premaman
                </span>

                <div className="hidden items-center gap-4 sm:flex opacity-75">
                  <span>Menu</span>
                  <span>Our story</span>
                  <span>Locations</span>
                </div>

                <button
                  type="button"
                  onClick={onJumpToMenu}
                  className="inline-flex items-center gap-1 rounded-full bg-tomato-600/10 px-2.5 py-1 text-[10px] font-semibold text-tomato-600 hover:bg-tomato-600 hover:text-white transition-colors cursor-pointer sm:text-[11px]"
                >
                  Order now →
                </button>
              </div>

              {/* Left punchy comedic headline swap */}
              <div className="pointer-events-none absolute left-4 top-[18%] z-20 max-w-[38%] sm:left-8 sm:top-[22%]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={beat.id}
                    initial={{ opacity: 0, y: 14, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.97 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="font-display text-2xl font-bold leading-[0.98] tracking-tight sm:text-5xl">
                      <span className="block">{beat.headline}</span>
                      {beat.highlight && (
                        <span className="block text-tomato-600">{beat.highlight}</span>
                      )}
                    </h3>
                    <p
                      className="mt-1.5 text-[10px] leading-snug sm:mt-2.5 sm:text-xs"
                      style={{
                        color: isOvenDark
                          ? 'rgba(244,234,219,0.8)'
                          : 'rgba(31,18,11,0.68)',
                      }}
                    >
                      {beat.subline}
                    </p>
                    {beat.showMenuLink && (
                      <span className="mt-2 inline-block text-[10px] font-semibold text-tomato-600 sm:mt-4 sm:text-xs">
                        {beat.id === 'box' ? 'Cook again →' : 'View menu →'}
                      </span>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Interactive "How thin?" selector on the right during stage 'thin' */}
              <AnimatePresence>
                {beat.id === 'thin' && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    className="absolute right-4 top-[22%] z-30 flex flex-col gap-1 rounded-xl border border-espresso-800/12 bg-white/95 p-2 shadow-lg sm:right-7 sm:p-2.5"
                  >
                    <span className="px-1.5 text-[9px] font-semibold uppercase tracking-wider text-espresso-700/70">
                      Crust
                    </span>
                    {(['pita', 'classic', 'thick'] as Thickness[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setThickness(mode)}
                        className={`rounded-md px-2.5 py-1 text-left text-[10px] font-semibold capitalize transition-colors cursor-pointer sm:text-xs ${
                          thickness === mode
                            ? 'bg-tomato-600 text-white'
                            : 'text-espresso-800 hover:bg-espresso-950/8'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interactive "Who ordered extra?" hanging red + button */}
              <AnimatePresence>
                {beat.id === 'extra' && (
                  <motion.div
                    initial={{ y: -90, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -90, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                    className="absolute right-8 top-12 z-30 flex flex-col items-center sm:right-14 sm:top-14"
                  >
                    <div className="h-6 w-0.5 bg-espresso-800/35" />
                    <button
                      type="button"
                      onClick={() => setBonusPepperoni((n) => Math.min(6, n + 1))}
                      aria-label="Drop extra pepperoni slice"
                      className="group flex h-10 w-10 items-center justify-center rounded-full bg-tomato-600 text-white shadow-lg ring-4 ring-tomato-600/20 hover:scale-110 transition-transform cursor-pointer sm:h-12 sm:w-12"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                    <span className="mt-1 rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-tomato-700 shadow-sm tabular-nums">
                      +{bonusPepperoni + 2} extra
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Floating "View menu" pill tumbles during "Fast food?" beat */}
              <AnimatePresence>
                {beat.id === 'fast' && (
                  <motion.div
                    initial={{ x: -30, y: -20, rotate: -14, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: -8, opacity: 1 }}
                    exit={{ y: 30, opacity: 0 }}
                    className="pointer-events-none absolute left-[18%] top-[28%] z-20 hidden rounded-full bg-tomato-600 px-3 py-1 text-[10px] font-semibold text-white shadow-md sm:inline-flex"
                  >
                    ● View menu →
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ---- CENTRAL ANIMATED PIZZA STAGE ---- */}
              <div className="pointer-events-none absolute inset-x-0 bottom-[10%] top-[16%] flex items-end justify-center sm:left-[18%] sm:right-[4%]">
                {/* Soft table contact shadow */}
                <div
                  className="absolute bottom-[6%] h-6 w-[56%] rounded-full transition-opacity duration-500"
                  style={{
                    background: isOvenDark
                      ? 'radial-gradient(ellipse, rgba(255,112,32,0.45), transparent 70%)'
                      : 'radial-gradient(ellipse, rgba(58,34,18,0.22), transparent 70%)',
                    opacity: doughVisible ? 1 : 0.4,
                  }}
                />

                {/* Blazing 360° fire ring erupting during "A little crispy." */}
                <AnimatePresence>
                  {fireVisible && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.72 }}
                      animate={{
                        opacity: fireIntensity,
                        scale: [1.0, 1.08, 1.02],
                      }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{
                        scale: { duration: 0.55, repeat: Infinity, repeatType: 'reverse' },
                        opacity: { duration: 0.35 },
                      }}
                      aria-hidden="true"
                      className="absolute bottom-[12%] h-[58%] w-[78%] rounded-full blur-md"
                      style={{
                        background:
                          'radial-gradient(ellipse at center, #ffe270 18%, #ff7b1c 48%, #d62d1a 72%, transparent 86%)',
                      }}
                    />
                  )}
                </AnimatePresence>

                {/* Pizza assembly platter */}
                <motion.div
                  animate={{
                    scaleX: doughVisible ? doughScaleX : 0.01,
                    scaleY: doughVisible ? doughHeight * (boxVisible ? 0.82 : 1) : 0.01,
                    y: boxVisible ? 12 : fireVisible ? -28 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 160, damping: 18 }}
                  className="relative z-10 mb-[8%] h-[34%] w-[64%] max-w-[430px]"
                >
                  {/* Golden / Pale Dough Body */}
                  <div
                    className="relative h-full w-full rounded-[50%] border-[6px] transition-colors duration-700 sm:border-[10px]"
                    style={{
                      backgroundColor: isOvenDark || isToasted ? '#c97a33' : '#ecd4ad',
                      borderColor: isOvenDark || isToasted ? '#9c521c' : '#e0c08f',
                      boxShadow: isOvenDark
                        ? '0 0 38px rgba(255, 132, 34, 0.75), inset 0 6px 14px rgba(55, 22, 8, 0.4)'
                        : '0 10px 22px rgba(48, 28, 12, 0.18), inset 0 6px 12px rgba(255, 250, 240, 0.65)',
                    }}
                  >
                    {/* Blistered char spots appearing post-fire */}
                    {(progress >= 0.81) && (
                      <div className="absolute inset-0 overflow-hidden rounded-[50%] opacity-80">
                        {[
                          [8, 34],
                          [22, 10],
                          [76, 12],
                          [90, 44],
                          [80, 82],
                          [26, 86],
                          [48, 6],
                        ].map(([x, y], i) => (
                          <span
                            key={i}
                            className="absolute h-2.5 w-4 rounded-full bg-[#381c0d]"
                            style={{ left: `${x}%`, top: `${y}%` }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Glossy San Marzano tomato sauce spreading outward */}
                    {sauceVisible && (
                      <motion.div
                        initial={{ scale: 0.08 }}
                        animate={{ scale: 0.15 + sauceScale * 0.82 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-[5%] rounded-[50%]"
                        style={{
                          background:
                            'radial-gradient(circle at 42% 38%, #dc3a2b, #a31f15 80%)',
                          boxShadow: 'inset 0 -3px 8px rgba(72, 10, 6, 0.35)',
                        }}
                      />
                    )}

                    {/* Soft Fior di Latte mozzarella pillows */}
                    {cheeseVisible &&
                      [
                        [50, 50, 18],
                        [28, 38, 14],
                        [70, 38, 15],
                        [34, 68, 14],
                        [68, 66, 15],
                        [50, 28, 12],
                      ].map(([x, y, size], idx) => (
                        <motion.span
                          key={idx}
                          initial={{ y: -38, scale: 0.4, opacity: 0 }}
                          animate={{
                            y: 0,
                            scale: 0.75 + cheeseProgress * 0.35,
                            opacity: 1,
                          }}
                          transition={{
                            delay: idx * 0.04,
                            type: 'spring',
                            stiffness: 240,
                            damping: 18,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[50%]"
                          style={{
                            left: `${x}%`,
                            top: `${y}%`,
                            width: `${size}%`,
                            height: `${size * 1.45}%`,
                            backgroundColor: isOvenDark || isToasted ? '#f7e5be' : '#fffaf0',
                            boxShadow: '0 2px 5px rgba(90, 42, 16, 0.18)',
                          }}
                        />
                      ))}

                    {/* Pepperoni slices raining into place */}
                    {pepperoniVisible &&
                      pepPositions.slice(0, totalPepperoni).map(([x, y], idx) => (
                        <motion.span
                          key={idx}
                          initial={{ y: -70, scale: 0.3, opacity: 0 }}
                          animate={{
                            y: 0,
                            scale: 0.8 + pepperProgress * 0.25,
                            opacity: 1,
                          }}
                          transition={{
                            delay: idx * 0.03,
                            type: 'spring',
                            stiffness: 260,
                            damping: 16,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-[#5e100a] bg-[#b5271d]"
                          style={{
                            left: `${x}%`,
                            top: `${y}%`,
                            width: '12%',
                            height: '18%',
                            boxShadow: 'inset 2px 2px 4px rgba(255,155,120,0.35)',
                          }}
                        />
                      ))}

                    {/* Fresh green basil leaf parachuting from the sky */}
                    <AnimatePresence>
                      {basilVisible && (
                        <motion.svg
                          viewBox="0 0 40 24"
                          initial={{ y: -150, rotate: -26, opacity: 0 }}
                          animate={{
                            y: basilDropped ? 0 : -46,
                            rotate: basilDropped ? -8 : 14,
                            opacity: 1,
                          }}
                          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                          className="absolute left-[46%] top-[36%] h-7 w-11 -translate-x-1/2 -translate-y-1/2 drop-shadow-md sm:h-9 sm:w-14"
                        >
                          <path d="M2 14 Q18 -4 38 12 Q22 26 2 14 Z" fill="#3a8543" />
                          <path d="M6 13 L32 12" stroke="#1e4e25" strokeWidth="1.5" />
                        </motion.svg>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>

                {/* Rolling pin during "How thin?" */}
                <AnimatePresence>
                  {rollingVisible && (
                    <motion.div
                      initial={{ y: -30, opacity: 0 }}
                      animate={{ y: 0, x: [-16, 18, -12], opacity: 1 }}
                      exit={{ y: -30, opacity: 0 }}
                      transition={{ x: { duration: 1.4, repeat: Infinity, repeatType: 'reverse' } }}
                      className="absolute bottom-[30%] z-20 flex items-center"
                    >
                      <div className="h-2.5 w-6 rounded-l-full bg-[#8f5b2d]" />
                      <div className="h-5 w-36 rounded-full border border-[#966534] bg-[#d9a66c] shadow-md sm:h-6 sm:w-48" />
                      <div className="h-2.5 w-6 rounded-r-full bg-[#8f5b2d]" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Oversized shiny silver ladle pouring crimson sauce! */}
                <AnimatePresence>
                  {ladleVisible && (
                    <motion.div
                      initial={{ x: 80, y: -50, rotate: -22, opacity: 0 }}
                      animate={{ x: 18, y: -26, rotate: 12, opacity: 1 }}
                      exit={{ x: 110, y: -60, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute bottom-[40%] right-[12%] z-20 flex items-center"
                    >
                      <div className="relative h-10 w-16 rounded-b-full border-2 border-slate-300 bg-gradient-to-b from-slate-200 to-slate-500 shadow-lg sm:h-12 sm:w-20">
                        {/* Pouring stream of tomato sauce */}
                        <div className="absolute -bottom-10 left-3 h-12 w-3.5 rounded-full bg-gradient-to-b from-[#d93426] to-[#a31d13] sm:-bottom-12 sm:h-14 sm:w-4" />
                      </div>
                      <div className="-ml-1 h-2.5 w-24 -rotate-18 rounded-full bg-gradient-to-r from-slate-400 to-slate-200 shadow sm:w-32" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Open Kraft Pizza Box sliding up at "Box" beat */}
                <AnimatePresence>
                  {boxVisible && (
                    <motion.div
                      initial={{ y: 120, opacity: 0 }}
                      animate={{ y: 16, opacity: 1 }}
                      exit={{ y: 120, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 150, damping: 19 }}
                      className="pointer-events-none absolute bottom-0 z-20 flex w-[70%] max-w-[460px] flex-col items-center"
                    >
                      <div className="flex h-12 w-full items-center justify-center rounded-t-md border-2 border-[#a87948] bg-[#d4a36e] shadow-xl sm:h-16">
                        <span className="font-display text-lg font-bold tracking-tight text-tomato-700 sm:text-2xl">
                          Premaman
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ---- THREE CHARMING ANIMATED MINI CHEFS ---- */}
                <div
                  className={`absolute inset-x-0 flex items-end justify-center gap-1 sm:gap-4 transition-all duration-500 ${
                    chefsPopInBox ? 'bottom-[15%] z-10' : 'bottom-[14%] z-20'
                  }`}
                >
                  {/* Left Tall Chef */}
                  <motion.div
                    animate={{
                      y: chefsHide ? 65 : beat.id === 'uhoh' ? -46 : beat.id === 'fast' ? -22 : 0,
                      x: chefsHide ? -68 : 0,
                      rotate: beat.id === 'fast' ? -14 : chefsHide ? -22 : 0,
                      opacity: chefsHide ? 0.15 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 190, damping: 14 }}
                    className="w-14 sm:w-22"
                  >
                    <AnimatedChef variant="tall" pose={chefPose} toasted={isToasted} />
                  </motion.div>

                  {/* Center Plump Master Chef (belly-flops on dough in "Mostly"!) */}
                  <motion.div
                    animate={{
                      y:
                        chefsHide
                          ? 80
                          : beat.id === 'uhoh'
                            ? -52
                            : beat.id === 'mostly'
                              ? -4
                              : beat.id === 'box'
                                ? -6
                                : 0,
                      rotate: beat.id === 'mostly' ? 180 : beat.id === 'uhoh' ? 12 : 0,
                      opacity: chefsHide ? 0.12 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 170, damping: 14 }}
                    className="w-20 sm:w-32"
                  >
                    <AnimatedChef
                      variant="master"
                      pose={chefPose}
                      toasted={isToasted}
                      hasPepperoniHat={pepperoniHatOn}
                    />
                  </motion.div>

                  {/* Right Tiny Cheerful Chef */}
                  <motion.div
                    animate={{
                      y:
                        chefsHide
                          ? 60
                          : beat.id === 'uhoh'
                            ? -38
                            : beat.id === 'extra'
                              ? -36
                              : 0,
                      x: chefsHide ? 68 : 0,
                      rotate: beat.id === 'fast' ? 16 : chefsHide ? 22 : 0,
                      opacity: chefsHide ? 0.15 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className="w-14 sm:w-22"
                  >
                    <AnimatedChef variant="kid" pose={chefPose} toasted={isToasted} />
                  </motion.div>
                </div>
              </div>

              {/* Inner slim bottom timeline strip ("↓ Scroll to cook · Dough Sauce Cheese ... · 0%") */}
              <div
                className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 px-4 py-2 text-[9px] sm:px-6 sm:py-2.5 sm:text-[11px]"
                style={{
                  borderTop: isOvenDark
                    ? '1px solid rgba(255,244,228,0.12)'
                    : '1px solid rgba(31,18,11,0.08)',
                  backgroundColor: isOvenDark
                    ? 'rgba(22,13,9,0.88)'
                    : 'rgba(251,249,245,0.92)',
                }}
              >
                <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium opacity-75">
                  <ArrowDown className="h-3 w-3" />
                  {pct >= 98 ? 'Cook again' : 'Scroll to cook'}
                </span>

                <div className="hidden items-center gap-2.5 md:flex">
                  {NAV_CHAPTERS.map((chap, idx) => (
                    <button
                      key={chap.label}
                      type="button"
                      onClick={() => onSelectProgress(chap.target)}
                      className={`font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        idx === activeNavIdx
                          ? 'text-tomato-600 underline underline-offset-4'
                          : 'opacity-55 hover:opacity-100'
                      }`}
                    >
                      {chap.label}
                    </button>
                  ))}
                </div>

                <span className="font-mono font-semibold tabular-nums">
                  {pct}%
                </span>
              </div>
            </div>
          </div>

          {/* Sleek aluminum laptop base hinge */}
          <div className="mx-auto h-3.5 w-[104%] -ml-[2%] rounded-b-xl border-x border-b border-cream-200/20 bg-gradient-to-b from-[#453429] via-[#2b1e16] to-[#1a110c] shadow-2xl" />
        </div>

        {/* Clean interactive playback controls beneath the laptop frame */}
        <div className="relative z-10 mx-auto mt-5 flex max-w-[920px] flex-wrap items-center justify-between gap-3 rounded-xl border border-cream-200/15 bg-espresso-950/90 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 rounded-lg bg-tomato-600 px-3.5 py-2 text-xs font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause Story' : pct >= 98 ? 'Replay Story' : 'Play Story'}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectProgress(0)}
              aria-label="Restart playful pizza story"
              className="inline-flex items-center justify-center rounded-lg border border-cream-200/20 p-2 text-cream-200 hover:border-gold-400 hover:text-gold-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex min-w-[180px] flex-1 items-center gap-3">
            <span className="text-[11px] font-medium text-gold-400 whitespace-nowrap">
              {beat.stepLabel}
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.002}
              value={progress}
              onChange={(e) => onSelectProgress(parseFloat(e.target.value))}
              aria-label="Scrub playful pizza story timeline"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-cream-200/20 accent-[#e07a2b]"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {NAV_CHAPTERS.map((chap, idx) => (
              <button
                key={chap.label}
                type="button"
                onClick={() => onSelectProgress(chap.target)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  idx === activeNavIdx
                    ? 'bg-ember-500/25 text-gold-400'
                    : 'text-cream-300/75 hover:text-cream-50'
                }`}
              >
                {chap.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
