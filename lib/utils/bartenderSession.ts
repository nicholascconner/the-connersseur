import { createHash, timingSafeEqual } from 'crypto';
import type { NextRequest } from 'next/server';

export const SESSION_COOKIE = 'cx_bartender';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// The password Eric already uses. Override with BARTENDER_PASSWORD in env.
export function expectedPassword(): string {
  return process.env.BARTENDER_PASSWORD || 'connerseur';
}

// Cookie value is derived from a server secret, so it can't be forged client-side.
export function sessionToken(): string {
  const secret = process.env.BARTENDER_DASH_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return createHash('sha256').update(`${secret}:${expectedPassword()}:bartender-session`).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(input: unknown): boolean {
  return typeof input === 'string' && safeEqual(input, expectedPassword());
}

export function checkDashKey(input: unknown): boolean {
  const expectedKey = process.env.BARTENDER_DASH_KEY;
  return !!expectedKey && typeof input === 'string' && safeEqual(input, expectedKey);
}

// True if the request carries a valid bartender session cookie or the legacy URL key.
export function isBartender(request: NextRequest): boolean {
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (cookie && safeEqual(cookie, sessionToken())) return true;

  const key = request.headers.get('x-bartender-key');
  const expectedKey = process.env.BARTENDER_DASH_KEY;
  return !!(key && expectedKey && safeEqual(key, expectedKey));
}
