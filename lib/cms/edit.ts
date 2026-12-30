import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { adminDB } from "@/lib/firebase-admin";
import { base, kindOf, over } from "./base";
import {
  DRAFTS,
  HISTORY,
  legacy,
  PUBLISHED,
  readAll,
  type Doc,
  type Saved,
} from "./store";

export const ID = /^(page|service|case|post|job|estimator|list)__[\w-]{1,180}$/;
const same = (a: unknown, b: unknown) =>
  JSON.stringify(sort(a)) == JSON.stringify(sort(b));
const sort = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(sort)
    : v && typeof v == "object"
      ? Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([k, x]) => [k, sort(x)]),
        )
      : v;
/** The parts of `next` that differ from `now`. Only these are saved, so the rest keeps following its source. */
export const changes = (now: Doc | undefined, next: Doc): Doc =>
  Object.fromEntries(
    Object.entries(next).filter(([k, v]) => k != "_id" && !same(now?.[k], v)),
  );

export async function state() {
  const [old, published, drafts] = await Promise.all([
      legacy(),
      readAll(PUBLISHED),
      readAll(DRAFTS),
    ]),
    first = base(old),
    live: Record<string, Doc> = { ...first };
  for (const [id, s] of Object.entries(published))
    live[id] = over(live[id], s.data) as Doc;
  const now = { ...live };
  for (const [id, s] of Object.entries(drafts))
    now[id] = over(now[id], s.data) as Doc;
  return { first, published, drafts, live, now };
}
const pack = (data: Doc, rev: number, by: string) => ({
  json: JSON.stringify(data),
  rev,
  at: Date.now(),
  by,
});

/** Saves a draft, unless someone else saved this document since the editor opened it. Returns its new number, or null when they did. */
export async function save(
  id: string,
  next: Doc,
  rev: number | null,
  by: string,
): Promise<{ rev: number; changed: boolean } | null> {
  const { live } = await state(),
    patch = changes(live[id], next),
    ref = adminDB().collection(DRAFTS).doc(id);
  return adminDB().runTransaction(async (t) => {
    const had = (await t.get(ref)).data(),
      at = had?.rev ?? 0;
    if (rev !== null && at != rev) return null;
    if (!Object.keys(patch).length) {
      if (had) t.delete(ref);
      return { rev: 0, changed: false };
    }
    t.set(ref, pack(patch, at + 1, by));
    return { rev: at + 1, changed: true };
  });
}

/** What must be filled in before a document can go on the site. */
export function missing(id: string, d: Doc, all: Record<string, Doc>): string {
  if (d._deleted) return "";
  const kind = kindOf(id),
    clash = (f: (x: Doc) => string) =>
      Object.entries(all).some(
        ([k, x]) => k != id && kindOf(k) == kind && !x._deleted && f(x) == f(d),
      ),
    slug = /^[a-z0-9]+(-[a-z0-9]+)*$/i;
  if (["post", "service", "case"].includes(kind)) {
    if (!(d.title || d.name || d.client)?.trim()) return "It needs a name.";
    if (!slug.test(d.slug ?? ""))
      return "Its web address can only use letters, numbers and hyphens.";
    if (kind == "case") {
      if (!d.hero?.src) return "It needs a main picture.";
      if (
        !all[`service__${d.service}`] &&
        !Object.values(all).some((x) => x.slug == d.service && x.board)
      )
        return "Choose which service it belongs to.";
    }
    if (clash((x) => (kind == "case" ? `${x.service}/${x.slug}` : x.slug)))
      return "Another one already uses this web address.";
  }
  if (kind == "service" && !d.board?.name?.trim())
    return "It needs a name on the station board.";
  if (kind == "job" && !d.title?.trim()) return "It needs a job title.";
  return "";
}

/** Puts drafts on the site. Every version is kept, so any of them can be brought back. */
export async function publish(
  ids: string[],
  by: string,
): Promise<{ done: string[]; problems: { id: string; error: string }[] }> {
  const { published, drafts, now } = await state(),
    done: string[] = [],
    problems: { id: string; error: string }[] = [];
  for (const id of ids) {
    const d = drafts[id];
    if (!d) continue;
    const error = missing(id, now[id], now);
    if (error) {
      problems.push({ id, error });
      continue;
    }
    const data = { ...published[id]?.data, ...d.data },
      row = pack(data, (published[id]?.rev ?? 0) + 1, by),
      to = adminDB().collection(PUBLISHED).doc(id),
      from = adminDB().collection(DRAFTS).doc(id);
    await adminDB().runTransaction(async (t) => {
      const latest = (await t.get(from)).data(); // typed since? then that newer part stays a draft
      t.set(to, row);
      t.set(
        adminDB()
          .collection(HISTORY)
          .doc(id)
          .collection("versions")
          .doc(String(row.at)),
        { ...row, saved: FieldValue.serverTimestamp() },
      );
      if (latest?.rev == d.rev) t.delete(from);
    });
    done.push(id);
  }
  return { done, problems };
}
export const versions = async (
  id: string,
): Promise<(Saved & { key: string })[]> =>
  (
    await adminDB()
      .collection(HISTORY)
      .doc(id)
      .collection("versions")
      .orderBy("at", "desc")
      .limit(40)
      .get()
  ).docs.map((d) => ({
    key: d.id,
    data: JSON.parse(d.data().json),
    rev: d.data().rev,
    at: d.data().at,
    by: d.data().by,
  }));
