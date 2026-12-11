'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import GuestPageHeader from '@/components/GuestPageHeader';
import { supabase } from '@/lib/supabase/client';
import { OrderWithItems, PopularDrink } from '@/types';
import { getPrivacyName, formatDateTime } from '@/lib/utils/formatters';

export default function HistoryPage() {
  const [recentOrders, setRecentOrders] = useState<OrderWithItems[]>([]);
  const [popularDrinks, setPopularDrinks] = useState<PopularDrink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .eq('status', 'completed')
          .order('created_at', { ascending: false })
          .limit(50);

        if (ordersError) throw ordersError;

        const orderIds = (ordersData || []).map((o) => o.id);
        const { data: itemsData, error: itemsError } = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', orderIds);

        if (itemsError) throw itemsError;

        const ordersWithItems: OrderWithItems[] = (ordersData || []).map((order) => ({
          ...order,
          order_items: (itemsData || []).filter((item) => item.order_id === order.id),
        }));

        setRecentOrders(ordersWithItems);

        const drinkCounts: Record<string, { count: number; isCustom: boolean }> = {};

        (itemsData || []).forEach((item) => {
          if (item.is_custom) {
            const key = 'Custom Request';
            drinkCounts[key] = drinkCounts[key] || { count: 0, isCustom: true };
            drinkCounts[key].count += item.quantity;
          } else {
            const key = item.item_name;
            drinkCounts[key] = drinkCounts[key] || { count: 0, isCustom: false };
            drinkCounts[key].count += item.quantity;
          }
        });

        const popular: PopularDrink[] = Object.entries(drinkCounts)
          .map(([name, data]) => ({
            item_name: name,
            order_count: data.count,
            is_custom: data.isCustom,
          }))
          .sort((a, b) => b.order_count - a.order_count)
          .slice(0, 10);

        setPopularDrinks(popular);
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-hand text-3xl text-ink-muted">Flipping through the tab…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <GuestPageHeader title="What everyone's drinking" />

      <div className="max-w-2xl mx-auto px-5 md:px-6 pt-6 flex flex-col gap-6">
        <section aria-labelledby="fav-h" className="card-static p-5 md:p-7">
          <h2 id="fav-h" className="font-display font-bold text-xl mb-3">House favorites</h2>
          {popularDrinks.length === 0 ? (
            <p className="text-ink-muted">No orders yet.</p>
          ) : (
            <ol className="divide-y divide-dashed divide-line-dash/60">
              {popularDrinks.map((drink, index) => (
                <li key={drink.item_name} className="flex items-center gap-4 py-3">
                  <span className="font-display font-bold text-xl text-brick w-8 text-right">{index + 1}</span>
                  <span className="flex-1 font-semibold text-ink">
                    {drink.item_name}
                    {drink.is_custom && (
                      <span className="ml-2 text-xs font-semibold text-[#7A4F00] bg-marigold-soft px-2 py-0.5 rounded-full">Off the menu</span>
                    )}
                  </span>
                  <span className="text-sm text-ink-muted">{drink.order_count} poured</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="recent-h" className="card-static p-5 md:p-7">
          <h2 id="recent-h" className="font-display font-bold text-xl mb-3">Recently poured</h2>
          {recentOrders.length === 0 ? (
            <p className="text-ink-muted">Nothing poured yet.</p>
          ) : (
            <ul className="divide-y divide-dashed divide-line-dash/60">
              {recentOrders.map((order) => (
                <li key={order.id} className="py-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold text-ink">
                      {getPrivacyName(order.guest_name)}
                      {order.group_name && <span className="font-normal text-ink-muted"> · {order.group_name}</span>}
                    </span>
                    <span className="text-sm text-ink-muted whitespace-nowrap">{formatDateTime(order.created_at)}</span>
                  </div>
                  <p className="mt-0.5 text-[15px] text-ink-soft">
                    {order.order_items.map((item) => `${item.quantity}× ${item.is_custom ? 'Custom request' : item.item_name}`).join(', ')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
        <Link href="/" className="btn-pill-burgundy self-center">Back to the menu</Link>
      </div>
    </div>
  );
}
