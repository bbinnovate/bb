import Culture from "@/components/site/culture";
import Departures from "@/components/site/departures";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import Rich from "@/components/site/rich";
import { content } from "@/lib/cms";
import { after } from "@/lib/cms/paths";
import { neat, pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.careers.seo, "/join-our-team");
export default async function Careers() {
  const {
      jobs,
      teams: all,
      page: { careers: t },
    } = await content(),
    teams = all.filter((c) => jobs.some((j) => j.team == c.slug));
  return (
    <Page tone="dark">
      <Hero station={t.board} next={t.train} turn={-0.2}>
        <p className="mid max-w-[14em]">{t.intro.title}</p>
      </Hero>
      <section data-tone="dark" className="bg-ink px-pad py-gap text-paper">
        <h2 className="big mb-9">{t.roles.title}</h2>
        {jobs.length ? (
          <Departures
            t={t.roles}
            teams={teams}
            rows={jobs.map((j) => ({
              id: j._id.slice(5),
              title: neat(j.title),
              category: j.team,
              team:
                all.find((c) => c.slug == j.team)?.name || t.roles.otherTeam,
              when: j.immediate ? t.roles.immediate : "",
            }))}
          />
        ) : (
          <p className="lede">
            <Rich linkClass="">{t.roles.none}</Rich>
          </p>
        )}
      </section>
      <Culture t={t.culture} />
      <NextStation to={after("careers")} />
    </Page>
  );
}
