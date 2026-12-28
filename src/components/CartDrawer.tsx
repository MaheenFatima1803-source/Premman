import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  EXTRA_TOPPINGS,
  SIZE_MULTIPLIERS,
  type CartItem,
  type PizzaItem,
} from '../data/restaurantData';
import { PizzaArt } from './PizzaArt';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [orderPlaced, setOrderPlaced] = useState<{ code: string; total: number } | null>(
    null,
  );

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeDeliveryThreshold = 45;
  const deliveryFee = items.length === 0 || subtotal >= freeDeliveryThreshold ? 0 : 4.5;
  const tax = subtotal * 0.08875;
  const total = subtotal + deliveryFee + tax;
  const progressPct = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  const handleCheckout = () => {
    if (items.length === 0) return;
    setOrderPlaced({
      code: `OVEN-${Math.floor(100 + Math.random() * 900)}`,
      total,
    });
    onClearCart();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Your pizza order"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-cream-200/15 bg-espresso-950 text-cream-50 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-cream-200/12 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-gold-400" />
                <h2 className="font-display text-xl font-semibold">Your Order</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order drawer"
                className="rounded-lg border border-cream-200/15 p-1.5 text-cream-200 hover:border-gold-400 hover:text-gold-400 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderPlaced ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <CheckCircle2 className="h-14 w-14 text-gold-400" />
                <h3 className="mt-4 font-display text-2xl font-semibold text-cream-50">
                  Fired Up & Confirmed
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream-200/82">
                  Order <span className="font-mono text-gold-400">{orderPlaced.code}</span>{' '}
                  for{' '}
                  <span className="font-mono text-cream-50 tabular-nums">
                    ${orderPlaced.total.toFixed(2)}
                  </span>{' '}
                  is headed straight to our oak brick oven. Estimated arrival: 28 minutes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderPlaced(null);
                    onClose();
                  }}
                  className="mt-6 rounded-lg bg-tomato-600 px-6 py-3 text-sm font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer"
                >
                  Back to Menu
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <p className="font-display text-xl text-cream-100">Your oven box is empty</p>
                <p className="mt-2 text-sm text-cream-300/80">
                  Pick a signature wood-fired pie from our menu to start building your order.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-lg border border-cream-200/25 px-5 py-2.5 text-sm font-medium text-cream-50 hover:border-gold-400 transition-colors cursor-pointer"
                >
                  Browse Pizzas
                </button>
              </div>
            ) : (
              <>
                {/* Free delivery progress meter */}
                <div className="border-b border-cream-200/10 bg-espresso-900/60 px-6 py-3.5 text-xs">
                  <p className="text-cream-200">
                    {subtotal >= freeDeliveryThreshold ? (
                      <span className="text-gold-400">Free local delivery unlocked!</span>
                    ) : (
                      <>
                        Add{' '}
                        <span className="font-mono text-gold-400 tabular-nums">
                          ${(freeDeliveryThreshold - subtotal).toFixed(2)}
                        </span>{' '}
                        more for free local delivery
                      </>
                    )}
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200/15">
                    <div
                      className="h-full bg-gradient-to-r from-ember-500 to-gold-400 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Line items */}
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {items.map((entry) => (
                    <div
                      key={entry.cartKey}
                      className="flex gap-3.5 rounded-xl border border-cream-200/10 bg-espresso-900/75 p-3.5"
                    >
                      <div className="h-16 w-16 shrink-0">
                        <PizzaArt item={entry.pizza} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-display text-base font-semibold text-cream-50">
                            {entry.pizza.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(entry.cartKey)}
                            aria-label={`Remove ${entry.pizza.name}`}
                            className="text-cream-300/60 hover:text-tomato-500 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="mt-0.5 text-[11px] text-cream-300/80">
                          {entry.size} · {entry.crust}
                          {entry.extras.length > 0 ? ` · +${entry.extras.join(', ')}` : ''}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 rounded-lg border border-cream-200/15 bg-espresso-950 px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(entry.cartKey, -1)}
                              aria-label="Decrease quantity"
                              className="p-1 text-cream-200 hover:text-gold-400 cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono text-xs tabular-nums w-4 text-center">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(entry.cartKey, 1)}
                              aria-label="Increase quantity"
                              className="p-1 text-cream-200 hover:text-gold-400 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-semibold text-cream-50 tabular-nums">
                            ${(entry.unitPrice * entry.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals & Checkout CTA */}
                <div className="border-t border-cream-200/15 bg-espresso-900/90 px-6 py-5">
                  <dl className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-cream-200/85">
                      <dt>Subtotal</dt>
                      <dd className="font-mono tabular-nums">${subtotal.toFixed(2)}</dd>
                    </div>
                    <div className="flex justify-between text-cream-200/85">
                      <dt>Delivery</dt>
                      <dd className="font-mono tabular-nums">
                        {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                      </dd>
                    </div>
                    <div className="flex justify-between text-cream-200/85">
                      <dt>Tax</dt>
                      <dd className="font-mono tabular-nums">${tax.toFixed(2)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-cream-200/12 pt-2.5 text-base font-semibold text-cream-50">
                      <dt>Total</dt>
                      <dd className="font-mono text-gold-400 tabular-nums">${total.toFixed(2)}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="mt-5 w-full rounded-lg bg-tomato-600 px-5 py-3.5 text-sm font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer"
                  >
                    Place Oven Order · ${total.toFixed(2)}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

interface CustomizeModalProps {
  pizza: PizzaItem | null;
  onClose: () => void;
  onConfirm: (payload: {
    pizza: PizzaItem;
    size: '10"' | '12"' | '16"';
    crust: 'Neapolitan Thin' | 'Garlic Herb' | 'Gluten-Free';
    extras: string[];
    unitPrice: number;
  }) => void;
}

export function CustomizeModal({ pizza, onClose, onConfirm }: CustomizeModalProps) {
  const [size, setSize] = useState<'10"' | '12"' | '16"'>('12"');
  const [crust, setCrust] = useState<'Neapolitan Thin' | 'Garlic Herb' | 'Gluten-Free'>(
    'Neapolitan Thin',
  );
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  const toggleExtra = (label: string) => {
    setSelectedExtras((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  if (!pizza) return null;

  const extrasPrice = selectedExtras.reduce((sum, label) => {
    const found = EXTRA_TOPPINGS.find((t) => t.label === label);
    return sum + (found ? found.price : 0);
  }, 0);
  const crustAddon = crust === 'Gluten-Free' ? 3 : crust === 'Garlic Herb' ? 1.5 : 0;
  const unitPrice = pizza.price + SIZE_MULTIPLIERS[size] + crustAddon + extrasPrice;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-label={`Customize ${pizza.name}`}
          className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-cream-200/18 bg-espresso-950 text-cream-50 shadow-2xl"
        >
          <div className="flex items-start justify-between border-b border-cream-200/12 p-6">
            <div className="flex items-center gap-4">
              <div className="h-18 w-18 shrink-0">
                <PizzaArt item={pizza} />
              </div>
              <div>
                <p className="text-xs text-gold-400">{pizza.category}</p>
                <h3 className="font-display text-2xl font-semibold">{pizza.name}</h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customize modal"
              className="rounded-lg border border-cream-200/15 p-1.5 text-cream-200 hover:border-gold-400 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 p-6 max-h-[65vh] overflow-y-auto">
            {/* Size selector */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cream-300">
                Size
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['10"', '12"', '16"'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      size === s
                        ? 'border-gold-400 bg-ember-500/20 text-gold-400'
                        : 'border-cream-200/15 bg-espresso-900 text-cream-200 hover:border-cream-200/35'
                    }`}
                  >
                    {s}{' '}
                    <span className="font-mono text-xs opacity-75">
                      {SIZE_MULTIPLIERS[s] > 0 ? `+$${SIZE_MULTIPLIERS[s]}` : 'Base'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Crust selector */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cream-300">
                Crust Style
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['Neapolitan Thin', 'Garlic Herb', 'Gluten-Free'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCrust(c)}
                    className={`rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      crust === c
                        ? 'border-gold-400 bg-ember-500/20 text-gold-400'
                        : 'border-cream-200/15 bg-espresso-900 text-cream-200 hover:border-cream-200/35'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Extras checklist */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cream-300">
                Finish & Extras
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {EXTRA_TOPPINGS.map((t) => {
                  const checked = selectedExtras.includes(t.label);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleExtra(t.label)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer ${
                        checked
                          ? 'border-gold-400 bg-ember-500/20 text-cream-50'
                          : 'border-cream-200/15 bg-espresso-900 text-cream-200 hover:border-cream-200/35'
                      }`}
                    >
                      <span>{t.label}</span>
                      <span className="font-mono text-gold-400">+${t.price.toFixed(2)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-cream-200/12 bg-espresso-900 px-6 py-4">
            <div>
              <p className="text-[11px] text-cream-300">Total per item</p>
              <p className="font-mono text-xl font-semibold text-gold-400 tabular-nums">
                ${unitPrice.toFixed(2)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onConfirm({
                  pizza,
                  size,
                  crust,
                  extras: selectedExtras,
                  unitPrice,
                });
                setSelectedExtras([]);
                setSize('12"');
                setCrust('Neapolitan Thin');
                onClose();
              }}
              className="rounded-lg bg-tomato-600 px-6 py-3 text-sm font-semibold text-cream-50 hover:bg-tomato-500 transition-colors cursor-pointer"
            >
              Add to Cart
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
