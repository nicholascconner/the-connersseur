'use client';

import { useEffect, useState } from 'react';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  orderNumber: number;
  onClose: () => void;
}

export default function OrderConfirmationModal({ isOpen, orderNumber, onClose }: OrderConfirmationModalProps) {
  const [shouldClose, setShouldClose] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Auto-close after 3 seconds
      const timer = setTimeout(() => {
        setShouldClose(true);
        setTimeout(onClose, 300);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-5 transition-colors duration-300 ${shouldClose ? 'bg-ink/0' : 'bg-ink/40'}`}>
      <div
        role="alertdialog"
        aria-labelledby="sent-h"
        className={`bg-paper-card rounded-[24px] px-8 py-9 max-w-sm w-full text-center transition-all duration-300 ${shouldClose ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}
      >
        <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-[#ECEFD9] flex items-center justify-center">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#5C6824" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
        </div>
        <h2 id="sent-h" className="font-display font-bold text-3xl text-ink">Cheers!</h2>
        <p className="mt-1 text-ink-soft">Your order is with the bartender.</p>

        <div className="mt-5 rounded-2xl bg-paper px-4 py-3">
          <div className="text-sm text-ink-muted">Order number</div>
          <div className="font-display font-bold text-4xl text-brick">#{orderNumber}</div>
        </div>

        <p className="mt-4 font-hand text-2xl text-ink-muted">We&apos;ll text you when it&apos;s ready.</p>

        <button
          type="button"
          onClick={() => {
            setShouldClose(true);
            setTimeout(onClose, 300);
          }}
          className="mt-5 h-12 px-8 rounded-full bg-brick text-paper-card font-semibold hover:bg-brick-dark"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
