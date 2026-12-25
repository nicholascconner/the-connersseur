import Link from 'next/link';

/** Repeats the bartender links at the bottom of long bartender pages. */
export default function BartenderFooter() {
  const links = [
    { href: '/bartender', label: 'Orders' },
    { href: '/bartender/menu', label: "Tonight's menu" },
    { href: '/bartender/recipes', label: 'Recipe Book' },
    { href: '/', label: 'Guest menu' },
  ];
  return (
    <footer className="max-w-7xl mx-auto px-4 md:px-7 mt-12 pt-6 border-t border-line">
      <nav aria-label="Bartender pages" className="flex flex-wrap gap-2">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="h-10 px-4 rounded-full border border-line-strong text-[15px] font-medium text-ink inline-flex items-center hover:bg-paper-deep">
            {l.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
