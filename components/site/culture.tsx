import Image from "next/image";
import type { PAGES } from "@/content/pages";
import { size } from "@/lib/content";

// Office photos pasted edge to edge, like the poster wall on the homepage.
export default function Culture({ t }: { t: typeof PAGES.careers.culture }) {
  return (
    <section data-tone="light" className="bg-paper pt-gap text-ink">
      <h2 className="big max-w-[10em] px-pad pb-10">{t.title}</h2>
      <ul className="grid grid-cols-2 lg:grid-cols-4">
        {t.photos.map((p, i) => (
          <li key={i} className="relative">
            <Image
              {...size(p.image)}
              sizes="(max-width:1023px) 50vw, 25vw"
              className="aspect-[4/5] w-full object-cover"
            />
            <span className="absolute bottom-0 left-0 bg-paper px-3 pt-1.5 pb-0.5 font-bold">
              {p.caption}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
