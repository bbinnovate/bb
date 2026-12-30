"use client";

import { Reveal } from "@/legacy/ads/hooks/use-reveal";
import { ArrowUpRight } from "lucide-react";
import { iconOf } from "@/legacy/ads/icons";
import { useSocial } from "@/legacy/ads/text";

export function Services() {
  const t = useSocial().services;

  return (
    <section className="container py-8 sm:py-8 lg:py-8">
      <Reveal className="mx-auto text-center">
        <p className="text-eyebrow subtitle">{t.eyebrow}</p>

        <a className="mx-auto mt-4 block max-w-7xl heading">{t.title}</a>

        <p className="mx-auto mt-5 max-w-2xl subtitle black-text">{t.text}</p>
      </Reveal>

      <div
        id="results"
        className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {t.items.map((s, i) => {
          const Icon = iconOf(s.icon);

          return (
            <Reveal key={i} delay={i * 60}>
              <article className="group h-full rounded-3xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary transition-colors duration-300 group-hover:bg-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <ArrowUpRight className="h-4.5 w-4.5 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
                <h6 className="mt-6 text-black">{s.title}</h6>
                <p className=" mt-2.5 subtitle black-text">{s.text}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.tags.map((tag, j) => (
                    <li
                      key={j}
                      className="border-border text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-medium"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
