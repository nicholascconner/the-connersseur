'use client';

import { MenuItem } from '@/types';

interface MenuItemToggleProps {
  item: MenuItem;
  isSaving: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: (id: string, newActive: boolean) => void;
  onReorder: (id: string, direction: 'up' | 'down') => void;
}

const arrow = 'w-9 h-9 flex items-center justify-center rounded-lg text-ink-muted hover:bg-paper-deep disabled:opacity-25 disabled:hover:bg-transparent';

export default function MenuItemToggle({ item, isSaving, isFirst, isLast, onToggle, onReorder }: MenuItemToggleProps) {
  const on = item.is_active;
  return (
    <div
      className={`rounded-2xl border px-2.5 py-2.5 flex items-center gap-2 transition-colors ${
        on ? 'bg-paper-card border-line' : 'bg-transparent border-dashed border-line-strong'
      } ${isSaving ? 'opacity-60' : ''}`}
    >
      <div className="flex flex-col shrink-0">
        <button type="button" onClick={() => onReorder(item.id, 'up')} disabled={isFirst || isSaving} className={arrow} aria-label={`Move ${item.name} up`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
        </button>
        <button type="button" onClick={() => onReorder(item.id, 'down')} disabled={isLast || isSaving} className={arrow} aria-label={`Move ${item.name} down`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <h3 className={`font-display font-bold text-[17px] leading-tight truncate ${on ? 'text-ink' : 'text-ink-muted'}`}>{item.name}</h3>
        <p className="text-[13px] text-ink-muted line-clamp-1">{item.ingredients || item.description}</p>
      </div>

      <button
        type="button"
        onClick={() => onToggle(item.id, !on)}
        disabled={isSaving}
        role="switch"
        aria-checked={on}
        aria-label={`${item.name} on tonight's menu`}
        className="shrink-0 h-11 pl-2 pr-1 flex items-center gap-2"
      >
        <span className={`text-xs font-semibold w-6 text-right ${on ? 'text-olive' : 'text-ink-muted'}`}>{on ? 'On' : 'Off'}</span>
        <span className={`relative inline-flex h-7 w-12 rounded-full transition-colors ${on ? 'bg-olive' : 'bg-line-strong'}`}>
          <span className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-paper-card shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
        </span>
      </button>
    </div>
  );
}
