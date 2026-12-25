'use client';

import { useState } from 'react';
import { MenuItem } from '@/types';
import { getDrinkOptions, serializeDrinkOptions, DrinkOptionGroup } from '@/lib/drinkOptions';
import Sheet, { QuantityStepper } from './Sheet';
import GlassArt from './GlassArt';

const NOTES_PLACEHOLDERS: Record<string, string> = {
  'chardonnay': 'e.g. oaky, buttery, lightly toasted, crisp/clean',
  'italian': 'e.g. Brunello, Chianti, Nebbiolo and more',
  'bordeaux style': 'e.g. the age old question, left bank or right bank',
  'pinot noir': 'e.g. light or medium body, more on the cab profile side',
};

interface DrinkCardProps {
  drink: MenuItem;
  onAddToCart: (drink: MenuItem, quantity: number, notes: string) => void;
  /** 'photo': card with a picture (or a drawn glass); 'list': a line on the printed-menu sheet */
  variant?: 'photo' | 'list';
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
  );
}

export default function DrinkCard({ drink, onAddToCart, variant = 'photo' }: DrinkCardProps) {
  const [showModal, setShowModal] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [selections, setSelections] = useState<Record<string, string>>({});

  const drinkOptions = getDrinkOptions(drink.name);

  const handleOpen = () => {
    setShowModal(true);
    if (drinkOptions) {
      const initial: Record<string, string> = {};
      drinkOptions.forEach(group => { initial[group.label] = ''; });
      setSelections(initial);
    }
  };

  const allOptionsSelected = !drinkOptions || drinkOptions.every(g => selections[g.label] !== '' && selections[g.label] !== undefined);

  const reset = () => {
    setShowModal(false);
    setQuantity(1);
    setNotes('');
    setSelections({});
  };

  const handleAdd = () => {
    if (!allOptionsSelected) return;
    const finalNotes = drinkOptions ? serializeDrinkOptions(selections, notes) : notes;
    onAddToCart(drink, quantity, finalNotes);
    reset();
  };

  const addButton = (
    <button
      type="button"
      aria-label={`Add ${drink.name}`}
      onClick={(e) => { e.stopPropagation(); handleOpen(); }}
      className="w-11 h-11 shrink-0 rounded-full border-[1.5px] border-brick text-brick flex items-center justify-center hover:bg-brick hover:text-paper-card transition-colors"
    >
      <PlusIcon />
    </button>
  );

  return (
    <>
      {variant === 'photo' ? (
        <article
          onClick={handleOpen}
          className="flex gap-3.5 items-center bg-paper-card border border-line rounded-[18px] p-3 cursor-pointer hover:border-line-strong transition-colors"
        >
          <div className="w-[76px] h-[88px] shrink-0 rounded-xl bg-paper-deep overflow-hidden flex items-center justify-center">
            {drink.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={drink.photo_url} alt="" loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <GlassArt name={drink.name} category={drink.category} className="w-10 h-12" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-[19px] leading-tight text-ink">{drink.name}</h3>
            <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft line-clamp-2">{drink.description}</p>
            {drink.ingredients && <p className="mt-1 text-xs text-ink-muted line-clamp-1">{drink.ingredients}</p>}
          </div>
          {addButton}
        </article>
      ) : (
        <article
          onClick={handleOpen}
          className="flex gap-3 items-center py-3.5 border-b border-dashed border-line-dash/60 last:border-b-0 cursor-pointer"
        >
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-lg leading-tight text-ink">{drink.name}</h3>
            <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft">{drink.description}</p>
            {drink.ingredients && <p className="mt-1 text-xs italic text-ink-muted">{drink.ingredients}</p>}
          </div>
          {addButton}
        </article>
      )}

      {showModal && (
        <Sheet
          title={drink.name}
          onClose={reset}
          subtitle={
            <>
              <p>{drink.description}</p>
              {drink.ingredients && <p className="mt-1 text-[13px] italic text-ink-muted">{drink.ingredients}</p>}
            </>
          }
          footer={
            <button
              type="button"
              onClick={handleAdd}
              disabled={!allOptionsSelected}
              className="w-full h-[52px] rounded-2xl bg-brick text-paper-card font-semibold text-base hover:bg-brick-dark disabled:bg-line-strong disabled:text-ink-muted disabled:cursor-not-allowed"
            >
              {allOptionsSelected ? `Add ${quantity > 1 ? `${quantity} ` : ''}to my order` : 'Pick your options above'}
            </button>
          }
        >
          {drink.photo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={drink.photo_url} alt={drink.name} className="w-full aspect-[4/3] object-cover rounded-2xl mb-4" />
          )}

          {drinkOptions && (
            <div className="mt-2 mb-5 space-y-4">
              {drinkOptions.map((group: DrinkOptionGroup) => (
                <fieldset key={group.label}>
                  <legend className="field-label">{group.label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map(opt => {
                      const on = selections[group.label] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setSelections(prev => ({ ...prev, [group.label]: opt }))}
                          className={`min-h-[40px] px-4 rounded-full text-[15px] border transition-colors ${
                            on ? 'bg-ink text-paper-card border-ink font-semibold' : 'border-line-strong text-ink hover:bg-paper-deep'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          )}

          <div className="mt-2 mb-5 flex items-center justify-between">
            <span className="field-label mb-0" id={`qty-${drink.id}`}>How many?</span>
            <QuantityStepper value={quantity} onChange={setQuantity} id={`qty-val-${drink.id}`} />
          </div>

          <label htmlFor={`notes-${drink.id}`} className="field-label">
            {drinkOptions ? 'Anything else?' : 'How do you like it?'}
          </label>
          <textarea
            id={`notes-${drink.id}`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={drinkOptions ? 'Any other preferences…' : (NOTES_PLACEHOLDERS[drink.name.toLowerCase()] || 'e.g. extra dry, on the rocks, light ice…')}
            className="field py-3"
            rows={2}
          />
        </Sheet>
      )}
    </>
  );
}
