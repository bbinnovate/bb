"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { lay } from "@/lib/board";
import { cn } from "@/lib/utils";
import { keyOf, plain } from "@/lib/cms/marks";
import type { Board as Station } from "@/lib/cms/types";

type Props = {
  station: Station;
  next?: string; // what the front of the train says
  image?: { src: string; width: number; height: number; alt: string }; // a hoarding with work on it, instead of the board
  title?: string; // page heading, when it says more than the board
  turn?: number; // how far the camera swings round the board once it is drawn, so no two pages open on the same view
  short?: boolean; // a lower scene, for pages where the form matters more
  children?: React.ReactNode; // sits in the bar under the scene
};

export default function Hero({
  station,
  next,
  image,
  title,
  turn = 0,
  short,
  children,
}: Props) {
  const host = useRef<HTMLDivElement>(null),
    face = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<"" | "on" | "swap">("");
  const shown = {
    name: plain(station.name),
    mr: plain(station.mr),
    hi: plain(station.hi),
    light: station.light,
    props: station.props,
    next: plain(next ?? ""),
  };
  const { lines, size, lift } = lay(shown.name),
    dark = station.light == "night";
  useEffect(() => {
    let stop: (() => void) | null = null,
      gone = false;
    import("./scene")
      .then(({ mountStation }) => {
        if (gone || !host.current || !face.current) return;
        stop = mountStation(host.current, face.current, {
          ...shown,
          lines,
          size,
          lift,
          turn,
          short,
          image: image?.src,
          ratio: image && image.height / image.width,
          ready: () => setLive("on"),
          swap: () => setLive("swap"),
          fail: () => setLive(""),
        });
      })
      .catch(() => {});
    return () => {
      gone = true;
      stop?.();
      setLive("");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(shown), image?.src]); // the scene is rebuilt only when what it shows changes

  const Board = title ? "div" : "h1";
  return (
    <section
      data-tone={dark ? "dark" : station.light == "dusk" ? "gold" : "light"}
      className={cn(
        "relative",
        dark ? "bg-ink" : station.light == "dusk" ? "bg-gold" : "bg-paper",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          short
            ? "h-[38svh] min-h-75 md:h-[52svh] md:min-h-95 md:max-h-150"
            : "h-[54svh] min-h-105 max-h-230 md:h-[74svh]",
        )}
      >
        <div
          ref={host}
          aria-hidden="true"
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            live ? "opacity-100" : "opacity-0",
          )}
        />
        {image ? (
          <div
            ref={face}
            className={cn(
              "absolute top-[calc(50%+22px)] left-[4vw] w-[92vw] -translate-y-1/2 md:left-[max(4vw,calc(42vw-61svh))] md:w-[min(68vw,122svh)]",
              live == "swap" &&
                "opacity-0 transition-opacity delay-300 duration-0",
            )}
            style={{ aspectRatio: `${image.width}/${image.height}` }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              sizes="(max-width:760px) 92vw, 68vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div
            ref={face}
            className={cn(
              "absolute top-[calc(50%+22px)] left-[6vw] w-[88vw] -translate-y-1/2",
              short
                ? "max-md:left-[14vw] max-md:w-[72vw] md:left-[max(4vw,22px)] md:w-[min(42vw,64svh,660px)]"
                : "max-md:top-[calc(50%+6px)] md:left-[max(6vw,calc(40vw-44svh))] md:w-[min(50vw,88svh)]",
              live == "swap" &&
                "opacity-0 transition-opacity delay-300 duration-0",
            )}
            style={{ aspectRatio: "32/15" }}
          >
            {!live && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-[12%] top-full h-[60svh] border-x-[1.4vw]",
                  dark ? "border-paper/25" : "border-ink",
                )}
              />
            )}
            <Board
              className="@container relative flex size-full flex-col items-center justify-between overflow-hidden bg-gold p-[.6em] text-center text-ink"
              style={{ fontSize: "inherit" }}
            >
              <span
                className="absolute inset-[1.2cqw] border-[.9cqw] border-ink"
                aria-hidden="true"
              />
              <span
                lang="mr"
                aria-hidden="true"
                className="absolute inset-x-0 top-[7.6cqw] -translate-y-1/2 font-deva text-[6.4cqw] leading-none"
              >
                {station.mr}
              </span>
              <span
                data-cms={keyOf(station.name)}
                className="absolute inset-x-0 -translate-y-1/2 font-extrabold tracking-[-.02em]"
                style={{
                  top: `calc(50% - ${lift}cqw)`,
                  fontSize: `${size}cqw`,
                  lineHeight: 0.88,
                  fontStretch: "75%",
                }}
              >
                {lines.map((l, i) => (
                  <span key={l} className="block whitespace-nowrap">
                    {l}
                    {i < lines.length - 1 && " "}
                  </span>
                ))}
              </span>
              <span
                lang="hi"
                aria-hidden="true"
                className="absolute inset-x-0 bottom-[6.6cqw] translate-y-1/2 font-deva text-[6.4cqw] leading-none"
              >
                {station.hi}
              </span>
            </Board>
          </div>
        )}
      </div>
      <div className="relative border-t-3 border-ink bg-paper px-pad py-7 text-ink md:py-9">
        {title && <h1 className="mid max-w-[18em]">{title}</h1>}
        {children}
      </div>
    </section>
  );
}
