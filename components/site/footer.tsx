import Image from "next/image";
import Link from "next/link";
import { content } from "@/lib/cms";
import { plain } from "@/lib/cms/marks";
import { PATH, type Stop } from "@/lib/cms/paths";
import { size } from "@/lib/content";
import Rich from "./rich";

// The announcement every Mumbai commuter knows by heart, used as the way to the next page.
export async function NextStation({
  to,
  name,
  href,
}: {
  to?: Stop;
  name?: string;
  href?: string;
}) {
  const { page } = await content(),
    say = page.site.nextStation,
    label = name || page[to!].board.name;
  return (
    <Link
      href={href || PATH[to!]}
      data-tone="gold"
      className="group block border-t-3 border-ink bg-gold px-pad py-[clamp(56px,10vh,110px)] text-ink no-underline transition-colors duration-200 hover:bg-ink hover:text-gold"
    >
      <span className="flex flex-wrap gap-x-7 text-xl font-bold">
        <span lang="mr" className="font-deva">
          {say.mr}
        </span>
        <span lang="hi" className="font-deva">
          {say.hi}
        </span>
        <span>{say.en}</span>
      </span>
      <span className="mt-3 flex items-end justify-between gap-8">
        <span
          className={`${plain(label).length > 26 ? "text-[clamp(2.2rem,5.6vw,5.6rem)] leading-[.95]" : "text-[clamp(3rem,11vw,10.5rem)] leading-[.86]"} font-extrabold tight text-balance`}
        >
          {label}
        </span>
        <i
          aria-hidden="true"
          className="mb-[.6vw] block h-[clamp(2.2rem,6.5vw,6rem)] w-[clamp(2.6rem,7.6vw,7rem)] shrink-0 bg-current transition-transform duration-300 [clip-path:polygon(0_40%,66%_40%,42%_14%,56%_0,100%_50%,56%_100%,42%_86%,66%_60%,0_60%)] group-hover:translate-x-3 max-sm:hidden"
        />
      </span>
    </Link>
  );
}

export default async function Footer() {
  const { footer, logos } = (await content()).page.site;
  return (
    <footer data-tone="dark" className="bg-ink px-pad pt-16 pb-8 text-paper">
      <Image {...size(logos.light)} unoptimized className="w-full" />
      <div className="mt-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <p className="whitespace-pre-line leading-[1.8]">
          <Rich linkClass="font-semibold no-underline hover:underline">
            {footer.contact}
          </Rich>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6.5">
          {footer.links.map((l, i) => (
            <Link
              key={i}
              href={l.href}
              className="py-2.5 font-semibold no-underline hover:underline"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mt-6">{footer.copyright}</p>
    </footer>
  );
}
