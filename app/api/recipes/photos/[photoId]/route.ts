import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { isBartender } from '@/lib/utils/bartenderSession';
import { PHOTO_BUCKET, unauthorized } from '@/lib/recipes/server';

type Ctx = { params: Promise<{ photoId: string }> };

// PATCH { is_headline: true } - make this photo the recipe's headline
export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!isBartender(request)) return unauthorized();
  const { photoId } = await params;
  const body = await request.json().catch(() => ({}));
  if (body.is_headline !== true) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });

  const { data: photo } = await supabaseAdmin.from('recipe_photos').select('id, recipe_id').eq('id', photoId).maybeSingle();
  if (!photo) return NextResponse.json({ error: 'Photo not found' }, { status: 404 });

  // Clear the old headline first (one-headline index), then set the new one
  const clear = await supabaseAdmin
    .from('recipe_photos')
    .update({ is_headline: false })
    .eq('recipe_id', photo.recipe_id)
    .eq('is_headline', true);
  if (clear.error) return NextResponse.json({ error: 'Could not update photo' }, { status: 500 });

  const set = await supabaseAdmin.from('recipe_photos').update({ is_headline: true }).eq('id', photoId);
  if (set.error) return NextResponse.json({ error: 'Could not update photo' }, { status: 500 });
  return NextResponse.json({ ok: true });
}

// DELETE - remove a photo; if it was the headline, the next photo takes over
export async function DELETE(request: NextRequest, { params }: Ctx) {
  if (!isBartender(request)) return unauthorized();
  const { photoId } = await params;

  const { data: photo } = await supabaseAdmin
    .from('recipe_photos')
    .select('id, recipe_id, storage_path, is_headline')
    .eq('id', photoId)
    .maybeSingle();
  if (!photo) return NextResponse.json({ deleted: false });

  const { error } = await supabaseAdmin.from('recipe_photos').delete().eq('id', photoId);
  if (error) return NextResponse.json({ error: 'Could not delete photo' }, { status: 500 });
  await supabaseAdmin.storage.from(PHOTO_BUCKET).remove([photo.storage_path]);

  if (photo.is_headline) {
    const { data: next } = await supabaseAdmin
      .from('recipe_photos')
      .select('id')
      .eq('recipe_id', photo.recipe_id)
      .order('sort_order', { ascending: true })
      .limit(1)
      .maybeSingle();
    if (next) await supabaseAdmin.from('recipe_photos').update({ is_headline: true }).eq('id', next.id);
  }
  return NextResponse.json({ deleted: true });
}
