"use client";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { BlocksEditor } from "./blocks";
import { HINT, kindOf, pathOf, say, titleOf } from "./labels";
import { Chooser, Shot } from "./media";
import { blank, change, get, library, now, useStore, type Doc } from "./store";
import { box, Btn, Chip, Pick, Switch } from "./ui";

/** The document being edited, and the field to open and jump to (set by a click in the preview). */
export const At = createContext<{
  id: string;
  go: string;
  n: number;
  typed: (path: string, v: string) => void;
}>({ id: "", go: "", n: 0, typed: () => {} });
const SHAPES: Record<string, unknown> = {
  testimonials: { quote: "", name: "" },
  growth: { label: "", value: 0 },
  gallery: { src: "", alt: "" },
  images: { src: "", alt: "" },
  listImages: { src: "", alt: "" },
  faqs: { question: "", answer: "" },
  options: { title: "", subtitle: "", price: "" },
  steps: { title: "", text: "" },
  stops: { title: "", text: "", tags: [] },
  dependentOn: { questionIndex: 0, optionIndex: 0 },
  teams: { name: "", slug: "" },
  customFields: {
    id: "",
    label: "",
    question: "",
    placeholder: "",
    inputType: "text",
    required: false,
    visibility: { mode: "always" },
  },
  questions: {
    questionText: "",
    questionSubText: "",
    type: "",
    isDependent: false,
    dependentOn: [],
    options: [{ title: "", subtitle: "", price: "" }],
  },
};
const LIGHT: [string, string][] = [
    ["day", "Day"],
    ["dusk", "Dusk"],
    ["night", "Night"],
  ],
  PROPS: [string, string][] = [
    ["bench", "Bench"],
    ["stall", "Vada pav stall"],
    ["bookstall", "Bookstall"],
    ["letterbox", "Letterbox"],
    ["indicator", "Train indicator"],
    ["dabba", "Dabbawala"],
  ];
const ICONS = [
    "barChart",
    "lineChart",
    "rupee",
    "people",
    "bolt",
    "sparkles",
    "globe",
    "search",
    "compass",
    "camera",
    "calendar",
    "messages",
    "megaphone",
  ],
  TOPICS = [
    "ALL",
    "WEB DEVELOPMENT",
    "UX/UI DESIGNING",
    "SOCIAL MEDIA",
    "PERFORMANCE MARKETING",
    "DESIGN & BRANDING",
    "SEO",
    "GEO",
  ];
const isPic = (v: unknown): v is { src: string; alt: string } =>
    !!v && typeof v == "object" && "src" in v,
  isLink = (v: unknown): v is { label: string; href: string } =>
    !!v &&
    typeof v == "object" &&
    "href" in v &&
    "label" in v &&
    Object.keys(v).length == 2;
/** The first words in an item, to tell a closed one from its neighbours. */
export const gist = (v: unknown): string => {
  if (typeof v == "string") return v;
  if (!v || typeof v != "object") return "";
  if (isPic(v)) return v.alt || v.src.split("/").pop() || "";
  for (const [k, x] of Object.entries(v))
    if (!["icon", "type", "id"].includes(k) && x) {
      const s = gist(x);
      if (s) return s;
    }
  return "";
};

function useField(path: string) {
  const { id, typed } = useContext(At),
    v = useStore((s) => get(s.docs[id], path));
  return [
    v,
    (x: unknown, wait?: number) => {
      change(id, path, x, wait);
      if (typeof x == "string") typed(path, x);
    },
  ] as const;
}
const Lab = ({
  path,
  k,
  children,
}: {
  path: string;
  k: string;
  children?: React.ReactNode;
}) => (
  <span className="mb-1 flex items-baseline justify-between gap-3 text-[14px] font-semibold">
    <label htmlFor={path}>{say(k)}</label>
    {children}
  </span>
);

export function Text({
  path,
  k,
  hint,
  max,
}: {
  path: string;
  k: string;
  hint?: string;
  max?: number;
}) {
  const [v, set] = useField(path),
    el = useRef<HTMLTextAreaElement>(null),
    s = String(v ?? "");
  useLayoutEffect(() => {
    const e = el.current!;
    e.style.height = "0";
    e.style.height = `${e.scrollHeight + 2}px`;
  }, [s]);
  return (
    <div>
      <Lab path={path} k={k}>
        {max && (
          <span
            className={`font-normal ${s.length > max ? "text-alert" : "text-dim"}`}
          >
            {s.length} of {max}
          </span>
        )}
      </Lab>
      <textarea
        ref={el}
        id={path}
        data-path={path}
        rows={1}
        value={s}
        onChange={(e) => set(e.target.value)}
        className={`${box} resize-none overflow-hidden`}
      />
      {hint && <p className="mt-1 text-[13px] text-dim">{hint}</p>}
    </div>
  );
}
export function Picture({
  path,
  k,
  bare,
}: {
  path: string;
  k: string;
  bare?: boolean;
}) {
  const [v, set] = useField(path),
    [open, setOpen] = useState(false),
    i = (v ?? {}) as { src: string; alt: string };
  const f = library().find((f) => f.src == i.src);
  return (
    <div data-path={path} tabIndex={-1} className="rounded-md outline-none">
      {!bare && (
        <span className="mb-1 block text-[14px] font-semibold">{say(k)}</span>
      )}
      <div className="flex gap-3 rounded-md border border-line p-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Change ${say(k).toLowerCase()}`}
          className="shrink-0"
        >
          <Shot f={i} className="size-24 rounded-sm" />
        </button>
        <div className="min-w-0 grow">
          <span className="block truncate text-[14px] text-dim">
            {i.src ? (f?.name ?? i.src.split("/").pop()) : "No picture yet"}
            {f?.w ? `, ${f.w} × ${f.h}` : ""}
          </span>
          <div className="my-1.5 flex gap-2">
            <Btn small onClick={() => setOpen(true)}>
              {i.src ? "Replace" : "Choose"}
            </Btn>
            {i.src && (
              <Btn small kind="quiet" onClick={() => set({ ...i, src: "" }, 0)}>
                Remove
              </Btn>
            )}
          </div>
          <input
            aria-label="Description for screen readers and Google"
            placeholder="What the picture shows"
            value={i.alt ?? ""}
            onChange={(e) => set({ ...i, alt: e.target.value })}
            className={`${box} py-1.5 text-[14px]`}
          />
        </div>
      </div>
      {open && (
        <Chooser
          close={() => setOpen(false)}
          choose={(f) =>
            set(
              {
                src: f.src,
                alt: i.alt || "",
                ...(f.w ? { w: f.w, h: f.h } : {}),
              },
              0,
            )
          }
        />
      )}
    </div>
  );
}
function Video({ path, k }: { path: string; k: string }) {
  const [v, set] = useField(path),
    [open, setOpen] = useState(false);
  return (
    <div data-path={path} tabIndex={-1}>
      <span className="mb-1 block text-[14px] font-semibold">{say(k)}</span>
      <div className="flex items-center gap-3 rounded-md border border-line p-2">
        <Shot
          f={{ src: String(v ?? ""), type: "video/mp4" }}
          className="h-20 w-32 rounded-sm"
        />
        <Btn small onClick={() => setOpen(true)}>
          Replace video
        </Btn>
      </div>
      {open && (
        <Chooser
          video
          close={() => setOpen(false)}
          choose={(f) => set(f.src, 0)}
        />
      )}
    </div>
  );
}
function LinkField({ path, k }: { path: string; k: string }) {
  const [v] = useField(path);
  void v;
  return (
    <fieldset className="grid min-w-0 grid-cols-1 gap-2 rounded-md border border-line p-3 pt-2">
      <legend className="px-1 text-[14px] font-semibold">{say(k)}</legend>
      <Text path={`${path}.label`} k="Words" />
      <Href path={`${path}.href`} />
    </fieldset>
  );
}
function Href({ path }: { path: string }) {
  const [v, set] = useField(path),
    docs = useStore((s) => s.docs),
    s = String(v ?? "");
  return (
    <div>
      <Lab path={path} k="href" />
      <input
        id={path}
        data-path={path}
        list="site-pages"
        value={s}
        onChange={(e) => set(e.target.value)}
        className={box}
        placeholder="/contactus or https://…"
      />
      {s.startsWith("/") && !s.startsWith("//") && !known(s, docs) && (
        <p className="mt-1 text-[13px] text-alert">
          No page has this address yet.
        </p>
      )}
    </div>
  );
}
let seen: unknown,
  paths = new Set<string>();
export const sitePaths = (docs: Record<string, Doc>) => {
  if (seen != docs) {
    seen = docs;
    paths = new Set(
      Object.keys(docs)
        .filter((i) => kindOf(i) != "list" && !docs[i]._deleted)
        .map((i) => pathOf(i, docs)),
    );
  }
  return paths;
};
const known = (s: string, docs: Record<string, Doc>) =>
  sitePaths(docs).has(s.split(/[?#]/)[0]) ||
  /^\/(brand-guidelines|images|lp|site|ads|api|sitemap)/.test(s);

function Choice({
  path,
  k,
  options,
  hint,
}: {
  path: string;
  k: string;
  options: [string, string][];
  hint?: string;
}) {
  const [v, set] = useField(path);
  return (
    <div>
      <Lab path={path} k={k} />
      <Pick
        id={path}
        data-path={path}
        value={String(v ?? "")}
        onChange={(x) => set(x, 0)}
        options={options}
      />
      {hint && <p className="mt-1 text-[13px] text-dim">{hint}</p>}
    </div>
  );
}
function Many({
  path,
  k,
  options,
}: {
  path: string;
  k: string;
  options: [string, string][];
}) {
  const [v, set] = useField(path),
    on = (v ?? []) as string[];
  return (
    <fieldset data-path={path} tabIndex={-1}>
      <legend className="mb-1 text-[14px] font-semibold">{say(k)}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {options.map(([x, n]) => (
          <label key={x} className="flex items-center gap-2 text-[15px]">
            <input
              type="checkbox"
              className="size-4 accent-ink"
              checked={on.includes(x)}
              onChange={(e) =>
                set(e.target.checked ? [...on, x] : on.filter((y) => y != x), 0)
              }
            />
            {n}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function Day({ path, k }: { path: string; k: string }) {
  const [v, set] = useField(path),
    d = v ? new Date(String(v)) : null,
    local =
      d && !isNaN(+d)
        ? new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)
        : "";
  return (
    <div>
      <Lab path={path} k={k} />
      <input
        id={path}
        data-path={path}
        type="datetime-local"
        value={local}
        onChange={(e) =>
          e.target.value && set(new Date(e.target.value).toISOString(), 0)
        }
        className={`${box} h-10`}
      />
    </div>
  );
}
function Flag({ path, k }: { path: string; k: string }) {
  const [v, set] = useField(path);
  return (
    <Switch data-path={path} on={!!v} set={(x) => set(x, 0)} label={say(k)} />
  );
}
function Num({ path, k }: { path: string; k: string }) {
  const [v, set] = useField(path);
  return (
    <div>
      <Lab path={path} k={k} />
      <input
        id={path}
        data-path={path}
        type="number"
        value={Number(v ?? 0)}
        onChange={(e) => set(+e.target.value)}
        className={`${box} h-10`}
      />
    </div>
  );
}
function Address({ path, k }: { path: string; k: string }) {
  const { id } = useContext(At),
    out = useStore(
      (s) => s.live[id] !== null && (id in s.live || !s.drafts[id]),
    ),
    [v, set] = useField(path),
    fixed = out && kindOf(id) != "list",
    d = useStore((s) => s.docs[id]);
  return (
    <div>
      <Lab path={path} k={k} />
      <input
        id={path}
        data-path={path}
        value={String(v ?? "")}
        disabled={fixed}
        onChange={(e) =>
          set(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))
        }
        className={`${box} disabled:bg-wash disabled:text-dim`}
      />
      <p className="mt-1 text-[13px] text-dim">
        {fixed
          ? "Fixed, so existing links keep working."
          : `bombayblokes.com${pathOf(id, { [id]: d })}. It can’t change after publishing.`}
      </p>
    </div>
  );
}
/** Which questions an estimator question or extra depends on. */
function Depends({ path }: { path: string }) {
  const { id } = useContext(At),
    [v, set] = useField(path),
    qs = useStore((s) => s.docs[id]?.questions ?? []) as Doc[],
    list = (v ?? []) as { questionIndex: number; optionIndex: number }[];
  return (
    <div data-path={path} tabIndex={-1}>
      <span className="mb-1 block text-[14px] font-semibold">
        Ask when any of these is chosen
      </span>
      <div className="grid grid-cols-1 gap-2">
        {list.map((d, i) => (
          <div key={i} className="flex min-w-0 gap-2">
            <Answer
              qs={qs}
              v={d}
              set={(x) =>
                set(
                  list.map((y, k) => (k == i ? x : y)),
                  0,
                )
              }
            />
            <Btn
              small
              kind="quiet"
              className="h-10"
              onClick={() =>
                set(
                  list.filter((_, k) => k != i),
                  0,
                )
              }
            >
              Remove
            </Btn>
          </div>
        ))}
      </div>
      <Btn
        small
        className="mt-2"
        onClick={() => set([...list, { questionIndex: 0, optionIndex: 0 }], 0)}
      >
        Add an answer
      </Btn>
    </div>
  );
}
const Answer = ({
  qs,
  v,
  set,
}: {
  qs: Doc[];
  v: { questionIndex: number; optionIndex: number };
  set: (x: { questionIndex: number; optionIndex: number }) => void;
}) => (
  <Pick
    aria-label="Answer"
    value={`${v.questionIndex}.${v.optionIndex}`}
    onChange={(s) => {
      const [q, o] = s.split(".").map(Number);
      set({ questionIndex: q, optionIndex: o });
    }}
    options={qs.flatMap((q, i) =>
      (q.options ?? []).map(
        (o: Doc, k: number) =>
          [`${i}.${k}`, `${i + 1}. ${q.questionText}: ${o.title}`] as [
            string,
            string,
          ],
      ),
    )}
  />
);
function Seen({ path }: { path: string }) {
  const { id } = useContext(At),
    [v, set] = useField(path),
    qs = useStore((s) => s.docs[id]?.questions ?? []) as Doc[],
    x = (v ?? { mode: "always" }) as {
      mode: string;
      questionIndex?: number;
      optionIndex?: number;
    };
  return (
    <div data-path={path} tabIndex={-1} className="grid grid-cols-1 gap-2">
      <Lab path={path} k="Ask it" />
      <Pick
        id={path}
        value={x.mode}
        onChange={(m) =>
          set(
            m == "always"
              ? { mode: m }
              : { mode: m, questionIndex: 0, optionIndex: 0 },
            0,
          )
        }
        options={[
          ["always", "Always"],
          ...(x.mode != "always"
            ? [[x.mode, "After a certain answer"] as [string, string]]
            : [["conditional", "After a certain answer"] as [string, string]]),
        ]}
      />
      {x.mode != "always" && (
        <Answer
          qs={qs}
          v={{
            questionIndex: x.questionIndex ?? 0,
            optionIndex: x.optionIndex ?? 0,
          }}
          set={(y) => set({ ...x, ...y }, 0)}
        />
      )}
    </div>
  );
}

function Fold({
  path,
  title,
  chip,
  tools,
  children,
  open: first = false,
}: {
  path: string;
  title: React.ReactNode;
  chip?: React.ReactNode;
  tools?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
}) {
  const { go, n } = useContext(At),
    [open, set] = useState(first || go == path || go.startsWith(path + "."));
  useLayoutEffect(() => {
    if (go == path || go.startsWith(path + ".")) set(true);
  }, [go, n, path]);
  return (
    <section
      data-path={path}
      tabIndex={-1}
      className="rounded-md border border-line bg-white outline-none"
    >
      <header className="flex items-center gap-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => set(!open)}
          className="flex min-h-11 min-w-0 grow items-center gap-2.5 px-3 text-left text-[15px] font-semibold"
        >
          <i
            aria-hidden="true"
            className={`size-0 shrink-0 border-y-5 border-l-7 border-y-transparent border-l-dim transition-transform ${open ? "rotate-90" : ""}`}
          />
          <span className="truncate">{title}</span>
          {chip}
        </button>
        {tools}
      </header>
      {open && (
        <div className="grid grid-cols-1 gap-4 border-t border-line p-3">
          {children}
        </div>
      )}
    </section>
  );
}
/** Up, down, copy and delete for one item of a list. */
export const Move = ({
  i,
  n,
  set,
  name,
}: {
  i: number;
  n: number;
  set: (f: (l: unknown[]) => unknown[]) => void;
  name: string;
}) => {
  const b =
      "grid size-8 place-items-center rounded text-dim hover:bg-wash hover:text-ink disabled:opacity-25",
    at = (l: unknown[], to: number) => {
      const c = [...l],
        [x] = c.splice(i, 1);
      c.splice(to, 0, x);
      return c;
    };
  return (
    <span className="flex shrink-0 pr-1.5">
      <button
        type="button"
        className={b}
        disabled={i == 0}
        aria-label={`Move ${name} up`}
        title="Move up"
        onClick={() => set((l) => at(l, i - 1))}
      >
        <Ic d="M12 19V5M6 11l6-6 6 6" />
      </button>
      <button
        type="button"
        className={b}
        disabled={i == n - 1}
        aria-label={`Move ${name} down`}
        title="Move down"
        onClick={() => set((l) => at(l, i + 1))}
      >
        <Ic d="M12 5v14M6 13l6 6 6-6" />
      </button>
      <button
        type="button"
        className={b}
        aria-label={`Copy ${name}`}
        title="Copy"
        onClick={() =>
          set((l) => [
            ...l.slice(0, i + 1),
            structuredClone(l[i]),
            ...l.slice(i + 1),
          ])
        }
      >
        <Ic d="M9 9h11v11H9zM5 15H4V4h11v1" />
      </button>
      <button
        type="button"
        className={b}
        aria-label={`Delete ${name}`}
        title="Delete"
        onClick={() => set((l) => l.filter((_, k) => k != i))}
      >
        <Ic d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
      </button>
    </span>
  );
};
export const Ic = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-4.5 fill-none stroke-current stroke-2"
  >
    <path d={d} />
  </svg>
);

function List({ path, k }: { path: string; k: string }) {
  const { id } = useContext(At),
    [v, set] = useField(path),
    list = (v ?? []) as unknown[],
    shape = list[0] !== undefined ? blank(list[0]) : (SHAPES[k] ?? ""),
    [q, setQ] = useState(0);
  // Estimator questions point at each other by number: moving one would silently change who depends on whom.
  const move = (f: (l: unknown[]) => unknown[]) => {
    set(
      k == "questions" && kindOf(id) == "estimator"
        ? renumber(list as Doc[], f)
        : f(list),
      0,
    );
    if (k == "questions") fixExtras(id, list as Doc[], f);
    setQ(q + 1);
  };
  return (
    <div className="grid grid-cols-1 gap-2" key={q}>
      {list.map((x, i) => {
        const p = `${path}.${i}`,
          tools = (
            <Move i={i} n={list.length} set={move} name={`item ${i + 1}`} />
          );
        if (typeof x == "string")
          return (
            <div key={i} className="flex items-start gap-1">
              <div className="min-w-0 grow">
                <Plain path={p} />
              </div>
              <span className="pt-0.5">{tools}</span>
            </div>
          );
        if (isPic(x))
          return (
            <div key={i}>
              <div className="flex items-center justify-between">
                <span className="text-[14px] text-dim">{i + 1}</span>
                {tools}
              </div>
              <Picture path={p} k={k} bare />
            </div>
          );
        return (
          <Fold
            key={i}
            path={p}
            title={gist(x) || `Item ${i + 1}`}
            tools={tools}
          >
            <Fields path={p} v={x as Doc} />
          </Fold>
        );
      })}
      <div>
        <Btn small onClick={() => set([...list, structuredClone(shape)], 0)}>
          Add {isPic(shape) ? "a picture" : "one"}
        </Btn>
      </div>
    </div>
  );
}
const follow = (l: Doc[], f: (l: unknown[]) => unknown[]) => {
  const was = f(l.map((_, i) => i)) as number[];
  return (i: number) => was.indexOf(i);
};
const renumber = (l: Doc[], f: (l: unknown[]) => unknown[]) => {
  const to = follow(l, f);
  return (f(l) as Doc[]).map((q) => {
    const d = (q.dependentOn ?? [])
      .map((x: Doc) => ({ ...x, questionIndex: to(x.questionIndex) }))
      .filter((x: Doc) => x.questionIndex >= 0);
    return { ...q, dependentOn: d, isDependent: q.isDependent && d.length > 0 };
  });
};
function fixExtras(id: string, l: Doc[], f: (l: unknown[]) => unknown[]) {
  const ex = now().docs[id]?.customFields as Doc[] | undefined;
  if (!ex?.some((e) => e.visibility?.questionIndex != null)) return;
  const to = follow(l, f);
  change(
    id,
    "customFields",
    ex.map((e) => {
      if (e.visibility?.questionIndex == null) return e;
      const q = to(e.visibility.questionIndex);
      return {
        ...e,
        visibility:
          q < 0 ? { mode: "always" } : { ...e.visibility, questionIndex: q },
      };
    }),
    0,
  );
}
function Plain({ path }: { path: string }) {
  const [v, set] = useField(path),
    el = useRef<HTMLTextAreaElement>(null),
    s = String(v ?? "");
  useLayoutEffect(() => {
    const e = el.current!;
    e.style.height = "0";
    e.style.height = `${e.scrollHeight + 2}px`;
  }, [s]);
  return (
    <textarea
      ref={el}
      data-path={path}
      aria-label="Text"
      rows={1}
      value={s}
      onChange={(e) => set(e.target.value)}
      className={`${box} resize-none overflow-hidden`}
    />
  );
}

/** Which cases lead the Case studies page. */
function Lead({ path, k }: { path: string; k: string }) {
  const [v, set] = useField(path),
    docs = useStore((s) => s.docs),
    on = (v ?? []) as string[],
    opts = Object.entries(docs)
      .filter(([i, d]) => kindOf(i) == "case" && !d._deleted)
      .map(
        ([, d]) =>
          [
            `${d.service}/${d.slug}`,
            `${d.client}, ${Object.values(docs).find((s) => s.slug == d.service && s.board)?.name ?? d.service}`,
          ] as [string, string],
      );
  return (
    <div data-path={path} tabIndex={-1}>
      <span className="mb-1 block text-[14px] font-semibold">{say(k)}</span>
      <div className="grid gap-2">
        {on.map((x, i) => (
          <div key={i} className="flex items-center gap-1">
            <Pick
              aria-label={`Position ${i + 1}`}
              value={x}
              onChange={(y) =>
                set(
                  on.map((z, j) => (j == i ? y : z)),
                  0,
                )
              }
              options={opts}
            />
            <Move
              i={i}
              n={on.length}
              name={`item ${i + 1}`}
              set={(f) => set(f(on), 0)}
            />
          </div>
        ))}
      </div>
      <Btn
        small
        className="mt-2"
        onClick={() =>
          set(
            [...on, opts.find(([o]) => !on.includes(o))?.[0] ?? opts[0][0]],
            0,
          )
        }
      >
        Add one
      </Btn>
      <p className="mt-1 text-[13px] text-dim">{HINT.first}</p>
    </div>
  );
}

export function Field({ path, k, v }: { path: string; k: string; v: unknown }) {
  const { id } = useContext(At),
    kind = kindOf(id),
    docs = useStore((s) => s.docs),
    hint = HINT[k];
  if (k == "blocks" && (kind == "post" || kind == "job"))
    return <BlocksEditor path={path} />;
  if (k == "props" && Array.isArray(v))
    return <Many path={path} k={k} options={PROPS} />;
  if (k == "first" && id == "page__work") return <Lead path={path} k={k} />;
  if (k == "dependentOn")
    return get(docs[id], path.replace(/dependentOn$/, "isDependent")) ? (
      <Depends path={path} />
    ) : null;
  if (k == "visibility") return <Seen path={path} />;
  if (isPic(v)) return <Picture path={path} k={k} />;
  if (isLink(v)) return <LinkField path={path} k={k} />;
  if (Array.isArray(v))
    return (
      <Fold path={path} title={say(k)} chip={<Chip>{v.length}</Chip>}>
        <List path={path} k={k} />
      </Fold>
    );
  if (v && typeof v == "object")
    return (
      <Fold path={path} title={say(k)}>
        <Fields path={path} v={v as Doc} />
      </Fold>
    );
  if (typeof v == "boolean") return <Flag path={path} k={k} />;
  if (typeof v == "number") return <Num path={path} k={k} />;
  if (k == "id") return null;
  if (k == "slug") return <Address path={path} k={k} />;
  if (k == "href") return <Href path={path} />;
  if (k == "video") return <Video path={path} k={k} />;
  if (k == "date") return <Day path={path} k={k} />;
  if (k == "light") return <Choice path={path} k={k} options={LIGHT} />;
  if (k == "icon")
    return <Choice path={path} k={k} options={ICONS.map((i) => [i, say(i)])} />;
  if (k == "inputType")
    return (
      <Choice
        path={path}
        k={k}
        options={[
          ["text", "Text"],
          ["url", "Link"],
          ["number", "Number"],
          ["textarea", "Long text"],
        ]}
      />
    );
  if (k == "category" && kind == "post")
    return (
      <Choice
        path={path}
        k={k}
        options={TOPICS.map((t) => [
          t,
          t == "ALL"
            ? "None (shows as “Bombay”)"
            : t.charAt(0) + t.slice(1).toLowerCase(),
        ])}
      />
    );
  if (k == "team" && kind == "job")
    return (
      <Choice
        path={path}
        k={k}
        options={[
          ["", "No team"],
          ...((docs.list__teams?.teams ?? []) as Doc[]).map(
            (t) => [t.slug, t.name] as [string, string],
          ),
        ]}
      />
    );
  if (k == "service" && (kind == "case" || kind == "estimator"))
    return (
      <Choice
        path={path}
        k={k}
        options={Object.entries(docs)
          .filter(([i, d]) => kindOf(i) == "service" && !d._deleted)
          .map(([, d]) => [d.slug, d.name])}
        hint={kind == "case" ? "Part of its web address too." : undefined}
      />
    );
  if (k == "estimate" && kind == "service")
    return (
      <Choice
        path={path}
        k={k}
        options={[
          ["", "None"],
          ...Object.entries(docs)
            .filter(([i]) => kindOf(i) == "estimator")
            .map(([i, d]) => [`/${d.slug}`, titleOf(i, d)] as [string, string]),
        ]}
      />
    );
  if (k == "lead" && id == "page__blogs")
    return (
      <Choice
        path={path}
        k={k}
        hint={hint}
        options={Object.entries(docs)
          .filter(([i, d]) => kindOf(i) == "post" && !d._deleted)
          .map(([, d]) => [d.slug, d.title])}
      />
    );
  return (
    <Text
      path={path}
      k={k}
      hint={hint || undefined}
      max={
        /(^|\.)seo\.title$/.test(path)
          ? 60
          : /(^|\.)seo\.description$/.test(path)
            ? 160
            : undefined
      }
    />
  );
}
export const Fields = ({ path, v }: { path: string; v: Doc }) => (
  <>
    {Object.entries(v ?? {})
      .filter(([k]) => k[0] != "_")
      .map(([k, x]) => (
        <Field key={k} k={k} v={x} path={path ? `${path}.${k}` : k} />
      ))}
  </>
);

export function Form({
  id,
  go,
  n,
  typed,
}: {
  id: string;
  go: string;
  n: number;
  typed: (path: string, v: string) => void;
}) {
  const d = useStore((s) => s.docs[id]),
    root = useRef<HTMLDivElement>(null),
    docs = useStore((s) => s.docs);
  // a click in the preview: open the way to that field, then put the cursor in it
  useEffect(() => {
    if (!go) return;
    const t = setTimeout(() => {
      let p = go;
      while (p) {
        const e = root.current?.querySelector<HTMLElement>(
          `[data-path="${CSS.escape(p)}"]`,
        );
        if (e) {
          e.scrollIntoView({ block: "center" });
          (e.matches("input,textarea,select,[contenteditable]")
            ? e
            : (e.querySelector<HTMLElement>("[contenteditable]") ?? e)
          ).focus({ preventScroll: true });
          e.classList.remove("hit");
          void e.offsetWidth;
          e.classList.add("hit");
          return;
        }
        p = p.split(".").slice(0, -1).join(".");
      }
    }, 30);
    return () => clearTimeout(t);
  }, [go, n, id]);
  const seo = Object.entries(d ?? {}).sort(
    ([a], [b]) => +(a == "seo") - +(b == "seo"),
  );
  return (
    <At.Provider value={{ id, go, n, typed }}>
      <div ref={root} className="grid grid-cols-1 gap-3">
        <datalist id="site-pages">
          {[...sitePaths(docs)].map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
        <Fields path="" v={Object.fromEntries(seo)} />
      </div>
    </At.Provider>
  );
}
