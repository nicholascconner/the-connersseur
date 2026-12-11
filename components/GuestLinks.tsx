import Link from 'next/link';

/** "Past orders" and "Bartender" buttons, shown at the top and bottom of the guest menu. */
export default function GuestLinks({ className = '' }: { className?: string }) {
  const pill = 'h-10 px-4 rounded-full border border-line-strong bg-paper-card/70 text-[15px] font-medium text-ink inline-flex items-center gap-2 hover:bg-paper-deep';
  return (
    <nav aria-label="More" className={`flex items-center justify-between gap-3 ${className}`}>
      <Link href="/history" className={pill}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
        Past orders
      </Link>
      <Link href="/bartender" className={pill}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        Bartender
      </Link>
    </nav>
  );
}
