"use client";

import { Reveal } from "@/legacy/ads/components/Reveal";
import Image from "next/image";
import { iconOf } from "@/legacy/ads/icons";
import { usePaid } from "@/legacy/ads/text";

export function WhyUs() {
  const t = usePaid().whyUs;

  return (
    <section id="results" className=" container  py-6 sm:py-8 lg:py-8">
      <Reveal className="  text-center">
        <span className="eyebrow subtitle">{t.eyebrow}</span>
        <a className=" heading mt-3 block">{t.title}</a>
        <p className="black-text mt-3 subtitle">{t.text}</p>
      </Reveal>

      <div className="mt-10 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="mt-9 grid grid-cols-2 gap-4">
            {t.stats.map((s, i) => {
              const Icon = iconOf(s.icon);

              return (
                <Reveal key={i} delay={i * 90}>
                  <div className="card-soft h-full p-5">
                    <Icon className="size-5 text-secondary" />
                    <div className="font-display mt-4 text-3xl font-extrabold sm:text-4xl">
                      {s.value}
                    </div>
                    <div className="black-text mt-1 subtitle">{s.label}</div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <a
            href={t.button.href}
            className="bg-ink text-background mt-8 inline-flex rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lift"
          >
            {t.button.label}
          </a>
        </Reveal>

        <Reveal delay={120} className="relative">
          <Image
            src={t.image.src}
            alt={t.image.alt}
            width={1200}
            height={900}
            className="border-border w-full rounded-3xl border object-cover shadow-lift"
          />
        </Reveal>
      </div>
    </section>
  );
}
