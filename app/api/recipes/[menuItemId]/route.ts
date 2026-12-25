import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { isBartender } from '@/lib/utils/bartenderSession';
import { shapeRecipe, unauthorized } from '@/lib/recipes/server';
import type { RecipeAuthor, RecipeDetail, Recipe } from '@/types';

export const dynamic = 'force-dynamic';

// GET - one drink with all of its recipe versions and photos. Bartender only.
export async function GET(request: NextRequest, { params }: { params: Promise<{ menuItemId: string }> }) {
  if (!isBartender(request)) return unauthorized();
  const { menuItemId } = await params;

  const { data: drink, error } = await supabaseAdmin.from('menu_items').select('*').eq('id', menuItemId).maybeSingle();
  if (error) return NextResponse.json({ error: 'Failed to load drink' }, { status: 500 });
  if (!drink) return NextResponse.json({ error: 'Drink not found' }, { status: 404 });

  const { data: rows, error: rErr } = await supabaseAdmin
    .from('recipes')
    .select('*, recipe_photos(id, recipe_id, storage_path, is_headline, sort_order)')
    .eq('menu_item_id', menuItemId);
  if (rErr) return NextResponse.json({ error: 'Failed to load recipes' }, { status: 500 });

  const recipes: Partial<Record<RecipeAuthor, Recipe>> = {};
  for (const row of rows || []) recipes[row.author as RecipeAuthor] = shapeRecipe(row);

  const body: RecipeDetail = { drink, recipes };
  return NextResponse.json(body);
}
