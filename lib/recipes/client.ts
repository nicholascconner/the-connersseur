'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Recipe, RecipeAuthor, RecipeDetail } from '@/types';
import { RECIPE_AUTHORS } from '@/types';

export class AuthError extends Error {}

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: 'same-origin', ...init });
  if (res.status === 401) throw new AuthError('Bartender sign-in required');
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body as T;
}

// Signs in on the server (httpOnly cookie) and remembers it for the old dashboard check too.
export async function signIn(password: string): Promise<boolean> {
  const res = await fetch('/api/bartender/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (res.ok) sessionStorage.setItem('bartender_authenticated', 'true');
  return res.ok;
}

export function useBartenderSession() {
  const [state, setState] = useState<'checking' | 'in' | 'out'>('checking');
  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/bartender/session');
      const body = await res.json();
      setState(body.authenticated ? 'in' : 'out');
    } catch {
      setState('out');
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { state, refresh, setState };
}

export function useRecipeDetail(menuItemId: string | null) {
  const [data, setData] = useState<RecipeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!menuItemId) return;
    setLoading(true);
    setError(null);
    try {
      setData(await api<RecipeDetail>(`/api/recipes/${menuItemId}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load recipe');
    } finally {
      setLoading(false);
    }
  }, [menuItemId]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, error, loading, reload: load };
}

// Eric first, then Nick, then Classic
export function defaultAuthor(recipes: Partial<Record<RecipeAuthor, Recipe>>): RecipeAuthor | null {
  return RECIPE_AUTHORS.find((a) => recipes[a]) ?? null;
}

// Shrink a camera photo to at most 1600px on the long side as a JPEG (~200–400 KB)
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b || file), 'image/jpeg', quality));
}
