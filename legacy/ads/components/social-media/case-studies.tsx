"use client";

import { ArrowRight } from "lucide-react";
import { Reveal } from "@/legacy/ads/components/Reveal";
import Image from "next/image";
import { useSocial } from "@/legacy/ads/text";

export function CaseStudies() {
  const t = useSocial().caseStudies;

  return (
    <section id="case-studies" className="container py-6 sm:py-8 lg:py-8">
      <div className="">
        <Reveal className="  text-center">
          <span className="eyebrow subtitle">{t.eyebrow}</span>

          <span className="heading mt-3 block">{t.title}</span>

          <p className="black-text mt-3 subtitle">{t.text}</p>
        </Reveal>

        <div className="mt-14">
          {t.items.map((c, i) => (
            <div
              key={i}
              className="sticky"
              style={{
                top: `calc(6rem + ${i * 1.75}rem)`,
                marginBottom: "2rem",
              }}
            >
              <article className="card-soft overflow-hidden shadow-lift">
                <div className="grid lg:grid-cols-2">
                  <div className="relative min-h-56 bg-muted lg:hidden">
                    <Image
                      src={c.image.src}
                      alt={c.image.alt}
                      width={1000}
                      height={750}
                      className="h-full w-full object-fit"
                    />
                  </div>
                  <div className="p-7 sm:p-10">
                    <div className="flex items-center gap-3">
                      <span className="font-display subtitle text-secondary">
                        0{i + 1}
                      </span>
                      <span className="text-muted-foreground subtitle  uppercase">
                        {c.tag}
                      </span>
                    </div>
                    <h6 className=" black-text lg:mt-5 mt-3">{c.title}</h6>
                    <p className="black-text lg:mt-4 mt-3 subtitle">{c.text}</p>

                    <dl className="border-border mt-3 grid grid-cols-1 gap-3 border-t pt-3 lg:mt-8 lg:grid-cols-3 lg:gap-4 lg:pt-6">
                      {c.metrics.map((m, j) => (
                        <div
                          key={j}
                          className="grid grid-cols-2 items-center lg:block"
                        >
                          <dt className="text-muted-foreground subtitle">
                            {m.label}
                          </dt>

                          <span className="black-text text-right text-[18px] lg:text-left lg:text-[25px]">
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </dl>

                    <a
                      href={t.button.href}
                      className="group lg:mt-8 mt-3 inline-flex items-center gap-2 text-sm font-bold"
                    >
                      {t.button.label}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </a>
                  </div>

                  <div className="relative hidden min-h-56 bg-muted lg:block lg:min-h-full">
                    <Image
                      src={c.image.src}
                      alt={c.image.alt}
                      width={1000}
                      height={750}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
