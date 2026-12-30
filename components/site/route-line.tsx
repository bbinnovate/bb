"use client";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useRef } from "react";
import { cn } from "@/lib/utils";

export type Stop = {
  title: string;
  text: string;
  plate?: string;
  tags?: string[];
};
export const LocalTrain = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 190 40"
    width="190"
    height="40"
    className={className}
    aria-hidden="true"
  >
    <g fill="#fff" stroke="#12100c" strokeWidth="3">
      <path d="M2 5h86v27H2zM92 5h72q18 3 23 27H92z" />
      <path d="M2 21h86v6H2zM92 21h91l2 6H92z" fill="#fab31e" strokeWidth="2" />
      <path
        d="M9 10h12v8H9zM50 10h12v8H50zM69 10h12v8H69zM99 10h12v8H99zM136 10h12v8h-12zM156 10h11l6 8h-17z"
        fill="#12100c"
        stroke="none"
      />
      <path d="M28 8h14v24H28zM116 8h14v24h-14z" />
    </g>
    <g fill="#12100c">
      <circle cx="16" cy="35" r="4" />
      <circle cx="72" cy="35" r="4" />
      <circle cx="106" cy="35" r="4" />
      <circle cx="164" cy="35" r="4" />
    </g>
  </svg>
);

// A line map. The train runs along it as you scroll: across on wide screens, down on narrow ones.
export default function RouteLine({
  stops,
  dark,
}: {
  stops: Stop[];
  dark?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width:1024px) and (prefers-reduced-motion:no-preference)",
        () => {
          gsap.fromTo(
            ".train",
            { x: -80 },
            {
              x: () => root.current!.offsetWidth - 190,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top 88%",
                end: "bottom 45%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
        },
      );
      mm.add(
        "(max-width:1023px) and (prefers-reduced-motion:no-preference)",
        () => {
          gsap.fromTo(
            ".dot",
            { y: 0 },
            {
              y: () => root.current!.offsetHeight - 40,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top 60%",
                end: "bottom 60%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        },
      );
    },
    { scope: root },
  );
  return (
    <div ref={root} className="relative">
      <div
        className={cn(
          "absolute top-0 bottom-0 left-[9px] w-3 lg:-inset-x-pad lg:top-[calc(3.4rem+18px)] lg:bottom-auto lg:h-3 lg:w-auto",
          dark ? "bg-paper" : "bg-ink",
        )}
      />
      <span
        className="dot absolute top-1 left-[3px] z-10 hidden h-9 w-6 border-4 border-ink bg-gold max-lg:motion-safe:block"
        aria-hidden="true"
      />
      <div className="train absolute top-[calc(3.4rem-22px)] left-0 z-10 hidden lg:block">
        <LocalTrain />
      </div>
      <ol className="grid lg:auto-cols-fr lg:grid-flow-col lg:gap-5">
        {stops.map((s, i) => (
          <li key={i} className="relative pb-11 pl-14 last:pb-2 lg:p-0">
            <div className="max-lg:mb-2 lg:h-[3.4rem]">
              {s.plate && (
                <b className="inline-block border-3 border-ink bg-gold px-3 pt-2 pb-0.5 text-[1.15rem] leading-none font-extrabold text-ink">
                  {s.plate}
                </b>
              )}
            </div>
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1 left-0 size-7.5 rounded-full border-8 lg:static lg:mt-[9px] lg:block",
                dark ? "border-paper bg-ink" : "border-ink bg-paper",
              )}
            />
            <h3 className="text-[1.6rem] leading-none font-extrabold condensed lg:mt-7 lg:text-[clamp(1.25rem,1.75vw,1.7rem)]">
              {s.title}
            </h3>
            <p className="mt-2 max-w-[26em] leading-[1.38]">{s.text}</p>
            {s.tags && (
              <p className="mt-3 font-bold condensed">
                {s.tags.map((t, k) => (
                  <Fragment key={k}>
                    {k > 0 && ", "}
                    {t}
                  </Fragment>
                ))}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
