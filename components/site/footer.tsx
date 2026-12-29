import Image from 'next/image';
import Link from 'next/link';
import { NEXT, STATIONS, type StationId } from '@/content/stations';

const LINKS = [['Instagram', 'https://www.instagram.com/bombay_blokes'], ['LinkedIn', 'https://in.linkedin.com/company/bombay-blokes-digital-solutions-llp'], ['Blogs', '/blogs'], ['Client registration', '/client-registration'], ['Privacy policy', '/privacy'], ['Terms and conditions', '/terms']] as const;

// The announcement every Mumbai commuter knows by heart, used as the way to the next page.
export function NextStation({ to, name, href }: { to?: StationId; name?: string; href?: string }) {
  const s = to ? STATIONS[to] : null;
  return (
    <Link href={href || s!.href} data-tone="gold" className="group block border-t-3 border-ink bg-gold px-pad py-[clamp(56px,10vh,110px)] text-ink no-underline transition-colors duration-200 hover:bg-ink hover:text-gold">
      <span className="flex flex-wrap gap-x-7 text-xl font-bold"><span lang="mr" className="font-deva">{NEXT.mr}</span><span lang="hi" className="font-deva">{NEXT.hi}</span><span>Next station</span></span>
      <span className="mt-3 flex items-end justify-between gap-8"><span className={`${(name || s!.name).length > 26 ? 'text-[clamp(2.2rem,5.6vw,5.6rem)] leading-[.95]' : 'text-[clamp(3rem,11vw,10.5rem)] leading-[.86]'} font-extrabold tight text-balance`}>{name || s!.name}</span><i aria-hidden="true" className="mb-[.6vw] block h-[clamp(2.2rem,6.5vw,6rem)] w-[clamp(2.6rem,7.6vw,7rem)] shrink-0 bg-current transition-transform duration-300 [clip-path:polygon(0_40%,66%_40%,42%_14%,56%_0,100%_50%,56%_100%,42%_86%,66%_60%,0_60%)] group-hover:translate-x-3 max-sm:hidden" /></span>
    </Link>
  );
}

export default function Footer() {
  return (
    <footer data-tone="dark" className="bg-ink px-pad pt-16 pb-8 text-paper">
      <Image src="/lp/logo-paper.webp" width={1000} height={149} alt="Bombay Blokes" unoptimized className="w-full" />
      <div className="mt-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <p className="lede max-w-[24em]">For projects, <a href="mailto:hello@bombayblokes.com">hello@bombayblokes.com</a> or <a href="tel:+919833037816">98330 37816</a>. For jobs, <a href="mailto:careers@bombayblokes.com">careers@bombayblokes.com</a> or <a href="tel:+917738551454">77385 51454</a>.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6.5">{LINKS.map(([n, h]) => <Link key={h} href={h} className="py-2.5 font-semibold no-underline hover:underline">{n}</Link>)}</nav>
      </div>
      <p className="mt-6">© 2026 Bombay Blokes. All rights reserved.</p>
    </footer>
  );
}
