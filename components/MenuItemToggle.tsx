'use client';

import { MenuItem } from '@/types';

type Direction = 'up' | 'down' | 'top' | 'bottom';

interface MenuItemToggleProps {
  item: MenuItem;
  isSaving: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: (id: string, newActive: boolean) => void;
  onReorder: (id: string, direction: Direction) => void;
}

const arrow = 'w-9 h-9 flex items-center justify-center rounded-lg text-ink-muted hover:bg-paper-deep disabled:opacity-25 disabled:hover:bg-transparent';

const ICONS: Record<Direction, string> = {
  top: 'M6 5h12M18 15l-6-6-6 6',
  up: 'm18 15-6-6-6 6',
  down: 'm6 9 6 6 6-6',
  bottom: 'M6 19h12M6 9l6 6 6-6',
};
const LABELS: Record<Direction, string> = { top: 'to the top', up: 'up', down: 'down', bottom: 'to the bottom' };

export default function MenuItemToggle({ item, isSaving, isFirst, isLast, onToggle, onReorder }: MenuItemToggleProps) {
  const on = item.is_active;
  const btn = (d: Direction) => {
    const disabled = isSaving || ((d === 'top' || d === 'up') ? isFirst : isLast);
    return (
      <button key={d} type="button" onClick={() => onReorder(item.id, d)} disabled={disabled} className={arrow} aria-label={`Move ${item.name} ${LABELS[d]}`} title={`Move ${LABELS[d]}`}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[d]} /></svg>
      </button>
    );
  };

  return (
    <div
      className={`rounded-2xl border px-2.5 py-2 flex items-center gap-2 transition-colors ${
        on ? 'bg-paper-card border-line' : 'bg-transparent border-dashed border-line-strong'
      } ${isSaving ? 'opacity-60' : ''}`}
    >
      {/* Top / up on the first row, down / bottom on the second */}
      <div className="grid grid-cols-2 shrink-0">
        {btn('top')}
        {btn('up')}
        {btn('bottom')}
        {btn('down')}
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
