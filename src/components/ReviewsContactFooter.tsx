import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Star } from 'lucide-react';
import { GUEST_REVIEWS, HERO_IMAGES } from '../data/restaurantData';

export function ReviewsContactFooter() {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [partySize, setPartySize] = useState('2 Guests');
  const [reserveDate, setReserveDate] = useState('2026-12-30');
  const [reserveTime, setReserveTime] = useState('19:30');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState<{
    code: string;
    name: string;
    party: string;
    date: string;
    time: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestEmail.trim()) return;
    const code = `PM-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmed({
      code,
      name: guestName.trim(),
      party: partySize,
      date: reserveDate,
      time: reserveTime,
    });
  };

  return (
    <>
      {/* SECTION 07: Customer Reviews */}
      <section className="relative parchment-texture border-t border-espresso-800/15 py-24 text-espresso-950 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-tomato-700">
                07. Customer Reviews
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] text-espresso-950">
                Warm tables, crisp edges, and stories shared after the last slice.
              </h2>
            </div>

            <div className="text-sm text-espresso-800">
              <span className="font-mono text-2xl font-semibold text-espresso-950 tabular-nums">
                4.9
              </span>
              <span className="ml-1.5 text-espresso-700">/ 5 average from 640 guests</span>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {GUEST_REVIEWS.map((review) => (
              <motion.article
                key={review.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-espresso-800/12 bg-cream-50 p-7 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-ember-500 text-ember-500"
                      />
                    ))}
                  </div>

                  <p className="mt-4 font-display text-lg leading-relaxed text-espresso-950">
                    “{review.quote}”
                  </p>
                </div>

                <div className="mt-6 border-t border-espresso-800/10 pt-4">
                  <p className="text-sm font-semibold text-espresso-950">{review.author}</p>
                  <p className="mt-0.5 text-xs text-espresso-700">
                    {review.role} · {review.city}
                  </p>
                  <p className="mt-1.5 text-xs text-tomato-700">
                    Ordered: {review.ordered} · {review.visitDate}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 08: Contact & Location */}
      <section
        id="visit"
        className="relative overflow-hidden border-t border-cream-200/12 bg-espresso-950 py-24 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Location card with warm dining hall image */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-cream-200/15 bg-espresso-900 lg:col-span-5">
              <div className="relative h-60 overflow-hidden">
                <img
                  src={HERO_IMAGES.diningHall}
                  alt="Warm brick interior at Premaman Pizza"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-transparent to-transparent" />
              </div>

              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
                    08. Contact & Location
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-cream-50">
                    Pull up a chair by the fire.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-cream-200/80">
                    Walk-ins are warmly welcomed every evening, or reserve a booth near
                    the arched brick hearth for your group.
                  </p>
                </div>

                <dl className="mt-7 space-y-4 border-t border-cream-200/12 pt-6 text-sm text-cream-200">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <div>
                      <dt className="sr-only">Address</dt>
                      <dd>248 Mulberry Brick Lane, Little Italy, NY 10012</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <div>
                      <dt className="sr-only">Hours</dt>
                      <dd>Tue–Thu 12:00 PM – 10:30 PM · Fri–Sun 12:00 PM – 11:30 PM</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                    <dd className="font-mono tabular-nums">(212) 555-0194</dd>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                    <dd>hello@premamanpizza.com</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Interactive Table Reservation Form */}
            <div className="rounded-2xl border border-cream-200/15 bg-espresso-900/90 p-7 sm:p-10 lg:col-span-7">
              <h3 className="font-display text-2xl font-semibold text-cream-50">
                Reserve a Table
              </h3>
              <p className="mt-1.5 text-sm text-cream-200/78">
                Request your preferred evening and we will hold a warm booth by the oven.
              </p>

              {confirmed ? (
                <div className="mt-8 rounded-xl border border-basil-600/50 bg-basil-600/15 p-6 text-cream-50">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 text-gold-400" />
                    <h4 className="font-display text-xl font-semibold">
                      Table Request Received
                    </h4>
                  </div>
                  <p className="mt-3 text-sm text-cream-200/90">
                    Grazie, {confirmed.name}. Your request for{' '}
                    <strong>{confirmed.party}</strong> on{' '}
                    <span className="font-mono tabular-nums">{confirmed.date}</span> at{' '}
                    <span className="font-mono tabular-nums">{confirmed.time}</span> is
                    logged under reference{' '}
                    <span className="font-mono text-gold-400">{confirmed.code}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmed(null);
                      setNotes('');
                    }}
                    className="mt-5 rounded-lg border border-cream-200/25 px-4 py-2 text-xs font-semibold text-cream-50 hover:border-gold-400 transition-colors cursor-pointer"
                  >
                    Make Another Reservation
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="res-name" className="block text-xs font-medium text-cream-200">
                      Full Name
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Giulia Romano"
                      className="mt-1.5 w-full rounded-lg border border-cream-200/20 bg-espresso-950 px-3.5 py-2.5 text-sm text-cream-50 placeholder:text-cream-300/40 focus:border-gold-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-email" className="block text-xs font-medium text-cream-200">
                      Email Address
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="giulia@example.com"
                      className="mt-1.5 w-full rounded-lg border border-cream-200/20 bg-espresso-950 px-3.5 py-2.5 text-sm text-cream-50 placeholder:text-cream-300/40 focus:border-gold-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-date" className="block text-xs font-medium text-cream-200">
                      Date
                    </label>
                    <input
                      id="res-date"
                      type="date"
                      required
                      value={reserveDate}
                      onChange={(e) => setReserveDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-cream-200/20 bg-espresso-950 px-3.5 py-2.5 text-sm text-cream-50 focus:border-gold-400 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="res-time" className="block text-xs font-medium text-cream-200">
                        Time
                      </label>
                      <select
                        id="res-time"
                        value={reserveTime}
                        onChange={(e) => setReserveTime(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-cream-200/20 bg-espresso-950 px-3 py-2.5 text-sm text-cream-50 focus:border-gold-400 focus:outline-none"
                      >
                        <option value="18:00">18:00</option>
                        <option value="19:00">19:00</option>
                        <option value="19:30">19:30</option>
                        <option value="20:15">20:15</option>
                        <option value="21:00">21:00</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="res-party" className="block text-xs font-medium text-cream-200">
                        Guests
                      </label>
                      <select
                        id="res-party"
                        value={partySize}
                        onChange={(e) => setPartySize(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-cream-200/20 bg-espresso-950 px-3 py-2.5 text-sm text-cream-50 focus:border-gold-400 focus:outline-none"
                      >
                        <option value="2 Guests">2 Guests</option>
                        <option value="4 Guests">4 Guests</option>
                        <option value="6 Guests">6 Guests</option>
                        <option value="8 Guests">8 Guests</option>
                      </select>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="res-notes" className="block text-xs font-medium text-cream-200">
                      Notes (Optional)
                    </label>
                    <textarea
                      id="res-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Booth near the brick oven, birthday celebration, allergies..."
                      className="mt-1.5 w-full rounded-lg border border-cream-200/20 bg-espresso-950 px-3.5 py-2.5 text-sm text-cream-50 placeholder:text-cream-300/40 focus:border-gold-400 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-tomato-600 px-6 py-3.5 text-sm font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer sm:w-auto"
                    >
                      Confirm Table Request
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09: Beautiful Footer */}
      <footer className="border-t border-cream-200/12 bg-[#0b0603] py-14 text-cream-200">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <a href="#top" className="font-display text-3xl font-semibold text-cream-50">
                Premaman
              </a>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream-300/80">
                Wood-fired Neapolitan pizza crafted over seasoned white oak with
                48-hour dough, volcanic tomatoes, and playful heart.
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">
                Explore
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-cream-200/85">
                <li>
                  <a href="#story" className="hover:text-gold-400 transition-colors">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#process" className="hover:text-gold-400 transition-colors">
                    Pizza Making Process
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-gold-400 transition-colors">
                    Popular Menu
                  </a>
                </li>
                <li>
                  <a href="#chefs" className="hover:text-gold-400 transition-colors">
                    Meet Our Little Chefs
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">
                Hours & Hearth
              </p>
              <p className="mt-3 text-sm text-cream-200/85">
                248 Mulberry Brick Lane, Little Italy, NY 10012
              </p>
              <p className="mt-1.5 text-sm text-cream-300/80">
                Tuesday–Thursday: 12:00 PM – 10:30 PM
              </p>
              <p className="text-sm text-cream-300/80">
                Friday–Sunday: 12:00 PM – 11:30 PM
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-cream-200/10 pt-6 text-xs text-cream-300/70 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Premaman Pizza. Crafted by fire and patience.</p>
            <p>Closed Mondays for slow dough fermentation.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
