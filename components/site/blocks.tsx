import type { Block } from "@/lib/cms/types";
import { size } from "@/lib/content";

// Text blocks come from the CMS with a little inline HTML. Keep links, bold and italics, drop everything else.
const clean = (h = "") =>
  h
    .replace(
      /<(\/?)(\w+)([^>]*)>/g,
      (_, end: string, tag: string, attrs: string) => {
        const t = tag.toLowerCase();
        if (t == "br") return "<br>";
        if (["b", "strong", "i", "em"].includes(t)) return `<${end}${t}>`;
        if (t != "a") return "";
        if (end) return "</a>";
        const href = /href="((?:https?:|mailto:|tel:|\/)[^"]*)"/i.exec(
          attrs,
        )?.[1];
        return href ? `<a href="${href}" rel="noopener">` : "<a>";
      },
    )
    .replace(/&nbsp;/g, " ");
const Html = ({
  as: Tag = "p",
  html,
  className,
}: {
  as?: "p" | "h2" | "h3" | "span";
  html?: string;
  className?: string;
}) => (
  <Tag
    className={className}
    dangerouslySetInnerHTML={{ __html: clean(html) }}
  />
);
/** The address that plays a video inside the page, from whichever link was pasted. */
function player(u: string) {
  const y =
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{6,})/.exec(
      u,
    )?.[1];
  if (y) return `https://www.youtube.com/embed/${y}`;
  const v = /vimeo\.com\/(?:video\/)?(\d+)/.exec(u)?.[1];
  if (v) return `https://player.vimeo.com/video/${v}`;
  return /^https:\/\/www\.instagram\.com\//.test(u) ? u : "";
}

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="grid max-w-[40em] gap-5 text-xl leading-normal [&_a]:font-bold">
      {blocks.map((b, i) => {
        if (b.type == "header")
          return (
            <Html
              key={i}
              as="h2"
              html={b.text}
              className="small-h mt-6 first:mt-0"
            />
          );
        if (b.type == "list") {
          const L = b.ordered ? "ol" : "ul";
          return (
            <L key={i} className="grid gap-2">
              {b.items.map((x, k) => (
                <li key={k} className="relative pl-7">
                  <i
                    aria-hidden="true"
                    className="absolute top-[.5em] left-0 h-3 w-4 bg-gold [clip-path:polygon(0_0,55%_0,100%_50%,55%_100%,0_100%)]"
                  />
                  <Html as="span" html={x} />
                </li>
              ))}
            </L>
          );
        }
        if (b.type == "image")
          return /^(https:|\/)/.test(b.image.src) ? (
            <figure key={i} className="my-3">
              <img
                src={b.image.src}
                alt={size(b.image).alt}
                loading="lazy"
                className="w-full border-3 border-ink"
              />
              {b.caption && (
                <figcaption className="mt-2 text-base">
                  <Html as="span" html={b.caption} />
                </figcaption>
              )}
            </figure>
          ) : null;
        if (b.type == "video") {
          const src = player(b.url);
          return src ? (
            <iframe
              key={i}
              src={src}
              title="Video"
              loading="lazy"
              allowFullScreen
              className="my-3 aspect-video w-full border-3 border-ink"
            />
          ) : null;
        }
        return b.text ? <Html key={i} html={b.text} /> : null;
      })}
    </div>
  );
}
