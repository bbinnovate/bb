import Link from 'next/link';
import { notFound } from 'next/navigation';
import ApplyForm from '@/components/site/apply-form';
import Blocks from '@/components/site/blocks';
import { NextStation } from '@/components/site/footer';
import Page from '@/components/site/page';
import { Button } from '@/components/ui/button';
import { after } from '@/content/stations';
import { getJob, getJobs } from '@/lib/cms';

type P = { params: Promise<{ id: string }> };
export const revalidate = 300;
export const generateStaticParams = async () => (await getJobs()).jobs.map(j => ({ id: j.id }));
export async function generateMetadata({ params }: P) { const j = await getJob((await params).id); return j ? { title: `${j.title} | Careers at Bombay Blokes`, description: `Apply for ${j.title} at Bombay Blokes, a digital agency in Mumbai.`, alternates: { canonical: `/join-our-team/${j.id}` } } : {} }

export default async function JobPage({ params }: P) {
  const { id } = await params, j = await getJob(id); if (!j) notFound();
  const { jobs, categories } = await getJobs(), next = jobs[(jobs.indexOf(j) + 1) % jobs.length], title = j.title.replace(' - ', ', '), team = categories.find(c => c.slug == j.category)?.name;
  return (
    <Page tone="dark">
      <section data-tone="dark" className="bg-ink px-pad pt-[clamp(120px,20vh,210px)] pb-12 text-paper">
        <Link href="/join-our-team" className="text-xl font-bold underline">All open roles</Link>
        <h1 className="big mt-5 max-w-[12em] text-gold">{title}</h1>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t-3 border-paper/30 pt-6"><p className="lede">{team && `${team} team. `}{j.tag == 'Immediate' ? 'We’re hiring immediately.' : j.tag}</p><Button asChild><a href="#apply">Apply for this role</a></Button></div>
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap"><Blocks blocks={j.description.blocks} /></section>
      <section data-tone="gold" id="apply" className="grid gap-x-15 gap-y-9 bg-gold px-pad py-gap lg:grid-cols-[1fr_1.25fr]">
        <div><h2 className="big">Book your seat</h2><p className="lede mt-5 max-w-[20em]">Prefer email? Write to <a className="font-bold" href="mailto:careers@bombayblokes.com">careers@bombayblokes.com</a> or call <a className="font-bold" href="tel:+917738551454">77385 51454</a>.</p></div>
        <ApplyForm job={j.title} ads={j.category == 'performance-marketing' || /performance\s+marketing/i.test(j.title)} />
      </section>
      {next == j ? <NextStation to={after('careers')} /> : <NextStation name={next.title.replace(' - ', ', ')} href={`/join-our-team/${next.id}`} />}
    </Page>
  );
}
