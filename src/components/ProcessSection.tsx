import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Clapperboard } from 'lucide-react';
import { HERO_IMAGES, PIZZA_STAGES } from '../data/restaurantData';
import { PizzaWorkshop3D } from './PizzaWorkshop3D';
import { ScrollToCookStage } from './ScrollToCookStage';

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  onJumpToMenu?: () => void;
}

export function ProcessSection({ onJumpToMenu }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const triggerAreaRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<'story' | 'workshop'>('story');
  const [progress, setProgress] = useState(0.0);
  const [isPlaying, setIsPlaying] = useState(true);
  const userOverrodeRef = useRef(false);

  const activeStageIdx = Math.min(
    PIZZA_STAGES.length - 1,
    Math.round(progress * (PIZZA_STAGES.length - 1)),
  );
  const activeStage = PIZZA_STAGES[activeStageIdx];

  // Auto-play smooth looping tour through all beats when active
  useEffect(() => {
    if (!isPlaying) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let last = performance.now();
    const cycleDurationSec = viewMode === 'story' ? 22 : 18;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      setProgress((prev) => {
        const next = prev + dt / cycleDurationSec;
        return next > 1 ? 0 : next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, viewMode]);

  // Subtle ScrollTrigger entrance reveals + scroll-to-cook scrubbing
  useEffect(() => {
    const ctx = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      gsap.from('.process-header-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      if (triggerAreaRef.current) {
        ScrollTrigger.create({
          trigger: triggerAreaRef.current,
          start: 'top 65%',
          end: 'bottom 25%',
          onUpdate: (self) => {
            if (!userOverrodeRef.current && self.isActive) {
              setIsPlaying(false);
              setProgress(self.progress);
            }
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleTogglePlay = () => {
    userOverrodeRef.current = true;
    setIsPlaying((prev) => {
      if (!prev && progress >= 0.98) {
        setProgress(0);
      }
      return !prev;
    });
  };

  const handleSelectProgress = (val: number) => {
    userOverrodeRef.current = true;
    setIsPlaying(false);
    setProgress(val);
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative border-t border-cream-200/12 oven-glow-bg py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section header + interactive mode toggle */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="process-header-reveal text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
              02. Interactive Pizza Making Animation
            </p>
            <h2 className="process-header-reveal mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-[1.1] text-cream-50">
              Scroll to cook, bounce, sauce, flame, and box every slice.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose animation mode"
            className="process-header-reveal inline-flex items-center gap-1 self-start rounded-xl border border-cream-200/15 bg-espresso-950/90 p-1 lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'story'}
              onClick={() => setViewMode('story')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'story'
                  ? 'bg-tomato-600 text-cream-50 shadow-sm'
                  : 'text-cream-300 hover:text-cream-50'
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span>Playful Story</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'workshop'}
              onClick={() => setViewMode('workshop')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'workshop'
                  ? 'bg-tomato-600 text-cream-50 shadow-sm'
                  : 'text-cream-300 hover:text-cream-50'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Workshop</span>
            </button>
          </div>
        </div>

        {/* Active interactive animation stage */}
        <div ref={triggerAreaRef} className="mt-10">
          <AnimatePresence mode="wait">
            {viewMode === 'story' ? (
              <motion.div
                key="story-stage"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <ScrollToCookStage
                  progress={progress}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  onSelectProgress={handleSelectProgress}
                  onJumpToMenu={onJumpToMenu}
                />
              </motion.div>
            ) : (
              <motion.div
                key="workshop-stage"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <PizzaWorkshop3D
                  progress={progress}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  onSelectProgress={handleSelectProgress}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Synchronized active stage spotlight */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-cream-200/12 bg-espresso-900/90 p-7 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-3 text-xs font-mono text-gold-400 tabular-nums">
                  <span>Step {activeStage.number} of 09</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStage.durationLabel}</span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold text-cream-50 sm:text-3xl">
                  {activeStage.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-cream-200/85 sm:text-base">
                  {activeStage.description}
                </p>
                <p className="mt-5 border-t border-cream-200/12 pt-4 text-xs text-cream-300">
                  {activeStage.detail}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress indicator bar */}
            <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-cream-200/12">
              <div
                className="h-full bg-gradient-to-r from-tomato-600 via-ember-500 to-gold-400 transition-all duration-150"
                style={{ width: `${Math.max(8, Math.round(progress * 100))}%` }}
              />
            </div>
          </div>

          {/* Photorealistic miniature build + brick oven fire diptych */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
            <button
              type="button"
              onClick={() => handleSelectProgress(0.65)}
              className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-cream-200/12 bg-espresso-900 text-left cursor-pointer"
            >
              <img
                src={HERO_IMAGES.miniChefsWorkshop}
                alt="Tiny chefs rolling sauce and hoisting pepperoni with a miniature yellow crane"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[11px] font-mono text-gold-400">Sauce & Extra Pepperoni</p>
                <p className="mt-0.5 font-display text-lg font-semibold text-cream-50">
                  Watch the Toppings Drop
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleSelectProgress(0.83)}
              className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-cream-200/12 bg-espresso-900 text-left cursor-pointer"
            >
              <img
                src={HERO_IMAGES.ovenFlameBake}
                alt="Neapolitan Margherita pizza baking inside a blazing wood-fired stone oven with glowing sparks"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[11px] font-mono text-gold-400">Fire Bake & Box Reveal</p>
                <p className="mt-0.5 font-display text-lg font-semibold text-cream-50">
                  Jump to the Roaring Flames
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
