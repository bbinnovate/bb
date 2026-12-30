import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import AiAnswer from "@/components/site/ai-answer";
import Ask from "@/components/site/ask";
import CaseCard from "@/components/site/case-card";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import RouteLine from "@/components/site/route-line";
import { content, live } from "@/lib/cms";
import { plain, quiet } from "@/lib/cms/marks";
import { fit, pageMeta, size, wide } from "@/lib/content";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () =>
  (await live()).services.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: P) {
  const { slug } = await params,
    s = (await content()).services.find((s) => s.slug == slug);
  return s ? pageMeta(s.seo, `/services/${slug}`) : {};
}

export default async function ServicePage({ params }: P) {
  const { slug } = await params,
    { page, services, cases } = await content(),
    s = services.find((s) => s.slug == slug);
  if (!s) notFound();
  const i = services.indexOf(s),
    next = services[(i + 1) % services.length],
    work = cases.filter((c) => c.service == slug),
    { dark, estimate: est, name } = s,
    t = page.servicePage,
    light = s.board.light;
  return (
    <Page tone={light == "night" ? "dark" : light == "dusk" ? "gold" : "light"}>
      <Hero station={s.board} next={next.name} turn={i % 2 ? 0.2 : -0.16}>
        <div className="grid items-end gap-x-15 gap-y-6 lg:grid-cols-[1.35fr_1fr]">
          <p className="mid max-w-[13em]">{s.headline}</p>
          <div>
            <p className="lede">{s.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="ink">
                <Link href={est ? `${est}#audit` : "/contactus"}>
                  {est ? t.buttons.audit : t.buttons.start}
                </Link>
              </Button>
              {est && (
                <Button asChild variant="outline">
                  <Link href={est}>{t.buttons.estimate}</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </Hero>
      {slug == "geo-services" ? (
        <AiAnswer
          t={t.aiAnswer}
          className="min-h-[60vh] border-y-3 border-ink lg:px-[22%]"
        />
      ) : (
        slug != "seo-services" &&
        s.images.length > 0 &&
        s.images.every((i) => wide(i) > 720 || !work.length) && (
          <section
            aria-label={`${plain(name)} samples`}
            className="grid grid-cols-2 border-y-3 border-ink lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none"
          >
            {s.images.map((m, k) => (
              <Image
                key={k}
                {...quiet(size(m))}
                sizes="(max-width:1023px) 50vw, 25vw"
                className={`aspect-[4/3] w-full object-cover ${s.images.length % 2 && k == s.images.length - 1 ? "max-lg:col-span-2 max-lg:aspect-video" : ""}`}
              />
            ))}
          </section>
        )
      )}
      <section
        data-tone={dark ? "dark" : "light"}
        className={`border-t-3 border-ink px-pad py-gap ${dark ? "bg-ink text-paper" : "bg-paper"}`}
      >
        <div className="mb-[clamp(56px,9vh,110px)] grid gap-x-15 gap-y-6 lg:grid-cols-[1.35fr_1fr]">
          <h2 className="big">{s.statement.title}</h2>
          <p className="lede lg:pt-2">{s.statement.text}</p>
        </div>
        <RouteLine stops={s.stops} dark={dark} />
      </section>
      {work.length > 0 && (
        <section data-tone="gold" className="bg-gold px-pad py-gap">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
            <h2 className="big max-w-[9em]">
              {fit(t.work.title, { service: plain(name) })}
            </h2>
            <Button asChild variant="onGold">
              <Link href={`/work?service=${slug}`}>{t.work.button}</Link>
            </Button>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {work.map((c) => (
              <CaseCard key={c._id} c={c} service={name} />
            ))}
          </div>
        </section>
      )}
      <Ask title={s.ask} est={est} />
      <NextStation name={next.name} href={`/services/${next.slug}`} />
    </Page>
  );
}
