import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import RegistrationForm from "@/components/site/registration-form";
import { content } from "@/lib/cms";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.registration.seo, "/client-registration");
export default async function Registration() {
  const { page } = await content(),
    t = page.registration;
  return (
    <Page tone="gold">
      <Hero short station={t.board} next={t.train}>
        <p className="mid max-w-[18em]">{t.intro.title}</p>
      </Hero>
      <section
        data-tone="light"
        className="border-t-3 border-ink bg-paper px-pad py-gap"
      >
        <div className="mx-auto max-w-[760px]">
          <RegistrationForm t={page.forms} contact={page.site.contact} />
        </div>
      </section>
      <NextStation to="services" />
    </Page>
  );
}
