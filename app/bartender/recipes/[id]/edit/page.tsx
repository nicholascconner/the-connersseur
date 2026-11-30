'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import BartenderGate from '@/components/recipes/BartenderGate';
import BartenderNav from '@/components/BartenderNav';
import { BackIcon, CameraIcon, CloseIcon, GlassArt, StarIcon, TrashIcon } from '@/components/recipes/icons';
import { api, compressImage, useRecipeDetail } from '@/lib/recipes/client';
import type { Recipe, RecipeAuthor, RecipeIngredient, RecipePhoto } from '@/types';
import { AUTHOR_LABELS, RECIPE_AUTHORS } from '@/types';

const GLASSES = ['Rocks', 'Double rocks', 'Coupe', 'Martini', 'Nick & Nora', 'Highball', 'Collins', 'Copper mug', 'Wine', 'Flute', 'Hurricane', 'Julep cup', 'Mug'];
const ICE = ['Large cube', 'Cubed', 'Crushed', 'Up', 'Blended'];
const METHODS = ['Shaken', 'Stirred', 'Built', 'Muddled', 'Blended', 'Dry shake'];
const UNITS = ['oz', 'dash', 'tsp', 'barspoon', 'splash', 'rinse', 'drop', 'ml', 'cup', 'pinch', 'slice', 'leaves'];

type Form = {
  glass: string;
  ice: string;
  method: string;
  garnish: string;
  ingredients: RecipeIngredient[];
  stepsText: string;
  notes: string;
};

const blankIngredient = (): RecipeIngredient => ({ amount: '', unit: 'oz', item: '' });

function toForm(r?: Recipe): Form {
  return {
    glass: r?.glass || '',
    ice: r?.ice || '',
    method: r?.method || '',
    garnish: r?.garnish || '',
    ingredients: r?.ingredients.length ? r.ingredients.map((i) => ({ ...i })) : [blankIngredient(), blankIngredient(), blankIngredient()],
    stepsText: (r?.steps || []).join('\n'),
    notes: r?.notes || '',
  };
}

const input = 'h-11 rounded-[10px] border border-line-strong bg-paper-card px-2.5 text-[15px] font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brick min-w-0';
const labelCls = 'flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft';

function Editor() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const v = search.get('v');
  const author: RecipeAuthor = RECIPE_AUTHORS.includes(v as RecipeAuthor) ? (v as RecipeAuthor) : 'eric';

  const { data, error, reload } = useRecipeDetail(id);
  const recipe = data?.recipes[author];
  const [form, setForm] = useState<Form>(toForm());
  const [photos, setPhotos] = useState<RecipePhoto[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [uploading, setUploading] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const loadedFor = useRef<string | null>(null);

  // Load the chosen version into the form once per version switch
  useEffect(() => {
    if (!data) return;
    const key = `${id}:${author}`;
    if (loadedFor.current === key) return;
    loadedFor.current = key;
    setForm(toForm(data.recipes[author]));
    setPhotos(data.recipes[author]?.photos || []);
    setMsg(null);
  }, [data, id, author]);

  const set = <K extends keyof Form>(k: K, val: Form[K]) => setForm((f) => ({ ...f, [k]: val }));
  const setIng = (i: number, patch: Partial<RecipeIngredient>) =>
    setForm((f) => ({ ...f, ingredients: f.ingredients.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));

  const save = async (): Promise<Recipe | null> => {
    setSaving(true);
    setMsg(null);
    try {
      const r = await api<{ recipe: Recipe }>(`/api/recipes/${id}/${author}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          glass: form.glass,
          ice: form.ice,
          method: form.method,
          garnish: form.garnish,
          notes: form.notes,
          ingredients: form.ingredients,
          steps: form.stepsText.split('\n'),
        }),
      });
      setMsg({ kind: 'ok', text: 'Saved' });
      loadedFor.current = `${id}:${author}`; // keep the form as typed
      reload();
      return r.recipe;
    } catch (e) {
      setMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Could not save' });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    let recipeId = recipe?.id;
    if (!recipeId) {
      const saved = await save();
      if (!saved) return;
      recipeId = saved.id;
    }
    const list = Array.from(files);
    setUploading(list.length);
    for (const f of list) {
      try {
        const blob = await compressImage(f);
        const fd = new FormData();
        fd.append('recipe_id', recipeId);
        fd.append('file', new File([blob], 'photo.jpg', { type: blob.type || 'image/jpeg' }));
        const r = await api<{ photo: RecipePhoto }>('/api/recipes/photos', { method: 'POST', body: fd });
        setPhotos((p) => [...p, r.photo]);
      } catch (e) {
        setMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Photo upload failed' });
      }
      setUploading((n) => n - 1);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const makeHeadline = async (p: RecipePhoto) => {
    try {
      await api(`/api/recipes/photos/${p.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_headline: true }) });
      setPhotos((all) => [{ ...p, is_headline: true }, ...all.filter((x) => x.id !== p.id).map((x) => ({ ...x, is_headline: false }))]);
    } catch (e) {
      setMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Could not update photo' });
    }
  };

  const removePhoto = async (p: RecipePhoto) => {
    if (!confirm('Delete this photo?')) return;
    try {
      await api(`/api/recipes/photos/${p.id}`, { method: 'DELETE' });
      setPhotos((all) => {
        const rest = all.filter((x) => x.id !== p.id);
        return p.is_headline && rest[0] ? [{ ...rest[0], is_headline: true }, ...rest.slice(1)] : rest;
      });
    } catch (e) {
      setMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Could not delete photo' });
    }
  };

  const deleteVersion = async () => {
    if (!confirm(`Delete ${AUTHOR_LABELS[author]} version of ${data?.drink.name}? Its photos go too.`)) return;
    try {
      await api(`/api/recipes/${id}/${author}`, { method: 'DELETE' });
      router.push(`/bartender/recipes/${id}`);
    } catch (e) {
      setMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Could not delete' });
    }
  };

  const switchTo = (a: RecipeAuthor) => router.replace(`/bartender/recipes/${id}/edit?v=${a}`);
  const classic = data?.recipes.classic;
  const headline = photos.find((p) => p.is_headline) || photos[0];
  const others = photos.filter((p) => p !== headline);

  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <BartenderNav />
      <main className="max-w-2xl mx-auto px-4 md:px-7 py-6 pb-32">
        <Link href={`/bartender/recipes/${id}`} className="inline-flex items-center gap-1 h-10 text-[15px] font-semibold text-brick">
          <BackIcon size={18} /> {data?.drink.name ?? 'Recipe'}
        </Link>
        {error && <p className="mt-4 text-brick font-semibold">{error}</p>}
        {!data && !error && <p className="mt-8 font-hand text-2xl text-ink-muted">Loading…</p>}

        {data && (
          <div className="mt-2 flex flex-col gap-6">
            <h1 className="font-display font-bold text-3xl md:text-4xl">
              {recipe ? 'Edit' : 'Write'} {AUTHOR_LABELS[author]} {data.drink.name}
            </h1>

            <fieldset>
              <legend className="text-[13px] font-semibold text-ink-soft mb-2">Whose version is this?</legend>
              <div className="grid grid-cols-3 gap-1 bg-paper-deep p-1 rounded-xl">
                {RECIPE_AUTHORS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={a === author}
                    onClick={() => switchTo(a)}
                    className={`h-10 rounded-[9px] text-sm ${a === author ? 'bg-brick text-paper-card font-semibold' : 'text-ink font-medium'}`}
                  >
                    {AUTHOR_LABELS[a].replace("'s", '')}
                    {data.recipes[a] ? '' : ' +'}
                  </button>
                ))}
              </div>
              {!recipe && author !== 'classic' && classic && (
                <button
                  type="button"
                  onClick={() => setForm({ ...toForm(classic), notes: '' })}
                  className="mt-2.5 text-sm font-semibold text-brick underline underline-offset-4"
                >
                  Start from the Classic recipe
                </button>
              )}
            </fieldset>

            {/* Photos */}
            <section className="flex flex-col gap-2.5">
              <span className="text-[13px] font-semibold text-ink-soft">Photos</span>
              <div className="relative h-52 rounded-[18px] bg-[#E7D6BB] overflow-hidden flex items-center justify-center text-brick">
                {headline ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={headline.url} alt="Headline photo" className="absolute inset-0 w-full h-full object-cover" />
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 h-[26px] px-2.5 rounded-full bg-brick text-paper-card text-xs font-semibold">
                      <StarIcon size={12} /> Headline
                    </span>
                    <button type="button" onClick={() => removePhoto(headline)} aria-label="Delete headline photo" className="absolute right-2.5 top-2.5 w-10 h-10 rounded-full bg-paper-card/90 text-ink flex items-center justify-center">
                      <TrashIcon size={17} />
                    </button>
                  </>
                ) : (
                  <GlassArt size={64} />
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                {others.map((p) => (
                  <div key={p.id} className="relative">
                    <button type="button" onClick={() => makeHeadline(p)} aria-label="Make this the headline photo" className="block w-16 h-16 rounded-xl overflow-hidden border border-line-strong">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt="" className="w-full h-full object-cover" />
                    </button>
                    <button type="button" onClick={() => removePhoto(p)} aria-label="Delete photo" className="absolute -right-1.5 -top-1.5 w-6 h-6 rounded-full bg-ink text-paper-card flex items-center justify-center">
                      <CloseIcon size={12} />
                    </button>
                  </div>
                ))}
                {Array.from({ length: uploading }).map((_, i) => (
                  <div key={`up-${i}`} className="w-16 h-16 rounded-xl bg-paper-deep animate-pulse" aria-label="Uploading" />
                ))}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-16 h-16 rounded-xl border-2 border-dashed border-line-dash bg-paper-card text-brick flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
                >
                  <CameraIcon size={22} />
                  Add
                </button>
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addPhotos(e.target.files)} />
              </div>
              <span className="text-[13px] text-ink-muted">Take or add as many as you like. Tap one to make it the headline.</span>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <label className={labelCls}>
                Glass
                <input list="glasses" value={form.glass} onChange={(e) => set('glass', e.target.value)} className={input} placeholder="Rocks" />
              </label>
              <label className={labelCls}>
                Ice
                <input list="ice" value={form.ice} onChange={(e) => set('ice', e.target.value)} className={input} placeholder="Large cube" />
              </label>
              <datalist id="glasses">{GLASSES.map((g) => <option key={g} value={g} />)}</datalist>
              <datalist id="ice">{ICE.map((g) => <option key={g} value={g} />)}</datalist>
            </div>

            <fieldset>
              <legend className="text-[13px] font-semibold text-ink-soft mb-2">Method</legend>
              <div className="flex flex-wrap gap-2">
                {[...METHODS, ...(form.method && !METHODS.includes(form.method) ? [form.method] : [])].map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={form.method === m}
                    onClick={() => set('method', form.method === m ? '' : m)}
                    className={`h-10 px-4 rounded-full text-sm ${form.method === m ? 'bg-ink text-paper-card font-semibold' : 'border border-line-strong font-medium'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-[13px] font-semibold text-ink-soft mb-2">Ingredients</legend>
              <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
              {form.ingredients.map((ing, i) => (
                <div key={i} className="flex gap-1.5 items-center">
                  <input aria-label="Amount" value={ing.amount} onChange={(e) => setIng(i, { amount: e.target.value })} placeholder="2" className={`${input} w-14 text-brick font-semibold`} />
                  <input aria-label="Unit" list="units" value={ing.unit} onChange={(e) => setIng(i, { unit: e.target.value })} className={`${input} w-[72px]`} />
                  <input aria-label="Ingredient" value={ing.item} onChange={(e) => setIng(i, { item: e.target.value })} placeholder="Rye whiskey" className={`${input} flex-1`} />
                  <input aria-label="Note (brand, ratio)" value={ing.note || ''} onChange={(e) => setIng(i, { note: e.target.value })} placeholder="note" className={`${input} w-24 hidden sm:block`} />
                  <button
                    type="button"
                    aria-label="Remove ingredient"
                    onClick={() => setForm((f) => ({ ...f, ingredients: f.ingredients.filter((_, j) => j !== i) }))}
                    className="w-9 h-11 shrink-0 text-ink-muted flex items-center justify-center"
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, ingredients: [...f.ingredients, blankIngredient()] }))}
                className="h-11 rounded-[10px] border border-dashed border-line-dash text-brick font-semibold text-sm"
              >
                + Add ingredient
              </button>
            </fieldset>

            <label className={labelCls}>
              Garnish
              <input value={form.garnish} onChange={(e) => set('garnish', e.target.value)} className={input} placeholder="Orange peel, Luxardo cherry" />
            </label>

            <label className={labelCls}>
              <span>
                Steps <span className="font-normal text-ink-muted">One per line, numbered for you</span>
              </span>
              <textarea
                rows={5}
                value={form.stepsText}
                onChange={(e) => set('stepsText', e.target.value)}
                className="rounded-xl border border-line-strong bg-paper-card px-3 py-2.5 text-[15px] leading-relaxed font-normal text-ink focus:outline-none focus:ring-2 focus:ring-brick"
                placeholder={'Stir 30 seconds with ice.\nStrain over a large cube.'}
              />
            </label>

            <label className={labelCls}>
              <span>
                Personal note <span className="font-normal text-ink-muted">Shows in handwriting on the recipe</span>
              </span>
              <input
                value={form.notes}
                onChange={(e) => set('notes', e.target.value)}
                className="h-[52px] rounded-xl border border-line-strong bg-marigold-soft px-3 font-hand text-[22px] text-ink-soft focus:outline-none focus:ring-2 focus:ring-brick"
                placeholder="Don't skip expressing the peel."
              />
            </label>

            {recipe && (
              <button type="button" onClick={deleteVersion} className="self-start text-sm font-semibold text-ink-muted hover:text-brick underline underline-offset-4">
                Delete {AUTHOR_LABELS[author]} version
              </button>
            )}
          </div>
        )}
      </main>

      {data && (
        <div className="fixed bottom-0 inset-x-0 bg-paper-card/95 backdrop-blur border-t border-line">
          <div className="max-w-2xl mx-auto px-4 md:px-7 py-3 flex items-center gap-3">
            <span role="status" className={`text-sm font-semibold ${msg?.kind === 'err' ? 'text-brick' : 'text-olive'}`}>
              {msg?.text}
            </span>
            <Link href={`/bartender/recipes/${id}`} className="ml-auto h-12 px-5 rounded-xl border border-line-strong font-semibold flex items-center">
              Done
            </Link>
            <button onClick={save} disabled={saving} className="h-12 px-6 rounded-xl bg-brick text-paper-card font-semibold disabled:opacity-60">
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <BartenderGate>
      <Suspense fallback={null}>
        <Editor />
      </Suspense>
    </BartenderGate>
  );
}
