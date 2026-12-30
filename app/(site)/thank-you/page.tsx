import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import Rich from "@/components/site/rich";
import { content } from "@/lib/cms";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () => ({
  ...pageMeta((await content()).page.thanks.seo, "/thank-you"),
  robots: { index: false },
});
export default async function Thanks() {
  const t = (await content()).page.thanks;
  return (
    <Page tone="gold">
      <Hero short station={t.board} next={t.train}>
        <p className="mid">{t.intro.title}</p>
        <p className="lede mt-4 max-w-[32em]">
          <Rich>{t.intro.text}</Rich>
        </p>
      </Hero>
      <NextStation to="work" />
    </Page>
  );
}
