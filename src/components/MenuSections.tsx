import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, SlidersHorizontal } from 'lucide-react';
import {
  HERO_IMAGES,
  MENU_ITEMS,
  type PizzaItem,
} from '../data/restaurantData';
import { PizzaArt } from './PizzaArt';

interface MenuSectionsProps {
  onQuickAdd: (pizza: PizzaItem) => void;
  onCustomize: (pizza: PizzaItem) => void;
}

const CATEGORIES: Array<'All' | PizzaItem['category']> = [
  'All',
  'Classic',
  'Specials',
  'White Pies',
  'Sides & Drinks',
];

export function MenuSections({ onQuickAdd, onCustomize }: MenuSectionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PizzaItem['category']>('All');

  const specials = MENU_ITEMS.filter((item) => item.featured);
  const filteredItems =
    selectedCategory === 'All'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <>
      {/* SECTION 03: Our Special Pizzas (Dark rustic editorial showcase) */}
      <section className="relative overflow-hidden border-t border-cream-200/12 bg-espresso-950 py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
                03. Our Special Pizzas
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] text-cream-50">
                House signatures straight from the stone hearth.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-cream-200/80 lg:col-span-5">
              Four signature creations crafted around blistered 48-hour dough, bright
              volcanic-soil tomatoes, and bold seasonal finishes.
            </p>
          </div>

          {/* Dramatic oven-fire featured banner */}
          <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="group relative min-h-[300px] overflow-hidden rounded-2xl border border-cream-200/15 lg:col-span-5">
              <img
                src={HERO_IMAGES.ovenFlameBake}
                alt="Freshly blistered Margherita pizza glowing beside roaring wood fire inside brick oven"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/92 via-espresso-950/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="font-mono text-xs text-gold-400">Oven Pick · 485°C Bake</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-cream-50">
                  Margherita Classica
                </h3>
                <p className="mt-2 text-sm text-cream-200/85">
                  Hand-crushed San Marzano DOP, morning-pulled Fior di Latte, and fresh
                  Genovese basil perfumed with Sicilian oil.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onQuickAdd(specials[0])}
                    className="inline-flex items-center gap-2 rounded-lg bg-tomato-600 px-4 py-2 text-xs font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add to Cart · $18</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              {specials.map((pizza) => (
                <motion.article
                  key={pizza.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col justify-between rounded-2xl border border-cream-200/12 bg-espresso-900/85 p-5 transition-colors hover:border-gold-400/40"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-22 w-22 shrink-0 overflow-hidden rounded-full transition-transform duration-700 group-hover:rotate-12">
                      <PizzaArt item={pizza} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-gold-400">
                        {pizza.prepNote}
                        {pizza.spiceLevel ? ` · ${pizza.spiceLevel}` : ''}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-cream-50 leading-snug">
                        {pizza.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-cream-200/78 line-clamp-3">
                        {pizza.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-cream-200/10 pt-3.5">
                    <span className="font-mono text-base font-semibold text-cream-50 tabular-nums">
                      ${pizza.price.toFixed(2)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onCustomize(pizza)}
                        aria-label={`Customize ${pizza.name}`}
                        className="rounded-lg border border-cream-200/20 px-2.5 py-1.5 text-xs font-medium text-cream-200 hover:border-gold-400/60 hover:text-gold-400 transition-colors cursor-pointer"
                      >
                        Customize
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(pizza)}
                        className="inline-flex items-center gap-1 rounded-lg bg-tomato-600 px-3 py-1.5 text-xs font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04: Popular Interactive Menu (Warm parchment editorial contrast section) */}
      <section
        id="menu"
        className="relative parchment-texture border-t border-espresso-800/15 py-24 text-espresso-950 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-tomato-700">
                04. Popular Menu
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] text-espresso-950">
                Built fresh to order, sliced piping hot.
              </h2>
            </div>

            {/* Interactive category filter segmented bar */}
            <div
              role="tablist"
              aria-label="Filter menu by category"
              className="flex flex-wrap items-center gap-1 rounded-xl bg-espresso-950/8 p-1"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-espresso-950 text-cream-50 shadow-sm'
                        : 'text-espresso-800 hover:text-espresso-950'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-column animated menu grid */}
          <motion.div
            layout
            className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((pizza) => (
                <motion.article
                  key={pizza.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-espresso-800/12 bg-cream-50 shadow-sm transition-shadow hover:shadow-xl"
                >
                  {/* Neutral warm visual stage */}
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-[#efe3cf] p-7">
                    <div className="h-44 w-44 transition-transform duration-500 ease-out group-hover:scale-108 group-hover:rotate-6">
                      <PizzaArt item={pizza} />
                    </div>
                  </div>

                  {/* Clean typography & metadata */}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-espresso-700/80">
                      <span>
                        {pizza.category}
                        <span aria-hidden="true"> · </span>
                        {pizza.prepNote}
                      </span>
                      {pizza.spiceLevel && (
                        <span className="font-medium text-tomato-700">
                          {pizza.spiceLevel}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-xl font-semibold text-espresso-950">
                      {pizza.name}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-espresso-800/80">
                      {pizza.description}
                    </p>

                    <p className="mt-4 text-xs text-espresso-700/75">
                      {pizza.ingredients.join(' · ')}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-espresso-800/10 pt-4">
                      <span className="font-mono text-lg font-semibold text-espresso-950 tabular-nums">
                        ${pizza.price.toFixed(2)}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onCustomize(pizza)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-espresso-800/20 px-3 py-2 text-xs font-semibold text-espresso-900 hover:border-espresso-950 hover:bg-espresso-950/5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          <span>Options</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(pizza)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-tomato-600 px-3.5 py-2 text-xs font-semibold text-cream-50 hover:bg-tomato-700 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </>
  );
}
