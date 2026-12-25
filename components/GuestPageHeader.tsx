import Link from 'next/link';

/** Header for inner guest pages (order, history): back link, small logo, page title. */
export default function GuestPageHeader({ title, backHref = '/', backLabel = 'Menu', note }: { title: string; backHref?: string; backLabel?: string; note?: string }) {
  return (
    <header className="px-5 md:px-6 pt-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
          <Link href={backHref} className="h-11 -ml-2 px-2 inline-flex items-center gap-1.5 text-[15px] font-medium text-ink-soft hover:text-brick">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            {backLabel}
          </Link>
          <Link href="/" aria-label="The Connerseur menu">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-connerseur.png" alt="The Connerseur" className="h-12 w-auto" />
          </Link>
        </div>
        <h1 className="mt-3 font-display font-bold text-[32px] leading-tight text-ink">{title}</h1>
        {note && <p className="font-hand text-2xl text-ink-muted -mt-0.5">{note}</p>}
        <div aria-hidden="true" className="dot-rule mt-3" />
      </div>
    </header>
  );
}
