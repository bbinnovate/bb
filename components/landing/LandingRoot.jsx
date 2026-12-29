'use client';
import { useEffect, useRef } from 'react';

// Markup stays server-rendered. three.js and the scene load after hydration, in their own chunk.
export default function LandingRoot({ className = '', children }) {
  const ref = useRef(null);
  useEffect(() => {
    let stop, gone = false;
    import('./engine').then(({ mount }) => { if (!gone && ref.current) stop = mount(ref.current) });
    return () => { gone = true; stop?.() };
  }, []);
  return <div ref={ref} className={`lp ${className}`}>{children}</div>;
}
