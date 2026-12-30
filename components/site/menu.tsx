"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { lay } from "@/lib/board";
import { plain } from "@/lib/cms/marks";
import type { MenuStop } from "@/lib/menu";
import "./menu.css";

type Pic = { src: string; width: number; height: number; alt: string };
type Props = {
  stops: MenuStop[];
  logo: Pic;
  open: string;
  close: string;
  contact: { email: string; phone: string; phoneLink: string };
  className?: string;
};

const COACH = 300,
  SPARE = 4; // drawn width of a coach, and how many wait off screen at each end
const Coach = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path className="mn-fill" d="M3 12h294v116H3z" />
    <path className="mn-pop" d="M3 76h294v16H3z" />
    {[14, 104, 158, 248].map((w) => (
      <g key={w}>
        <path className="mn-solid" d={`M${w} 32h38v32h-38z`} />
        <path className="mn-bar" d={`M${w} 43h38M${w} 53h38`} />
      </g>
    ))}
    {[60, 204].map((d) => (
      <g key={d}>
        <path className="mn-solid" d={`M${d} 24h36v104h-36z`} />
        <path className="mn-pole" d={`M${d + 18} 24v104`} />
      </g>
    ))}
    <path className="mn-fill" d="M20 4h70v8H20zM210 4h70v8h-70z" />
    <path className="mn-solid" d="M28 128h70v12H28zM202 128h70v12h-70z" />
  </g>
);

// the towers behind the station: [left, width, height, kind]. 0 has windows, 1 has balconies, 2 is a chawl with a water tank
const CITY = (
  [
    [0, 150, 260, 2],
    [170, 96, 430, 0],
    [290, 190, 220, 1],
    [500, 84, 560, 0],
    [600, 150, 330, 1],
    [770, 210, 240, 2],
    [1000, 100, 480, 0],
    [1120, 170, 300, 1],
    [1310, 90, 400, 0],
    [1420, 200, 230, 2],
    [1640, 110, 540, 0],
    [1770, 160, 310, 1],
    [1950, 88, 450, 0],
    [2060, 190, 250, 2],
    [2270, 120, 380, 0],
  ] as const
).map(([x, w, h, kind]) => {
  const y = 600 - h,
    r = x + w,
    rows = Math.floor((h - 30) / 26);
  let detail = "";
  for (let i = 0; i < rows; i++) {
    const f = y + 24 + i * 26;
    if (kind == 1) detail += `M${x - 8} ${f}h${w + 16}`;
    else
      for (let c = x + 14; c < r - 18; c += 24)
        if ((c * 7 + i * 13) % 5)
          detail += `M${c} ${f}h11v${kind == 2 ? 13 : 9}h-11z`;
  }
  detail +=
    kind == 2
      ? `M${x + 20} ${y}v-14h34v14M${x + 16} ${y - 14}h42v-22h-42z`
      : `M${x + w / 2} ${y}v-34`;
  return { wall: `M${x} 610V${y}h${w}V610z`, detail };
});

/** The station you are pointing at: its board, in its own time of day, with a local running behind it. */
function Platform({ stops, at }: { stops: MenuStop[]; at: number }) {
  const { label, board, image } = stops[at],
    name = plain(board?.name ?? label),
    { lines, size, lift } = lay(name);
  return (
    <div
      className="mn-stage"
      data-light={board?.light ?? "night"}
      style={{ "--at": at } as CSSProperties}
      aria-hidden="true"
    >
      <i className="mn-sun" />
      <svg className="mn-city" viewBox="0 0 2400 600">
        {CITY.map((d, i) => (
          <g key={i}>
            <path className="mn-fill" d={d.wall} />
            <path className="mn-thin" d={d.detail} />
          </g>
        ))}
      </svg>
      <i className="mn-wire" />
      <svg
        className="mn-train"
        viewBox={`0 0 ${COACH * (stops.length + SPARE * 2)} 140`}
        style={
          {
            "--coaches": stops.length + SPARE * 2,
            "--spare": SPARE,
          } as CSSProperties
        }
      >
        {Array.from({ length: stops.length + SPARE * 2 }, (_, i) => (
          <Coach key={i} x={i * COACH} />
        ))}
      </svg>
      <i className="mn-floor" />
      <div className="mn-sign">
        <i className="mn-legs" />
        {image && !board ? (
          <div key={at} className="mn-face mn-picture">
            <Image {...image} alt="" sizes="(max-width:1023px) 70vw, 40vw" />
          </div>
        ) : (
          <div key={at} className="mn-face">
            <span className="mn-frame" />
            {board && (
              <span lang="mr" className="mn-deva">
                {plain(board.mr)}
              </span>
            )}
            <span
              className="mn-name"
              style={{ top: `calc(50% - ${lift}cqw)`, fontSize: `${size}cqw` }}
            >
              {lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </span>
            {board && (
              <span lang="hi" className="mn-deva mn-hi">
                {plain(board.hi)}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// The site menu, drawn as a line map. Every link is a stop, and a train runs to the one you point at.
export default function Menu({
  stops,
  logo,
  open: openLabel,
  close,
  contact,
  className,
}: Props) {
  const path = usePathname(),
    here = stops.findIndex(
      (s) =>
        s.href.startsWith("/") &&
        (path == s.href || path.startsWith(s.href + "/")),
    );
  const [open, setOpen] = useState(false),
    [over, setOver] = useState<number | null>(null),
    at = over ?? Math.max(0, here);
  // a link to another page keeps the menu up, so the passing train covers it; anything on this page closes it
  const leave = (href: string) => {
    if (href == path || href.startsWith("#")) setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setOver(null);
      }}
    >
      <DialogTrigger className={className}>{openLabel}</DialogTrigger>
      {/* the menu is only built when opened, so search engines get its links here */}
      <ul hidden>
        {stops.map((s, i) => (
          <li key={i}>
            <a href={s.href}>{plain(s.label)}</a>
          </li>
        ))}
      </ul>
      <DialogContent
        data-lenis-prevent
        aria-describedby={undefined}
        className="mn z-40"
        style={{ "--stops": stops.length, "--at": at } as CSSProperties}
      >
        <DialogTitle className="sr-only">{openLabel}</DialogTitle>
        <div className="mn-top">
          <Link
            href="/"
            aria-label="Bombay Blokes, home"
            className="mn-logo"
            onClick={() => leave("/")}
          >
            <Image {...logo} alt="" unoptimized />
          </Link>
          <DialogClose className="mn-close">{close}</DialogClose>
        </div>
        <nav aria-label="All pages" className="mn-line">
          <i className="mn-rail" aria-hidden="true" />
          <span className="mn-cab" aria-hidden="true">
            <i />
          </span>
          <ul
            onPointerLeave={(e) => {
              if (e.pointerType == "mouse") setOver(null);
            }}
          >
            {stops.map((s, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <Link
                  href={s.href}
                  data-on={i == at || undefined}
                  aria-current={
                    i == here ? (path == s.href ? "page" : "true") : undefined
                  }
                  onClick={() => leave(s.href)}
                  onFocus={() => setOver(i)}
                  onPointerEnter={() => setOver(i)}
                >
                  <i className="mn-stop" aria-hidden="true" />
                  <b>{s.label}</b>
                  {s.board && (
                    <span lang="mr" aria-hidden="true">
                      {plain(s.board.mr)}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mn-call">
          <a href={`tel:${plain(contact.phoneLink)}`}>{contact.phone}</a>
          <a href={`mailto:${plain(contact.email)}`}>{contact.email}</a>
        </p>
        <Platform stops={stops} at={at} />
      </DialogContent>
    </Dialog>
  );
}
