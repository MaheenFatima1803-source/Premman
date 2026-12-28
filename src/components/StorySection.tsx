import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_IMAGES } from '../data/restaurantData';
import { FlourParticles } from './FlourParticles';

gsap.registerPlugin(ScrollTrigger);

export function StorySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const photoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      gsap.from('.story-reveal', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });

      if (photoRef.current) {
        gsap.fromTo(
          photoRef.current,
          { y: 24, scale: 1.04 },
          {
            y: -24,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-cream-200/10 wood-texture py-24 lg:py-32"
    >
      <FlourParticles mode="flour" density={28} />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        {/* Stylized 3D Italian master chef tossing dough visual */}
        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-cream-200/15 bg-espresso-900 shadow-2xl">
            <div ref={photoRef} className="h-full w-full will-change-transform">
              <img
                src={HERO_IMAGES.masterChefToss}
                alt="Master Italian pizzaiolo tossing spinning dough with floating clouds of flour in front of a warm brick oven"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-950/75 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-cream-100/90">
              <span>Nonno Marco · Morning Dough Toss</span>
              <span className="font-mono text-gold-400">Est. 1984</span>
            </div>
          </div>
        </div>

        {/* Narrative copy */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="story-reveal text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
            01. Our Pizza Story
          </p>

          <h2 className="story-reveal mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] text-cream-50">
            Every crust starts with patience, flour dust, and a spark of joy.
          </h2>

          <p className="story-reveal mt-5 text-base leading-relaxed text-cream-200/85">
            Born from a family wood-fired oven tucked down a brick alleyway, Premaman
            turns humble ingredients into miniature theater. Before the dining lamps glow
            at dusk, our dough rests for two quiet days under cool linen so every edge
            blooms airy and crisp inside white-oak flames.
          </p>

          <p className="story-reveal mt-4 text-base leading-relaxed text-cream-200/80">
            We imagine every pie as a tiny architectural build—painted with raw San
            Marzano sauce, crowned with fresh Fior di Latte, and finished with blistered
            char that only a true stone hearth can sing.
          </p>

          <div className="story-reveal mt-9 grid grid-cols-3 gap-6 border-t border-cream-200/15 pt-7">
            <div>
              <p className="font-mono text-2xl font-semibold text-gold-400 tabular-nums sm:text-3xl">
                48h
              </p>
              <p className="mt-1 text-xs text-cream-300">Slow Dough Rest</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-gold-400 tabular-nums sm:text-3xl">
                100%
              </p>
              <p className="mt-1 text-xs text-cream-300">DOP Tomatoes</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-gold-400 tabular-nums sm:text-3xl">
                90s
              </p>
              <p className="mt-1 text-xs text-cream-300">Brick Dome Bake</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
