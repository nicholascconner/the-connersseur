import Link from 'next/link';
import MarqueeLogo from './MarqueeLogo';

/** Guest page header: the logo on paper, a handwritten line and a strand of marigold lights. */
export default function Logo({ tagline = 'Pull up a stool. What are we pouring?' }: { tagline?: string }) {
  return (
    <header className="pt-7 px-6">
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-1.5 text-center">
        <Link href="/" aria-label="The Connerseur menu" className="block w-[230px] md:w-[280px]">
          <MarqueeLogo size="fill" />
        </Link>
        {tagline && <p className="font-hand text-2xl text-ink-muted -mt-3">{tagline}</p>}
      </div>
      <div aria-hidden="true" className="dot-rule max-w-4xl mx-auto mt-3" />
    </header>
  );
}
