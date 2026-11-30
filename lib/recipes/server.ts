import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import type { Recipe, RecipeAuthor, RecipeIngredient, RecipePhoto } from '@/types';
import { RECIPE_AUTHORS } from '@/types';

export const PHOTO_BUCKET = 'recipe-photos';

// Drink categories that belong in the Recipe Book. Wine, beer and straight spirits don't.
export const RECIPE_CATEGORIES = ['Cocktails', 'Non-Alcoholic'];

export function unauthorized() {
  return NextResponse.json({ error: 'Bartender sign-in required' }, { status: 401 });
}

export function isAuthor(v: unknown): v is RecipeAuthor {
  return typeof v === 'string' && (RECIPE_AUTHORS as string[]).includes(v);
}

export function photoUrl(path: string): string {
  return supabaseAdmin.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

type PhotoRow = Omit<RecipePhoto, 'url'>;
type RecipeRow = Omit<Recipe, 'photos'> & { recipe_photos?: PhotoRow[] };

export function shapeRecipe(row: RecipeRow): Recipe {
  const photos = (row.recipe_photos || [])
    .map((p) => ({ ...p, url: photoUrl(p.storage_path) }))
    .sort((a, b) => Number(b.is_headline) - Number(a.is_headline) || a.sort_order - b.sort_order);
  const { recipe_photos: _omit, ...rest } = row;
  void _omit;
  return { ...rest, photos };
}

// Validate and normalise an editor payload. Returns an error string or the clean fields.
export function cleanRecipeInput(body: Record<string, unknown>):
  | { error: string }
  | { fields: Pick<Recipe, 'glass' | 'method' | 'ice' | 'garnish' | 'notes' | 'ingredients' | 'steps'> } {
  const str = (v: unknown, max = 300) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

  const rawIngredients = Array.isArray(body.ingredients) ? body.ingredients : [];
  const ingredients: RecipeIngredient[] = rawIngredients
    .filter((i): i is Record<string, unknown> => !!i && typeof i === 'object')
    .map((i) => {
      const out: RecipeIngredient = {
        amount: str(i.amount, 20) || '',
        unit: str(i.unit, 20) || '',
        item: str(i.item, 120) || '',
      };
      const note = str(i.note, 120);
      if (note) out.note = note;
      return out;
    })
    .filter((i) => i.item);

  const steps = (Array.isArray(body.steps) ? body.steps : [])
    .map((s) => (typeof s === 'string' ? s.trim().slice(0, 500) : ''))
    .filter(Boolean);

  if (ingredients.length === 0) return { error: 'Add at least one ingredient' };
  if (ingredients.length > 30 || steps.length > 30) return { error: 'Too many ingredients or steps' };

  return {
    fields: {
      glass: str(body.glass, 60),
      method: str(body.method, 60),
      ice: str(body.ice, 60),
      garnish: str(body.garnish, 200),
      notes: str(body.notes, 1000),
      ingredients,
      steps,
    },
  };
}

export async function getShowGuestPhotos(): Promise<boolean> {
  const { data } = await supabaseAdmin.from('app_settings').select('value').eq('key', 'show_guest_photos').maybeSingle();
  return data?.value === true;
}

// Headline photo per drink for the guest menu: Eric's, then Nick's, then Classic.
export async function guestPhotoMap(menuItemIds: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (!menuItemIds.length) return out;
  const { data } = await supabaseAdmin
    .from('recipes')
    .select('menu_item_id, author, recipe_photos(storage_path, is_headline)')
    .in('menu_item_id', menuItemIds);
  const rank = (a: string) => (RECIPE_AUTHORS as string[]).indexOf(a);
  const rows = (data || []).sort((a, b) => rank(a.author) - rank(b.author));
  for (const r of rows) {
    if (out.has(r.menu_item_id)) continue;
    const h = r.recipe_photos?.find((p) => p.is_headline) || r.recipe_photos?.[0];
    if (h) out.set(r.menu_item_id, photoUrl(h.storage_path));
  }
  return out;
}
