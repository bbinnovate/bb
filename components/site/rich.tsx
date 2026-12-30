import Link from "next/link";
import { Fragment } from "react";

const PART = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
/** Text from the CMS: [words](link) and **bold**. A link inside the site opens without a reload. */
export default function Rich({
  children: s = "",
  linkClass = "font-bold",
  newTab,
}: {
  children?: string;
  linkClass?: string;
  newTab?: boolean;
}) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of s.matchAll(PART)) {
    if (m.index > at) out.push(s.slice(at, m.index));
    at = m.index + m[0].length;
    out.push(
      m[3] ? (
        <b key={at}>{m[3]}</b>
      ) : /^\/(?!\/)/.test(m[2]) ? (
        <Link
          key={at}
          href={m[2]}
          target={newTab ? "_blank" : undefined}
          className={linkClass}
        >
          {m[1]}
        </Link>
      ) : /^(https?:|mailto:|tel:|#)/.test(m[2]) ? (
        <a key={at} href={m[2]} className={linkClass}>
          {m[1]}
        </a>
      ) : (
        m[1]
      ),
    );
  }
  if (at < s.length) out.push(s.slice(at));
  return (
    <>
      {out.map((x, i) => (
        <Fragment key={i}>{x}</Fragment>
      ))}
    </>
  );
}
