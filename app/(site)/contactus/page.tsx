import Link from "next/link";
import ContactForm from "@/components/site/contact-form";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import { content } from "@/lib/cms";
import { pageMeta } from "@/lib/content";

export const generateMetadata = async () =>
  pageMeta((await content()).page.contact.seo, "/contactus");
export default async function Contact() {
  const { page } = await content(),
    t = page.contact,
    d = t.details,
    c = page.site.contact,
    ways = [
      { name: d.write, links: [[c.email, `mailto:${c.email}`]] },
      {
        name: d.call,
        links: [
          [c.phone, `tel:${c.phoneLink}`],
          [c.phone2, `tel:${c.phone2Link}`],
        ].filter(([label]) => label),
      },
    ];
  return (
    <Page>
      <Hero short station={t.board} next={t.train}>
        <p className="mid max-w-[16em]">{t.intro.title}</p>
      </Hero>
      <section
        data-tone="gold"
        className="grid gap-x-15 gap-y-14 border-t-3 border-ink bg-gold px-pad py-[clamp(44px,9vh,110px)] lg:grid-cols-[1.25fr_1fr]"
      >
        <div>
          <h2 className="mid mb-7">{t.formTitle}</h2>
          <ContactForm t={page.forms} contact={c} />
        </div>
        <dl className="grid content-start gap-8 lg:border-l-3 lg:border-ink lg:pl-15">
          {ways.map(({ name, links }) => (
            <div key={links[0][1]}>
              <dt className="font-semibold">{name}</dt>
              {links.map(([label, href]) => (
                <dd key={href} className="not-first-of-type:mt-2">
                  <a
                    href={href}
                    className="small-h break-words no-underline hover:underline"
                  >
                    {label}
                  </a>
                </dd>
              ))}
            </div>
          ))}
          <div>
            <dt className="font-semibold">{d.visit}</dt>
            <dd>
              <address className="lede not-italic">{d.address}</address>
              <a
                href={d.map.href}
                className="mt-3 inline-block py-1 text-xl font-bold underline"
              >
                {d.map.label}
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{d.agreed}</dt>
            <dd>
              <Link
                href={d.register.href}
                className="inline-block py-1 text-xl font-bold underline"
              >
                {d.register.label}
              </Link>
            </dd>
          </div>
        </dl>
      </section>
      <NextStation to="about" />
    </Page>
  );
}
