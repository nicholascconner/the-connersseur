import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { getShowGuestPhotos, guestPhotoMap } from '@/lib/recipes/server';

export async function GET() {
  try {
    // Drinks and the photo setting load in parallel
    const [{ data, error }, showPhotosSetting] = await Promise.all([
      supabase.from('menu_items').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
      getShowGuestPhotos().catch((e) => {
        console.error('Guest photo setting unavailable:', e);
        return false;
      }),
    ]);

    if (error) {
      console.error('Error fetching menu items:', error);
      return NextResponse.json({ error: 'Failed to fetch menu items' }, { status: 500 });
    }

    const items = data || [];

    // Drink photos are opt-in (bartender setting). If anything about photos fails,
    // still serve the menu without them.
    let showPhotos = showPhotosSetting;
    try {
      if (showPhotos) {
        const photos = await guestPhotoMap(items.map((i) => i.id));
        for (const item of items) item.photo_url = photos.get(item.id) ?? null;
      }
    } catch (photoError) {
      console.error('Guest photos unavailable:', photoError);
      showPhotos = false;
    }

    return NextResponse.json({ items, show_photos: showPhotos });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
