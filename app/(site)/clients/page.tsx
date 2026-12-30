import Image from "next/image";
import Link from "next/link";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import { content } from "@/lib/cms";
import { plain, quiet } from "@/lib/cms/marks";
import { after } from "@/lib/cms/paths";
import { caseHref, pageMeta, serviceOf, size } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.clients.seo, "/clients");
export default async function Clients() {
  const { page, cases, services } = await content(),
    t = page.clients;
  // One row per client we have a case for, biggest relationships first.
  const done = [...new Set(cases.map((c) => plain(c.client)))]
    .map((name) => cases.filter((c) => plain(c.client) == name))
    .sort((a, b) => b.length - a.length);
  return (
    <Page>
      <Hero turn={-0.14} station={t.board} next={t.train}>
        <p className="mid max-w-[17em]">{t.intro.title}</p>
      </Hero>
      <section
        data-tone="dark"
        aria-label="Client logos"
        className="bg-ink px-pad py-gap"
      >
        <ul className="grid grid-cols-3 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-6">
          {t.logos.names.map((n, i) => (
            <li
              key={i}
              className="flex h-20 items-center justify-center text-center text-[clamp(1.25rem,2vw,1.9rem)] leading-none font-extrabold text-paper condensed md:h-26"
            >
              {n}
            </li>
          ))}
          {t.logos.images.map((l, i) => (
            <li
              key={i}
              className="flex h-20 items-center justify-center md:h-26"
            >
              <Image
                {...size(l)}
                sizes="200px"
                className="max-h-full w-auto max-w-full object-contain mix-blend-screen"
              />
            </li>
          ))}
          <li className="flex h-20 items-center justify-center md:h-26">
            <span className="text-center text-xl leading-none font-extrabold text-gold">
              {t.logos.last}
            </span>
          </li>
        </ul>
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap">
        <h2 className="big mb-9">{t.done.title}</h2>
        <ul className="border-b-3 border-ink">
          {done.map((work) => (
            <li
              key={work[0]._id}
              className="grid gap-x-10 gap-y-3 border-t-3 border-ink py-6 lg:grid-cols-[1fr_1.7fr]"
            >
              <h3 className="small-h">{work[0].client}</h3>
              <ul className="grid gap-1">
                {work.map((c) => (
                  <li key={c._id}>
                    <Link
                      href={caseHref(c)}
                      className="group flex flex-wrap items-baseline justify-between gap-x-8 py-1.5 no-underline"
                    >
                      <span className="text-xl leading-snug font-semibold group-hover:underline">
                        {c.line}
                      </span>
                      <span className="condensed">
                        {serviceOf(services, c.service).name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
      <section data-tone="light" className="bg-paper">
        <h2 className="big px-pad pb-10">{t.fame.title}</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-5">
          {t.fame.posters.map((p, i) => (
            <li key={i} className="flex flex-col">
              <Image
                {...quiet(size(p.image))}
                sizes="(max-width:1023px) 50vw, 20vw"
                className="aspect-[4/5] w-full object-cover"
              />
              <h3 className="px-4 pt-4 pb-9 text-2xl leading-none font-extrabold condensed">
                {p.name}
              </h3>
            </li>
          ))}
        </ul>
      </section>
      <NextStation to={after("clients")} />
    </Page>
  );
}
