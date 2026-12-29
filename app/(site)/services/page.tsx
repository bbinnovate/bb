import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import ServiceMap from '@/components/site/service-map';
import { after, STATIONS } from '@/content/stations';
import { pageMeta, SERVICE_NAME, services, size } from '@/lib/content';

export const metadata = pageMeta('services', '/services');
const PICS: Record<string, string[]> = { 'website-development': ['webdev-supersoxnew', 'webdev-blancoranew'], 'design-branding': ['branding-padel-park2', 'branding-bombay-artisan-co2'], 'performance-marketing': ['pm-dancingleaf1', 'pm-scs1'], 'social-media-marketing': ['sm-ricrac2', 'sm-damania'], 'seo-services': ['seo-cs-manbaaa', 'seo-cs-scs1'], 'geo-services': [] };
const HOUSE = [
  { name: 'BB Studios', text: 'Our in-house production arm, where we create campaign-ready photos and videos that bring your brand’s story to life.', tags: 'Shoot, lighting, VFX, motion graphics', href: 'https://bbstudios.bombayblokes.com', cta: 'Visit BB Studios', img: '/site/servicespage-bb-studios.webp', alt: 'Model in a grey gown on a marble staircase' },
  { name: 'Bomb.AI', text: 'We use artificial intelligence to generate unique, compelling visuals at scale, moving at the speed of culture.', tags: 'Generative media, AI motion, prompt engineering', href: 'https://bbstudios.bombayblokes.com/bomb.ai', cta: 'Open Bomb.AI', img: '/site/servicespage-bomb-ai.webp', alt: 'White running shoes frozen inside a block of ice' }
];

export default function Services() {
  return (
    <Page>
      <Hero station={STATIONS.services} next="Our work">
        <div className="flex flex-wrap items-center justify-between gap-6"><p className="mid max-w-[15em]">Empowering creative brands to thrive in the digital world</p><Button asChild><Link href="/investment-estimate-guide">Get estimates</Link></Button></div>
      </Hero>
      <section data-tone="light" aria-label="Services" className="border-t-3 border-ink bg-paper">
        <ServiceMap items={services.map(s => ({ href: `/services/${s.slug}`, name: SERVICE_NAME[s.slug], text: s.intro, tags: s.stops.map(x => x.title).slice(0, 3).join(', '), images: PICS[s.slug].map(f => size(`/site/${f}.webp`)) }))} />
      </section>
      <section data-tone="dark" className="grid bg-ink text-paper md:grid-cols-2">
        {HOUSE.map(h => (
          <article key={h.name} className="flex flex-col">
            <Image {...size(h.img)} alt={h.alt} sizes="(max-width:767px) 100vw, 50vw" className="aspect-square w-full object-cover md:aspect-[4/3]" />
            <div className="flex grow flex-col items-start gap-4 px-pad py-10"><h2 className="mid">{h.name}</h2><p className="lede max-w-[24em]">{h.text}</p><p className="font-bold condensed">{h.tags}</p><Button asChild className="mt-auto"><a href={h.href}>{h.cta}</a></Button></div>
          </article>
        ))}
      </section>
      <NextStation to={after('services')} />
    </Page>
  );
}
