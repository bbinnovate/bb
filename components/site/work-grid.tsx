"use client";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { useLayoutEffect, useRef, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Case } from "@/lib/cms/types";
import CaseCard from "./case-card";

type Lite = Pick<Case, "service" | "slug" | "client" | "hero" | "line">;
export default function WorkGrid({
  items,
  names,
  all,
}: {
  items: Lite[];
  names: Record<string, string>;
  all: string;
}) {
  const lenis = useLenis(),
    [on, setOn] = useState("all"),
    grid = useRef<HTMLUListElement>(null),
    from = useRef<Flip.FlipState | null>(null);
  const kinds = [...new Set(items.map((c) => c.service))],
    n =
      on == "all" ? items.length : items.filter((c) => c.service == on).length;
  const pick = (v: string) => {
    if (!v || v == on) return;
    gsap.registerPlugin(Flip);
    from.current = Flip.getState(grid.current!.querySelectorAll("li"));
    setOn(v);
    history.replaceState(
      null,
      "",
      v == "all" ? location.pathname : `?service=${v}`,
    );
    const bar = grid.current!.previousElementSibling!
      .previousElementSibling as HTMLElement;
    if (
      bar.parentElement!.getBoundingClientRect().top > 80 ||
      grid.current!.getBoundingClientRect().top < 0
    ) {
      const top = bar.parentElement!.getBoundingClientRect().top + scrollY - 71;
      if (lenis) lenis.scrollTo(top);
      else scrollTo(0, top);
    }
  };
  // the filter lives in the address, so Back and shared links keep it
  useLayoutEffect(() => {
    const s = new URLSearchParams(location.search).get("service");
    if (s && items.some((c) => c.service == s)) setOn(s);
  }, [items]);
  useLayoutEffect(() => {
    if (!from.current) return;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    Flip.from(from.current, {
      duration: calm ? 0 : 0.5,
      ease: "power3.inOut",
      absolute: true,
      onEnter: (e) =>
        gsap.fromTo(
          e,
          { opacity: 0 },
          { opacity: 1, duration: calm ? 0 : 0.35, delay: 0.15 },
        ),
      onComplete: () => ScrollTrigger.refresh(),
    });
    from.current = null;
  }, [on]);
  return (
    <>
      <div className="sticky top-16 z-20 -mx-pad mb-7 overflow-x-auto border-b-3 border-ink bg-paper px-pad py-3 md:top-18">
        <ToggleGroup
          type="single"
          variant="outline"
          value={on}
          onValueChange={pick}
          aria-label="Filter by service"
          className="flex-nowrap"
        >
          <ToggleGroupItem value="all">{all}</ToggleGroupItem>
          {kinds.map((k) => (
            <ToggleGroupItem key={k} value={k}>
              {names[k]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p className="sr-only" role="status">
        {n} case studies shown
      </p>
      <ul ref={grid} className="relative grid gap-5 md:grid-cols-2">
        {items.map((c, i) => (
          <li
            key={c.service + c.slug}
            data-flip-id={c.service + c.slug}
            style={{
              display: on == "all" || c.service == on ? undefined : "none",
            }}
          >
            <CaseCard c={c} service={names[c.service]} priority={i < 2} />
          </li>
        ))}
      </ul>
    </>
  );
}
