"use client";

import { Reveal } from "@/legacy/ads/hooks/use-reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/legacy/ads/components/social-media/ui/accordion";
import { useSocial } from "@/legacy/ads/text";

export function Faq() {
  const t = useSocial().faq;

  return (
    <section id="faq" className="container py-8 sm:py-8 lg:py-8">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <p className="text-eyebrow subtitle">{t.eyebrow}</p>
          <a className="mt-4 heading block">{t.title}</a>
          <p className="mt-5 subtitle black-text">{t.text}</p>
        </Reveal>

        <Reveal delay={80}>
          <Accordion type="single" collapsible className="w-full">
            {t.items.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="py-5 text-left  hover:no-underline ">
                  <span
                    className="block !normal-case text-[clamp(16px,2vw,22px)]"
                    style={{ fontFamily: "var(--font-bricolage) !important" }}
                  >
                    {f.question}
                  </span>
                </AccordionTrigger>
                <AccordionContent className=" pb-5 subtitle black-text leading-relaxed">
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
