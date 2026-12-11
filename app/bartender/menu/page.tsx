'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import BartenderNav from '@/components/BartenderNav';
import BartenderFooter from '@/components/BartenderFooter';
import { useBartenderSession } from '@/lib/recipes/client';
import MenuItemToggle from '@/components/MenuItemToggle';
import { MenuItem } from '@/types';

const CATEGORY_ORDER = ['Cocktails', 'Wine', 'Beer', 'Spirits', 'Non-Alcoholic'];

function sortCategories(a: string, b: string) {
  const ai = CATEGORY_ORDER.indexOf(a);
  const bi = CATEGORY_ORDER.indexOf(b);
  return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
}

export default function ManageMenuPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [savingItems, setSavingItems] = useState<Set<string>>(new Set());

  // Auth check: the server session cookie (same as the dashboard and Recipe Book)
  const { state: session } = useBartenderSession();
  useEffect(() => {
    if (session === 'in') setIsAuthenticated(true);
    else if (session === 'out') router.push('/bartender');
  }, [session, router]);

  // Fetch all menu items
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchItems = async () => {
      try {
        const response = await fetch('/api/menu/manage?auth=session');
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setMenuItems(data.items || []);
      } catch {
        setError('Failed to load menu items');
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [isAuthenticated]);

  // Group and filter items
  const categorizedItems = useMemo(() => {
    const filtered = searchQuery
      ? menuItems.filter(item =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.ingredients.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : menuItems;

    const grouped: Record<string, MenuItem[]> = {};
    for (const item of filtered) {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    }
    // Sort items within each category by sort_order
    for (const category of Object.keys(grouped)) {
      grouped[category].sort((a, b) => a.sort_order - b.sort_order);
    }
    return grouped;
  }, [menuItems, searchQuery]);

  const sortedCategories = Object.keys(categorizedItems).sort(sortCategories);

  // Stats
  const activeCount = menuItems.filter(i => i.is_active).length;
  const totalCount = menuItems.length;

  // Toggle a single item
  const handleToggle = async (itemId: string, newActive: boolean) => {
    setMenuItems(prev => prev.map(item =>
      item.id === itemId ? { ...item, is_active: newActive } : item
    ));
    setSavingItems(prev => new Set(prev).add(itemId));

    try {
      const response = await fetch('/api/menu/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ id: itemId, is_active: newActive }],
          session_auth: true,
        }),
      });
      if (!response.ok) throw new Error('Failed to update');
    } catch {
      // Rollback
      setMenuItems(prev => prev.map(item =>
        item.id === itemId ? { ...item, is_active: !newActive } : item
      ));
    } finally {
      setSavingItems(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  // Toggle all items in a category
  const handleCategoryToggle = async (category: string, newActive: boolean) => {
    const categoryItems = menuItems.filter(i => i.category === category);
    const itemsToUpdate = categoryItems.filter(i => i.is_active !== newActive);

    if (itemsToUpdate.length === 0) return;

    const ids = itemsToUpdate.map(i => i.id);

    // Optimistic update
    setMenuItems(prev => prev.map(item =>
      item.category === category ? { ...item, is_active: newActive } : item
    ));
    setSavingItems(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.add(id));
      return next;
    });

    try {
      const response = await fetch('/api/menu/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: ids.map(id => ({ id, is_active: newActive })),
          session_auth: true,
        }),
      });
      if (!response.ok) throw new Error('Failed to update');
    } catch {
      // Rollback
      setMenuItems(prev => prev.map(item => {
        if (ids.includes(item.id)) {
          return { ...item, is_active: !newActive };
        }
        return item;
      }));
    } finally {
      setSavingItems(prev => {
        const next = new Set(prev);
        ids.forEach(id => next.delete(id));
        return next;
      });
    }
  };

  // Reorder a drink within its category
  // Move a drink within its category: one step, or straight to the top / bottom.
  // Reuses the category's existing sort_order values so other categories are untouched.
  const handleReorder = async (itemId: string, direction: 'up' | 'down' | 'top' | 'bottom') => {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    const categoryItems = menuItems
      .filter(i => i.category === item.category)
      .sort((a, b) => a.sort_order - b.sort_order);
    const idx = categoryItems.findIndex(i => i.id === itemId);
    const target =
      direction === 'up' ? idx - 1
      : direction === 'down' ? idx + 1
      : direction === 'top' ? 0
      : categoryItems.length - 1;
    if (target < 0 || target >= categoryItems.length || target === idx) return;

    const reordered = [...categoryItems];
    reordered.splice(idx, 1);
    reordered.splice(target, 0, item);
    // Ties in sort_order would make the order ambiguous, so number them fresh from the lowest
    let slots = categoryItems.map(i => i.sort_order);
    if (new Set(slots).size !== slots.length) slots = slots.map((_, n) => slots[0] + n);
    const changes = reordered
      .map((i, n) => ({ id: i.id, sort_order: slots[n] }))
      .filter((c, n) => reordered[n].sort_order !== c.sort_order);
    if (changes.length === 0) return;

    const before = new Map(categoryItems.map(i => [i.id, i.sort_order]));
    const after = new Map(changes.map(c => [c.id, c.sort_order]));
    const ids = changes.map(c => c.id);

    setMenuItems(prev => prev.map(i => (after.has(i.id) ? { ...i, sort_order: after.get(i.id)! } : i)));
    setSavingItems(prev => new Set([...prev, ...ids]));

    try {
      const response = await fetch('/api/menu/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: changes, session_auth: true }),
      });
      if (!response.ok) throw new Error('Failed to reorder');
    } catch {
      setMenuItems(prev => prev.map(i => (before.has(i.id) && after.has(i.id) ? { ...i, sort_order: before.get(i.id)! } : i)));
    } finally {
      setSavingItems(prev => {
        const next = new Set(prev);
        ids.forEach(id => next.delete(id));
        return next;
      });
    }
  };

  // Collapse/expand
  const toggleCategory = (category: string) => {
    setCollapsedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  };

  const collapseAll = () => setCollapsedCategories(new Set(sortedCategories));
  const expandAll = () => setCollapsedCategories(new Set());
  const allCollapsed = sortedCategories.length > 0 && sortedCategories.every(c => collapsedCategories.has(c));

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <BartenderNav />
        <p className="py-20 text-center font-hand text-2xl text-ink-muted">Pulling the bottles out…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <BartenderNav />
        <p className="py-20 text-center font-display font-bold text-xl">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <BartenderNav
        right={
          <span className="text-sm text-ink-muted">
            <strong className="font-display text-[22px] text-olive">{activeCount}</strong> of {totalCount} on tonight
          </span>
        }
      />

      <div className="max-w-4xl mx-auto px-4 md:px-7 pt-6">
        <h1 className="font-display font-bold text-[30px] leading-tight">Tonight&apos;s menu</h1>
        <p className="font-hand text-2xl text-ink-muted">Flip a drink on and guests can order it.</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6E5A4C" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search drinks or ingredients"
              aria-label="Search drinks"
              className="search-input"
            />
          </div>
          <button
            type="button"
            onClick={allCollapsed ? expandAll : collapseAll}
            className="h-10 px-4 rounded-full text-[15px] font-medium border border-line-strong text-ink hover:bg-paper-deep"
          >
            {allCollapsed ? 'Expand all' : 'Collapse all'}
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 md:px-7 mt-6">
        {sortedCategories.length === 0 ? (
          <p className="text-center py-12 text-ink-muted">No drinks match your search.</p>
        ) : (
          sortedCategories.map(category => {
            const items = categorizedItems[category];
            const isCollapsed = collapsedCategories.has(category);
            const categoryActiveCount = items.filter(i => i.is_active).length;
            const allActive = categoryActiveCount === items.length;

            return (
              <section key={category} className="mb-8">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    aria-expanded={!isCollapsed}
                    className="flex items-center gap-2.5 min-h-[44px]"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`text-ink-muted transition-transform ${isCollapsed ? '-rotate-90' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
                    <h2 className="font-display font-bold text-xl">{category === 'Non-Alcoholic' ? 'Zero-proof' : category}</h2>
                    <span className="text-sm text-ink-muted">{categoryActiveCount} of {items.length} on</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCategoryToggle(category, !allActive)}
                    className="h-9 px-3.5 rounded-full text-sm font-medium border border-line-strong text-ink-soft hover:bg-paper-deep"
                  >
                    {allActive ? 'Turn all off' : 'Turn all on'}
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {items.map((item, idx) => (
                      <MenuItemToggle
                        key={item.id}
                        item={item}
                        isSaving={savingItems.has(item.id)}
                        isFirst={idx === 0}
                        isLast={idx === items.length - 1}
                        onToggle={handleToggle}
                        onReorder={handleReorder}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })
        )}
      </main>
      <BartenderFooter />
    </div>
  );
}
