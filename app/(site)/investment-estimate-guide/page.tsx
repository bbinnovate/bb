import Link from "next/link";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import Rich from "@/components/site/rich";
import { content } from "@/lib/cms";
import { after } from "@/lib/cms/paths";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.estimate.seo, "/investment-estimate-guide");
export default async function Guide() {
  const t = (await content()).page.estimate;
  return (
    <Page>
      <Hero short station={t.board} next={t.train}>
        <p className="mid max-w-[15em]">{t.intro.title}</p>
      </Hero>
      <section
        data-tone="gold"
        className="border-t-3 border-ink bg-gold px-pad py-gap"
      >
        <h2 className="big mb-9">{t.tickets.title}</h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {t.tickets.items.map((x, i) => (
            <li key={i}>
              <Link
                href={x.href}
                className="ticket group flex h-full min-h-65 flex-col justify-between bg-paper px-7 pt-9 pb-8 no-underline transition-colors duration-150 hover:bg-ink hover:text-paper"
              >
                <b className="big text-[clamp(2.4rem,4.6vw,4.6rem)]">
                  {x.name}
                </b>
                <span className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t-3 border-dashed border-current pt-5">
                  <span className="max-w-[18em] text-xl leading-snug">
                    {x.text}
                  </span>
                  <span className="text-xl font-bold underline decoration-2 underline-offset-4">
                    {t.tickets.button}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="lede mt-10 max-w-[36em]">
          <Rich>{t.tickets.soon}</Rich>
        </p>
      </section>
      <NextStation to={after("estimate")} />
    </Page>
  );
}
