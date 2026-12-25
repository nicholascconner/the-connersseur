import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { isBartender } from '@/lib/utils/bartenderSession';
import { RECIPE_CATEGORIES, photoUrl, unauthorized } from '@/lib/recipes/server';
import type { MenuStatus, RecipeAuthor, RecipeBookEntry } from '@/types';
import { RECIPE_AUTHORS } from '@/types';

export const dynamic = 'force-dynamic';

// GET - every drink that belongs in the Recipe Book, with which versions exist,
// its headline photo and its menu status. Bartender only.
export async function GET(request: NextRequest) {
  if (!isBartender(request)) return unauthorized();

  const [{ data: items, error: itemsError }, { data: recipes, error: recipesError }] = await Promise.all([
    supabaseAdmin.from('menu_items').select('id, name, category, is_active'),
    supabaseAdmin
      .from('recipes')
      .select('id, menu_item_id, author, glass, method, updated_at, recipe_photos(storage_path, is_headline)'),
  ]);

  if (itemsError || recipesError) {
    console.error('Recipe book load failed', itemsError || recipesError);
    return NextResponse.json({ error: 'Failed to load recipes' }, { status: 500 });
  }

  const byDrink = new Map<string, NonNullable<typeof recipes>>();
  for (const r of recipes || []) {
    const list = byDrink.get(r.menu_item_id) || [];
    list.push(r);
    byDrink.set(r.menu_item_id, list);
  }

  const entries: RecipeBookEntry[] = (items || [])
    .filter((m) => RECIPE_CATEGORIES.includes(m.category) || byDrink.has(m.id))
    .map((m) => {
      const versions = byDrink.get(m.id) || [];
      // Eric's version leads, then Nick's, then Classic
      const ordered = RECIPE_AUTHORS.map((a) => versions.find((v) => v.author === a)).filter(
        (v): v is NonNullable<typeof v> => !!v
      );
      const lead = ordered[0];
      let headline: string | null = null;
      for (const v of ordered) {
        const h = v.recipe_photos?.find((p) => p.is_headline) || v.recipe_photos?.[0];
        if (h) {
          headline = photoUrl(h.storage_path);
          break;
        }
      }
      const status: MenuStatus = m.is_active ? (ordered.length ? 'tonight' : 'needs_recipe') : 'off_menu';
      return {
        menu_item_id: m.id,
        name: m.name,
        category: m.category,
        is_active: m.is_active,
        authors: ordered.map((v) => v.author as RecipeAuthor),
        glass: lead?.glass ?? null,
        method: lead?.method ?? null,
        headline_url: headline,
        photo_count: versions.reduce((n, v) => n + (v.recipe_photos?.length || 0), 0),
        updated_at: versions.reduce<string | null>((max, v) => (!max || v.updated_at > max ? v.updated_at : max), null),
        status,
      };
    });

  return NextResponse.json({ entries });
}

// POST { name, category, description } - add a brand-new drink to the book.
// It starts off the guest menu (is_active = false) until it's switched on in Manage Menu.
export async function POST(request: NextRequest) {
  if (!isBartender(request)) return unauthorized();
  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
  const category = RECIPE_CATEGORIES.includes(body.category) ? body.category : 'Cocktails';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 300) : '';
  if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

  const { data: existing } = await supabaseAdmin.from('menu_items').select('id').ilike('name', name).maybeSingle();
  if (existing) return NextResponse.json({ id: existing.id, existed: true });

  const { data: maxSort } = await supabaseAdmin
    .from('menu_items')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabaseAdmin
    .from('menu_items')
    .insert({
      name,
      category,
      description: description || 'A house original.',
      ingredients: '',
      is_active: false,
      sort_order: (maxSort?.sort_order ?? 0) + 1,
    })
    .select('id')
    .single();

  if (error) {
    console.error('Create drink failed', error);
    return NextResponse.json({ error: 'Could not add drink' }, { status: 500 });
  }
  return NextResponse.json({ id: data.id, existed: false });
}
