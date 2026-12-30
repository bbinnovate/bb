"use client";
import { useEffect, useRef } from "react";

// Markup stays server-rendered. three.js and the scene load after hydration, in their own chunk.
export default function LandingRoot({ className = "", copy, children }) {
  const ref = useRef(null),
    says = JSON.stringify(copy);
  useEffect(() => {
    let stop,
      gone = false;
    import("./engine").then(({ mount }) => {
      if (!gone && ref.current) stop = mount(ref.current, JSON.parse(says));
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [says]);
  return (
    <div ref={ref} className={`lp ${className}`}>
      {children}
    </div>
  );
}
