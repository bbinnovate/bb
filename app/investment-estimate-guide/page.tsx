import Link from 'next/link';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { after, STATIONS } from '@/content/stations';
import { pageMeta } from '@/lib/content';

export const metadata = pageMeta('investment-estimate-guide', '/investment-estimate-guide');
const TICKETS = [
  { name: 'SEO', text: 'Estimate your cost for boosting Google rankings.', href: '/seo' }, { name: 'Website development', text: 'Get a quick quote for custom, responsive websites.', href: '/website-development-services' },
  { name: 'Performance marketing', text: 'Know your budget for high-ROI ad campaigns.', href: '/performance-marketing-services' }, { name: 'Social media', text: 'Get a price for content, strategy and growth.', href: '/social-media-management' }
];
export default function Guide() {
  return (
    <Page>
      <Hero short station={STATIONS.estimate} next="Contact"><p className="mid max-w-[15em]">Estimate your project cost in under a minute</p></Hero>
      <section data-tone="gold" className="border-t-3 border-ink bg-gold px-pad py-gap">
        <h2 className="big mb-9">Where to?</h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {TICKETS.map(t => <li key={t.href}><Link href={t.href} className="ticket group flex h-full min-h-65 flex-col justify-between bg-paper px-7 pt-9 pb-8 no-underline transition-colors duration-150 hover:bg-ink hover:text-paper"><b className="big text-[clamp(2.4rem,4.6vw,4.6rem)]">{t.name}</b><span className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t-3 border-dashed border-current pt-5"><span className="max-w-[18em] text-xl leading-snug">{t.text}</span><span className="text-xl font-bold underline decoration-2 underline-offset-4">Get a quote</span></span></Link></li>)}
        </ul>
        <p className="lede mt-10 max-w-[36em]">Estimates for design and branding, and for BB Studios, are coming soon. Until then, <Link className="font-bold" href="/contactus">ask us</Link>.</p>
      </section>
      <NextStation to={after('estimate')} />
    </Page>
  );
}
