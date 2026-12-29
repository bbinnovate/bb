"use client";

import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/legacy/ads/components/Reveal";
import { iconOf } from "@/legacy/ads/icons";
import { usePaid } from "@/legacy/ads/text";

export function Services() {
  const t = usePaid().services;

  return (
    <section
      id="services"
      className="border-y bg-sand py-6 sm:py-8 lg:py-8"
    >
      <div className="container">

        <Reveal className=" text-center">
          <span className="eyebrow">{t.eyebrow}</span>

          <a className="mt-3 block heading black-text">
            {t.title}
          </a>

          <h6 className="black-text">
            {t.subtitle}
          </h6>

          <p className="mt-3 leading-relaxed black-text subtitle">
            {t.text}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {t.items.map((s, i) => {
            const Icon = iconOf(s.icon);

            return (
              <Reveal
                key={i}
                delay={(i % 2) * 90}
              >
                <article className="card-soft group h-full p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">

                  {/* Icon + Arrow */}
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary/20 transition-colors group-hover:bg-secondary">
                      <Icon className="size-5" />
                    </span>

                    <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-foreground" />
                  </div>

                  {/* Title */}
                  <h6 className="mt-5 black-text">
                    {s.title}
                  </h6>

                  {/* Content */}
                  <ul className="mt-4 list-disc space-y-3 pl-5">
                    {s.points.map((point, index) => (
                      <li
                        key={index}
                        className=" subtitle black-text"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>

                </article>
              </Reveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}