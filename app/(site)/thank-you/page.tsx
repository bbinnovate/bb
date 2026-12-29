import Link from 'next/link';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { STATIONS } from '@/content/stations';
import { pageMeta } from '@/lib/content';

export const metadata = { ...pageMeta('thank-you', '/thank-you'), robots: { index: false } };
export default function Thanks() {
  return <Page tone="gold"><Hero short station={STATIONS.thanks} next="Your brand"><p className="mid">You’re officially on our radar</p><p className="lede mt-4 max-w-[32em]">We have your request. Expect to hear from our team within 24 hours. In a hurry? Call <a className="font-bold" href="tel:+919833037816">98330 37816</a> or look through <Link className="font-bold" href="/work">our work</Link>.</p></Hero><NextStation to="work" /></Page>;
}
