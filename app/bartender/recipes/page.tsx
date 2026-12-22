'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BartenderGate from '@/components/recipes/BartenderGate';
import ChristmasPoem from '@/components/recipes/ChristmasPoem';
import BartenderNav from '@/components/BartenderNav';
import BartenderFooter from '@/components/BartenderFooter';
import { AuthorDots, AuthorKey, StatusBadge } from '@/components/recipes/Badges';
import { CloseIcon, GlassArt, PlusIcon, SearchIcon } from '@/components/recipes/icons';
import { api } from '@/lib/recipes/client';
import type { RecipeBookEntry } from '@/types';

type Filter = 'all' | 'tonight' | 'needs_recipe' | 'off_menu' | 'no_eric';
type Sort = 'az' | 'za' | 'recent';

const FILTERS: { id: Filter; label: string; test: (e: RecipeBookEntry) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'tonight', label: 'Tonight', test: (e) => e.status === 'tonight' },
  { id: 'needs_recipe', label: 'Needs recipe', test: (e) => e.status === 'needs_recipe' },
  { id: 'off_menu', label: 'Off menu', test: (e) => e.status === 'off_menu' },
  { id: 'no_eric', label: "Still needs Eric's", test: (e) => !e.authors.includes('eric') },
];

const PREFS_KEY = 'recipe_book_prefs';

function RecipeBook() {
  const [entries, setEntries] = useState<RecipeBookEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('az');
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (p.filter) setFilter(p.filter);
      if (p.sort) setSort(p.sort);
    } catch {}
    api<{ entries: RecipeBookEntry[] }>('/api/recipes')
      .then((r) => setEntries(r.entries))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ filter, sort }));
    } catch {}
  }, [filter, sort]);

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (entries || []).filter((e) => !q || e.name.toLowerCase().includes(q));
  }, [entries, query]);

  const shown = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter)!;
    const list = searched.filter(f.test);
    return list.sort((a, b) => {
      if (sort === 'recent') return (b.updated_at || '').localeCompare(a.updated_at || '') || a.name.localeCompare(b.name);
      return sort === 'za' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
    });
  }, [searched, filter, sort]);

  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <BartenderNav right={<GuestPhotosToggle />} />

      <main className="max-w-7xl mx-auto px-4 md:px-7 pb-16">
        <div className="pt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-4xl md:text-[40px]">The Recipe Book</h1>
            <p className="font-hand text-2xl text-ink-muted">Every pour, written down.</p>
          </div>
          <div className="flex flex-wrap gap-2.5 items-center w-full md:w-auto">
            <label className="flex items-center gap-2.5 bg-paper-card border border-line rounded-[14px] px-3.5 h-12 flex-1 md:w-64 md:flex-none">
              <SearchIcon className="text-ink-muted" />
              <span className="sr-only">Search recipes</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recipes"
                className="bg-transparent flex-1 min-w-0 text-[15px] focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 h-12 pl-3.5 pr-1.5 bg-paper-card border border-line rounded-[14px] text-sm text-ink-muted">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 bg-transparent font-semibold text-[15px] text-ink focus:outline-none">
                <option value="az">A → Z</option>
                <option value="za">Z → A</option>
                <option value="recent">Recently updated</option>
              </select>
            </label>
            <button onClick={() => setShowNew(true)} className="h-12 px-[18px] rounded-[14px] bg-brick text-paper-card font-semibold text-[15px] flex items-center gap-2">
              <PlusIcon /> New recipe
            </button>
          </div>
        </div>

        <div role="group" aria-label="Filter recipes" className="pt-5 flex gap-2 flex-wrap">
          {FILTERS.map((f) => {
            const on = f.id === filter;
            return (
              <button
                key={f.id}
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                className={`h-10 px-4 rounded-full text-sm ${on ? 'bg-ink text-paper-card font-semibold' : 'border border-line-strong text-ink font-medium hover:bg-paper-deep'}`}
              >
                {f.label} · {searched.filter(f.test).length}
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 px-3.5 py-2.5 rounded-xl bg-paper-tan flex gap-x-5 gap-y-2 items-center flex-wrap text-[13px] text-ink-soft">
          <span className="flex items-center gap-1.5"><StatusBadge status="tonight" /> on the menu, recipe ready</span>
          <span className="flex items-center gap-1.5"><StatusBadge status="needs_recipe" /> on the menu, nothing written yet</span>
          <span className="flex items-center gap-1.5"><StatusBadge status="off_menu" /> in the book, not served tonight</span>
          <span aria-hidden="true" className="hidden md:block w-px h-5 bg-line-strong" />
          <AuthorKey />
        </div>

        {error && <p className="mt-6 text-brick font-semibold">{error}</p>}
        {!entries && !error && <p className="mt-10 font-hand text-2xl text-ink-muted">Opening the book…</p>}
        {entries && shown.length === 0 && <p className="mt-10 font-hand text-2xl text-ink-muted">Nothing here yet.</p>}

        <ul className="pt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {shown.map((e) => (
            <li key={e.menu_item_id}>
              <Link
                href={`/bartender/recipes/${e.menu_item_id}`}
                className="h-full flex flex-col bg-paper-card border border-line rounded-[18px] overflow-hidden hover:shadow-[0_10px_30px_rgba(42,27,20,.12)] transition-shadow"
              >
                <div className="relative h-32 md:h-[140px] bg-[#EFE2CC] flex items-center justify-center text-brick">
                  {e.headline_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.headline_url} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <GlassArt size={56} />
                  )}
                  <StatusBadge status={e.status} className="absolute left-2.5 top-2.5" />
                  <span className="absolute right-2.5 bottom-2.5 text-xs text-ink-soft bg-paper-card/85 px-2 py-0.5 rounded-full">
                    {e.photo_count ? `${e.photo_count} photo${e.photo_count === 1 ? '' : 's'}` : 'No photo'}
                  </span>
                </div>
                <div className="p-3 md:px-3.5 md:pb-3.5 flex flex-col gap-2 flex-1">
                  <h2 className="font-display font-bold text-lg leading-tight">{e.name}</h2>
                  <span className="text-[13px] text-ink-muted">
                    {[e.glass, e.method].filter(Boolean).join(' · ') || e.category}
                  </span>
                  <div className="mt-auto pt-1">
                    <AuthorDots authors={e.authors} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <BartenderFooter />

      {showNew && entries && <NewRecipeDialog entries={entries} onClose={() => setShowNew(false)} />}
    </div>
  );
}

function GuestPhotosToggle() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((s) => setOn(!!s.show_guest_photos)).catch(() => setOn(false));
  }, []);
  if (on === null) return null;
  const flip = async () => {
    const next = !on;
    setOn(next);
    try {
      await api('/api/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ show_guest_photos: next }) });
    } catch {
      setOn(!next);
    }
  };
  return (
    <label className="flex items-center gap-2.5 text-sm text-ink-soft cursor-pointer">
      Drink photos on guest menu
      <button
        role="switch"
        aria-checked={on}
        onClick={flip}
        className={`relative w-12 h-7 rounded-full transition-colors ${on ? 'bg-olive' : 'bg-line-strong'}`}
      >
        <span className={`absolute top-1 w-5 h-5 rounded-full bg-paper-card transition-all ${on ? 'left-6' : 'left-1'}`} />
      </button>
    </label>
  );
}

function NewRecipeDialog({ entries, onClose }: { entries: RecipeBookEntry[]; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Cocktails');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const q = name.trim().toLowerCase();
  const matches = q ? entries.filter((e) => e.name.toLowerCase().includes(q)).slice(0, 6) : [];
  const exact = entries.find((e) => e.name.toLowerCase() === q);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (exact) return router.push(`/bartender/recipes/${exact.menu_item_id}/edit?v=eric`);
    setBusy(true);
    setErr('');
    try {
      const r = await api<{ id: string }>('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), category }),
      });
      router.push(`/bartender/recipes/${r.id}/edit?v=eric`);
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Could not add drink');
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/55 flex items-end md:items-center justify-center md:p-6" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-recipe-title"
        onSubmit={create}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md bg-paper-card rounded-t-[22px] md:rounded-[22px] p-6 flex flex-col gap-4"
      >
        <div className="flex items-start justify-between">
          <h2 id="new-recipe-title" className="font-display font-bold text-2xl">New recipe</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="w-11 h-11 -mr-2 -mt-2 rounded-full flex items-center justify-center">
            <CloseIcon />
          </button>
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft">
          Drink name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder="e.g. Upper West Side, or something brand new"
            className="h-12 rounded-xl border border-line-strong px-3.5 text-base font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brick"
          />
        </label>
        {matches.length > 0 && (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-ink-muted">Already in the book — tap to add your version:</span>
            {matches.map((m) => (
              <Link key={m.menu_item_id} href={`/bartender/recipes/${m.menu_item_id}/edit?v=eric`} className="h-11 px-3 rounded-lg bg-paper flex items-center justify-between text-[15px] font-medium hover:bg-paper-deep">
                {m.name}
                <AuthorDots authors={m.authors} />
              </Link>
            ))}
          </div>
        )}
        {!exact && q && (
          <>
            <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft">
              Type
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-12 rounded-xl border border-line-strong px-3 text-base font-medium text-ink bg-paper-card">
                <option>Cocktails</option>
                <option>Non-Alcoholic</option>
              </select>
            </label>
            <p className="text-[13px] text-ink-muted">New drinks start off the guest menu. Turn them on in Tonight&apos;s menu when you&apos;re ready.</p>
          </>
        )}
        {err && <p className="text-sm font-semibold text-brick" role="alert">{err}</p>}
        <button disabled={!q || busy} className="h-12 rounded-xl bg-brick text-paper-card font-semibold disabled:opacity-50">
          {exact ? `Add a version of ${exact.name}` : busy ? 'Adding…' : `Add “${name.trim() || '…'}” to the book`}
        </button>
      </form>
    </div>
  );
}

export default function RecipeBookPage() {
  return (
    <ChristmasPoem>
      <BartenderGate>
        <RecipeBook />
      </BartenderGate>
    </ChristmasPoem>
  );
}
