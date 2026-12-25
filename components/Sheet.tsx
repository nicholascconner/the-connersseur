'use client';

import { useEffect } from 'react';

interface SheetProps {
  title: string;
  subtitle?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Guest dialog: a bottom sheet on phones, a centered card on wider screens. */
export default function Sheet({ title, subtitle, onClose, children, footer }: SheetProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-paper-card w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] max-h-[92vh] flex flex-col shadow-[0_-10px_40px_rgba(42,27,20,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-5 pb-2 flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="font-display font-bold text-2xl text-ink leading-tight">{title}</h2>
            {subtitle && <div className="mt-1 text-[15px] text-ink-soft">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-ink-muted hover:bg-paper-deep"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="px-6 pb-4 overflow-y-auto">{children}</div>
        {footer && <div className="px-6 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-line">{footer}</div>}
      </div>
    </div>
  );
}

/** − 1 + stepper used in guest dialogs */
export function QuantityStepper({ value, onChange, id }: { value: number; onChange: (n: number) => void; id?: string }) {
  const btn = 'w-11 h-11 rounded-full border border-line-strong text-ink text-xl flex items-center justify-center hover:bg-paper-deep disabled:opacity-40';
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={btn} onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="One fewer">−</button>
      <span id={id} aria-live="polite" className="w-8 text-center font-display font-bold text-xl">{value}</span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} aria-label="One more">+</button>
    </div>
  );
}
