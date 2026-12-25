'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { RecipeAuthor, RecipeDetail, RecipePhoto } from '@/types';
import { AUTHOR_LABELS, RECIPE_AUTHORS } from '@/types';
import { defaultAuthor } from '@/lib/recipes/client';
import { ChevronIcon, CloseIcon, GlassArt, StarIcon } from './icons';

interface Props {
  detail: RecipeDetail;
  /** Larger type for reading at the bar (modal) */
  atTheBar?: boolean;
}

export default function RecipeView({ detail, atTheBar = false }: Props) {
  const { drink, recipes } = detail;
  const [author, setAuthor] = useState<RecipeAuthor | null>(() => defaultAuthor(recipes));
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    setAuthor((cur) => (cur && recipes[cur] ? cur : defaultAuthor(recipes)));
  }, [recipes]);

  const recipe = author ? recipes[author] : undefined;
  const photos = recipe?.photos ?? [];
  const headline = photos[0];
  const editHref = (a: RecipeAuthor) => `/bartender/recipes/${drink.id}/edit?v=${a}`;

  return (
    <div className="flex flex-col md:flex-row min-h-0">
      {/* Photos + quick facts */}
      <aside className="md:w-[300px] shrink-0 bg-paper-deep p-5 md:p-6 flex flex-col gap-4">
        <button
          type="button"
          onClick={() => headline && setLightbox(0)}
          disabled={!headline}
          className="relative h-56 md:h-60 rounded-2xl bg-[#E7D6BB] overflow-hidden flex flex-col items-center justify-center gap-2 text-brick disabled:cursor-default"
          aria-label={headline ? 'Open photo' : 'No photo yet'}
        >
          {headline ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={headline.url} alt={`${drink.name}`} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <>
              <GlassArt size={80} />
              <span className="text-[13px] text-ink-muted">No photo yet</span>
            </>
          )}
        </button>

        {photos.length > 1 && (
          <div className="flex gap-1.5">
            {photos.slice(0, 4).map((p, i) => {
              const more = i === 3 && photos.length > 4;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setLightbox(i)}
                  aria-label={more ? `See all ${photos.length} photos` : `Photo ${i + 1}`}
                  className={`relative w-[58px] h-[58px] rounded-[10px] overflow-hidden ${i === 0 ? 'ring-[2.5px] ring-brick' : 'border border-line-strong'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="w-full h-full object-cover" />
                  {more && (
                    <span className="absolute inset-0 bg-ink/55 text-paper-card font-semibold text-sm flex items-center justify-center">
                      +{photos.length - 3}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {recipe && (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-3.5">
            {(
              [
                ['Glass', recipe.glass],
                ['Method', recipe.method],
                ['Ice', recipe.ice],
                ['Garnish', recipe.garnish],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs uppercase tracking-[.08em] text-ink-muted">{k}</dt>
                <dd className="mt-0.5 font-semibold text-base text-ink">{v || '—'}</dd>
              </div>
            ))}
          </dl>
        )}
      </aside>

      {/* Recipe */}
      <div className="flex-1 min-w-0 p-5 md:p-7 flex flex-col gap-4">
        <div role="tablist" aria-label="Recipe version" className="flex gap-1.5 bg-paper-deep p-1.5 rounded-[14px] self-start max-w-full overflow-x-auto">
          {RECIPE_AUTHORS.map((a) => {
            const on = a === author;
            const exists = !!recipes[a];
            return (
              <button
                key={a}
                role="tab"
                aria-selected={on}
                onClick={() => setAuthor(a)}
                className={`h-11 px-5 rounded-[10px] text-[15px] whitespace-nowrap ${
                  on ? 'bg-brick text-paper-card font-semibold' : exists ? 'text-ink font-medium' : 'text-ink-muted font-medium'
                }`}
              >
                {AUTHOR_LABELS[a]}
                {!exists && <span className="sr-only"> (not written yet)</span>}
              </button>
            );
          })}
        </div>

        {!author || !recipe ? (
          <div className="flex-1 flex flex-col items-start gap-3 py-6">
            <p className="font-hand text-2xl text-ink-muted">
              {author ? `No ${AUTHOR_LABELS[author]} version yet.` : 'No recipe written for this one yet.'}
            </p>
            <Link href={editHref(author || 'eric')} className="h-12 px-5 rounded-xl bg-brick text-paper-card font-semibold flex items-center">
              Write {AUTHOR_LABELS[author || 'eric']} version
            </Link>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-6 flex-1 min-h-0">
              <section>
                <h3 className="mb-2.5 text-xs uppercase tracking-[.1em] text-ink-muted">Ingredients</h3>
                <ul className="flex flex-col gap-2.5">
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex gap-3 items-baseline pb-2.5 border-b border-dashed border-[#E0CFB4]">
                      <span className={`font-display font-bold text-brick min-w-[74px] ${atTheBar ? 'text-[22px]' : 'text-xl'}`}>
                        {[ing.amount, ing.unit].filter(Boolean).join(' ')}
                      </span>
                      <span className={`leading-snug text-ink ${atTheBar ? 'text-lg' : 'text-[17px]'}`}>
                        {ing.item}
                        {ing.note && <span className="block text-[13px] text-ink-muted">{ing.note}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="mb-2.5 text-xs uppercase tracking-[.1em] text-ink-muted">Steps</h3>
                <ol className="flex flex-col gap-3">
                  {recipe.steps.map((s, i) => (
                    <li key={i} className={`flex gap-3 leading-relaxed text-ink ${atTheBar ? 'text-[17px]' : 'text-base'}`}>
                      <span className="shrink-0 w-7 h-7 rounded-full bg-ink text-paper-card font-semibold text-sm flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                {recipe.notes && (
                  <p className="mt-4 px-4 py-3 bg-marigold-soft rounded-xl font-hand text-2xl leading-tight text-ink-soft -rotate-[0.6deg]">
                    {recipe.notes}
                  </p>
                )}
              </section>
            </div>
            <div>
              <Link href={editHref(author)} className="text-[15px] font-semibold text-brick hover:text-brick-dark underline-offset-4 hover:underline">
                Edit {AUTHOR_LABELS[author]} version
              </Link>
            </div>
          </>
        )}
      </div>

      {lightbox !== null && photos.length > 0 && (
        <Lightbox photos={photos} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} name={drink.name} />
      )}
    </div>
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
  name,
}: {
  photos: RecipePhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  name: string;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, photos.length, onClose, onIndex]);

  const p = photos[index];
  return (
    <div role="dialog" aria-modal="true" aria-label={`${name} photos`} className="fixed inset-0 z-[70] bg-ink/90 flex items-center justify-center p-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.url} alt={`${name}, photo ${index + 1} of ${photos.length}`} className="max-w-full max-h-[85vh] rounded-2xl object-contain" />
      {p.is_headline && (
        <span className="absolute top-5 left-5 inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-brick text-paper-card text-xs font-semibold">
          <StarIcon size={12} /> Headline
        </span>
      )}
      <button onClick={onClose} aria-label="Close photos" className="absolute top-4 right-4 w-12 h-12 rounded-full bg-paper-card text-ink flex items-center justify-center">
        <CloseIcon size={22} />
      </button>
      {photos.length > 1 && (
        <>
          <button onClick={() => onIndex((index - 1 + photos.length) % photos.length)} aria-label="Previous photo" className="absolute left-3 w-12 h-12 rounded-full bg-paper-card/90 text-ink flex items-center justify-center">
            <ChevronIcon dir="left" size={22} />
          </button>
          <button onClick={() => onIndex((index + 1) % photos.length)} aria-label="Next photo" className="absolute right-3 w-12 h-12 rounded-full bg-paper-card/90 text-ink flex items-center justify-center">
            <ChevronIcon size={22} />
          </button>
          <span className="absolute bottom-5 text-paper-card text-sm">
            {index + 1} / {photos.length}
          </span>
        </>
      )}
    </div>
  );
}
