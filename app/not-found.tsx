import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { STATIONS } from '@/content/stations';

export const metadata = { title: 'Page not found | Bombay Blokes' };
export default function NotFound() {
  return <Page tone="dark"><Hero station={STATIONS.lost} next="Not this one"><div className="flex flex-wrap items-center justify-between gap-6"><div><p className="mid">No train stops here</p><p className="lede mt-3 max-w-[30em]">The page has moved or never existed. Head home, or pick a stop from the menu.</p></div><Button asChild variant="ink"><Link href="/">Go to the homepage</Link></Button></div></Hero></Page>;
}
