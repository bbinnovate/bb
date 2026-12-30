import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import WorkGrid from "@/components/site/work-grid";
import { content } from "@/lib/cms";
import { after } from "@/lib/cms/paths";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.work.seo, "/work");
export default async function Work() {
  const { page, cases, services } = await content(),
    t = page.work,
    key = (c: { service: string; slug: string }) => `${c.service}/${c.slug}`;
  // The ones chosen in the CMS lead, then one from each service in turn so the wall stays varied.
  const lead = t.first.flatMap((k) => cases.find((c) => key(c) == k) ?? []),
    rest = cases.filter((c) => !lead.includes(c)),
    turn = (c: (typeof cases)[number]) =>
      rest.filter((x) => x.service == c.service).indexOf(c);
  const order = [...lead, ...[...rest].sort((a, b) => turn(a) - turn(b))];
  return (
    <Page tone="gold">
      <Hero turn={-0.24} station={t.board} next={t.train}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <p className="mid max-w-[15em]">{t.intro.title}</p>
          <Button asChild variant="ink">
            <Link href={t.intro.button.href}>{t.intro.button.label}</Link>
          </Button>
        </div>
      </Hero>
      <section
        data-tone="light"
        aria-label="Case studies"
        className="border-t-3 border-ink bg-paper px-pad pb-gap"
      >
        <WorkGrid
          items={order.map(({ service, slug, client, hero, line }) => ({
            service,
            slug,
            client,
            hero,
            line,
          }))}
          names={Object.fromEntries(services.map((s) => [s.slug, s.name]))}
          all={t.all}
        />
      </section>
      <NextStation to={after("work")} />
    </Page>
  );
}
