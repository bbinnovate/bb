import "server-only";
import { draftMode } from "next/headers";
import { cache } from "react";
import type { ADS } from "@/content/ads";
import type { PAGES } from "@/content/pages";
import { base, kindOf, over, type Kind } from "./base";
import { mark } from "./marks";
import { OPEN } from "./open";
import { DRAFTS, legacy, published, readAll, type Doc } from "./store";
import type { Case, Estimator, Job, Post, Service, Team } from "./types";

export type Pages = typeof PAGES & typeof ADS;
export type Content = {
  page: Pages;
  services: Service[];
  cases: Case[];
  estimators: Estimator[];
  posts: Post[];
  jobs: Job[];
  teams: Team[];
  draft: boolean;
};

/** Every document with its saved work laid over it. A deleted one is left out. */
export function combine(
  from: Record<string, Doc>,
  ...layers: Record<string, { data: Doc }>[]
): Record<string, Doc> {
  const all = { ...from };
  for (const layer of layers)
    for (const [id, s] of Object.entries(layer))
      all[id] = over(all[id], s.data) as Doc;
  for (const id of Object.keys(all)) if (all[id]._deleted) delete all[id];
  return all;
}

const LINKED: Record<string, (c: Pages["site"]["contact"]) => string> = {
  email: (c) => `[${c.email}](mailto:${c.email})`,
  phone: (c) => `[${c.phone}](tel:${c.phoneLink})`,
  jobsEmail: (c) => `[${c.jobsEmail}](mailto:${c.jobsEmail})`,
  jobsPhone: (c) => `[${c.jobsPhone}](tel:${c.jobsPhoneLink})`,
};
/** Prints the contact details wherever a text asks for them. */
function fill<T>(data: T, c: Pages["site"]["contact"]): T {
  const walk = (v: unknown): unknown =>
    typeof v == "string"
      ? v.replace(/\{(email|phone|jobsEmail|jobsPhone)\}/g, (_, k: string) =>
          LINKED[k](c),
        )
      : Array.isArray(v)
        ? v.map(walk)
        : v && typeof v == "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
          : v;
  return walk(data) as T;
}

function build(docs: Record<string, Doc>, draft: boolean): Content {
  const contact = docs.page__site.contact;
  const all = Object.entries(docs).map(([id, d]) => {
      const x = fill(d, contact);
      return { ...(draft ? mark(id, x) : x), _id: id } as Doc;
    }),
    of = <T>(k: Kind) => all.filter((d) => kindOf(d._id) == k) as T[];
  // an order set in the CMS comes first; anything it doesn't name keeps its place after
  const sorted = <T extends { _id: string }>(k: Kind) => {
    const ids: string[] = docs[`list__order-${k}`]?.ids ?? [],
      at = (d: T) => {
        const i = ids.indexOf(d._id);
        return i < 0 ? 1e6 : i;
      };
    return of<T>(k).sort((a, b) => at(a) - at(b));
  };
  const now = Date.now(),
    jobs = sorted<Job>("job").filter((j) => j.title && (draft || j.show));
  return {
    page: Object.fromEntries(
      of<Doc>("page").map((p) => [p._id.slice(6), p]),
    ) as unknown as Pages,
    draft,
    services: sorted<Service>("service"),
    cases: sorted<Case>("case"),
    estimators: of<Estimator>("estimator"),
    jobs,
    teams: (all.find((d) => d._id == "list__teams")?.teams ?? []) as Team[],
    posts: of<Post>("post")
      .filter(
        (p) =>
          p.slug &&
          p.title &&
          (draft || (p.show && (!p.date || Date.parse(p.date) <= now))),
      )
      .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)),
  };
}

/** What visitors see. Also used where there is no request, such as the sitemap and the list of pages to build. */
export const live = cache(async () => {
  const [p, old] = await Promise.all([published(), legacy()]);
  return build(combine(base(old), p), false);
});
/** What this visitor sees: unpublished work too, inside the CMS preview. */
export const content = cache(async () => {
  if (!OPEN || !(await draftMode()).isEnabled) return live();
  const [d, p, old] = await Promise.all([
    readAll(DRAFTS),
    published(),
    legacy(),
  ]);
  return build(combine(base(old), p, d), true);
});
