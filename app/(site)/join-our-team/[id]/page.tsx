import Link from "next/link";
import { notFound } from "next/navigation";
import ApplyForm from "@/components/site/apply-form";
import Blocks from "@/components/site/blocks";
import { NextStation } from "@/components/site/footer";
import Page from "@/components/site/page";
import Rich from "@/components/site/rich";
import { Button } from "@/components/ui/button";
import { content, live } from "@/lib/cms";
import { plain } from "@/lib/cms/marks";
import { after } from "@/lib/cms/paths";
import { fit, neat } from "@/lib/content";

type P = { params: Promise<{ id: string }> };
export const generateStaticParams = async () =>
  (await live()).jobs.map((j) => ({ id: j._id.slice(5) }));
const find = async (p: P["params"]) => {
  const { id } = await p;
  return (await content()).jobs.find(
    (j) => j._id == `job__${id}` || (j.slug && j.slug == id),
  );
};
export async function generateMetadata({ params }: P) {
  const j = await find(params),
    title = j && plain(j.title);
  return j
    ? {
        title: `${title} | Careers at Bombay Blokes`,
        description: `Apply for ${title} at Bombay Blokes, a digital agency in Mumbai.`,
        alternates: { canonical: `/join-our-team/${j._id.slice(5)}` },
      }
    : {};
}

export default async function JobPage({ params }: P) {
  const j = await find(params);
  if (!j) notFound();
  const { jobs, teams, page } = await content(),
    t = page.jobPage,
    next = jobs[(jobs.indexOf(j) + 1) % jobs.length],
    team = teams.find((c) => c.slug == j.team)?.name,
    title = plain(j.title);
  return (
    <Page tone="dark">
      <section
        data-tone="dark"
        className="bg-ink px-pad pt-[clamp(120px,20vh,210px)] pb-12 text-paper"
      >
        <Link href="/join-our-team" className="text-xl font-bold underline">
          {t.back}
        </Link>
        <h1 className="big mt-5 max-w-[12em] text-gold">{neat(j.title)}</h1>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t-3 border-paper/30 pt-6">
          <p className="lede">
            {team && <>{fit(t.team, { team: plain(team) })} </>}
            {j.immediate && t.immediate}
          </p>
          <Button asChild>
            <a href="#apply">{t.button}</a>
          </Button>
        </div>
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap">
        <Blocks blocks={j.blocks} />
      </section>
      <section
        data-tone="gold"
        id="apply"
        className="grid gap-x-15 gap-y-9 bg-gold px-pad py-gap lg:grid-cols-[1fr_1.25fr]"
      >
        <div>
          <h2 className="big">{t.title}</h2>
          <p className="lede mt-5 max-w-[20em]">
            <Rich>{t.text}</Rich>
          </p>
        </div>
        <ApplyForm
          t={page.forms}
          contact={page.site.contact}
          job={title}
          ads={
            j.team == "performance-marketing" ||
            /performance\s+marketing/i.test(title)
          }
        />
      </section>
      {next == j ? (
        <NextStation to={after("careers")} />
      ) : (
        <NextStation
          name={neat(next.title)}
          href={`/join-our-team/${next._id.slice(5)}`}
        />
      )}
    </Page>
  );
}
