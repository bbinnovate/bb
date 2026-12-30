"use client";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { PAGES } from "@/content/pages";
import AiAnswer from "./ai-answer";
import { Button } from "@/components/ui/button";

type Item = {
  href: string;
  name: string;
  inSentence: string;
  text: string;
  tags: string;
  at?: string;
  images: { src: string; width: number; height: number; alt: string }[];
};
// The six services as stops on a vertical line. On wide screens the picture beside it changes at each stop.
export default function ServiceMap({
  items,
  button,
  ai,
}: {
  items: Item[];
  button: string;
  ai: typeof PAGES.servicePage.aiAnswer;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(min-width:1024px)", () => {
        const pics = gsap.utils.toArray<HTMLElement>(".pic"),
          stops = gsap.utils.toArray<HTMLElement>(".stop"),
          calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
        stops.slice(1).forEach((s, i) =>
          gsap.fromTo(
            pics[i + 1],
            { clipPath: "inset(100% 0 0 0)" },
            {
              clipPath: "inset(0% 0 0 0)",
              ease: "none",
              scrollTrigger: {
                trigger: s,
                start: "top 75%",
                end: "top 35%",
                scrub: calm ? false : true,
                toggleActions: "play none none reverse",
              },
            },
          ),
        );
      });
      gsap.fromTo(
        ".cab",
        { y: 0 },
        {
          y: () =>
            root.current!.querySelector<HTMLElement>("ol")!.offsetHeight - 70,
          ease: "none",
          scrollTrigger: {
            trigger: root.current!.querySelector("ol"),
            start: "top 50%",
            end: "bottom 50%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: root },
  );
  return (
    <div
      ref={root}
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <ol className="relative pl-pad">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-[calc(var(--spacing-pad)+9px)] w-3 bg-ink"
        />
        <span
          aria-hidden="true"
          className="cab absolute top-4 left-[calc(var(--spacing-pad)-1px)] z-10 h-13 w-8 border-4 border-ink bg-gold motion-reduce:hidden"
        >
          <i className="absolute inset-x-1 top-1 h-3 bg-ink" />
        </span>
        {items.map((s) => (
          <li
            key={s.href}
            className="stop relative flex flex-col justify-center py-14 pr-pad pl-16 lg:min-h-[76vh] lg:py-10"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 hidden size-7.5 rounded-full border-8 border-ink bg-paper lg:block"
            />
            <h2 className="mid">
              <Link href={s.href} className="no-underline hover:underline">
                {s.name}
              </Link>
            </h2>
            {s.images[0] ? (
              <Image
                {...s.images[0]}
                sizes="92vw"
                className="mt-5 h-auto w-full border-3 border-ink lg:hidden"
              />
            ) : (
              <AiAnswer t={ai} className="mt-5 border-3 border-ink lg:hidden" />
            )}
            <p className="mt-4 max-w-[27em] text-xl leading-snug">{s.text}</p>
            <p data-cms={s.at} className="mt-3 font-bold condensed">
              {s.tags}
            </p>
            <Button
              asChild
              variant="ink"
              className="mt-6 h-auto max-w-full self-start py-2 whitespace-normal"
            >
              <Link href={s.href}>
                {button} {s.inSentence}
              </Link>
            </Button>
          </li>
        ))}
      </ol>
      <div
        className="sticky top-18 hidden h-[calc(100vh-72px)] border-l-3 border-ink lg:block"
        aria-hidden="true"
      >
        {items.map((s, i) => (
          <div
            key={s.href}
            className={`pic absolute inset-0 grid ${s.images.length ? "grid-rows-2" : ""}`}
            style={{ zIndex: i, clipPath: i ? "inset(100% 0 0 0)" : undefined }}
          >
            {!s.images.length && <AiAnswer t={ai} />}
            {s.images.map((m, k) => (
              <Image
                key={m.src}
                {...m}
                sizes="50vw"
                className={`size-full min-h-0 object-cover ${k ? "border-t-3 border-ink" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
