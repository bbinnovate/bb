"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/legacy/ads/components/ui/accordion";
import { Reveal } from "@/legacy/ads/components/Reveal";
import { usePaid } from "@/legacy/ads/text";

export function FAQ() {
  const t = usePaid().faq;

  return (
    <section id="faq" className="bg-sand border-y py-6 sm:py-8 lg:py-8">
      <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <span className="eyebrow subtitle">{t.eyebrow}</span>
          <a className="mt-3 heading block">{t.title}</a>
          <p className="black-text mt-3 subtitle">{t.text}</p>
        </Reveal>

        <Reveal delay={120}>
          <Accordion type="single" collapsible className="w-full">
            {t.items.map((f, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="border-border border-b"
              >
                <AccordionTrigger className="py-5 text-left  hover:no-underline ">
                  <span
                    className="block !normal-case text-[clamp(16px,2vw,22px)]"
                    style={{ fontFamily: "var(--font-bricolage) !important" }}
                  >
                    {f.question}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="black-text pb-5 subtitle leading-relaxed">
                  {f.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
