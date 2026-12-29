import Culture from '@/components/site/culture';
import Departures from '@/components/site/departures';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { after, STATIONS } from '@/content/stations';
import { getJobs } from '@/lib/cms';
import { pageMeta } from '@/lib/content';

export const metadata = pageMeta('join-our-team', '/join-our-team');
export const revalidate = 300;
export default async function Careers() {
  const { jobs, categories } = await getJobs(), teams = categories.filter(c => jobs.some(j => j.category == c.slug));
  return (
    <Page tone="dark">
      <Hero station={STATIONS.careers} next="Cost estimator" turn={-.2}><p className="mid max-w-[14em]">Ride the Mumbai spirit, grab opportunities and grow with us</p></Hero>
      <section data-tone="dark" className="bg-ink px-pad py-gap text-paper">
        <h2 className="big mb-9">Now boarding</h2>
        {jobs.length ? <Departures teams={teams} rows={jobs.map(j => ({ id: j.id, title: j.title.replace(' - ', ', '), category: j.category, team: categories.find(c => c.slug == j.category)?.name || 'Other', when: j.tag }))} />
          : <p className="lede">No open roles today. Send your CV to <a href="mailto:careers@bombayblokes.com">careers@bombayblokes.com</a> and we’ll write when one opens.</p>}
      </section>
      <Culture />
      <NextStation to={after('careers')} />
    </Page>
  );
}
