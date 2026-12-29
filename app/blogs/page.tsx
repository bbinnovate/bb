import Image from 'next/image';
import Link from 'next/link';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { STATIONS } from '@/content/stations';
import { getPosts, type Post } from '@/lib/cms';
import { pageMeta } from '@/lib/content';
import { day, topic } from '@/lib/format';

export const metadata = pageMeta('blogs', '/blogs');
export const revalidate = 300;
const Line = ({ p }: { p: Post }) => <span className="mt-3 block font-semibold">{topic(p.category)}, {day(p.scheduledAt.seconds)}</span>;

export default async function Blogs() {
  const posts = await getPosts(), fresh = posts[0] && Date.now() / 1000 - posts[0].scheduledAt.seconds < 200 * 86400; // a recent post leads; if there is none, the one that doesn’t date does
  const first = (!fresh && posts.find(p => p.slug == 'the-untold-story-of-bombay')) || posts[0], rest = posts.filter(p => p != first);
  return (
    <Page>
      <Hero short station={STATIONS.blogs} next="Cost estimator"><p className="mid max-w-[16em]">Something to read on the way</p></Hero>
      <section data-tone="light" aria-label="Posts" className="border-t-3 border-ink bg-paper px-pad py-gap">
        {first && <Link href={`/blogs/${first.slug}`} className="group mb-gap grid items-end gap-x-10 gap-y-6 no-underline lg:grid-cols-[1.5fr_1fr]"><Image src={first.imageUrl} width={1600} height={900} priority alt="" sizes="(max-width:1023px) 92vw, 56vw" className="aspect-video w-full border-3 border-ink object-cover" /><span><b className="mid block group-hover:underline">{first.title}</b><Line p={first} /></span></Link>}
        <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(p => <li key={p.slug}><Link href={`/blogs/${p.slug}`} className="group block no-underline"><Image src={p.imageUrl} width={800} height={500} alt="" sizes="(max-width:639px) 92vw, 31vw" className="aspect-[8/5] w-full border-3 border-ink object-cover" /><b className="small-h mt-4 block text-balance group-hover:underline">{p.title}</b><Line p={p} /></Link></li>)}
        </ul>
      </section>
      <NextStation to="estimate" />
    </Page>
  );
}
