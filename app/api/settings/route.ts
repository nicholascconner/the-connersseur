import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { isBartender } from '@/lib/utils/bartenderSession';
import { getShowGuestPhotos, unauthorized } from '@/lib/recipes/server';

export const dynamic = 'force-dynamic';

// GET - public, read-only display settings
export async function GET() {
  return NextResponse.json({ show_guest_photos: await getShowGuestPhotos() });
}

// PATCH { show_guest_photos: boolean } - bartender only
export async function PATCH(request: NextRequest) {
  if (!isBartender(request)) return unauthorized();
  const body = await request.json().catch(() => ({}));
  if (typeof body.show_guest_photos !== 'boolean') {
    return NextResponse.json({ error: 'show_guest_photos must be true or false' }, { status: 400 });
  }
  const { error } = await supabaseAdmin
    .from('app_settings')
    .upsert({ key: 'show_guest_photos', value: body.show_guest_photos, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: 'Could not save setting' }, { status: 500 });
  return NextResponse.json({ show_guest_photos: body.show_guest_photos });
}
