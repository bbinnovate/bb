"use client";
import { gsap } from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

// Changing page is a train going past: it covers the platform you were on, and when it clears you are at the next one.
const COACHES = 3;
export default function PassingTrain() {
  const router = useRouter(),
    path = usePathname(),
    box = useRef<HTMLDivElement>(null),
    busy = useRef(false),
    clear = useRef<(() => void) | null>(null);

  useEffect(() => {
    clear.current?.();
  }, [path]);
  useEffect(() => {
    const go = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (
        !a ||
        e.defaultPrevented ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        (a.target && a.target != "_self") ||
        a.hasAttribute("download")
      )
        return;
      const u = new URL(a.href, location.href);
      if (
        u.origin != location.origin ||
        u.pathname == location.pathname ||
        /\.[a-z0-9]+$/i.test(u.pathname)
      )
        return;
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      const el = box.current!,
        W = innerWidth,
        L = el.offsetWidth,
        href = u.pathname + u.search + u.hash;
      let left = false;
      // nose in from the right until the screen is covered, coast while the next page loads, then clear off to the left
      const over = W - L,
        leave = () => {
          if (left) return;
          left = true;
          clear.current = null;
          clearTimeout(late);
          gsap.killTweensOf(el);
          gsap.to(el, {
            x: -L - 60,
            duration: 0.75,
            ease: "power2.in",
            delay: 0.06,
            onComplete: () => {
              busy.current = false;
              el.style.visibility = "hidden";
            },
          });
        };
      let late: ReturnType<typeof setTimeout>;
      el.style.visibility = "visible";
      gsap.fromTo(
        el,
        { x: W },
        {
          x: -L * 0.16,
          duration: 0.55,
          ease: "power2.out",
          onComplete: () => {
            clear.current = leave;
            router.push(href);
            gsap.to(el, { x: over * 0.9, duration: 6, ease: "none" });
            late = setTimeout(leave, 6000);
          },
        },
      );
    };
    document.addEventListener("click", go, true);
    return () => document.removeEventListener("click", go, true);
  }, [router]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      <div
        ref={box}
        className="invisible absolute inset-y-0 left-0 flex w-max will-change-transform"
      >
        <div className="-mr-px h-full w-[16vh] bg-ink [clip-path:polygon(100%_0,42%_0,0_46%,0_100%,100%_100%)]">
          <div className="absolute inset-y-0 left-[10px] w-[16vh] bg-paper [clip-path:polygon(100%_0,42%_0,0_46%,0_100%,100%_100%)]" />
          <div className="absolute top-[14%] left-[5vh] h-[30%] w-[9vh] bg-ink [clip-path:polygon(100%_0,46%_0,0_100%,100%_100%)]" />
          <div className="absolute top-[56%] left-[10px] h-[9%] w-[16vh] border-y-3 border-ink bg-gold" />
        </div>
        {Array.from({ length: COACHES }, (_, i) => (
          <div
            key={i}
            className="relative h-full w-[max(62vw,90vh)] border-y-3 border-l-3 border-ink bg-paper"
          >
            <div className="absolute inset-x-0 top-[56%] h-[9%] border-y-3 border-ink bg-gold" />
            {[6, 24, 58, 76].map((x) => (
              <div
                key={x}
                className="absolute top-[16%] h-[28%] w-[14%] border-3 border-ink bg-ink"
                style={{ left: `${x}%` }}
              >
                <div className="absolute inset-x-0 top-1/3 h-[3px] bg-paper/60" />
              </div>
            ))}
            <div className="absolute inset-y-[9%] bottom-0 left-[42%] w-[12%] bg-ink">
              <div className="absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2 bg-gold" />
            </div>
          </div>
        ))}
        <div className="h-full w-[3vh] bg-ink" />
      </div>
    </div>
  );
}
