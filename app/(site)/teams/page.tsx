import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import { content } from "@/lib/cms";
import { after } from "@/lib/cms/paths";
import { pageMeta, size } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.team.seo, "/teams");
export default async function Team() {
  const t = (await content()).page.team;
  return (
    <Page tone="gold">
      <Hero turn={0.2} station={t.board} next={t.train}>
        <p className="mid max-w-[15em]">{t.intro.title}</p>
      </Hero>
      <Image
        {...size(t.photo)}
        sizes="100vw"
        className="w-full border-y-3 border-ink"
      />
      <section data-tone="dark" className="bg-ink px-pad py-gap text-paper">
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1fr]">
          <div className="flex flex-col justify-between gap-8 pb-2">
            <h2 className="big">{t.scenes.title}</h2>
            <Button asChild className="self-start">
              <Link href={t.scenes.button.href}>{t.scenes.button.label}</Link>
            </Button>
          </div>
          {t.scenes.images.map((m, i) => (
            <Image
              key={i}
              {...size(m)}
              sizes="(max-width:1023px) 92vw, 33vw"
              className={`w-full object-cover ${i == 0 ? "aspect-[4/5] lg:row-span-2 lg:h-full lg:aspect-auto" : "aspect-square"}`}
            />
          ))}
        </div>
      </section>
      <NextStation to={after("team")} />
    </Page>
  );
}
