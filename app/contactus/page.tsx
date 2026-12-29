import Link from 'next/link';
import ContactForm from '@/components/site/contact-form';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { STATIONS } from '@/content/stations';
import { pageMeta } from '@/lib/content';

export const metadata = pageMeta('contactus', '/contactus');
const MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Bombay Blokes, Madhu Estate, Pandurang Budhkar Marg, Lower Parel, Mumbai 400013');
const WAYS = [['Write', 'hello@bombayblokes.com', 'mailto:hello@bombayblokes.com'], ['Call', '98330 37816', 'tel:+919833037816']] as const;

export default function Contact() {
  return (
    <Page>
      <Hero short station={STATIONS.contact} next="Your brand"><p className="mid max-w-[16em]">Ready to make it happen?</p></Hero>
      <section data-tone="gold" className="grid gap-x-15 gap-y-14 border-t-3 border-ink bg-gold px-pad py-[clamp(44px,9vh,110px)] lg:grid-cols-[1.25fr_1fr]">
        <div><h2 className="mid mb-7">Tell us what you need</h2><ContactForm /></div>
        <dl className="grid content-start gap-8 lg:border-l-3 lg:border-ink lg:pl-15">
          {WAYS.map(([k, v, h]) => <div key={k}><dt className="font-semibold">{k}</dt><dd><a href={h} className="small-h break-words no-underline hover:underline">{v}</a></dd></div>)}
          <div><dt className="font-semibold">Visit</dt><dd><address className="lede not-italic">21 B, Madhu Estate, 1st floor, Pandurang Budhkar Marg, next to IKEA Worli City Store, Lower Parel, Mumbai 400013</address><a href={MAP} className="mt-3 inline-block py-1 text-xl font-bold underline">Get directions</a></dd></div>
          <div><dt className="font-semibold">Already agreed on a project?</dt><dd><Link href="/client-registration" className="inline-block py-1 text-xl font-bold underline">Register as a client</Link></dd></div>
        </dl>
      </section>
      <NextStation to="about" />
    </Page>
  );
}
