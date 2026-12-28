import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INGREDIENTS, type IngredientItem } from '../data/restaurantData';

gsap.registerPlugin(ScrollTrigger);

function IngredientIcon({ kind }: { kind: IngredientItem['kind'] }) {
  switch (kind) {
    case 'tomato':
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <circle cx="40" cy="44" r="26" fill="#c93628" />
          <ellipse cx="32" cy="36" rx="7" ry="10" fill="#e25d4d" opacity="0.45" />
          <path d="M40 18 Q34 8 28 20 Q40 24 40 18 Z" fill="#3a7241" />
          <path d="M40 18 Q48 10 52 22 Q42 25 40 18 Z" fill="#467d47" />
          <rect x="38" y="10" width="4" height="10" rx="2" fill="#2d5731" />
        </svg>
      );
    case 'flour':
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <path d="M22 64 Q18 32 30 22 L50 22 Q62 32 58 64 Z" fill="#dfd0b8" stroke="#9e825f" strokeWidth="2" />
          <path d="M28 22 L52 22 L56 14 Q40 18 24 14 Z" fill="#cbb593" />
          <path d="M24 42 Q40 36 56 42" stroke="#b83227" strokeWidth="3" fill="none" />
          <circle cx="40" cy="52" r="5" fill="#fbf6ee" opacity="0.8" />
        </svg>
      );
    case 'mozzarella':
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <ellipse cx="32" cy="48" rx="18" ry="14" fill="#fbf6ee" stroke="#dec9a4" strokeWidth="2" />
          <ellipse cx="50" cy="38" rx="16" ry="13" fill="#fffaf2" stroke="#dec9a4" strokeWidth="2" />
          <ellipse cx="44" cy="54" rx="12" ry="9" fill="#f3e8d5" />
          <circle cx="45" cy="33" r="3" fill="#ffffff" />
        </svg>
      );
    case 'oliveoil':
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <path d="M36 14 L44 14 L46 28 Q56 34 54 64 L26 64 Q24 34 34 28 Z" fill="#b48a28" stroke="#6d5114" strokeWidth="2" />
          <rect x="35" y="9" width="10" height="7" rx="2" fill="#7c5432" />
          <rect x="31" y="42" width="18" height="12" rx="2" fill="#f4eadb" />
          <path d="M34 34 Q40 32 46 34" stroke="#f0be6e" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'basil':
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <path d="M40 62 Q14 48 16 20 Q42 22 40 62 Z" fill="#3a7241" />
          <path d="M40 62 Q66 48 64 22 Q38 24 40 62 Z" fill="#4f8b52" />
          <path d="M40 60 L24 30" stroke="#244a29" strokeWidth="1.8" fill="none" />
          <path d="M40 60 L56 32" stroke="#2d5731" strokeWidth="1.8" fill="none" />
        </svg>
      );
    case 'chili':
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <path
            d="M22 56 Q34 58 48 44 Q60 30 56 18 Q44 24 38 38 Q32 48 22 56 Z"
            fill="#c92e20"
            stroke="#7d1810"
            strokeWidth="2"
          />
          <path d="M54 20 Q60 12 64 16" stroke="#3a7241" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M34 46 Q44 38 48 30" stroke="#ef8363" strokeWidth="2" strokeLinecap="round" opacity="0.65" fill="none" />
        </svg>
      );
  }
}

export function IngredientsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      gsap.from('.ingredient-card', {
        y: 28,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-t border-cream-200/12 bg-espresso-900 py-24 lg:py-30"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
              05. Fresh Ingredients
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] text-cream-50">
              Six honest staples sourced for peak sweetness and crunch.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cream-200/80">
            No shortcuts or heavy blends—just volcanic-soil tomatoes, stone-milled flour,
            and dairy pulled before sunrise.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {INGREDIENTS.map((item) => (
            <article
              key={item.id}
              className="ingredient-card group flex flex-col border-t border-cream-200/16 pt-6"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-3">
                  <IngredientIcon kind={item.kind} />
                </div>
                <span className="text-xs text-gold-400/90">{item.origin}</span>
              </div>

              <h3 className="mt-4 font-display text-xl font-semibold text-cream-50">
                {item.name}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-cream-200/78">
                {item.note}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
