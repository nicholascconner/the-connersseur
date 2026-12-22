'use client';

import { useEffect, useState, type ReactNode } from 'react';

// Christmas 2026: the wrapped gift card's QR code opens /bartender/recipes.
// The first time a device opens it, show Nick's poem to read aloud, then continue.
// Add ?poem=1 to the URL to see it again.
const SEEN_KEY = 'xmas_2026_poem_seen';

const STANZAS = [
  ['From 3/24 to 12/20 2026', 'The Connerseur orders totaled 96'],
  ['37 Guests across 30 separate nights', 'Were able to imbibe many boozy delights'],
  ['From Gin, vodka, Whiskey and Absinthe', 'The Connerseur leaves no liquor absent'],
  ['At the 3rd spot there’s 9 Amaretto Sours', 'Ordered by Judy many a happy hour'],
  ['Up ahead at 12 is the martini', 'Which the Conner Clan deletes like Houdini'],
  ['With none other to surpass it comes the Old Fashioned', 'At 17 times, this cocktail was not rationed'],
  ['In the hall of fame are Nick, Craig, and Judy', '9, 12, and 16 drinks kept them from getting moody'],
  ['6 PM was when Happy Hour reached its peak', 'While Sunday was the day the Holy Spirit(s) did speak'],
  [
    'In 2027, when we expect more people to succumb',
    'To the Connerseur’s drinks, especially with Rum',
    '2026s total drink count is a lot to overcome',
    'As well as strange comments like the Alhadef’s “Coveted Foursome”',
  ],
  ['Thanks dad for being the best host', 'Here’s to you a toast'],
];

export default function ChristmasPoem({ children }: { children: ReactNode }) {
  const [show, setShow] = useState<boolean | null>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === '1';
    } catch {}
    const force = new URLSearchParams(window.location.search).get('poem') === '1';
    setShow(force || !seen);
  }, []);

  if (show === null) return <div className="min-h-screen bg-paper" />;
  if (!show) return <>{children}</>;

  const done = () => {
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {}
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo(0, 0);
    setShow(false);
  };

  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <main className="max-w-xl mx-auto px-6 py-10 text-center">
        <img src="/logo-connerseur.png" alt="The Connerseur" className="w-56 mx-auto" />
        <div
          className="h-1.5 w-32 mx-auto mt-4"
          style={{ background: 'radial-gradient(circle, #F2A900 2px, transparent 2.5px) 0 0/12px 6px repeat-x' }}
        />
        <p className="mt-6 text-xs tracking-[0.2em] uppercase text-ink-muted">Merry Christmas, Dad</p>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-brick mt-2">Before you open it…</h1>
        <div className="mt-5 bg-marigold-soft border border-marigold/40 rounded-2xl px-5 py-4 text-ink-soft text-[15px] leading-relaxed">
          Stand up, raise a glass, and <b className="text-ink">read this out loud</b> to the room.
          <br />
          When you&apos;re done, tap the button at the bottom.
        </div>

        <h2 className="font-display font-bold text-2xl mt-9">The Connerseur: Year One</h2>
        <div className="mt-5 space-y-5 font-hand text-[22px] sm:text-[26px] md:text-[30px] leading-tight text-ink">
          {STANZAS.map((lines, i) => (
            <p key={i}>
              {lines.map((l, j) => (
                <span key={j} className="block mb-1">
                  {l}
                </span>
              ))}
            </p>
          ))}
        </div>

        <p className="mt-8 font-hand text-3xl text-brick">Cheers!</p>
        <button
          onClick={done}
          className="mt-6 w-full h-14 rounded-2xl bg-brick hover:bg-brick-dark text-paper-card font-semibold text-lg shadow-md"
        >
          Open your gift: The Connerseur 2.0 →
        </button>
        <p className="mt-3 text-sm text-ink-muted">You&apos;ll log in with the bartender password.</p>
      </main>
    </div>
  );
}
