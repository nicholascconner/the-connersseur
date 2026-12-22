import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Christmas 2026 poem: shows every time /bartender/recipes is opened, through Christmas Day.
// It turns itself off at midnight Eastern going into Dec 26. Server time, so a phone's clock doesn't matter.
const OFF_AT = Date.parse('2026-12-26T05:00:00Z'); // 12:00 AM Eastern, Dec 26 2026

export async function GET() {
  return NextResponse.json({ show: Date.now() < OFF_AT });
}
