import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Christmas 2026 poem: shown once, ever. The first tap of "Open your gift" records it
// here and the poem never shows again on any device. It also stops showing after New Year's.
const KEY = 'xmas_2026_poem_opened';
const LAST_DAY = new Date('2027-01-01T05:00:00Z'); // midnight Eastern, Jan 1 2027

export async function GET() {
  if (Date.now() >= LAST_DAY.getTime()) return NextResponse.json({ show: false });
  const { data, error } = await supabaseAdmin.from('app_settings').select('key').eq('key', KEY).maybeSingle();
  if (error) return NextResponse.json({ error: 'unavailable' }, { status: 500 });
  return NextResponse.json({ show: !data });
}

// No sign-in needed: this can only turn the poem off.
export async function POST() {
  const { error } = await supabaseAdmin
    .from('app_settings')
    .upsert({ key: KEY, value: { opened_at: new Date().toISOString() }, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: 'Could not save' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
