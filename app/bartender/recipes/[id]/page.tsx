'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import BartenderGate from '@/components/recipes/BartenderGate';
import BartenderNav from '@/components/BartenderNav';
import BartenderFooter from '@/components/BartenderFooter';
import RecipeView from '@/components/recipes/RecipeView';
import { StatusBadge } from '@/components/recipes/Badges';
import { BackIcon } from '@/components/recipes/icons';
import { useRecipeDetail } from '@/lib/recipes/client';

function RecipePage() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useRecipeDetail(id);
  const hasAny = data && Object.keys(data.recipes).length > 0;
  const status = data ? (data.drink.is_active ? (hasAny ? 'tonight' : 'needs_recipe') : 'off_menu') : null;

  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <BartenderNav />
      <main className="max-w-6xl mx-auto px-4 md:px-7 py-6">
        <Link href="/bartender/recipes" className="inline-flex items-center gap-1 h-10 text-[15px] font-semibold text-brick">
          <BackIcon size={18} /> Recipe Book
        </Link>
        {error && <p className="mt-6 text-brick font-semibold">{error}</p>}
        {data && (
          <>
            <div className="mt-2 mb-5 flex flex-wrap items-center gap-3">
              <h1 className="font-display font-bold text-4xl md:text-5xl">{data.drink.name}</h1>
              {status && <StatusBadge status={status} />}
            </div>
            {data.drink.description && <p className="-mt-3 mb-5 text-ink-soft max-w-2xl">{data.drink.description}</p>}
            <div className="bg-paper-card border border-line rounded-[26px] overflow-hidden">
              <RecipeView detail={data} />
            </div>
          </>
        )}
      </main>
      <BartenderFooter />
    </div>
  );
}

export default function Page() {
  return (
    <BartenderGate>
      <RecipePage />
    </BartenderGate>
  );
}
