"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PAGES } from "@/content/pages";
import { keyOf, plain } from "@/lib/cms/marks";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ&/ ";
/** Letters riffle through and settle, like a departures board. Screen readers get the plain text. */
function Flap({ text: said, delay = 0 }: { text: string; delay?: number }) {
  const text = plain(said);
  const [shown, set] = useState(text),
    el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      set(text);
      return;
    }
    let raf = 0,
      t0 = 0;
    const run = (t: number) => {
      t0 ||= t;
      const n = (t - t0 - delay) / 22;
      set(
        [...text]
          .map((c, i) =>
            i < n - 9 || c == " "
              ? c
              : i > n
                ? " "
                : LETTERS[(i * 7 + (n | 0) * 5) % LETTERS.length].toLowerCase(),
          )
          .join(""),
      );
      if (n - 9 < text.length) raf = requestAnimationFrame(run);
      else set(text);
    };
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) {
        io.disconnect();
        raf = requestAnimationFrame(run);
      }
    });
    io.observe(el.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, delay]);
  return (
    <span ref={el} data-cms={keyOf(said)} className="relative block">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {shown}
      </span>
    </span>
  );
}

type Row = {
  id: string;
  title: string;
  category: string;
  team: string;
  when: string;
};
export default function Departures({
  rows,
  teams,
  t: say,
}: {
  rows: Row[];
  teams: { slug: string; name: string }[];
  t: typeof PAGES.careers.roles;
}) {
  const [on, setOn] = useState("all"),
    list = rows.filter((r) => on == "all" || r.category == on);
  return (
    <>
      <ToggleGroup
        type="single"
        value={on}
        onValueChange={(v) => v && setOn(v)}
        aria-label="Filter by team"
        className="mb-8"
      >
        {[{ slug: "all", name: say.all }, ...teams].map((t) => (
          <ToggleGroupItem
            key={t.slug}
            value={t.slug}
            className="border-3 border-paper hover:bg-paper hover:text-ink data-[state=on]:border-gold data-[state=on]:bg-gold data-[state=on]:text-ink"
          >
            {t.name}{" "}
            {t.slug == "all"
              ? rows.length
              : rows.filter((r) => r.category == t.slug).length}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div
        className="mb-3 hidden grid-cols-[1.9fr_1fr_.6fr_2rem] gap-6 font-semibold lg:grid"
        aria-hidden="true"
      >
        <span>{say.role}</span>
        <span>{say.team}</span>
        <span>{say.joining}</span>
      </div>
      <ul>
        {list.map((r, i) => (
          <li key={r.id} className="border-t-3 border-paper/30 last:border-b-3">
            <Link
              href={`/join-our-team/${r.id}`}
              className="group grid items-center gap-x-6 gap-y-1 pt-5 pb-3.5 text-gold no-underline transition-colors duration-150 hover:bg-gold hover:px-5 hover:text-ink lg:grid-cols-[1.9fr_1fr_.6fr_2rem]"
            >
              <b className="text-[clamp(1.6rem,2.9vw,2.9rem)] leading-none font-extrabold condensed">
                <Flap key={on} text={r.title} delay={i * 90} />
              </b>
              <span className="text-xl font-semibold">
                <Flap key={on} text={r.team} delay={i * 90 + 150} />
              </span>
              <span className="text-xl font-semibold">
                <Flap key={on} text={r.when} delay={i * 90 + 250} />
              </span>
              <i
                aria-hidden="true"
                className="hidden h-6 w-7 bg-current [clip-path:polygon(0_40%,66%_40%,42%_14%,56%_0,100%_50%,56%_100%,42%_86%,66%_60%,0_60%)] lg:block"
              />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
