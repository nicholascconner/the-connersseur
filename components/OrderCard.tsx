'use client';

import { OrderWithItems, OrderStatus, OrderItem } from '@/types';
import { BookIcon } from './recipes/icons';
import { formatTime, getRelativeTime, isOrderOld } from '@/lib/utils/formatters';

interface OrderCardProps {
  order: OrderWithItems;
  onStatusChange: (orderId: string, newStatus: OrderStatus) => void;
  selected?: boolean;
  onToggleSelect?: (orderId: string) => void;
  /** Drinks that have a recipe; non-custom items in this set get a Recipe button */
  recipeIds?: Set<string>;
  onViewRecipe?: (item: OrderItem, order: OrderWithItems) => void;
}

function printOrderTicket(order: OrderWithItems) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Order #${order.order_number}</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
        body {
          font-family: 'Courier New', monospace;
          max-width: 300px;
          margin: 20px auto;
          padding: 20px;
        }
        h1 {
          text-align: center;
          border-bottom: 3px solid #000;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .order-info {
          margin-bottom: 20px;
          font-size: 14px;
        }
        .item {
          margin: 15px 0;
          padding: 10px 0;
          border-bottom: 1px dashed #999;
        }
        .item-qty {
          font-weight: bold;
          font-size: 18px;
        }
        .item-name {
          font-size: 16px;
          font-weight: bold;
        }
        .notes {
          font-style: italic;
          margin-top: 5px;
          color: #666;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          border-top: 3px solid #000;
          padding-top: 10px;
        }
        button {
          margin: 20px auto;
          display: block;
          padding: 10px 20px;
          font-size: 16px;
          cursor: pointer;
        }
      </style>
    </head>
    <body>
      <h1>The Connerseur</h1>
      <div class="order-info">
        <div><strong>Order #${order.order_number}</strong></div>
        <div>Guest: ${order.guest_name}</div>
        ${order.group_name ? `<div>Group: ${order.group_name}</div>` : ''}
        <div>Time: ${new Date(order.created_at).toLocaleTimeString()}</div>
      </div>
      <div class="items">
        ${order.order_items.map(item => `
          <div class="item">
            <div>
              <span class="item-qty">${item.quantity}x</span>
              <span class="item-name">${item.item_name}</span>
              ${item.is_custom ? ' <span style="background: #FFD700; padding: 2px 6px; font-size: 10px;">CUSTOM</span>' : ''}
            </div>
            ${item.notes ? `<div class="notes">"${item.notes}"</div>` : ''}
          </div>
        `).join('')}
      </div>
      <div class="footer">
        Thank you!
      </div>
      <button class="no-print" onclick="window.print(); window.close();">Print</button>
    </body>
    </html>
  `;

  printWindow.document.write(printContent);
  printWindow.document.close();
}

export default function OrderCard({ order, onStatusChange, selected = false, onToggleSelect, recipeIds, onViewRecipe }: OrderCardProps) {
  const isOld = isOrderOld(order.created_at);
  const isCompleted = order.status === 'completed';
  const isCancelled = order.status === 'cancelled';
  const isOpen = order.status === 'new' || order.status === 'in_progress';
  const late = isOld && isOpen;

  if (isCompleted || isCancelled) {
    // Compact line for poured / cancelled orders
    return (
      <div className={`flex items-center gap-3 px-4 py-3 rounded-[14px] bg-paper-tan text-sm ${selected ? 'ring-2 ring-ink' : ''}`}>
        {onToggleSelect && (
          <input type="checkbox" checked={selected} onChange={() => onToggleSelect(order.id)} aria-label={`Select order ${order.order_number}`} className="w-5 h-5 accent-brick" />
        )}
        <div className="flex-1 min-w-0">
          <span className="font-semibold text-ink">{order.guest_name}</span>
          <span className="text-ink-soft"> · {order.order_items.map((i) => `${i.item_name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')}</span>
          {isCancelled && <span className="ml-2 status-badge badge-cancelled">Cancelled</span>}
        </div>
        <span className="text-[13px] text-ink-muted whitespace-nowrap">{formatTime(order.created_at)}</span>
        <button type="button" onClick={() => printOrderTicket(order)} aria-label={`Print ticket for order ${order.order_number}`} className="w-9 h-9 -mr-1 rounded-lg flex items-center justify-center text-ink-muted hover:bg-paper-deep">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z" /></svg>
        </button>
      </div>
    );
  }

  return (
    <article
      className={`bg-paper-card rounded-[18px] p-4 flex flex-col gap-3 border ${
        late ? 'border-brick border-[1.5px]' : 'border-line'
      } ${selected ? 'ring-2 ring-ink' : ''}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2 min-w-0">
          {onToggleSelect && (
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(order.id)}
              aria-label={`Select order ${order.order_number}`}
              className="w-5 h-5 self-center accent-brick"
            />
          )}
          <h3 className="font-display font-bold text-xl text-ink truncate">{order.guest_name}</h3>
          {order.group_name && <span className="text-[13px] text-ink-muted truncate">· {order.group_name}</span>}
        </div>
        <span className={`text-[13px] whitespace-nowrap ${late ? 'text-brick font-semibold' : 'text-ink-muted'}`}>
          #{order.order_number} · {late ? getRelativeTime(order.created_at) : formatTime(order.created_at)}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {order.order_items.map((item) => {
          const hasRecipe = !item.is_custom && item.menu_item_id && recipeIds?.has(item.menu_item_id) && onViewRecipe;
          return (
            <li key={item.id} className="flex items-center gap-2.5 px-3 py-2.5 bg-paper rounded-xl">
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-[15px] text-ink">
                  {item.quantity}× {item.is_custom ? 'Custom' : item.item_name}
                </span>
                {item.is_custom && <span className="block text-[13px] text-ink-muted">&ldquo;{item.item_name}&rdquo;</span>}
                {item.notes && <span className="block text-[13px] text-ink-muted">{item.notes}</span>}
              </div>
              {hasRecipe ? (
                <button
                  type="button"
                  onClick={() => onViewRecipe!(item, order)}
                  className="shrink-0 h-10 px-3 rounded-[10px] border border-line-strong bg-paper-card text-brick font-semibold text-sm flex items-center gap-1.5 hover:bg-paper-deep"
                >
                  <BookIcon size={16} />
                  Recipe
                </button>
              ) : item.is_custom ? (
                <span className="shrink-0 text-xs italic text-ink-muted">no recipe</span>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="flex gap-2.5">
        {order.status === 'new' && (
          <button type="button" onClick={() => onStatusChange(order.id, 'in_progress')} className="btn-start">
            Start making
          </button>
        )}
        {order.status === 'in_progress' && (
          <button type="button" onClick={() => onStatusChange(order.id, 'completed')} className="btn-complete flex items-center justify-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
            Complete drink
          </button>
        )}
        <button
          type="button"
          onClick={() => printOrderTicket(order)}
          aria-label={`Print ticket for order ${order.order_number}`}
          className="w-12 h-12 shrink-0 rounded-xl border border-line-strong text-ink-muted flex items-center justify-center hover:bg-paper-deep"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z" /></svg>
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirm(`Cancel ${order.guest_name}'s order #${order.order_number}?`)) onStatusChange(order.id, 'cancelled');
          }}
          aria-label={`Cancel order ${order.order_number}`}
          className="w-12 h-12 shrink-0 rounded-xl border border-line-strong text-ink-muted flex items-center justify-center hover:bg-[#F8E7E3] hover:text-brick"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
    </article>
  );
}
