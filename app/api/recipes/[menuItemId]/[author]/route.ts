import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { isBartender } from '@/lib/utils/bartenderSession';
import { PHOTO_BUCKET, cleanRecipeInput, isAuthor, shapeRecipe, unauthorized } from '@/lib/recipes/server';

type Ctx = { params: Promise<{ menuItemId: string; author: string }> };

// PUT - create or update one version (eric | nick | classic) of a drink's recipe
export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!isBartender(request)) return unauthorized();
  const { menuItemId, author } = await params;
  if (!isAuthor(author)) return NextResponse.json({ error: 'Unknown recipe version' }, { status: 400 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  const cleaned = cleanRecipeInput(body);
  if ('error' in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 });

  const { data: drink } = await supabaseAdmin.from('menu_items').select('id').eq('id', menuItemId).maybeSingle();
  if (!drink) return NextResponse.json({ error: 'Drink not found' }, { status: 404 });

  const { data, error } = await supabaseAdmin
    .from('recipes')
    .upsert({ menu_item_id: menuItemId, author, ...cleaned.fields }, { onConflict: 'menu_item_id,author' })
    .select('*, recipe_photos(id, recipe_id, storage_path, is_headline, sort_order)')
    .single();

  if (error) {
    console.error('Save recipe failed', error);
    return NextResponse.json({ error: 'Could not save recipe' }, { status: 500 });
  }
  return NextResponse.json({ recipe: shapeRecipe(data) });
}

// DELETE - remove one version and its photos
export async function DELETE(request: NextRequest, { params }: Ctx) {
  if (!isBartender(request)) return unauthorized();
  const { menuItemId, author } = await params;
  if (!isAuthor(author)) return NextResponse.json({ error: 'Unknown recipe version' }, { status: 400 });

  const { data: recipe } = await supabaseAdmin
    .from('recipes')
    .select('id, recipe_photos(storage_path)')
    .eq('menu_item_id', menuItemId)
    .eq('author', author)
    .maybeSingle();
  if (!recipe) return NextResponse.json({ deleted: false });

  const paths = (recipe.recipe_photos || []).map((p) => p.storage_path);
  if (paths.length) await supabaseAdmin.storage.from(PHOTO_BUCKET).remove(paths);

  const { error } = await supabaseAdmin.from('recipes').delete().eq('id', recipe.id);
  if (error) return NextResponse.json({ error: 'Could not delete recipe' }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
