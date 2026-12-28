import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { type CartItem, type PizzaItem } from './data/restaurantData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StorySection } from './components/StorySection';
import { ProcessSection } from './components/ProcessSection';
import { MenuSections } from './components/MenuSections';
import { IngredientsSection } from './components/IngredientsSection';
import { ChefsSection } from './components/ChefsSection';
import { ReviewsContactFooter } from './components/ReviewsContactFooter';
import { CartDrawer, CustomizeModal } from './components/CartDrawer';

const CART_STORAGE_KEY = 'premaman_pizza_cart_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [customizingPizza, setCustomizingPizza] = useState<PizzaItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const addToCart = (payload: {
    pizza: PizzaItem;
    size: '10"' | '12"' | '16"';
    crust: 'Neapolitan Thin' | 'Garlic Herb' | 'Gluten-Free';
    extras: string[];
    unitPrice: number;
  }) => {
    const key = `${payload.pizza.id}__${payload.size}__${payload.crust}__${[
      ...payload.extras,
    ]
      .sort()
      .join(',')}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === key);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          cartKey: key,
          pizza: payload.pizza,
          size: payload.size,
          crust: payload.crust,
          extras: payload.extras,
          unitPrice: payload.unitPrice,
          quantity: 1,
        },
      ];
    });
    setToastMsg(`Added ${payload.pizza.name} to order`);
  };

  const handleQuickAdd = (pizza: PizzaItem) => {
    addToCart({
      pizza,
      size: '12"',
      crust: 'Neapolitan Thin',
      extras: [],
      unitPrice: pizza.price,
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleClearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-espresso-950 text-cream-50">
      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        <HeroSection
          onJumpToProcess={() => scrollTo('process')}
          onJumpToMenu={() => scrollTo('menu')}
        />
        <StorySection />
        <ProcessSection onJumpToMenu={() => scrollTo('menu')} />
        <MenuSections
          onQuickAdd={handleQuickAdd}
          onCustomize={(pizza) => setCustomizingPizza(pizza)}
        />
        <IngredientsSection />
        <ChefsSection />
        <ReviewsContactFooter />
      </main>

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <CustomizeModal
        pizza={customizingPizza}
        onClose={() => setCustomizingPizza(null)}
        onConfirm={addToCart}
      />

      {/* Brief subtle cart confirmation toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            role="status"
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-gold-400/40 bg-espresso-900 px-4 py-2.5 text-sm font-medium text-cream-50 shadow-2xl"
          >
            <Check className="h-4 w-4 text-gold-400" />
            <span className="whitespace-nowrap">{toastMsg}</span>
            <button
              type="button"
              onClick={() => {
                setToastMsg(null);
                setCartOpen(true);
              }}
              className="ml-2 text-xs font-semibold text-gold-400 underline underline-offset-2 cursor-pointer"
            >
              View
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
