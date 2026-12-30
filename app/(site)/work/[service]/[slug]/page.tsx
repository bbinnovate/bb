import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Ask from "@/components/site/ask";
import { NextStation } from "@/components/site/footer";
import Growth from "@/components/site/growth";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import { content, live } from "@/lib/cms";
import { plain } from "@/lib/cms/marks";
import { caseHref, fit, pageMeta, serviceOf, size } from "@/lib/content";

type P = { params: Promise<{ service: string; slug: string }> };
export const generateStaticParams = async () =>
  (await live()).cases.map(({ service, slug }) => ({ service, slug }));
const find = async (p: P["params"]) => {
  const { service, slug } = await p;
  return (await content()).cases.find(
    (c) => c.service == service && c.slug == slug,
  );
};
export async function generateMetadata({ params }: P) {
  const c = await find(params);
  return c ? pageMeta(c.seo, caseHref(c)) : {};
}

export default async function CasePage({ params }: P) {
  const c = await find(params);
  if (!c) notFound();
  const { page, cases, services } = await content(),
    t = page.casePage,
    at = cases.indexOf(c),
    next = cases[(at + 1) % cases.length],
    also = cases.filter((x) => x.slug == c.slug && x != c),
    square =
      c.gallery.length > 0 &&
      size(c.gallery[0]).height < size(c.gallery[0]).width * 1.1;
  const service = serviceOf(services, c.service),
    [before, after = ""] = fit(t.also, { client: plain(c.client) }).split(
      "{services}",
    );
  return (
    <Page
      tone={c.light == "night" ? "dark" : c.light == "dusk" ? "gold" : "light"}
    >
      <Hero
        station={{
          name: c.client,
          mr: "",
          hi: "",
          light: c.light,
          props: ["bench"],
        }}
        next={next.client}
        turn={at % 2 ? 0.07 : -0.12}
        image={size(c.hero)}
        title={c.title}
      >
        <p className="mt-4 text-xl font-semibold">
          {c.client}.{" "}
          <Link href={`/services/${c.service}`}>{service.name}</Link>
        </p>
      </Hero>
      <section
        data-tone="light"
        className="grid gap-x-15 gap-y-6 border-t-3 border-ink bg-paper px-pad py-gap lg:grid-cols-[1fr_1.6fr]"
      >
        <h2 className="mid">{t.brief}</h2>
        <div className="grid max-w-[36em] gap-5">
          {c.challenge.map((p, i) => (
            <p key={i} className="lede">
              {p}
            </p>
          ))}
        </div>
      </section>
      <section data-tone="gold" className="bg-gold px-pad py-gap">
        <h2 className="big">{t.how}</h2>
        <ol className="mt-[clamp(36px,6vh,70px)] grid gap-x-5 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {c.steps.map((s, i) => (
            <li key={i} className="border-t-[12px] border-ink pt-5">
              <h3 className="text-[clamp(1.6rem,2.1vw,2rem)] leading-none font-extrabold condensed">
                {s.title}
              </h3>
              <p className="mt-3 max-w-[26em]">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section data-tone="dark" className="bg-ink px-pad py-gap text-paper">
        {c.result.map((p, i) => (
          <p
            key={i}
            className="max-w-[23em] text-[clamp(1.7rem,3.5vw,3.3rem)] leading-[1.08] font-bold text-pretty condensed"
          >
            {p}
          </p>
        ))}
        {c.growth.length > 0 && (
          <>
            <h2 className="lede mt-gap">{t.growth}</h2>
            <Growth rows={c.growth} />
          </>
        )}
      </section>
      {c.gallery.length > 0 && (
        <section
          data-tone="light"
          aria-label={`${plain(c.client)} creatives`}
          className={
            c.gallery.length == 1
              ? "grid justify-center bg-gold py-gap"
              : "grid grid-cols-2 lg:grid-cols-4"
          }
        >
          {c.gallery.map((g, i) => (
            <Image
              key={i}
              {...size(g)}
              sizes={
                c.gallery.length == 1 ? "80vw" : "(max-width:1023px) 50vw, 25vw"
              }
              className={
                c.gallery.length == 1
                  ? "w-[min(80vw,620px)] border-3 border-ink"
                  : `w-full object-cover ${square ? "aspect-square" : "aspect-[4/5]"}`
              }
            />
          ))}
        </section>
      )}
      {also.length > 0 && (
        <p
          data-tone="light"
          className="lede border-t-3 border-ink bg-paper px-pad py-10"
        >
          {before}
          {also.map((x, i) => (
            <span key={x._id}>
              {i > 0 && (i == also.length - 1 ? " and " : ", ")}
              <Link href={caseHref(x)}>
                {serviceOf(services, x.service).inSentence}
              </Link>
            </span>
          ))}
          {after}
        </p>
      )}
      <Ask
        title={t.ask}
        est={service && services.find((s) => s.slug == c.service)?.estimate}
      />
      <NextStation name={next.client} href={caseHref(next)} />
    </Page>
  );
}
