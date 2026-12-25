'use client';

import { useEffect, useRef } from 'react';
import { useRecipeDetail, AuthError } from '@/lib/recipes/client';
import RecipeView from './RecipeView';
import { CloseIcon } from './icons';

interface Props {
  menuItemId: string;
  /** e.g. "Order #42 · Sarah M. · 2×, Rye" */
  context?: string;
  backLabel?: string;
  onClose: () => void;
}

export default function RecipeModal({ menuItemId, context, backLabel = 'Back to order', onClose }: Props) {
  const { data, error, loading } = useRecipeDetail(menuItemId);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const signInNeeded = error === new AuthError('Bartender sign-in required').message;

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-ink/55 md:p-6" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-[960px] max-h-[94vh] md:max-h-[90vh] overflow-y-auto bg-paper-card rounded-t-[26px] md:rounded-[26px] shadow-[0_30px_80px_rgba(42,27,20,.4)] font-body text-ink"
      >
        <header className="sticky top-0 z-10 bg-paper-card/95 backdrop-blur flex items-start justify-between gap-4 px-5 md:px-7 pt-5 pb-3 border-b border-line">
          <div className="min-w-0">
            {context && <p className="text-[13px] text-ink-muted truncate">{context}</p>}
            <h2 id="recipe-modal-title" className="font-display font-bold text-3xl md:text-[38px] leading-tight">
              {data?.drink.name ?? (loading ? 'Loading…' : 'Recipe')}
            </h2>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close recipe"
            className="w-12 h-12 shrink-0 rounded-full border border-line-strong bg-paper-card flex items-center justify-center"
          >
            <CloseIcon size={20} />
          </button>
        </header>

        {error && (
          <p className="p-7 text-ink-soft">
            {signInNeeded ? (
              <>
                Your sign-in expired.{' '}
                <a href="/bartender/recipes" className="text-brick font-semibold underline">
                  Sign in to the Recipe Book
                </a>{' '}
                and try again.
              </>
            ) : (
              error
            )}
          </p>
        )}
        {data && <RecipeView detail={data} atTheBar />}

        <footer className="sticky bottom-0 bg-paper-card/95 backdrop-blur border-t border-line px-5 md:px-7 py-3.5 flex justify-end">
          <button onClick={onClose} className="h-[52px] px-7 rounded-[14px] bg-ink text-paper-card font-semibold text-base">
            {backLabel}
          </button>
        </footer>
      </section>
    </div>
  );
}
