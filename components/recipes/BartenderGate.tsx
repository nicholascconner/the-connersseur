'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signIn, useBartenderSession } from '@/lib/recipes/client';

const LOGO = '/logo-connerseur.png';

// Wraps bartender-only pages: shows a sign-in card until the server session cookie is set.
export default function BartenderGate({ children }: { children: React.ReactNode }) {
  const { state, setState } = useBartenderSession();
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (state === 'checking') {
    return <div className="min-h-screen bg-paper flex items-center justify-center font-hand text-2xl text-ink-muted">One sec…</div>;
  }
  if (state === 'in') return <>{children}</>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await signIn(pw);
    setBusy(false);
    if (ok) setState('in');
    else {
      setErr('Incorrect password');
      setPw('');
    }
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4 font-body text-ink">
      <form onSubmit={submit} className="w-full max-w-sm bg-paper-card border border-line rounded-[22px] p-7 flex flex-col gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO} alt="The Connerseur" className="w-52 mx-auto" />
        <p className="text-center font-hand text-2xl text-ink-muted -mt-1">Bartenders only past this point.</p>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft">
          Password
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            autoFocus
            className="h-12 rounded-xl border border-line-strong bg-paper-card px-3.5 text-base font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brick"
          />
        </label>
        {err && <p className="text-sm font-semibold text-brick" role="alert">{err}</p>}
        <button disabled={busy || !pw} className="h-12 rounded-xl bg-brick text-paper-card font-semibold disabled:opacity-60">
          {busy ? 'Checking…' : 'Sign in'}
        </button>
        <Link href="/" className="text-center text-sm text-ink-muted hover:text-brick">
          ← Back to the menu
        </Link>
      </form>
    </div>
  );
}
