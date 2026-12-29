import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import RouteLine from '@/components/site/route-line';
import { after, STATIONS } from '@/content/stations';
import { pageMeta, size } from '@/lib/content';

export const metadata = pageMeta('aboutus', '/aboutus');
const YEARS = [
  { plate: '2015', title: 'Opera House', text: 'We started with just the two of us in a small office, aiming to make our mark.' },
  { plate: '2018', title: 'Full cricket team', text: 'Enough people for an eleven, and an active client roster of 15.' },
  { plate: '2019', title: 'Bigger office', text: 'We moved to a bigger space. Parle Agro, Ambassador Hotels and Jade Designs came aboard.' },
  { plate: '2022', title: 'Team of 30', text: 'Our biggest office to date, now with UI/UX as a core capability.' },
  { plate: '2023', title: 'BB Studios', text: 'We opened a full-scale production house to meet the demand for high-quality visuals.' },
  { plate: '2025', title: 'JioHotstar', text: 'JioHotstar becomes a client, and we become 40. Hoping to add you as the next big name.' }
];
const FACES = [['char1', 'Team member in a white top, smiling'], ['char2', 'Team member in sunglasses and a white kurta, seated'], ['char3', 'Team member in a cap, sunglasses and a white hoodie'], ['char4', 'Team member in black framing the shot with their hands']] as const;

export default function About() {
  return (
    <Page>
      <Hero turn={.24} station={STATIONS.about} next="Services">
        <p className="mid max-w-[17em]">We build digital stories that people remember</p>
        <p className="lede mt-4 max-w-[34em]">From strategy to storytelling, identity to impact, we craft everything your brand needs to stand out and grow.</p>
      </Hero>
      <section data-tone="dark" className="grid gap-x-5 gap-y-8 bg-ink px-pad py-gap text-paper lg:grid-cols-[1.4fr_1fr_1fr] lg:items-end">
        <h2 className="big max-w-[8em]">In business since 2015</h2>
        <p className="border-t-3 border-gold pt-5"><b className="block text-[clamp(4rem,10vw,9.5rem)] leading-[.8] font-extrabold tight text-gold">150+</b><span className="lede mt-4 block">projects delivered</span></p>
        <p className="border-t-3 border-gold pt-5"><b className="block text-[clamp(4rem,10vw,9.5rem)] leading-[.8] font-extrabold tight text-gold">98%</b><span className="lede mt-4 block">of clients stay with us</span></p>
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap">
        <h2 className="big mb-[clamp(40px,7vh,80px)] max-w-[11em]">Designing the future of brands since Opera House</h2>
        <RouteLine stops={YEARS} />
      </section>
      <ul className="grid grid-cols-2 lg:grid-cols-4" aria-label="Some of the team">
        {FACES.map(([f, alt]) => <li key={f}><Image {...size(`/site/aboutpage-${f}.webp`)} alt={alt} sizes="(max-width:1023px) 50vw, 25vw" className="aspect-[4/5] w-full bg-[#ece8e4] object-cover" /></li>)}
      </ul>
      <div data-tone="dark" className="flex flex-wrap items-center justify-between gap-5 bg-ink px-pad py-7 text-paper"><p className="mid">40 of us, one local away</p><Button asChild><Link href="/teams">Meet the team</Link></Button></div>
      <NextStation to={after('about')} />
    </Page>
  );
}
