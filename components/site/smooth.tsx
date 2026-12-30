"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, type LenisRef } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// One clock for everything that moves: GSAP's ticker drives Lenis, Lenis drives ScrollTrigger.
export default function Smooth({ children }: { children: React.ReactNode }) {
  const ref = useRef<LenisRef>(null),
    path = usePathname(),
    [calm, setCalm] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion:reduce)"),
      set = () => setCalm(q.matches);
    set();
    q.addEventListener("change", set);
    const tick = (t: number) => ref.current?.lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      q.removeEventListener("change", set);
      gsap.ticker.remove(tick);
    };
  }, []);
  useEffect(() => {
    const l = ref.current?.lenis;
    l?.on("scroll", ScrollTrigger.update);
    return () => l?.off("scroll", ScrollTrigger.update);
  }, [calm]);
  useEffect(() => {
    if (!location.hash)
      ref.current?.lenis?.scrollTo(0, { immediate: true, force: true });
    const id = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(id);
  }, [path]);
  return (
    <ReactLenis
      root
      ref={ref}
      options={{
        autoRaf: false,
        anchors: { offset: -72 },
        lerp: calm ? 1 : 0.1,
        smoothWheel: !calm,
      }}
    >
      {children}
    </ReactLenis>
  );
}
