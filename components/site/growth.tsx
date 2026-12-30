"use client";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

// Quarterly growth, drawn to scale against each other.
export default function Growth({
  rows,
}: {
  rows: { label: string; value: number }[];
}) {
  const root = useRef<HTMLDListElement>(null),
    max = Math.max(...rows.map((r) => r.value));
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      gsap.matchMedia().add("(prefers-reduced-motion:no-preference)", () => {
        gsap.from(".bar", {
          scaleX: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
      });
    },
    { scope: root },
  );
  return (
    <dl ref={root} className="mt-12 grid gap-4">
      {rows.map((r) => (
        <div
          key={r.label}
          className="grid items-center gap-x-6 sm:grid-cols-[minmax(7rem,.35fr)_1fr]"
        >
          <dt className="small-h">{r.label}</dt>
          <dd className="flex items-center gap-4">
            <span
              className="bar h-[clamp(44px,7vw,92px)] origin-left bg-gold"
              style={{ width: `${(r.value / max) * 68}%` }}
            />
            <b className="text-[clamp(2.2rem,6vw,5.6rem)] leading-none font-extrabold tight">
              +{r.value}%
            </b>
          </dd>
        </div>
      ))}
    </dl>
  );
}
