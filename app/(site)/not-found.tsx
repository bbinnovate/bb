import Link from "next/link";
import { Button } from "@/components/ui/button";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import { content } from "@/lib/cms";

export const generateMetadata = async () => ({
  title: (await content()).page.notFound.seo.title,
});
export default async function NotFound() {
  const t = (await content()).page.notFound;
  return (
    <Page tone="dark">
      <Hero station={t.board} next={t.train}>
        <div
          data-missing=""
          className="flex flex-wrap items-center justify-between gap-6"
        >
          <div>
            <p className="mid">{t.intro.title}</p>
            <p className="lede mt-3 max-w-[30em]">{t.intro.text}</p>
          </div>
          <Button asChild variant="ink">
            <Link href={t.intro.button.href}>{t.intro.button.label}</Link>
          </Button>
        </div>
      </Hero>
    </Page>
  );
}
