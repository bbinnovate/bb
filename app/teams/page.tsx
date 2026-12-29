import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import { after, STATIONS } from '@/content/stations';
import { pageMeta, size } from '@/lib/content';

export const metadata = pageMeta('teams', '/teams');
const BTS = [['1', 'Team in matching navy T-shirts in the office'], ['4', 'Festive team photo under red lanterns'], ['2', 'A full office during a team talk'], ['3', 'Part of the team in yellow against a yellow wall']] as const;

export default function Team() {
  return (
    <Page tone="gold">
      <Hero turn={.2} station={STATIONS.team} next="Careers"><p className="mid max-w-[15em]">The squad that turns “what&nbsp;if” into “what’s&nbsp;next”</p></Hero>
      <Image src="/lp/team.webp" width={2200} height={1238} alt="The whole Bombay Blokes team in black and white in the studio" sizes="100vw" className="w-full border-y-3 border-ink" />
      <section data-tone="dark" className="bg-ink px-pad py-gap text-paper">
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1fr]">
          <div className="flex flex-col justify-between gap-8 pb-2"><h2 className="big">Behind the scenes</h2><Button asChild className="self-start"><Link href="/join-our-team">See open roles</Link></Button></div>
          {BTS.map(([n, alt], i) => <Image key={n} {...size(`/site/teams-team-page-img-${n}.webp`)} alt={alt} sizes="(max-width:1023px) 92vw, 33vw" className={`w-full object-cover ${i == 0 ? 'aspect-[4/5] lg:row-span-2 lg:h-full lg:aspect-auto' : i == 1 ? 'aspect-square' : 'aspect-square'}`} />)}
        </div>
      </section>
      <NextStation to={after('team')} />
    </Page>
  );
}
