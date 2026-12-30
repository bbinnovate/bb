"use client";

import { Reveal } from "@/legacy/ads/hooks/use-reveal";
import { ArrowRight, Check } from "lucide-react";
import { useSocial } from "@/legacy/ads/text";

export function WhyUs() {
  const t = useSocial().whyUs;

  return (
    <section className="border-y bg-card py-8 sm:py-8 lg:py-8">
      <div className="mx-auto container ">
        <Reveal className="mx-auto text-center">
          <p className="text-eyebrow subtitle">{t.eyebrow}</p>
          <a className=" heading mt-3 block">{t.title}</a>

          <p className="mx-auto mt-3 max-w-4xl subtitle black-text">{t.text}</p>
        </Reveal>

        <div className="mx-auto  mt-10 grid gap-12 px-5 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
          <Reveal>
            <div className="relative">
              <img
                src={t.image.src}
                alt={t.image.alt}
                loading="lazy"
                width={1408}
                height={1008}
                className="w-full rounded-3xl object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <ul className="mt-8 space-y-4">
              {t.items.map((p, i) => (
                <li
                  key={i}
                  className="flex gap-3 subtitle leading-relaxed text-foreground/85"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent">
                    <Check className="h-3 w-3" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <a
              href={t.button.href}
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 subtitle font-semibold text-primary-foreground transition-transform duration-200 hover:scale-[1.03]"
            >
              {t.button.label}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
