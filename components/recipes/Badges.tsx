import type { MenuStatus, RecipeAuthor } from '@/types';
import { RECIPE_AUTHORS } from '@/types';
import { AlertIcon, CheckIcon, MoonIcon } from './icons';

const STATUS = {
  tonight: { label: 'Tonight', cls: 'bg-olive text-paper-card', Icon: CheckIcon },
  needs_recipe: { label: 'Needs recipe', cls: 'bg-brick text-paper-card', Icon: AlertIcon },
  off_menu: { label: 'Off menu', cls: 'bg-paper-card border-[1.5px] border-[#BFAA8C] text-ink-muted', Icon: MoonIcon },
} as const;

export function StatusBadge({ status, className = '' }: { status: MenuStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 h-[26px] px-2.5 rounded-full text-xs font-semibold ${s.cls} ${className}`}>
      <s.Icon size={12} />
      {s.label}
    </span>
  );
}

const DOT: Record<RecipeAuthor, { letter: string; on: string; name: string }> = {
  eric: { letter: 'E', on: 'bg-brick text-paper-card', name: 'Eric' },
  nick: { letter: 'N', on: 'bg-olive text-paper-card', name: 'Nick' },
  classic: { letter: 'C', on: 'bg-ink text-paper-card', name: 'Classic' },
};

export function AuthorDots({ authors }: { authors: RecipeAuthor[] }) {
  const has = new Set(authors);
  const label = authors.length ? `Versions: ${authors.map((a) => DOT[a].name).join(', ')}` : 'No versions yet';
  return (
    <div className="flex gap-1.5" role="img" aria-label={label}>
      {RECIPE_AUTHORS.map((a) => (
        <span
          key={a}
          className={`w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center ${
            has.has(a) ? DOT[a].on : 'border-[1.5px] border-dashed border-[#BFAA8C] text-[#8C7966]'
          }`}
        >
          {DOT[a].letter}
        </span>
      ))}
    </div>
  );
}
