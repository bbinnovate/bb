"use client";
import { useCallback, useEffect, useState, useRef } from "react";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import { Reveal } from "@/legacy/ads/components/Reveal";
import { usePaid } from "@/legacy/ads/text";

export function Testimonials() {
  const t = usePaid().testimonials;

  const autoplay = useRef(
    Autoplay({
      delay: 4000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      containScroll: "trimSnaps",
      duration: 30,
    },
    [autoplay.current],
  );
  const [selected, setSelected] = useState(0);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
    autoplay.current.reset();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
    autoplay.current.reset();
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return (
    <section className="py-6 sm:py-8 lg:py-8">
      <div className="container">
        <Reveal className="grid gap-6 sm:flex sm:items-end sm:justify-between">
          <div className="mx-auto text-center">
            <span className="eyebrow subtitle">{t.eyebrow}</span>
            <a className="mt-3 heading block">{t.title}</a>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={t.previousButton}
              onClick={scrollPrev}
              className="border-border grid size-11 place-items-center rounded-full border transition-colors hover:bg-secondary"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label={t.nextButton}
              onClick={scrollNext}
              className="border-border grid size-11 place-items-center rounded-full border transition-colors hover:bg-secondary"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </Reveal>

        <div className="mt-10 overflow-hidden " ref={emblaRef}>
          <div className="flex lg:-ml-4 ml-0">
            {t.items.map((item, i) => (
              <figure
                key={i}
                className="card-soft min-w-0 mr-5 flex-[0_0_calc(100%-1px)] p-7 sm:flex-[0_0_calc(60%-20px)] lg:flex-[0_0_calc(38%-20px)]"
              >
                <div className="flex items-center justify-between">
                  <Quote className="size-7 text-secondary" />
                  <div className="flex items-center gap-1 subtitle font-bold">
                    {t.rating}
                    <Star className="size-4 fill-secondary text-secondary" />
                  </div>
                </div>
                <blockquote className="mt-5 subtitle">
                  “{item.quote}”
                </blockquote>
                <figcaption className="border-border mt-6 border-t pt-5">
                  <div className="font-bold subtitle">{item.name}</div>
                  <div className="text-muted-foreground subtitle">
                    {item.role}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="mt-7 flex justify-center gap-2">
          {t.items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={t.dotButton.replace("{number}", String(i + 1))}
              onClick={() => {
                emblaApi?.scrollTo(i);
                autoplay.current.reset();
              }}
              className={`h-1.5 rounded-full transition-all ${
                selected === i ? "w-8 bg-secondary" : "bg-border w-3"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
