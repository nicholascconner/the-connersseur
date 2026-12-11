'use client';

import { CartItem as CartItemType } from '@/types';
import { QuantityStepper } from './Sheet';

interface CartItemProps {
  item: CartItemType;
  index: number;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onUpdateNotes: (index: number, notes: string) => void;
  onRemove: (index: number) => void;
}

export default function CartItem({ item, index, onUpdateQuantity, onUpdateNotes, onRemove }: CartItemProps) {
  return (
    <div className="bg-paper-card border border-line rounded-[18px] p-4">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-lg leading-tight text-ink">
            {item.name}
            {item.isCustom && <span className="ml-2 align-middle font-body text-xs font-semibold text-[#7A4F00] bg-marigold-soft px-2 py-0.5 rounded-full">Off the menu</span>}
          </h3>
          {item.description && !item.isCustom && (
            <p className="text-[13.5px] text-ink-soft mt-0.5 line-clamp-2">{item.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="-mt-1 -mr-1 h-10 px-2 text-sm font-medium text-ink-muted hover:text-brick"
          aria-label={`Remove ${item.name}`}
        >
          Remove
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-ink-muted">How many?</span>
        <QuantityStepper value={item.quantity} onChange={(n) => onUpdateQuantity(index, n)} />
      </div>

      <div className="mt-3">
        <label htmlFor={`notes-${index}`} className="sr-only">Notes for {item.name}</label>
        <textarea
          id={`notes-${index}`}
          value={item.notes}
          onChange={(e) => onUpdateNotes(index, e.target.value)}
          placeholder="Notes for the bartender…"
          className="field py-2.5 text-[15px]"
          rows={1}
        />
      </div>
    </div>
  );
}
