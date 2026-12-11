'use client';

import { useEffect, useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import GuestPageHeader from '@/components/GuestPageHeader';
import { supabase } from '@/lib/supabase/client';
import { OrderWithItems, OrderStatus } from '@/types';
import { formatDateTime } from '@/lib/utils/formatters';

export default function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${id}`);
        if (!response.ok) {
          throw new Error('Order not found');
        }
        const data = await response.json();
        setOrder(data.order);
      } catch (err) {
        console.error('Error fetching order:', err);
        setError('Failed to load order');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    const channel = supabase
      .channel(`order_${id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setOrder((prev) => (prev ? { ...prev, ...payload.new } : null));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'new':
        return { text: 'New Order', class: 'badge-new' };
      case 'in_progress':
        return { text: 'In Progress', class: 'badge-progress' };
      case 'completed':
        return { text: 'Completed', class: 'badge-completed' };
      case 'cancelled':
        return { text: 'Cancelled', class: 'badge-cancelled' };
      default:
        return { text: status, class: 'bg-gray-200 text-gray-800' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-hand text-3xl text-ink-muted">Finding your order…</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="card-static p-10 text-center max-w-sm">
          <p className="font-display font-bold text-xl mb-5">{error || 'We couldn\u2019t find that order.'}</p>
          <Link href="/" className="btn-pill-burgundy">Back to the menu</Link>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(order.status);
  const steps = ['Received', 'Making', 'Ready'];
  const stepIndex = order.status === 'new' ? 0 : order.status === 'in_progress' ? 1 : order.status === 'completed' ? 2 : -1;
  const message =
    order.status === 'new' ? 'Got it. The bartender will start on it soon.'
    : order.status === 'in_progress' ? 'Being made right now.'
    : order.status === 'completed' ? 'Ready. Come grab it, and enjoy!'
    : 'This order was cancelled.';

  return (
    <div className="min-h-screen pb-16">
      <GuestPageHeader title={`Thanks, ${order.guest_name}!`} note={message} />

      <div className="max-w-2xl mx-auto px-5 md:px-6 pt-6">
        <div className="card-static p-5 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm text-ink-muted">Order</div>
              <div className="font-display font-bold text-3xl text-brick leading-none mt-0.5">#{order.order_number}</div>
            </div>
            <div className="text-right text-sm text-ink-muted">
              <div>{formatDateTime(order.created_at)}</div>
              {order.group_name && <div className="mt-0.5">{order.group_name}</div>}
            </div>
          </div>

          {stepIndex >= 0 ? (
            <ol className="mt-6 grid grid-cols-3 gap-2" aria-label={`Status: ${statusBadge.text}`}>
              {steps.map((s, i) => {
                const done = i <= stepIndex;
                return (
                  <li key={s} className="flex flex-col gap-2">
                    <span className={`h-1.5 rounded-full ${done ? (stepIndex === 2 ? 'bg-olive' : 'bg-brick') : 'bg-line'}`} />
                    <span className={`text-sm ${i === stepIndex ? 'font-semibold text-ink' : done ? 'text-ink-soft' : 'text-ink-muted'}`}>{s}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="mt-6"><span className={`status-badge ${statusBadge.class}`}>{statusBadge.text}</span></div>
          )}

          <h2 className="mt-7 mb-2 font-display font-bold text-lg">Your drinks</h2>
          <ul className="divide-y divide-dashed divide-line-dash/60">
            {order.order_items.map((item) => (
              <li key={item.id} className="py-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-ink">{item.quantity}× {item.item_name}</span>
                  {item.is_custom && (
                    <span className="text-xs font-semibold text-[#7A4F00] bg-marigold-soft px-2 py-0.5 rounded-full">Off the menu</span>
                  )}
                </div>
                {item.notes && <p className="text-sm text-ink-muted mt-0.5 italic">&ldquo;{item.notes}&rdquo;</p>}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex justify-center">
          <Link href="/" className="btn-pill-gold">Order another</Link>
        </div>
      </div>
    </div>
  );
}
