"use client";

import { useEffect, useState } from "react";
import { useShared } from "@/legacy/ads/text";

export default function Mobilecta() {
  const t = useShared().mobileBar;
  const [showCTA, setShowCTA] = useState(false);

  useEffect(() => {
    const section = document.getElementById("transformation");

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowCTA(entry.isIntersecting || entry.boundingClientRect.top < 0);
      },
      {
        threshold: 0,
      },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  if (!showCTA) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between gap-3 rounded-t-[25px] bg-black/55 px-4 py-2.5 backdrop-blur-sm lg:hidden">
      <span className="text-sm font-medium text-white">{t.text}</span>

      <a
        href={t.button.href}
        className="shrink-0 rounded-full bg-secondary px-4 py-2 text-xs font-bold tracking-wide text-secondary-foreground uppercase"
      >
        {t.button.label}
      </a>
    </div>
  );
}
