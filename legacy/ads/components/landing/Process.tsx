"use client";

import { Reveal } from "@/legacy/ads/components/Reveal";
import { usePaid } from "@/legacy/ads/text";

export function Process() {
  const t = usePaid().process;

  return (
    <section id="process" className="bg-ink text-background border-y py-6 sm:py-8 lg:py-8">
      <div className="container">
        <Reveal className="   text-center">
          <span className="eyebrow subtitle">{t.eyebrow}</span>
          <a className="mt-3 heading block">
            {t.title}
          </a>
          <p className="mt-3 subtitle text-background/70">
            {t.text}
          </p>
        </Reveal>

        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-background/15  sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map((s, i) => (
            <Reveal as="li" key={i} delay={(i % 4) * 80} className="bg-ink">
              <div className="group h-full p-6 transition-colors duration-300 hover:bg-background/5">
                <span className="font-display subtitle text-secondary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h6 className="mt-4 text-white">{s.title}</h6>
                <p className="mt-2 subtitle text-background/65">{s.text}</p>
                <div className="mt-6 h-0.5 w-8 bg-secondary transition-all duration-300 group-hover:w-16" />
              </div>
            </Reveal>
          ))}   
          <li className="bg-ink">
            <a
              href={t.button.href}
              className="flex h-full flex-col justify-between p-6 transition-colors hover:bg-secondary hover:text-secondary-foreground"
            >
              <span className="font-display text-sm font-extrabold">→</span>
              <span className="mt-8 text-lg font-bold">{t.button.label}</span>
            </a>
          </li>
        </ol>
      </div>
    </section>
  );
}
