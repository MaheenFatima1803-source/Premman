import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Flame } from 'lucide-react';
import { HERO_IMAGES } from '../data/restaurantData';
import { FlourParticles } from './FlourParticles';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onJumpToProcess: () => void;
  onJumpToMenu: () => void;
}

export function HeroSection({ onJumpToProcess, onJumpToMenu }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLImageElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      // Crisp entrance choreography for hero copy and laptop workshop showcase
      gsap.from('.hero-stagger', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from(screenRef.current, {
        y: 42,
        scale: 0.94,
        opacity: 0,
        duration: 1.05,
        delay: 0.2,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Scroll-linked parallax zoom on dining room photograph
      if (bgRef.current && sectionRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 14,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-espresso-950 pt-24 pb-10"
    >
      {/* Full-screen rustic wood-fired Italian dining hall backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          ref={bgRef}
          src={HERO_IMAGES.diningHall}
          alt="Warm brick dining room and glowing wood-fired oven at Premaman Pizza"
          referrerPolicy="no-referrer"
          className="h-full w-full scale-105 object-cover object-center will-change-transform"
        />
        {/* Measured contrast scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0805]/92 via-[#140a06]/78 to-[#120905]/62" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0805] via-transparent to-[#0f0805]/60" />
      </div>

      {/* Floating flour specks & warm rising embers */}
      <FlourParticles mode="mixed" density={54} className="z-[2]" />

      {/* Main split composition */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 py-10 lg:grid-cols-12 lg:gap-10 lg:px-10">
        {/* Left editorial hero headline */}
        <div className="lg:col-span-6">
          <p className="hero-stagger text-xs font-medium tracking-[0.18em] uppercase text-gold-400">
            Wood-Fired Neapolitan Kitchen · Naples Craft
          </p>

          <h1 className="hero-stagger mt-4 font-display text-[clamp(2.6rem,5.2vw,4.6rem)] font-semibold leading-[1.06] tracking-tight text-cream-50">
            Tiny hands, roaring oak fire, unforgettable pizza.
          </h1>

          <p className="hero-stagger mt-5 max-w-xl text-base leading-relaxed text-cream-200/88 sm:text-lg">
            Step inside Premaman Pizza, where 48-hour fermented dough meets playful
            miniature craftsmanship and a 485°C brick dome oven—baked golden in ninety
            seconds.
          </p>

          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onJumpToProcess}
              className="group inline-flex items-center gap-2.5 rounded-lg bg-tomato-600 px-6 py-3.5 text-sm font-semibold text-cream-50 shadow-lg shadow-tomato-700/30 hover:bg-tomato-500 transition-all cursor-pointer"
            >
              <Flame className="h-4 w-4 text-gold-400" />
              <span>Watch Pizza Made</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onJumpToMenu}
              className="inline-flex items-center gap-2 rounded-lg border border-cream-200/30 bg-espresso-950/60 px-6 py-3.5 text-sm font-semibold text-cream-50 hover:border-gold-400/70 hover:text-gold-400 transition-colors cursor-pointer"
            >
              <span>Explore Menu</span>
            </button>
          </div>
        </div>

        {/* Right laptop-screen-inspired presentation showcasing miniature chefs building pizza */}
        <div ref={screenRef} className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl">
            {/* Soft warm fire glow behind laptop presentation frame */}
            <div
              aria-hidden="true"
              className="animate-flicker-glow pointer-events-none absolute -inset-6 -z-10 rounded-full bg-gradient-to-tr from-tomato-600/28 via-ember-500/24 to-gold-500/18 blur-2xl"
            />

            {/* Floating basil leaf decoration */}
            <svg
              aria-hidden="true"
              viewBox="0 0 60 60"
              className="animate-float-slow pointer-events-none absolute -left-7 -top-6 z-20 hidden h-12 w-12 sm:block drop-shadow-lg"
            >
              <path d="M8 46 Q18 6 52 14 Q42 46 8 46 Z" fill="#467d47" />
              <path d="M12 43 L44 19" stroke="#254c28" strokeWidth="2" />
            </svg>

            {/* Floating tomato slice decoration */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="animate-float-alt pointer-events-none absolute -right-6 bottom-12 z-20 hidden h-14 w-14 sm:block drop-shadow-lg"
            >
              <circle cx="32" cy="32" r="26" fill="#c93628" stroke="#f6e7cf" strokeWidth="2.5" />
              <circle cx="32" cy="32" r="18" fill="#a8261a" />
              <circle cx="24" cy="24" r="3.5" fill="#f3c669" />
              <circle cx="40" cy="24" r="3.5" fill="#f3c669" />
              <circle cx="24" cy="40" r="3.5" fill="#f3c669" />
              <circle cx="40" cy="40" r="3.5" fill="#f3c669" />
            </svg>

            {/* Sleek architectural laptop screen bezel */}
            <div className="rounded-t-2xl border border-cream-200/22 bg-[#160d08] p-2.5 shadow-[0_32px_90px_-15px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between px-2 pb-2 text-[11px] text-cream-300/75">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cream-200/25" />
                  <span className="h-2 w-2 rounded-full bg-cream-200/25" />
                  <span className="h-2 w-2 rounded-full bg-cream-200/25" />
                </div>
                <span className="font-mono text-[10px] tracking-wide text-cream-300/70">
                  Premaman Kitchen Workshop
                </span>
                <span className="w-8" />
              </div>

              <button
                type="button"
                onClick={onJumpToProcess}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-espresso-900 text-left cursor-pointer"
              >
                <img
                  src={HERO_IMAGES.miniChefsWorkshop}
                  alt="Miniature chefs rolling sauce, driving mozzarella forklifts, and lifting pepperoni by crane onto a giant wood-fired pizza"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/15 to-transparent" />

                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-gold-400">
                      Scroll to cook · Dough · Sauce · Cheese · Bake · Box
                    </p>
                    <p className="mt-0.5 font-display text-lg font-semibold text-cream-50">
                      Tiny chefs. Big pizza.
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tomato-600 text-cream-50 transition-transform group-hover:scale-110">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </div>

            {/* Laptop base lip */}
            <div className="mx-auto h-3 w-[108%] -ml-[4%] rounded-b-xl border-x border-b border-cream-200/20 bg-gradient-to-b from-[#332219] to-[#1a100a] shadow-2xl" />
          </div>
        </div>
      </div>

      {/* Full-width quiet heritage strip beneath hero split */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-cream-200/15 pt-5 text-sm text-cream-200/85">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <span>
              <strong className="font-mono text-base text-gold-400 tabular-nums">48h</strong>{' '}
              Cold Fermentation
            </span>
            <span>
              <strong className="font-mono text-base text-gold-400 tabular-nums">485°C</strong>{' '}
              Oak Brick Oven
            </span>
            <span>
              <strong className="font-mono text-base text-gold-400 tabular-nums">90s</strong>{' '}
              Neapolitan Bake
            </span>
          </div>

          <a
            href="#story"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-cream-300 hover:text-gold-400 transition-colors"
          >
            <span>Scroll to begin</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
