"use client";
import { useSyncExternalStore } from "react";
import dims from "@/content/dims.json";

// Everything the panel knows, loaded once. A change shows at once, is saved as a draft half a second
// after typing stops, and only then reaches the preview through the server.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any>;
export type Draft = { rev: number; at: number; by: string };
export type File = {
  id?: string;
  name: string;
  src: string;
  type: string;
  w?: number;
  h?: number;
  at?: number;
  by?: string;
  size?: number;
};
type State = {
  ready: boolean;
  docs: Record<string, Doc>;
  live: Record<string, Doc | null>;
  drafts: Record<string, Draft>;
  first: Set<string>;
  files: File[];
  saving: boolean;
  error: string;
  clash: string;
};
let S: State = {
  ready: false,
  docs: {},
  live: {},
  drafts: {},
  first: new Set(),
  files: [],
  saving: false,
  error: "",
  clash: "",
};
const subs = new Set<() => void>(),
  after = new Set<() => void>();
const put = (p: Partial<State>) => {
  S = { ...S, ...p };
  subs.forEach((f) => f());
};
export const now = () => S;
export const useStore = <T>(pick: (s: State) => T): T =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => pick(S),
    () => pick(S),
  );
export const onSaved = (f: () => void) => {
  after.add(f);
  return () => {
    after.delete(f);
  };
};

export class Refused extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T = Doc>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const r = await fetch(`/api/cms/${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Refused(
      0,
      "You seem to be offline. Your last change is still here.",
    );
  });
  const d = await r.json().catch(() => ({}));
  if (r.status == 401) location.href = "/login";
  if (!r.ok)
    throw new Refused(
      r.status,
      d.error || "That didn’t go through. Try again in a moment.",
    );
  return d as T;
}
export async function load() {
  const [d, m] = await Promise.all([
    api("docs"),
    api<{ files: File[] }>("media"),
  ]);
  put({
    ready: true,
    docs: d.docs,
    live: d.live,
    drafts: d.drafts,
    first: new Set(d.first),
    files: m.files,
    clash: "",
    error: "",
  });
}

export const get = (o: unknown, path: string): unknown =>
  path
    .split(".")
    .filter(Boolean)
    .reduce((v, k) => (v as Doc)?.[k], o);
export function setIn(o: unknown, path: string[], v: unknown): unknown {
  if (!path.length) return v;
  const [k, ...rest] = path;
  if (Array.isArray(o))
    return o.map((x, i) => (i == +k ? setIn(x, rest, v) : x));
  return { ...(o as Doc), [k]: setIn((o as Doc)?.[k], rest, v) };
}
const dirty = new Set<string>(),
  busy = new Set<string>(),
  timers = new Map<string, ReturnType<typeof setTimeout>>();
export const unsaved = () => dirty.size + busy.size > 0;
export function change(id: string, path: string, value: unknown, wait = 500) {
  const before = S.docs[id];
  put({
    docs: {
      ...S.docs,
      [id]: setIn(before ?? {}, path.split(".").filter(Boolean), value) as Doc,
    },
    ...(S.drafts[id] || id in S.live
      ? {}
      : { live: { ...S.live, [id]: before ?? null } }),
    saving: true,
  });
  dirty.add(id);
  clearTimeout(timers.get(id));
  timers.set(
    id,
    setTimeout(() => flush(id), wait),
  );
}
async function flush(id: string): Promise<void> {
  if (busy.has(id) || !dirty.has(id)) return;
  dirty.delete(id);
  busy.add(id);
  try {
    const r = await api<{ rev: number; changed: boolean }>("docs", "PUT", {
      id,
      data: S.docs[id],
      rev: S.drafts[id]?.rev ?? 0,
    });
    const drafts = { ...S.drafts };
    if (r.changed) drafts[id] = { rev: r.rev, at: Date.now(), by: "" };
    else delete drafts[id];
    put({ drafts, error: "" });
    after.forEach((f) => f());
  } catch (e) {
    if ((e as Refused).status == 409) put({ clash: id });
    else {
      dirty.add(id);
      put({ error: (e as Error).message });
      timers.set(
        id,
        setTimeout(() => flush(id), 5000),
      );
    }
  }
  busy.delete(id);
  if (dirty.has(id) && !S.error) return flush(id);
  put({ saving: unsaved() });
}
/** Finishes any saving that is still waiting, before publishing or leaving. */
export async function settle() {
  for (const [id, t] of timers) {
    clearTimeout(t);
    await flush(id);
  }
  for (let i = 0; unsaved() && i < 60; i++)
    await new Promise((r) => setTimeout(r, 100));
  if (unsaved())
    throw new Error("Your last change isn’t saved yet. Check your connection.");
}
export async function discard(ids: string[]) {
  ids.forEach((i) => {
    dirty.delete(i);
    clearTimeout(timers.get(i));
  });
  await api("docs", "DELETE", { ids });
  await load();
  after.forEach((f) => f());
}
export const again = () => after.forEach((f) => f());
export const addFile = (f: File) =>
  put({ files: [f, ...S.files.filter((x) => x.id != f.id)] });
export const dropFile = (id: string) =>
  put({ files: S.files.filter((f) => f.id != id) });

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
export const fresh = (kind: string) =>
  `${kind}__${Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 31]).join("")}`;
/** The same shape with nothing in it, for a new list item or a new page. */
export const blank = (v: unknown): unknown =>
  Array.isArray(v)
    ? []
    : v && typeof v == "object"
      ? "src" in v
        ? { src: "", alt: "" }
        : Object.fromEntries(
            Object.entries(v)
              .filter(([k]) => k[0] != "_")
              .map(([k, x]) => [k, blank(x)]),
          )
      : typeof v == "number"
        ? 0
        : typeof v == "boolean"
          ? false
          : "";

/** Calls `see` with every text in a document and where it is. */
export function texts(
  v: unknown,
  see: (s: string, path: string) => void,
  path = "",
): void {
  if (typeof v == "string") {
    if (v) see(v, path);
  } else if (v && typeof v == "object")
    for (const [k, x] of Object.entries(v))
      if (k[0] != "_") texts(x, see, path ? `${path}.${k}` : k);
}
const VIDEO = ["/lp/studio.mp4"];
/** Every picture and video there is: uploads, the site's own files, and what older posts brought with them. */
let shelf: { docs?: unknown; files?: unknown; list: File[] } = { list: [] };
export function library(): File[] {
  if (shelf.docs == S.docs && shelf.files == S.files) return shelf.list;
  const have = new Set(S.files.map((f) => f.src)),
    old: File[] = [];
  for (const [id, d] of Object.entries(S.docs))
    texts(d, (s, p) => {
      if (
        /^https:.*(firebasestorage|storage)\.googleapis\.com/.test(s) &&
        /src$/.test(p) &&
        !have.has(s)
      ) {
        have.add(s);
        old.push({
          name: decodeURIComponent(s.split("?")[0])
            .split("/")
            .pop()!
            .replace(/^\d+_/, ""),
          src: s,
          type: "image",
          by: id,
        });
      }
    });
  const own = Object.entries(dims as Record<string, number[]>)
    .filter(([k]) => k != "/site/empty.svg")
    .map(([src, [w, h]]) => ({
      name: src.split("/").pop()!,
      src,
      type: "image",
      w,
      h,
    }));
  shelf = {
    docs: S.docs,
    files: S.files,
    list: [
      ...S.files,
      ...old,
      ...VIDEO.map((src) => ({
        name: src.split("/").pop()!,
        src,
        type: "video/mp4",
      })),
      ...own,
    ],
  };
  return shelf.list;
}
export const thumb = (src: string, w: 280 | 760 = 280) =>
  !src || /\.svg$|^http:/.test(src)
    ? src
    : `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
