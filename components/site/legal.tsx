import { NextStation } from "@/components/site/footer";
import Page from "@/components/site/page";
import { content } from "@/lib/cms";
import { plain } from "@/lib/cms/marks";

const slug = (s: string) =>
  plain(s)
    .toLowerCase()
    .replace(/[^a-z]+/g, "-");
// A run of short lines ending in ";" or "." after a colon was a bulleted list in the original.
const listed = (s = "") => /;$|; or$|; and$/.test(plain(s));
export default async function Legal({
  kind,
}: {
  kind: "privacy" | "terms" | "engagement";
}) {
  const d = (await content()).page[kind];
  return (
    <Page>
      <header
        data-tone="light"
        className="border-b-3 border-ink bg-paper px-pad pt-[clamp(120px,19vh,200px)] pb-12"
      >
        <h1 className="big">{d.title}</h1>
        <p className="lede mt-4">{d.lead}</p>
      </header>
      <div
        data-tone="light"
        className="grid gap-x-15 gap-y-10 bg-paper px-pad py-gap lg:grid-cols-[1fr_2.2fr]"
      >
        <nav
          aria-label="On this page"
          className="self-start lg:sticky lg:top-24"
        >
          <ol className="grid gap-1 text-base">
            {d.sections.map((s, i) => (
              <li key={i}>
                <a
                  href={`#${slug(s.title)}`}
                  className="flex gap-2 py-1 font-semibold no-underline hover:underline"
                >
                  <span className="w-6 shrink-0">{i + 1}.</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="grid max-w-[40em] gap-12">
          {d.sections.map((s, i) => (
            <section key={i} id={slug(s.title)} className="scroll-mt-24">
              <h2 className="small-h mb-4">
                {i + 1}. {s.title}
              </h2>
              <div className="grid gap-3">
                {s.blocks.map((b, k) => (
                  <p
                    key={k}
                    className={
                      listed(b) || listed(s.blocks[k - 1])
                        ? "relative pl-6 before:absolute before:top-[.55em] before:left-0 before:size-2.5 before:bg-gold"
                        : undefined
                    }
                  >
                    {b}
                  </p>
                ))}
                {s.list.length > 0 && (
                  <ul className="grid gap-3">
                    {s.list.map((x, k) => (
                      <li
                        key={k}
                        className="relative pl-6 before:absolute before:top-[.55em] before:left-0 before:size-2.5 before:bg-gold"
                      >
                        {x}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
      <NextStation to="contact" />
    </Page>
  );
}
