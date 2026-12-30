import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import ServiceMap from "@/components/site/service-map";
import { content } from "@/lib/cms";
import { beside, plain, quiet } from "@/lib/cms/marks";
import { after } from "@/lib/cms/paths";
import { pageMeta, size } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.services.seo, "/services");
export default async function Services() {
  const { page, services } = await content(),
    t = page.services;
  return (
    <Page>
      <Hero station={t.board} next={t.train}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <p className="mid max-w-[15em]">{t.intro.title}</p>
          <Button asChild>
            <Link href={t.intro.button.href}>{t.intro.button.label}</Link>
          </Button>
        </div>
      </Hero>
      <section
        data-tone="light"
        aria-label="Services"
        className="border-t-3 border-ink bg-paper"
      >
        <ServiceMap
          button={t.buttonStart}
          ai={page.servicePage.aiAnswer}
          items={services.map((s) => ({
            href: `/services/${s.slug}`,
            name: s.name,
            inSentence: s.inSentence,
            text: s.intro,
            at: beside(s.name, "stops"),
            tags: s.stops
              .map((x) => plain(x.title))
              .slice(0, 3)
              .join(", "),
            images: s.listImages.slice(0, 2).map((i) => quiet(size(i))),
          }))}
        />
      </section>
      <section
        data-tone="dark"
        className="grid bg-ink text-paper md:grid-cols-2"
      >
        {t.house.map((h, i) => (
          <article key={i} className="flex flex-col">
            <Image
              {...size(h.image)}
              sizes="(max-width:767px) 100vw, 50vw"
              className="aspect-square w-full object-cover md:aspect-[4/3]"
            />
            <div className="flex grow flex-col items-start gap-4 px-pad py-10">
              <h2 className="mid">{h.name}</h2>
              <p className="lede max-w-[24em]">{h.text}</p>
              <p className="font-bold condensed">{h.did}</p>
              <Button asChild className="mt-auto">
                <a href={h.button.href}>{h.button.label}</a>
              </Button>
            </div>
          </article>
        ))}
      </section>
      <NextStation to={after("services")} />
    </Page>
  );
}
