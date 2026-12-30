import dims from "@/content/dims.json";
import { MARKS } from "@/lib/cms/marks";
import type { Case, Img, Seo, Service } from "@/lib/cms/types";

export const caseHref = (c: Pick<Case, "service" | "slug">) =>
  `/work/${c.service}/${c.slug}`;
export const serviceOf = (
  services: Pick<Service, "slug" | "name" | "inSentence">[],
  slug: string,
) => services.find((s) => s.slug == slug) ?? { slug, name: "", inSentence: "" };
/** Job titles are saved as "SEO - Senior", and read better with a comma. */
export const neat = (s: string) => s.replace(" - ", ", ");
/** Puts words into the {gaps} of a text from the CMS. */
export const fit = (s: string, words: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (all, k: string) =>
    k in words ? String(words[k]) : all,
  );
/** A picture with its size, ready for next/image. Files in public/ are measured already; uploads carry their own size. */
export const size = (i: Img) => {
  const [w, h] = (dims as Record<string, number[]>)[i.src] || [
    i.w || 1600,
    i.h || 900,
  ];
  return {
    src: i.src || "/site/empty.svg",
    alt: i.alt ?? "",
    width: w || 1600,
    height: h || 900,
  };
};
export const wide = (i: Img) => size(i).width;
const bare = (s: string) => s.replace(MARKS, "");
export const pageMeta = (seo: Seo, path: string) => {
  const title = bare(seo.title),
    description = bare(seo.description);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: seo.image?.src ? [seo.image.src] : [],
    },
  };
};
