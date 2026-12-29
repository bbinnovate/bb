import Link from 'next/link';
import { notFound } from 'next/navigation';
import Blocks from '@/components/site/blocks';
import Cover from '@/components/site/cover';
import { NextStation } from '@/components/site/footer';
import Page from '@/components/site/page';
import { getPost, getPosts } from '@/lib/cms';
import { day, topic } from '@/lib/format';

type P = { params: Promise<{ slug: string }> };
export const revalidate = 300;
export const generateStaticParams = async () => (await getPosts()).map(p => ({ slug: p.slug }));
export async function generateMetadata({ params }: P) {
  const p = await getPost((await params).slug); if (!p) return {};
  const description = p.description.blocks.find(b => b.type == 'paragraph' && (b.data.text || '').length > 60)?.data.text?.replace(/<[^>]+>|&nbsp;/g, ' ').slice(0, 155).replace(/\s+\S*$/, '') || p.title;
  return { title: `${p.title} | Bombay Blokes`, description, alternates: { canonical: `/blogs/${p.slug}` }, openGraph: { type: 'article', title: p.title, description, images: [p.imageUrl || '/lp/poster-d.webp'] } };
}

export default async function PostPage({ params }: P) {
  const { slug } = await params, p = await getPost(slug); if (!p) notFound();
  const all = await getPosts(), next = all[(all.findIndex(x => x.slug == p.slug) + 1) % all.length];
  return (
    <Page>
      <article>
        <header data-tone="light" className="bg-paper px-pad pt-[clamp(120px,19vh,200px)] pb-10"><Link href="/blogs" className="text-xl font-bold underline">All posts</Link><h1 className="big mt-5 max-w-[13em]">{p.title}</h1><p className="lede mt-6">{topic(p.category)}, {day(p.scheduledAt.seconds)}</p></header>
        {p.imageUrl && <Cover src={p.imageUrl} width={1600} height={800} priority sizes="100vw" className="max-h-[80vh] w-full border-y-3 border-ink object-cover" />}
        <div data-tone="light" className="grid bg-paper px-pad py-gap lg:grid-cols-[1fr_2.4fr]"><div className="lg:col-start-2"><Blocks blocks={p.description.blocks} /></div></div>
      </article>
      {next.slug == slug ? <NextStation to="contact" /> : <NextStation name={next.title} href={`/blogs/${next.slug}`} />}
    </Page>
  );
}
