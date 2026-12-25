'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import BartenderNav from '@/components/BartenderNav';
import BartenderFooter from '@/components/BartenderFooter';
import FilterDropdown from '@/components/FilterDropdown';
import { useRealtimeOrders } from '@/lib/hooks/useRealtimeOrders';
import OrderCard from '@/components/OrderCard';
import { OrderStatus } from '@/types';
import { DateFilter, getFilterLabel } from '@/lib/utils/dateFilters';
import RecipeModal from '@/components/recipes/RecipeModal';
import { api, signIn } from '@/lib/recipes/client';
import type { OrderItem, OrderWithItems, RecipeBookEntry } from '@/types';

function BartenderDashboardContent() {
  const searchParams = useSearchParams();
  const bartenderKey = searchParams.get('key');

  // Date filter state with localStorage persistence
  const [dateFilter, setDateFilter] = useState<DateFilter>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('bartender_date_filter');
      return (stored as DateFilter) || 'week';
    }
    return 'week';
  });

  // Authentication state (server session cookie; 'checking' until we know)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  // Drinks that have at least one recipe version, and the open recipe pop-up
  const [recipeIds, setRecipeIds] = useState<Set<string>>(new Set());
  const [openRecipe, setOpenRecipe] = useState<{ menuItemId: string; context: string; orderNumber: number } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const { orders, loading, error } = useRealtimeOrders(dateFilter);
  const [previousOrderCount, setPreviousOrderCount] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [bulkActionMode, setBulkActionMode] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Persist date filter to localStorage
  useEffect(() => {
    localStorage.setItem('bartender_date_filter', dateFilter);
  }, [dateFilter]);

  // Check the server session. An old bookmarked ?key= link signs in automatically.
  useEffect(() => {
    (async () => {
      try {
        if (bartenderKey) {
          await fetch('/api/bartender/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key: bartenderKey }),
          });
        }
        const res = await fetch('/api/bartender/session');
        const body = await res.json();
        setIsAuthenticated(!!body.authenticated);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [bartenderKey]);

  // Which drinks have recipes (for the Recipe buttons on order cards)
  useEffect(() => {
    if (!isAuthenticated) return;
    api<{ entries: RecipeBookEntry[] }>('/api/recipes')
      .then((r) => setRecipeIds(new Set(r.entries.filter((e) => e.authors.length > 0).map((e) => e.menu_item_id))))
      .catch((e) => console.error('Recipe list unavailable:', e));
  }, [isAuthenticated]);

  const handleViewRecipe = (item: OrderItem, order: OrderWithItems) => {
    if (!item.menu_item_id) return;
    const bits = [`Order #${order.order_number}`, order.guest_name, `${item.quantity}×`];
    if (item.notes) bits.push(item.notes);
    setOpenRecipe({ menuItemId: item.menu_item_id, context: bits.join(' · '), orderNumber: order.order_number });
  };

  // Login handler: the password is checked on the server
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await signIn(passwordInput)) {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect password');
      setPasswordInput('');
    }
  };

  const isAuthorized = isAuthenticated;

  // Initialize audio on mount
  useEffect(() => {
    audioRef.current = new Audio('/sounds/notification.mp3.wav');
  }, []);

  // Detect new orders and trigger notification
  useEffect(() => {
    const newOrders = orders.filter((o) => o.status === 'new');
    const newOrderCount = newOrders.length;

    if (previousOrderCount > 0 && newOrderCount > previousOrderCount) {
      setShowToast(true);

      if (audioRef.current) {
        audioRef.current.play().catch((e) => console.error('Error playing sound:', e));
      }

      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }

      setTimeout(() => setShowToast(false), 5000);
    }

    setPreviousOrderCount(newOrderCount);
  }, [orders, previousOrderCount]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          bartender_key: bartenderKey,
          session_auth: !bartenderKey,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      alert('Failed to update order status');
    }
  };

  const handleExportOrders = async () => {
    try {
      const url = bartenderKey
        ? `/api/exports/orders?key=${encodeURIComponent(bartenderKey)}`
        : `/api/exports/orders?auth=session`;

      window.open(url, '_blank');
    } catch (err) {
      console.error('Error exporting orders:', err);
      alert('Failed to export orders');
    }
  };

  const handleToggleSelect = (orderId: string) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const handleBulkStatusChange = async (newStatus: OrderStatus) => {
    if (selectedOrders.size === 0) {
      alert('No orders selected');
      return;
    }

    if (!confirm(`Are you sure you want to ${newStatus} ${selectedOrders.size} order(s)?`)) {
      return;
    }

    try {
      await Promise.all(
        Array.from(selectedOrders).map((orderId) =>
          fetch(`/api/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              status: newStatus,
              bartender_key: bartenderKey,
              session_auth: !bartenderKey,
            }),
          })
        )
      );

      setSelectedOrders(new Set());
      setBulkActionMode(false);
    } catch (err) {
      console.error('Error updating orders:', err);
      alert('Failed to update some orders');
    }
  };

  if (!authChecked) {
    return <div className="min-h-screen flex items-center justify-center font-hand text-2xl text-ink-muted">One sec…</div>;
  }

  // Login Screen
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-paper-card border border-line rounded-[22px] p-7 flex flex-col gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-connerseur.png" alt="The Connerseur" className="w-52 mx-auto" />
          <p className="text-center font-hand text-2xl text-ink-muted -mt-1">Bartenders only past this point.</p>
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input
              id="password"
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="field h-12"
              autoFocus
            />
          </div>
          {loginError && <p role="alert" className="text-sm font-semibold text-brick">{loginError}</p>}
          <button type="submit" disabled={!passwordInput} className="h-12 rounded-xl bg-brick text-paper-card font-semibold hover:bg-brick-dark disabled:opacity-60">
            Sign in
          </button>
          <Link href="/" className="text-center text-sm text-ink-muted hover:text-brick py-2">
            ← Back to the menu
          </Link>
        </form>
      </div>
    );
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-hand text-2xl text-ink-muted">Opening the bar…</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="card-static p-8 text-center max-w-sm"><p className="font-display font-bold text-xl">The orders didn&apos;t load.</p><p className="mt-1 text-ink-soft">{error}</p></div>
      </div>
    );
  }

  // Search/filter orders
  const filteredOrders = orders.filter((order) => {
    if (!searchQuery) return true;

    const query = searchQuery.toLowerCase();

    if (order.guest_name.toLowerCase().includes(query)) return true;
    if (order.order_number.toString().includes(query)) return true;
    if (order.group_name?.toLowerCase().includes(query)) return true;

    const hasDrinkMatch = order.order_items.some((item) =>
      item.item_name.toLowerCase().includes(query)
    );
    if (hasDrinkMatch) return true;

    return false;
  });

  // Filter orders by status
  const newOrders = filteredOrders.filter((o) => o.status === 'new');
  const inProgressOrders = filteredOrders.filter((o) => o.status === 'in_progress');
  const completedOrders = filteredOrders.filter((o) => o.status === 'completed');
  const cancelledOrders = filteredOrders.filter((o) => o.status === 'cancelled');

  // Calculate total drinks
  const totalDrinks = filteredOrders.reduce((sum, order) => {
    return sum + order.order_items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  const columns: { key: string; title: string; dot: string; orders: OrderWithItems[]; empty: string }[] = [
    { key: 'new', title: 'New', dot: 'bg-marigold', orders: newOrders, empty: 'Quiet for now.' },
    { key: 'making', title: 'Making', dot: 'bg-brick', orders: inProgressOrders, empty: 'Nothing on the bar.' },
    { key: 'done', title: dateFilter === 'all' ? 'Poured' : `Poured ${getFilterLabel(dateFilter).toLowerCase()}`, dot: 'bg-olive', orders: completedOrders, empty: 'Nothing poured yet.' },
  ];

  return (
    <div className="min-h-screen pb-16">
      {openRecipe && (
        <RecipeModal
          menuItemId={openRecipe.menuItemId}
          context={openRecipe.context}
          backLabel={`Back to order #${openRecipe.orderNumber}`}
          onClose={() => setOpenRecipe(null)}
        />
      )}

      {/* New order toast */}
      {showToast && (
        <div role="status" className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-ink text-paper-card px-6 py-4 rounded-2xl shadow-[0_10px_30px_rgba(42,27,20,0.25)] flex items-center gap-3">
          <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-marigold animate-pulse" />
          <span className="font-semibold">New order in</span>
        </div>
      )}

      <BartenderNav />

      {/* Toolbar */}
      <div className="max-w-7xl mx-auto px-4 md:px-7 pt-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6E5A4C" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Guest, order #, or drink"
            aria-label="Search orders"
            className="search-input"
          />
          {searchQuery && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-muted">{filteredOrders.length}</span>
          )}
        </div>
        <FilterDropdown
          value={dateFilter}
          onChange={(value) => setDateFilter(value as DateFilter)}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
            { value: 'all', label: 'All time' },
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setBulkActionMode(!bulkActionMode);
            if (bulkActionMode) setSelectedOrders(new Set());
          }}
          aria-pressed={bulkActionMode}
          className={`h-10 px-4 rounded-full text-[15px] font-medium border ${bulkActionMode ? 'bg-ink text-paper-card border-ink' : 'border-line-strong text-ink hover:bg-paper-deep'}`}
        >
          Select
        </button>
        <button type="button" onClick={handleExportOrders} className="h-10 px-4 rounded-full text-[15px] font-medium border border-line-strong text-ink hover:bg-paper-deep">
          Export
        </button>
      </div>

      {/* Stats for the selected period (and search, if any) */}
      <div className="max-w-7xl mx-auto px-4 md:px-7 pt-4">
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2">
          {dateFilter === 'all' ? 'All time' : getFilterLabel(dateFilter)}{searchQuery ? ` · matching \u201c${searchQuery}\u201d` : ''}
        </p>
        <dl className="grid grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Drinks ordered', value: totalDrinks, tone: 'text-ink' },
            { label: 'Orders', value: filteredOrders.length, tone: 'text-ink' },
            { label: 'New', value: newOrders.length, tone: 'text-[#9A6500]' },
            { label: 'Making', value: inProgressOrders.length, tone: 'text-brick' },
            { label: 'Poured', value: completedOrders.length, tone: 'text-olive' },
            { label: 'Cancelled', value: cancelledOrders.length, tone: 'text-ink-muted' },
          ].map((st) => (
            <div key={st.label} className="bg-paper-card border border-line rounded-2xl px-4 py-3">
              <dt className="text-[13px] text-ink-muted">{st.label}</dt>
              <dd className={`font-display font-bold text-[28px] leading-tight ${st.tone}`}>{st.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {bulkActionMode && (
        <div className="max-w-7xl mx-auto px-4 md:px-7 pt-3">
          <div className="bg-paper-card border border-line rounded-2xl px-5 py-3 flex flex-wrap items-center gap-3">
            <span className="font-semibold flex-1">
              {selectedOrders.size} order{selectedOrders.size !== 1 ? 's' : ''} selected
            </span>
            <button onClick={() => handleBulkStatusChange('completed')} disabled={selectedOrders.size === 0} className="h-10 px-4 rounded-xl bg-olive text-paper-card font-semibold disabled:opacity-50">
              Mark poured
            </button>
            <button onClick={() => handleBulkStatusChange('cancelled')} disabled={selectedOrders.size === 0} className="h-10 px-4 rounded-xl border border-line-strong text-ink-muted font-semibold hover:text-brick disabled:opacity-50">
              Cancel orders
            </button>
          </div>
        </div>
      )}

      {/* Order columns */}
      <div className="max-w-7xl mx-auto px-4 md:px-7 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {columns.map((col) => (
            <section key={col.key} aria-labelledby={`col-${col.key}`} className={col.key === 'done' ? 'md:col-span-2 lg:col-span-1' : ''}>
              <h2 id={`col-${col.key}`} className="column-header">
                <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                {col.title}
                <span className="ml-1 font-body font-medium text-base text-ink-muted">{col.orders.length}</span>
              </h2>
              {col.orders.length === 0 ? (
                <p className="py-10 text-center font-hand text-2xl text-ink-muted">{col.empty}</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {col.orders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onStatusChange={handleStatusChange}
                      selected={selectedOrders.has(order.id)}
                      onToggleSelect={bulkActionMode ? handleToggleSelect : undefined}
                      recipeIds={recipeIds}
                      onViewRecipe={handleViewRecipe}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
        {cancelledOrders.length > 0 && (
          <p className="mt-8 text-sm text-ink-muted">{cancelledOrders.length} cancelled {cancelledOrders.length === 1 ? 'order' : 'orders'} in this period.</p>
        )}
      </div>
      <BartenderFooter />
    </div>
  );
}

export default function BartenderDashboard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center font-hand text-2xl text-ink-muted">One sec…</div>
    }>
      <BartenderDashboardContent />
    </Suspense>
  );
}
