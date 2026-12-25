'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import GuestLinks from '@/components/GuestLinks';
import DrinkCard from '@/components/DrinkCard';
import CustomDrinkModal from '@/components/CustomDrinkModal';
import { MenuItem, CartItem } from '@/types';
import { useCart, CartProvider } from '@/lib/hooks/useCart';

const CATEGORY_LABELS: Record<string, string> = { 'Non-Alcoholic': 'Zero-proof' };
const label = (c: string) => CATEGORY_LABELS[c] ?? c;
const anchor = (c: string) => `cat-${c.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

function MenuContent() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [showPhotos, setShowPhotos] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { addToCart, itemCount } = useCart();

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await fetch('/api/menu');
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        setMenuItems(data.items || []);
        setShowPhotos(!!data.show_photos);
      } catch (error) {
        console.error('Error fetching menu:', error);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const handleAddToCart = (drink: MenuItem, quantity: number, notes: string) => {
    const cartItem: CartItem = {
      menuItemId: drink.id,
      name: drink.name,
      description: drink.description,
      quantity,
      notes,
      isCustom: false,
    };
    addToCart(cartItem);
  };

  const handleAddCustom = (name: string, description: string, quantity: number) => {
    addToCart({ name, description, quantity, notes: description, isCustom: true });
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredItems = query
    ? menuItems.filter((item) =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        label(item.category).toLowerCase().includes(query) ||
        item.ingredients.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      )
    : menuItems;

  const categorized = useMemo(() => {
    const groups: [string, MenuItem[]][] = [];
    for (const item of filteredItems) {
      let g = groups.find(([c]) => c === item.category);
      if (!g) { g = [item.category, []]; groups.push(g); }
      g[1].push(item);
    }
    return groups;
  }, [filteredItems]);

  // Highlight the chip for the section currently on screen
  useEffect(() => {
    if (categorized.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveCategory(visible[0].target.getAttribute('data-category'));
      },
      { rootMargin: '-120px 0px -60% 0px' }
    );
    categorized.forEach(([c]) => {
      const el = document.getElementById(anchor(c));
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [categorized]);

  // Keep the highlighted chip visible in the sideways-scrolling chip row
  useEffect(() => {
    if (activeCategory) document.getElementById(`chip-${anchor(activeCategory)}`)?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  }, [activeCategory]);

  const jumpTo = (c: string) => {
    setActiveCategory(c);
    document.getElementById(anchor(c))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const customPrompt = (
    <button
      type="button"
      onClick={() => setShowCustomModal(true)}
      className="w-full text-left rounded-[18px] border border-dashed border-line-dash bg-paper-card/60 px-5 py-4 flex items-center gap-4 hover:bg-paper-card transition-colors"
    >
      <span className="flex-1">
        <span className="block font-display font-bold text-lg text-ink">Something off the menu?</span>
        <span className="block text-sm text-ink-soft">Tell the bartender what you&apos;re in the mood for.</span>
      </span>
      <span className="font-hand text-2xl text-brick whitespace-nowrap">Ask away →</span>
    </button>
  );

  return (
    <div className="min-h-screen pb-32">
      <GuestLinks className="max-w-4xl mx-auto px-5 md:px-6 pt-4" />
      <Logo />

      {/* Search + category chips, pinned while scrolling */}
      <div className="sticky top-0 z-30 bg-paper/95 backdrop-blur-sm pt-3 pb-3">
        <div className="max-w-4xl mx-auto px-5 md:px-6 flex flex-col gap-3">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6E5A4C" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              type="text"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search drinks or ingredients"
              aria-label="Search drinks"
              className="search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-ink-muted hover:text-brick"
                aria-label="Clear search"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            )}
          </div>
          {!query && categorized.length > 1 && (
            <nav aria-label="Menu sections" className="flex gap-2 overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0 [scrollbar-width:none]">
              {categorized.map(([c]) => {
                const on = (activeCategory ?? categorized[0][0]) === c;
                return (
                  <button
                    key={c}
                    id={`chip-${anchor(c)}`}
                    type="button"
                    onClick={() => jumpTo(c)}
                    aria-current={on ? 'true' : undefined}
                    className={`h-9 px-4 shrink-0 rounded-full text-sm whitespace-nowrap transition-colors ${
                      on ? 'bg-brick text-paper-card font-semibold' : 'border border-line-strong text-ink font-medium hover:bg-paper-deep'
                    }`}
                  >
                    {label(c)}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-5 md:px-6 pt-2">
        {loading ? (
          <p className="text-center py-16 font-hand text-3xl text-ink-muted">Setting up the bar…</p>
        ) : loadError ? (
          <div className="text-center py-16">
            <p className="font-display font-bold text-xl">The menu didn&apos;t load.</p>
            <p className="mt-1 text-ink-soft">Give it a moment and refresh, or just ask the bartender.</p>
          </div>
        ) : query && categorized.length === 0 ? (
          <div className="text-center py-12">
            <p className="font-display font-bold text-xl">Nothing matches &ldquo;{searchQuery}&rdquo;.</p>
            <p className="mt-1 mb-6 text-ink-soft">Try another name or spirit, or ask for it anyway.</p>
            <div className="max-w-md mx-auto">{customPrompt}</div>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {!query && customPrompt}
            {categorized.map(([category, items]) => (
              <section
                key={category}
                id={anchor(category)}
                data-category={category}
                className="scroll-mt-36"
                aria-labelledby={`${anchor(category)}-h`}
              >
                {showPhotos ? (
                  <>
                    <h2 id={`${anchor(category)}-h`} className="category-header mb-3">{label(category)}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {items.map((drink) => (
                        <DrinkCard key={drink.id} drink={drink} onAddToCart={handleAddToCart} variant="photo" />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="bg-paper-card border border-line rounded-[22px] px-5 md:px-8 pt-5 pb-2">
                    <h2 id={`${anchor(category)}-h`} className="category-header mb-1">{label(category)}</h2>
                    <div className="md:grid md:grid-cols-2 md:gap-x-10">
                      {items.map((drink) => (
                        <DrinkCard key={drink.id} drink={drink} onAddToCart={handleAddToCart} variant="list" />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ))}
            {customPrompt}
          </div>
        )}

        <GuestLinks className="mt-10" />
      </main>

      {/* Order bar */}
      {itemCount > 0 && (
        <Link
          href="/cart"
          className="fixed z-40 left-4 right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[420px] h-[60px] rounded-[18px] bg-ink text-paper-card flex items-center justify-between px-5 shadow-[0_10px_30px_rgba(42,27,20,0.25)]"
        >
          <span className="text-[15px]"><strong className="font-semibold">{itemCount} {itemCount === 1 ? 'drink' : 'drinks'}</strong> in your order</span>
          <span className="text-marigold font-semibold text-[15px]">Review order →</span>
        </Link>
      )}

      <CustomDrinkModal
        isOpen={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        onAdd={handleAddCustom}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <CartProvider>
      <MenuContent />
    </CartProvider>
  );
}
