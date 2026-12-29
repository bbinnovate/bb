import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Ask from '@/components/site/ask';
import { NextStation } from '@/components/site/footer';
import Growth from '@/components/site/growth';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { caseHref, cases, ESTIMATE_FOR, SERVICE_NAME, size } from '@/lib/content';

type P = { params: Promise<{ service: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cases.map(({ service, slug }) => ({ service, slug }));
const find = async (p: P['params']) => { const { service, slug } = await p; return cases.find(c => c.service == service && c.slug == slug) };
export async function generateMetadata({ params }: P) {
  const c = await find(params); if (!c) return {};
  return { title: c.metaTitle, description: c.metaDescription, alternates: { canonical: caseHref(c) }, openGraph: { title: c.metaTitle, description: c.metaDescription, images: [c.hero] } };
}
const LIGHT = { 'website-development': 'day', 'performance-marketing': 'night', 'social-media-marketing': 'dusk', 'seo-services': 'night', 'design-branding': 'day' } as const;

export default async function CasePage({ params }: P) {
  const c = await find(params); if (!c) notFound();
  const next = cases[(cases.indexOf(c) + 1) % cases.length], light = LIGHT[c.service as keyof typeof LIGHT], also = cases.filter(x => x.slug == c.slug && x != c), square = c.gallery.length && size(c.gallery[0]).height < size(c.gallery[0]).width * 1.1;
  return (
    <Page tone={light == 'night' ? 'dark' : light == 'dusk' ? 'gold' : 'light'}>
      <Hero station={{ name: c.client, mr: '', hi: '', light, props: ['bench'] }} next={next.client} turn={cases.indexOf(c) % 2 ? .07 : -.12} image={{ ...size(c.hero), alt: `${c.client} ${SERVICE_NAME[c.service].toLowerCase()} work by Bombay Blokes` }} title={c.title.replace(/\.$/, '')}>
        <p className="mt-4 text-xl font-semibold">{c.client}. <Link href={`/services/${c.service}`}>{SERVICE_NAME[c.service]}</Link></p>
      </Hero>
      <section data-tone="light" className="grid gap-x-15 gap-y-6 border-t-3 border-ink bg-paper px-pad py-gap lg:grid-cols-[1fr_1.6fr]">
        <h2 className="mid">The brief</h2><div className="grid max-w-[36em] gap-5">{c.challenge.map(p => <p key={p} className="lede">{p}</p>)}</div>
      </section>
      <section data-tone="gold" className="bg-gold px-pad py-gap">
        <h2 className="big">How we achieved it</h2>
        <ol className="mt-[clamp(36px,6vh,70px)] grid gap-x-5 gap-y-10 md:grid-cols-2 lg:grid-cols-4">{c.steps.map(s => <li key={s.title} className="border-t-[12px] border-ink pt-5"><h3 className="text-[clamp(1.6rem,2.1vw,2rem)] leading-none font-extrabold condensed">{s.title}</h3><p className="mt-3 max-w-[26em]">{s.text}</p></li>)}</ol>
      </section>
      <section data-tone="dark" className="bg-ink px-pad py-gap text-paper">
        {c.result.map(p => <p key={p} className="max-w-[23em] text-[clamp(1.7rem,3.5vw,3.3rem)] leading-[1.08] font-bold text-pretty condensed">{p}</p>)}
        {c.growth && <><h2 className="lede mt-gap">Growth in a quarter</h2><Growth rows={c.growth} /></>}
      </section>
      {c.gallery.length > 0 && <section data-tone="light" aria-label={`${c.client} creatives`} className={c.gallery.length == 1 ? 'grid justify-center bg-gold py-gap' : 'grid grid-cols-2 lg:grid-cols-4'}>
        {c.gallery.map((g, i) => <Image key={g} {...size(g)} alt={`${c.client} creative ${i + 1}`} sizes={c.gallery.length == 1 ? '80vw' : '(max-width:1023px) 50vw, 25vw'} className={c.gallery.length == 1 ? 'w-[min(80vw,620px)] border-3 border-ink' : `w-full object-cover ${square ? 'aspect-square' : 'aspect-[4/5]'}`} />)}
      </section>}
      {also.length > 0 && <p data-tone="light" className="lede border-t-3 border-ink bg-paper px-pad py-10">We also did {also.map((x, i) => <span key={x.service}>{i > 0 && (i == also.length - 1 ? ' and ' : ', ')}<Link href={caseHref(x)}>{SERVICE_NAME[x.service].replace(/^(Web|Design|Performance|Social)/, m => m.toLowerCase())}</Link></span>)} for {c.client}.</p>}
      <Ask title="Want this for your brand?" est={ESTIMATE_FOR[c.service]} />
      <NextStation name={next.client} href={caseHref(next)} />
    </Page>
  );
}
