// What every page says before anyone edits it in the CMS: this repo's content files, plus the
// jobs, posts and estimator questions the previous admin panel keeps in Firestore.
import casesJson from "@/content/cases.json";
import estimatorsJson from "@/content/estimators.json";
import jobsJson from "@/content/jobs.json";
import postsJson from "@/content/posts.json";
import servicesJson from "@/content/services.json";
import wording from "@/content/wording.json";
import { ADS } from "@/content/ads";
import { PAGES } from "@/content/pages";
import type {
  Block,
  Case,
  Estimator,
  Img,
  Job,
  Post,
  Service,
  Team,
} from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;
export type Legacy = {
  careers: Doc[];
  categories: Doc[];
  blogs: Doc[];
  calculators: Doc[];
} | null;
const secs = (t: Doc | null | undefined): number =>
  t?.seconds ?? t?._seconds ?? 0;
const iso = (s: number) => (s ? new Date(s * 1000).toISOString() : "");
const pic = (src = "", alt = ""): Img => ({ src, alt });

/** Small rewordings of posts and jobs written in the previous panel, whose own data is left alone. */
function reword<T>(d: T): T {
  if (typeof d == "string")
    return wording.reduce((s, [a, b]) => s.replaceAll(a, b), d as string) as T;
  if (Array.isArray(d)) return d.map(reword) as T;
  return d &&
    typeof d == "object" &&
    Object.getPrototypeOf(d) == Object.prototype
    ? (Object.fromEntries(
        Object.entries(d).map(([k, v]) => [k, reword(v)]),
      ) as T)
    : d;
}

/** Editor.js saves { blocks }. Anything older was saved as text. */
function blocks(d: unknown): Block[] {
  if (typeof d == "string") {
    try {
      const j = JSON.parse(d);
      if (Array.isArray(j?.blocks)) return blocks(j);
    } catch {}
    return d
      .split(/\n{2,}/)
      .filter(Boolean)
      .map((text) => ({ type: "paragraph", text }));
  }
  const list = (d as { blocks?: Doc[] } | null)?.blocks;
  if (!Array.isArray(list)) return [];
  const item = (i: Doc | string): string =>
    typeof i == "string" ? i : i?.content || i?.text || "";
  return list
    .filter((b) => b?.data)
    .flatMap((b): Block[] => {
      const x = b.data;
      if (b.type == "header")
        return [
          { type: "header", text: String(x.text ?? "").replace(/:$/, "") },
        ];
      if (b.type == "list" || b.type == "checklist")
        return [
          {
            type: "list",
            ordered: x.style == "ordered",
            items: (x.items ?? []).map(item),
          },
        ];
      if (b.type == "image")
        return x.file?.url
          ? [
              {
                type: "image",
                image: pic(
                  x.file.url,
                  String(x.caption ?? "").replace(/<[^>]+>/g, ""),
                ),
                caption: x.caption ?? "",
              },
            ]
          : [];
      if (b.type == "embed")
        return x.embed ? [{ type: "video", url: x.embed }] : [];
      if (b.type == "raw") {
        const url = /<iframe[^>]+src="([^"]+)"/i.exec(x.html ?? "")?.[1];
        return [
          url ? { type: "video", url } : { type: "raw", text: x.html ?? "" },
        ];
      }
      return x.text ? [{ type: "paragraph", text: x.text }] : [];
    });
}
const now = () => Date.now() / 1000;
const TIDY: [RegExp, string][] = [
  [/ \(If Business and Ecommerce website\)/, ""],
  [/Interesting in/, "Interested in"],
  [/traffic monthly/, "monthly traffic"],
  [/Nope, will our Business is not on AI/, "No, our business is not on AI"],
  [/^less than/, "Less than"],
  [/Linkedin/, "LinkedIn"],
];
const tidy = (s = "") => TIDY.reduce((t, [a, b]) => t.replace(a, b), s);
const questions = (list: Estimator["questions"]) =>
  list.map((q) => ({
    ...q,
    questionText: tidy(q.questionText),
    dependentOn: q.dependentOn ?? [],
    options: q.options.map((o) => ({
      title: tidy(o.title),
      subtitle: tidy(o.subtitle),
      price: String(o.price ?? ""),
    })),
  }));

export type Kind =
  "page" | "service" | "case" | "post" | "job" | "estimator" | "list";
export const kindOf = (id: string) => id.split("__")[0] as Kind;

// Closed by the team but still open in the old careers list. The CMS can show them again.
const CLOSED = [
  "HlPOv9BeFlH9lMtvDiQ0", // Copy Writer
  "G1cVSePfNbfZwVtSgDKx", // SEO - Senior Specialist
  "FJZYcAjBKjVtZb8hJiMa", // Social Media Marketing - Intern
];

/** Every document the CMS can edit, by id, in the order lists show them. */
export function base(old: Legacy): Record<string, Doc> {
  const all: Record<string, Doc> = {};
  const add = (id: string, d: Doc) => {
    const { _id, ...rest } = d;
    void _id;
    all[id] = rest;
  };
  for (const [k, v] of Object.entries({ ...PAGES, ...ADS }))
    add(`page__${k}`, v);
  for (const s of servicesJson as unknown as Service[]) add(s._id, s);
  for (const c of casesJson as unknown as Case[]) add(c._id, c);
  for (const e of estimatorsJson as unknown as Estimator[]) {
    const d = old?.calculators.find((c) => c._id == e.slug);
    add(e._id, {
      ...e,
      questions: questions(d?.questions?.length ? d.questions : e.questions),
      customFields:
        (d?.questions?.length ? d.customFields : e.customFields) ?? [],
      seo: {
        ...e.seo,
        title: d?.metaTitle || e.seo.title,
        description: d?.metaDescription || e.seo.description,
      },
    });
  }
  const jobs: Doc[] =
    old?.careers ??
    jobsJson.jobs.map((j) => ({
      ...j,
      _id: j.id,
      isImmediate: j.tag == "Immediate",
    }));
  // shown when published or live, when a scheduled time has passed, or when no status was ever set
  const open = (j: Doc) =>
    !j.status ||
    ["published", "live"].includes(j.status) ||
    (j.status == "scheduled" &&
      !!j.scheduledAt &&
      secs(j.scheduledAt) <= now());
  for (const j of jobs
    .filter((j) => j.title)
    .sort(
      (a, b) =>
        secs(b.updatedAt ?? b.postedAt) - secs(a.updatedAt ?? a.postedAt),
    ))
    add(`job__${j._id}`, {
      title: reword(String(j.title)),
      team: j.category ?? "",
      immediate: !!j.isImmediate,
      show: open(j) && !CLOSED.includes(j._id),
      slug: j.slug ?? "",
      blocks: reword(blocks(j.description)),
    } satisfies Omit<Job, "_id">);
  const posts: Doc[] =
      old?.blogs ?? postsJson.map((p) => ({ ...p, _id: p.id })),
    when = (p: Doc) => secs(p.scheduledAt) || secs(p.postedAt);
  for (const p of posts
    .filter((p) => p.slug && p.title)
    .sort((a, b) => when(b) - when(a)))
    // published by hand counts as out, whatever its date
    add(`post__${p._id}`, {
      title: reword(p.title),
      slug: p.slug,
      category: p.category || "ALL",
      cover: pic(p.imageUrl),
      date: iso(p.isPublished ? Math.min(when(p), now()) : when(p)),
      show: true,
      blocks: reword(blocks(p.description)),
    } satisfies Omit<Post, "_id">);
  const teams = old?.categories
    ? [...old.categories].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    : jobsJson.categories;
  add("list__teams", {
    teams: teams.map((c) => ({
      name: c.name ?? "",
      slug: c.slug ?? "",
    })) as Team[],
  });
  return all;
}

/** Saved work over what the code has: fields added to the code later still show up in older saves. */
export function over(from: unknown, saved: unknown): unknown {
  if (saved === undefined) return from;
  if (
    from &&
    saved &&
    typeof from == "object" &&
    typeof saved == "object" &&
    !Array.isArray(from) &&
    !Array.isArray(saved) &&
    !("src" in saved)
  ) // a picture is replaced whole, size and all
  {
    const a = from as Doc,
      b = saved as Doc;
    return Object.fromEntries(
      [...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [
        k,
        over(a[k], b[k]),
      ]),
    );
  }
  return saved;
}
