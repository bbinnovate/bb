import Image from 'next/image';
import Link from 'next/link';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { after, STATIONS } from '@/content/stations';
import list from '@/content/clients.json';
import { caseHref, cases, pageMeta, SERVICE_NAME, size } from '@/lib/content';

export const metadata = pageMeta('clients', '/clients');
const LOGOS: [number, string][] = [[11, 'Parle Agro'], [8, 'Jack & Jones'], [16, 'Vero Moda'], [14, 'Brooks'], [2, 'Beco'], [22, 'Aurobindo Realty'], [12, 'Mason Home'], [3, 'Colorbox'], [1, 'Soezi'], [10, 'Sky'], [9, 'Dancing Leaf'], [4, 'My Suit Tailor'], [15, 'VPadel'], [20, 'India Grooming Club'], [7, 'Foundtech International'], [5, 'Learnathon'], [21, 'Stac'], [23, 'Seventh Sense'], [13, 'Eritaaj'], [17, 'Artistically Wired Gift Studio'], [19, 'Blending Vibes Co.'], [24, 'Mara Mma'], [18, 'Letter N with a leaf']];
const POSTER: Record<string, string> = { Antar: 'antar', 'Earth By Blancora': 'blancora', 'Cadini Italy': 'cadini', 'Carron Clothing': 'carron', 'Divine Solitaire': 'divine', 'Manba Finance': 'manba', 'M. B. Mehta & Co.': 'mbmehta', Obuka: 'obuka', 'RicRac Kids': 'ricrac', 'SCS Sports': 'scs' };

// One row per client we have a case for, biggest relationships first.
const DONE = [...new Set(cases.map(c => c.client))].map(name => ({ name, work: cases.filter(c => c.client == name) })).sort((a, b) => b.work.length - a.work.length);
const NAMED = ['JioHotstar', 'Supersox', 'Mr Blox'];

export default function Clients() {
  return (
    <Page>
      <Hero turn={-.14} station={STATIONS.clients} next="Team"><p className="mid max-w-[17em]">Take a look at the brands we’ve transformed. Your name could be next</p></Hero>
      <section data-tone="dark" aria-label="Client logos" className="bg-ink px-pad py-gap">
        <ul className="grid grid-cols-3 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-6">
          {NAMED.map(n => <li key={n} className="flex h-20 items-center justify-center text-center text-[clamp(1.25rem,2vw,1.9rem)] leading-none font-extrabold text-paper condensed md:h-26">{n}</li>)}
          {LOGOS.map(([n, name]) => <li key={n} className="flex h-20 items-center justify-center md:h-26"><Image {...size(`/site/logo-${n}.webp`)} alt={name} sizes="200px" className="max-h-full w-auto max-w-full object-contain mix-blend-screen" /></li>)}
          <li className="flex h-20 items-center justify-center md:h-26"><span className="text-center text-xl leading-none font-extrabold text-gold">You, next?</span></li>
        </ul>
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap">
        <h2 className="big mb-9">What we did for them</h2>
        <ul className="border-b-3 border-ink">
          {DONE.map(d => (
            <li key={d.name} className="grid gap-x-10 gap-y-3 border-t-3 border-ink py-6 lg:grid-cols-[1fr_1.7fr]">
              <h3 className="small-h">{d.name}</h3>
              <ul className="grid gap-1">{d.work.map(c => <li key={c.service}><Link href={caseHref(c)} className="group flex flex-wrap items-baseline justify-between gap-x-8 py-1.5 no-underline"><span className="text-xl leading-snug font-semibold group-hover:underline">{c.line}</span><span className="condensed">{SERVICE_NAME[c.service]}</span></Link></li>)}</ul>
            </li>
          ))}
        </ul>
      </section>
      <section data-tone="light" className="bg-paper">
        <h2 className="big px-pad pb-10">Wall of fame</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-5">
          {list.map(c => <li key={c.name} className="flex flex-col"><Image src={`/lp/p-${POSTER[c.name]}.webp`} width={600} height={750} alt="" sizes="(max-width:1023px) 50vw, 20vw" className="aspect-[4/5] w-full object-cover" /><h3 className="px-4 pt-4 pb-9 text-2xl leading-none font-extrabold condensed">{c.name}</h3></li>)}
        </ul>
      </section>
      <NextStation to={after('clients')} />
    </Page>
  );
}
