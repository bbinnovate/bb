import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import { content } from "@/lib/cms";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.tools.seo, "/tools");
export default async function Tools() {
  const t = (await content()).page.tools;
  return (
    <Page>
      <Hero short station={t.board} next={t.train}>
        <p className="mid max-w-[18em]">{t.intro.title}</p>
      </Hero>
      <section
        data-tone="light"
        aria-label="Tools"
        className="border-t-3 border-ink bg-paper px-pad py-gap"
      >
        <ul>
          {t.tools.map((x, i) => (
            <li key={i} className="border-t-3 border-ink last:border-b-3">
              <a
                href={x.href}
                className="group grid items-center gap-x-10 gap-y-2 py-6 no-underline transition-colors duration-150 hover:bg-gold hover:px-5 lg:grid-cols-[1fr_1fr_2rem]"
              >
                <b className="text-[clamp(1.8rem,3.6vw,3.6rem)] leading-none font-extrabold condensed">
                  {x.name}
                </b>
                <span className="lede">{x.text}</span>
                <i
                  aria-hidden="true"
                  className="hidden h-6 w-7 bg-current [clip-path:polygon(0_40%,66%_40%,42%_14%,56%_0,100%_50%,56%_100%,42%_86%,66%_60%,0_60%)] lg:block"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <NextStation to="contact" />
    </Page>
  );
}
