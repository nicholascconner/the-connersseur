import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { supabaseAdmin } from '@/lib/supabase/server';
import { isBartender } from '@/lib/utils/bartenderSession';
import { PHOTO_BUCKET, photoUrl, unauthorized } from '@/lib/recipes/server';

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_BYTES = 5 * 1024 * 1024;

// POST multipart { recipe_id, file } - add a photo to a recipe version.
// The browser shrinks photos before upload; the first photo becomes the headline.
export async function POST(request: NextRequest) {
  if (!isBartender(request)) return unauthorized();

  const form = await request.formData().catch(() => null);
  const recipeId = form?.get('recipe_id');
  const file = form?.get('file');
  if (typeof recipeId !== 'string' || !(file instanceof File)) {
    return NextResponse.json({ error: 'recipe_id and file are required' }, { status: 400 });
  }
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: 'Photos must be JPEG, PNG or WebP' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Photo is too large (5 MB max)' }, { status: 400 });

  const { data: recipe } = await supabaseAdmin.from('recipes').select('id').eq('id', recipeId).maybeSingle();
  if (!recipe) return NextResponse.json({ error: 'Save the recipe before adding photos' }, { status: 404 });

  const { data: existing } = await supabaseAdmin
    .from('recipe_photos')
    .select('sort_order, is_headline')
    .eq('recipe_id', recipeId);
  const hasHeadline = (existing || []).some((p) => p.is_headline);
  const nextSort = (existing || []).reduce((m, p) => Math.max(m, p.sort_order + 1), 0);

  const path = `${recipeId}/${randomUUID()}.${ext}`;
  const { error: upErr } = await supabaseAdmin.storage
    .from(PHOTO_BUCKET)
    .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, cacheControl: '31536000' });
  if (upErr) {
    console.error('Photo upload failed', upErr);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }

  const { data, error } = await supabaseAdmin
    .from('recipe_photos')
    .insert({ recipe_id: recipeId, storage_path: path, is_headline: !hasHeadline, sort_order: nextSort })
    .select('id, recipe_id, storage_path, is_headline, sort_order')
    .single();
  if (error) {
    await supabaseAdmin.storage.from(PHOTO_BUCKET).remove([path]);
    return NextResponse.json({ error: 'Could not save photo' }, { status: 500 });
  }
  return NextResponse.json({ photo: { ...data, url: photoUrl(path) } });
}
