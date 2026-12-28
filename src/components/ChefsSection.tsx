import { motion } from 'framer-motion';
import { HERO_IMAGES, LITTLE_CHEFS, type ChefMember } from '../data/restaurantData';

function ChefPortrait({ chef }: { chef: ChefMember }) {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24" aria-label={chef.name}>
      <circle cx="60" cy="60" r="54" fill="#23140c" stroke={chef.accent} strokeOpacity="0.4" strokeWidth="1.5" />
      {/* Shoulders & white chef coat */}
      <path d="M26 106 Q32 76 60 76 Q88 76 94 106 Z" fill="#f7f0e4" />
      <path d="M48 76 Q60 88 72 76" fill="none" stroke={chef.accent} strokeWidth="5" strokeLinecap="round" />
      {/* Face */}
      <circle cx="60" cy="58" r="19" fill="#f0c19d" />
      {/* Eyes */}
      <circle cx="53" cy="55" r="2.2" fill="#1a120e" />
      <circle cx="67" cy="55" r="2.2" fill="#1a120e" />
      {/* Warm cheeks */}
      <circle cx="48" cy="61" r="3" fill="#d97564" opacity="0.4" />
      <circle cx="72" cy="61" r="3" fill="#d97564" opacity="0.4" />
      {/* Mustache / smile */}
      {chef.tool === 'dough' || chef.tool === 'peel' ? (
        <path d="M50 65 Q60 61 70 65" stroke="#3a2a20" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M53 65 Q60 71 67 65" stroke="#6b3e28" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      )}
      {/* Chef toque hat / hard hat */}
      {chef.tool === 'crane' ? (
        <g>
          <path d="M38 44 Q40 22 60 22 Q80 22 82 44 Z" fill="#e8a849" />
          <rect x="34" y="41" width="52" height="6" rx="3" fill="#c88622" />
        </g>
      ) : (
        <g>
          <rect x="43" y="34" width="34" height="12" rx="2" fill={chef.hatColor} />
          <circle cx="46" cy="27" r="10" fill={chef.hatColor} />
          <circle cx="60" cy="22" r="12" fill={chef.hatColor} />
          <circle cx="74" cy="27" r="10" fill={chef.hatColor} />
        </g>
      )}
      {/* Tiny signature tool badge on shoulder */}
      {chef.tool === 'roller' && (
        <g transform="translate(82 78) rotate(-25)">
          <rect x="-2" y="-12" width="4" height="26" fill="#a8763e" />
          <rect x="-8" y="-16" width="16" height="8" rx="3" fill="#b83227" />
        </g>
      )}
      {chef.tool === 'forklift' && (
        <rect x="76" y="78" width="16" height="12" rx="2" fill="#e8a849" />
      )}
      {chef.tool === 'peel' && (
        <g transform="translate(84 82) rotate(18)">
          <rect x="-2" y="-10" width="4" height="26" fill="#b6834c" />
          <ellipse cx="0" cy="-14" rx="9" ry="7" fill="#c99557" />
        </g>
      )}
    </svg>
  );
}

export function ChefsSection() {
  return (
    <section
      id="chefs"
      className="relative overflow-hidden border-t border-cream-200/12 wood-texture py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
              06. Meet Our Little Chefs
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] text-cream-50">
              A tiny brigade with giant devotion to craft.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-cream-200/82">
              Each pie moves seamlessly from dough tossers and sauce rollers to crane
              operators and our vigilant oven keeper—every pair of hands focused on one
              crisp, blistering moment.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-cream-200/15 bg-espresso-900 shadow-xl">
              <img
                src={HERO_IMAGES.miniChefsWorkshop}
                alt="Miniature Premaman chefs working together across a giant wood-fired pizza"
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 5 interactive animated chef crew cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {LITTLE_CHEFS.map((chef) => (
            <motion.article
              key={chef.id}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col items-start rounded-2xl border border-cream-200/12 bg-espresso-950/75 p-5 transition-colors hover:border-gold-400/45"
            >
              <div className="transition-transform duration-300 group-hover:scale-105">
                <ChefPortrait chef={chef} />
              </div>

              <h3 className="mt-4 font-display text-lg font-semibold text-cream-50">
                {chef.name}
              </h3>
              <p className="text-xs font-medium text-gold-400">{chef.role}</p>

              <p className="mt-3 flex-1 text-xs leading-relaxed text-cream-200/78">
                {chef.bio}
              </p>

              <p className="mt-4 w-full border-t border-cream-200/10 pt-3 text-[11px] text-cream-300">
                Favorite: <span className="text-cream-100">{chef.favoritePie}</span>
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
