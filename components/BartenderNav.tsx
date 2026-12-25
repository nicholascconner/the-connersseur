'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookIcon } from './recipes/icons';

const LINKS = [
  { href: '/bartender', label: 'Orders' },
  { href: '/bartender/menu', label: "Tonight's menu" },
  { href: '/bartender/recipes', label: 'Recipe Book', icon: true },
  { href: '/', label: 'Guest menu' },
];

export default function BartenderNav({ right }: { right?: React.ReactNode }) {
  const path = usePathname();
  const active = (href: string) => (href === '/bartender' || href === '/' ? path === href : path.startsWith(href));

  return (
    <header className="bg-paper-card border-b border-line font-body">
      <div className="max-w-7xl mx-auto px-4 md:px-7 min-h-[76px] py-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href="/" aria-label="The Connerseur guest menu">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-connerseur.png" alt="The Connerseur" className="h-11 md:h-[52px] w-auto" />
        </Link>
        <nav aria-label="Bartender" className="flex gap-1 overflow-x-auto order-3 w-full min-w-0 md:order-none md:w-auto">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? 'page' : undefined}
              className={`h-10 px-4 rounded-full flex items-center gap-2 text-[15px] whitespace-nowrap ${
                active(l.href) ? 'bg-ink text-paper-card font-semibold' : 'text-ink font-medium hover:bg-paper-deep'
              }`}
            >
              {l.icon && <BookIcon size={17} className={active(l.href) ? '' : 'text-brick'} />}
              {l.label}
            </Link>
          ))}
        </nav>
        {right && <div className="ml-auto flex items-center gap-3">{right}</div>}
      </div>
    </header>
  );
}
