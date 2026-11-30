import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, SESSION_MAX_AGE, checkDashKey, checkPassword, isBartender, sessionToken } from '@/lib/utils/bartenderSession';

// GET - is this browser signed in as the bartender?
export async function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: isBartender(request) });
}

// POST { password } or { key } (legacy dashboard URL key) - sign in; sets an httpOnly cookie
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  if (!checkPassword(body.password) && !checkDashKey(body.key)) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  }
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(SESSION_COOKIE, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}

// DELETE - sign out
export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
