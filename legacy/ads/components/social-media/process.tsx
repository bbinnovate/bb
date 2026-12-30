"use client";

import { Reveal } from "@/legacy/ads/hooks/use-reveal";
import { useSocial } from "@/legacy/ads/text";

export function Process() {
  const t = useSocial().process;

  return (
    <section id="process" className="container py-8 sm:py-8 lg:py-8">
      <Reveal className="mx-auto text-center">
        <p className="text-eyebrow subtitle">{t.eyebrow}</p>

        <a className="mx-auto mt-4 block max-w-5xl heading">{t.title}</a>
      </Reveal>

      <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {t.steps.map((s, i) => (
          <Reveal key={i} delay={i * 50}>
            <div className="group h-full bg-card p-7 transition-colors duration-300 hover:bg-secondary sm:p-8">
              <span className="font-display text-sm font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mt-4 block h-px w-10 bg-accent transition-all duration-500 group-hover:w-20" />
              <h6 className="mt-4 text-black">{s.title}</h6>
              <p className="mt-2 subtitle text-black">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
