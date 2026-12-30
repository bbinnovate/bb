import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import RouteLine from "@/components/site/route-line";
import { content } from "@/lib/cms";
import { after } from "@/lib/cms/paths";
import { pageMeta, size } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.about.seo, "/aboutus");
export default async function About() {
  const t = (await content()).page.about;
  return (
    <Page>
      <Hero turn={0.24} station={t.board} next={t.train}>
        <p className="mid max-w-[17em]">{t.intro.title}</p>
        <p className="lede mt-4 max-w-[34em]">{t.intro.text}</p>
      </Hero>
      <section
        data-tone="dark"
        className="grid gap-x-5 gap-y-8 bg-ink px-pad py-gap text-paper lg:grid-cols-[1.4fr_1fr_1fr] lg:items-end"
      >
        <h2 className="big max-w-[8em]">{t.numbers.title}</h2>
        {t.numbers.items.map((n, i) => (
          <p key={i} className="border-t-3 border-gold pt-5">
            <b className="block text-[clamp(4rem,10vw,9.5rem)] leading-[.8] font-extrabold tight text-gold">
              {n.number}
            </b>
            <span className="lede mt-4 block">{n.text}</span>
          </p>
        ))}
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap">
        <h2 className="big mb-[clamp(40px,7vh,80px)] max-w-[11em]">
          {t.history.title}
        </h2>
        <RouteLine stops={t.history.stops} />
      </section>
      <ul
        className="grid grid-cols-2 lg:grid-cols-4"
        aria-label="Some of the team"
      >
        {t.faces.map((f, i) => (
          <li key={i}>
            <Image
              {...size(f)}
              sizes="(max-width:1023px) 50vw, 25vw"
              className="aspect-[4/5] w-full bg-[#ece8e4] object-cover"
            />
          </li>
        ))}
      </ul>
      <div
        data-tone="dark"
        className="flex flex-wrap items-center justify-between gap-5 bg-ink px-pad py-7 text-paper"
      >
        <p className="mid">{t.teamBar.text}</p>
        <Button asChild>
          <Link href={t.teamBar.button.href}>{t.teamBar.button.label}</Link>
        </Button>
      </div>
      <NextStation to={after("about")} />
    </Page>
  );
}
