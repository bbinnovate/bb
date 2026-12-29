import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import AiAnswer from '@/components/site/ai-answer';
import Ask from '@/components/site/ask';
import CaseCard from '@/components/site/case-card';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import RouteLine from '@/components/site/route-line';
import { STATIONS, type StationId } from '@/content/stations';
import { cases, ESTIMATE_FOR, SERVICE_NAME, services, size } from '@/lib/content';

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => services.map(s => ({ slug: s.slug }));
const find = (slug: string) => services.find(s => s.slug == slug);
export async function generateMetadata({ params }: P) {
  const s = find((await params).slug); if (!s) return {};
  return { title: s.metaTitle, description: s.metaDescription, alternates: { canonical: `/services/${s.slug}` }, openGraph: { title: s.metaTitle, description: s.metaDescription, images: [s.images[0]] } };
}
const ASK: Record<string, string> = { 'website-development': 'Got a site to build?', 'design-branding': 'Got a brand to build?', 'performance-marketing': 'Want ads that pay for themselves?', 'social-media-marketing': 'Ready to be on their feed?', 'seo-services': 'Want to be found first?', 'geo-services': 'Want to be the answer?' };
const DARK = ['performance-marketing', 'geo-services', 'social-media-marketing'];

export default async function ServicePage({ params }: P) {
  const { slug } = await params, s = find(slug); if (!s) notFound();
  const i = services.indexOf(s), next = services[(i + 1) % services.length], work = cases.filter(c => c.service == slug), dark = DARK.includes(slug), est = ESTIMATE_FOR[slug], name = SERVICE_NAME[slug];
  return (
    <Page tone={STATIONS[slug as StationId].light == 'night' ? 'dark' : STATIONS[slug as StationId].light == 'dusk' ? 'gold' : 'light'}>
      <Hero station={STATIONS[slug as StationId]} next={SERVICE_NAME[next.slug]} turn={i % 2 ? .2 : -.16}>
        <div className="grid items-end gap-x-15 gap-y-6 lg:grid-cols-[1.35fr_1fr]">
          <p className="mid max-w-[13em]">{s.headline}</p>
          <div><p className="lede">{s.intro}</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild variant="ink"><Link href={est ? `${est}#audit` : '/contactus'}>{est ? 'Get a free audit' : 'Start a project'}</Link></Button>{est && <Button asChild variant="outline"><Link href={est}>Estimate the cost</Link></Button>}</div></div>
        </div>
      </Hero>
      {slug == 'geo-services' ? <AiAnswer className="min-h-[60vh] border-y-3 border-ink lg:px-[22%]" /> : slug != 'seo-services' && s.images.every(i => size(i).width > 720 || !work.length) && <section aria-label={`${name} samples`} className="grid grid-cols-2 border-y-3 border-ink lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
        {s.images.map((src, k) => <Image key={src} {...size(src)} alt="" sizes="(max-width:1023px) 50vw, 25vw" className={`aspect-[4/3] w-full object-cover ${s.images.length % 2 && k == s.images.length - 1 ? 'max-lg:col-span-2 max-lg:aspect-video' : ''}`} />)}
      </section>}
      <section data-tone={dark ? 'dark' : 'light'} className={`border-t-3 border-ink px-pad py-gap ${dark ? 'bg-ink text-paper' : 'bg-paper'}`}>
        <div className="mb-[clamp(56px,9vh,110px)] grid gap-x-15 gap-y-6 lg:grid-cols-[1.35fr_1fr]"><h2 className="big">{s.statement.title}</h2><p className="lede lg:pt-2">{s.statement.text}</p></div>
        <RouteLine stops={s.stops} dark={dark} />
      </section>
      {work.length > 0 && <section data-tone="gold" className="bg-gold px-pad py-gap">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-6"><h2 className="big max-w-[9em]">{name} we’ve done</h2><Button asChild variant="onGold"><Link href={`/work?service=${slug}`}>See all work</Link></Button></div>
        <div className="grid gap-5 md:grid-cols-2">{work.map(c => <CaseCard key={c.slug} c={c} />)}</div>
      </section>}
      <Ask title={ASK[slug]} est={est} />
      <NextStation name={SERVICE_NAME[next.slug]} href={`/services/${next.slug}`} />
    </Page>
  );
}
