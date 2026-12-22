'use client';

import { useEffect, useState, type ReactNode } from 'react';

// Christmas 2026: the wrapped gift card's QR code opens /bartender/recipes.
// Nick's poem shows ONE time only: the first tap of the button records it on the
// server (/api/poem) and it never shows again on any device.
const LOCAL_KEY = 'xmas_2026_poem_seen';

const COUPLETS: [string, string][] = [
  ['From 3/24 to 12/20 2026', 'The Connerseur orders totaled 96'],
  ['37 Guests across 30 separate nights', 'Were able to imbibe many boozy delights'],
  ['From Gin, vodka, Whiskey and Absinthe', 'The Connerseur leaves no liquor absent'],
  ['At the 3rd spot there’s 9 Amaretto Sours', 'Ordered by Judy many a happy hour'],
  ['Up ahead at 12 is the martini', 'Which the Conner Clan deletes like Houdini'],
  ['With none other to surpass it comes the Old Fashioned', 'At 17 times, this cocktail was not rationed'],
  ['In the hall of fame are Nick, Craig, and Judy', '9, 12, and 16 drinks kept them from getting moody'],
  ['6 PM was when Happy Hour reached its peak', 'While Sunday was the day the Holy Spirit(s) did speak'],
  ['In 2027, when we expect more people to succumb', 'To the Connerseur’s drinks, especially with Rum'],
  ['2026s total drink count is a lot to overcome', 'As well as strange comments like the Alhadef’s “Coveted Foursome”'],
  ['Thanks dad for being the best host', 'Here’s to you a toast'],
];

export default function ChristmasPoem({ children }: { children: ReactNode }) {
  const [show, setShow] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let seenHere = false;
    try {
      seenHere = localStorage.getItem(LOCAL_KEY) === '1';
    } catch {}
    if (seenHere) return setShow(false);
    fetch('/api/poem', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setShow(!!d.show))
      .catch(() => setShow(false));
  }, []);

  if (show === null) return <div className="min-h-screen bg-paper" />;
  if (!show) return <>{children}</>;

  const done = async () => {
    setBusy(true);
    try {
      localStorage.setItem(LOCAL_KEY, '1');
    } catch {}
    await fetch('/api/poem', { method: 'POST' }).catch(() => {});
    window.scrollTo(0, 0);
    setShow(false);
  };

  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <main className="max-w-xl mx-auto px-5 py-10">
        <div className="text-center">
          <img src="/logo-connerseur.png" alt="The Connerseur" className="w-52 mx-auto" />
          <p className="mt-6 text-xs tracking-[0.2em] uppercase text-ink-muted">Merry Christmas, Dad</p>
          <h1 className="font-display font-bold text-3xl md:text-4xl text-brick mt-2">Before you open it…</h1>
          <div className="mt-5 bg-marigold-soft border border-marigold/40 rounded-2xl px-5 py-4 text-ink-soft text-[15px] leading-relaxed">
            Stand up, raise a glass, and <b className="text-ink">read this out loud</b> to the room.
            <br />
            When you&apos;re done, tap the button at the bottom.
          </div>
          <h2 className="font-display font-bold text-2xl mt-9">The Connerseur: Year One</h2>
        </div>

        <ol className="mt-5 space-y-3">
          {COUPLETS.map(([a, b], i) => (
            <li key={i} className="bg-paper-card border border-line rounded-xl border-l-4 border-l-marigold pl-3.5 pr-3 py-3">
              <p className="font-display text-[16px] sm:text-[17px] md:text-[19px] leading-snug text-ink pl-5 -indent-5">{a}</p>
              <p className="font-display text-[16px] sm:text-[17px] md:text-[19px] leading-snug text-ink pl-5 -indent-5 mt-2">{b}</p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-center font-hand text-3xl text-brick">Cheers!</p>
        <button
          onClick={done}
          disabled={busy}
          className="mt-5 w-full h-14 rounded-2xl bg-brick hover:bg-brick-dark text-paper-card font-semibold text-lg shadow-md disabled:opacity-70"
        >
          {busy ? 'Opening…' : 'Open your gift: The Connerseur 2.0 →'}
        </button>
        <p className="mt-3 text-center text-sm text-ink-muted">You&apos;ll log in with the bartender password.<br />This poem only shows once.</p>
      </main>
    </div>
  );
}
