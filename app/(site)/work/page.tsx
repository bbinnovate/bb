import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import WorkGrid from '@/components/site/work-grid';
import { after, STATIONS } from '@/content/stations';
import { cases, pageMeta } from '@/lib/content';

// The strongest results lead, then one from each service in turn so the wall stays varied.
const LEAD = ['performance-marketing/scssports', 'website-development/mysuittailor', 'social-media-marketing/manbafinance', 'performance-marketing/chatterboxlabels'];
const key = (c: { service: string; slug: string }) => `${c.service}/${c.slug}`;
const rest = cases.filter(c => !LEAD.includes(key(c))), turn = (c: (typeof cases)[number]) => rest.filter(x => x.service == c.service).indexOf(c);
const order = [...LEAD.map(k => cases.find(c => key(c) == k)!), ...[...rest].sort((a, b) => turn(a) - turn(b))];

export const metadata = pageMeta('work', '/work');
export default function Work() {
  return (
    <Page tone="gold">
      <Hero turn={-.24} station={STATIONS.work} next="Clients">
        <div className="flex flex-wrap items-center justify-between gap-6"><p className="mid max-w-[15em]">Transforming creative brands into digital success stories</p><Button asChild variant="ink"><Link href="/investment-estimate-guide">Get estimates</Link></Button></div>
      </Hero>
      <section data-tone="light" aria-label="Case studies" className="border-t-3 border-ink bg-paper px-pad pb-gap">
        <WorkGrid items={order.map(({ service, slug, client, hero, line }) => ({ service, slug, client, hero, line }))} />
      </section>
      <NextStation to={after('work')} />
    </Page>
  );
}
