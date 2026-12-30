import { notFound } from "next/navigation";
import AuditForm from "@/components/site/audit-form";
import CaseCard from "@/components/site/case-card";
import Estimator from "@/components/site/estimator";
import { NextStation } from "@/components/site/footer";
import Page from "@/components/site/page";
import RouteLine from "@/components/site/route-line";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { content } from "@/lib/cms";
import { plain } from "@/lib/cms/marks";
import { fit, pageMeta, serviceOf } from "@/lib/content";

export async function estimatorMeta(slug: string) {
  const e = (await content()).estimators.find((e) => e.slug == slug);
  return e ? pageMeta(e.seo, `/${slug}`) : {};
}
const Arrow = () => (
  <i
    aria-hidden="true"
    className="block mt-[.22em] h-[.8em] w-[.95em] shrink-0 bg-current [clip-path:polygon(0_40%,66%_40%,42%_14%,56%_0,100%_50%,56%_100%,42%_86%,66%_60%,0_60%)]"
  />
);

export default async function EstimatorPage({ slug }: { slug: string }) {
  const { page, estimators, cases, services } = await content(),
    e = estimators.find((e) => e.slug == slug);
  if (!e) notFound();
  const work = cases.filter((c) => c.service == e.service).slice(0, 4),
    t = page.estimatorPage,
    name = serviceOf(services, e.service).name,
    copy = { t: page.forms, contact: page.site.contact },
    audit = plain(e.auditName);
  return (
    <Page tone="gold">
      <section
        data-tone="gold"
        className="bg-gold px-pad pt-[clamp(100px,15vh,150px)] pb-gap"
      >
        <h1 className="big mb-[clamp(28px,5vh,56px)]">{e.title}</h1>
        <Estimator
          {...copy}
          data={{
            slug: e.slug,
            name: e.name,
            note: e.note,
            questions: e.questions,
            customFields: e.customFields,
          }}
        />
      </section>
      <section
        data-tone="light"
        className="grid gap-x-15 gap-y-6 bg-paper px-pad py-gap lg:grid-cols-[1.35fr_1fr]"
      >
        <h2 className="big">{e.why.title}</h2>
        <p className="lede lg:pt-2">{e.why.text}</p>
      </section>
      <section data-tone="light" className="border-t-3 border-ink">
        <div className="bg-paper px-pad py-12">
          <h2 className="mid">{e.problem.title}</h2>
          <p className="lede mt-3 max-w-[34em]">{e.problem.text}</p>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="border-t-3 border-ink bg-paper px-pad py-12 md:pr-12">
            <h3 className="small-h mb-6">{e.problem.badTitle}</h3>
            <ul className="grid gap-3 text-xl leading-snug">
              {e.problem.bad.map((x, i) => (
                <li
                  key={i}
                  className="decoration-ink/50 decoration-2 line-through"
                >
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t-3 border-ink bg-ink px-pad py-12 text-paper md:pl-12">
            <h3 className="small-h mb-6 text-gold">{e.problem.goodTitle}</h3>
            <ul className="grid gap-3 text-xl leading-snug font-semibold">
              {e.problem.good.map((x, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-gold">
                    <Arrow />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section data-tone="light" className="bg-paper px-pad py-gap">
        <div className="mb-[clamp(48px,8vh,90px)] grid gap-x-15 gap-y-6 lg:grid-cols-[1.35fr_1fr]">
          <h2 className="big">{e.process.title}</h2>
          <p className="lede lg:pt-2">{e.process.text}</p>
        </div>
        <RouteLine stops={e.process.steps} />
      </section>
      {work.length > 0 && (
        <section data-tone="gold" className="bg-gold px-pad py-gap">
          <h2 className="big mb-9">{fit(t.work, { service: plain(name) })}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {work.map((c) => (
              <CaseCard key={c._id} c={c} service={name} />
            ))}
          </div>
        </section>
      )}
      {e.testimonials.length > 0 && (
        <section data-tone="light" className="bg-paper px-pad py-gap">
          <h2 className="big mb-10">{t.said}</h2>
          <ul className="gap-x-10 md:columns-2">
            {e.testimonials.map((x, i) => (
              <li
                key={i}
                className="mb-10 break-inside-avoid border-t-3 border-ink pt-5"
              >
                <blockquote className="lede">“{x.quote}”</blockquote>
                <p className="mt-3 text-xl font-bold">{x.name}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section
        data-tone="dark"
        id="audit"
        className="grid gap-x-15 gap-y-9 bg-ink px-pad py-gap text-paper lg:grid-cols-[1fr_1.25fr] [&_.text-alert]:text-gold"
      >
        <div>
          <h2 className="big">{fit(t.audit.title, { name: audit })}</h2>
          <p className="lede mt-5 max-w-[22em]">{t.audit.text}</p>
        </div>
        <AuditForm {...copy} about={audit} />
      </section>
      <section
        data-tone="light"
        className="grid gap-x-15 gap-y-8 bg-paper px-pad py-gap lg:grid-cols-[1fr_1.7fr]"
      >
        <h2 className="big">{t.questions}</h2>
        <Accordion type="single" collapsible defaultValue="0">
          {e.faqs.map((f, i) => (
            <AccordionItem key={i} value={String(i)}>
              <AccordionTrigger>{f.question}</AccordionTrigger>
              <AccordionContent>{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <NextStation to="contact" />
    </Page>
  );
}
