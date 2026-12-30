"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MARKS } from "@/lib/cms/marks";
import { Form } from "./form";
import {
  docAt,
  GROUPS,
  KINDS,
  kindOf,
  pathOf,
  say as saying,
  titleOf,
  when,
} from "./labels";
import {
  again,
  api,
  discard,
  load,
  now,
  onSaved,
  settle,
  useStore,
  type Doc,
} from "./store";
import { Btn, Chip, cn, Modal, Oops, Pick } from "./ui";

const SIZES: [string, number, string][] = [
  ["Desktop", 1360, "M3 5h18v11H3zM9 20h6M12 16v4"],
  ["Tablet", 820, "M6 3h12v18H6zM11 18h2"],
  ["Phone", 390, "M8 3h8v18H8zM11 18h2"],
];

/** A page's form on the left and the page itself on the right. Each follows the other. */
export function Edit({
  id,
  path,
  go,
  open,
}: {
  id: string;
  path: string;
  go: string;
  open: (id: string, path?: string, go?: string) => void;
}) {
  const docs = useStore((s) => s.docs),
    draft = useStore((s) => s.drafts[id]),
    d = docs[id],
    frame = useRef<HTMLIFrameElement>(null),
    panel = useRef<HTMLDivElement>(null),
    [pick, setPick] = useState({ go, n: 0 }),
    [mode, setMode] = useState(true),
    [size, setSize] = useState(0),
    [box, setBox] = useState({ w: 800, h: 700 }),
    [side, setSide] = useState<"form" | "page">("form"),
    [past, setPast] = useState(false),
    [first] = useState(path),
    at = useRef({ id, path, shown: path });
  const tell = useCallback(
    (m: object) =>
      frame.current?.contentWindow?.postMessage(
        { from: "cms", ...m },
        location.origin,
      ),
    [],
  );
  useEffect(() => {
    at.current.id = id;
    at.current.path = path;
    if (path != at.current.shown) {
      at.current.shown = path;
      tell({ type: "go", path });
    }
  }, [id, path, tell]);
  useEffect(() => {
    if (go) setPick((p) => ({ go, n: p.n + 1 }));
  }, [go, id]);
  useEffect(() => {
    const r = new ResizeObserver(([e]) =>
      setBox({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    r.observe(panel.current!);
    return () => r.disconnect();
  }, []);
  useEffect(() => onSaved(() => tell({ type: "refresh" })), [tell]);
  useEffect(() => {
    tell({ type: "mode", edit: mode });
  }, [mode, tell]);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (
        e.origin != location.origin ||
        e.data?.from != "cms-preview" ||
        e.source != frame.current?.contentWindow
      )
        return;
      const m = e.data;
      if (m.type == "ready") {
        tell({ type: "mode", edit: mode });
        if (at.current.path != at.current.shown)
          tell({ type: "go", path: at.current.path });
      }
      if (m.type == "page") {
        at.current.shown = m.path;
        if (m.path != at.current.path) {
          const to = docAt(m.path, now().docs);
          open(to ?? at.current.id, m.path);
        }
      }
      if (m.type == "pick") {
        const cut = m.key.indexOf(":"),
          to = m.key.slice(0, cut),
          field = m.key.slice(cut + 1);
        if (!now().docs[to]) return;
        setPick((p) => ({ go: field, n: p.n + 1 }));
        setSide("form");
        if (to != at.current.id) open(to, at.current.path);
      }
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [mode, open, tell]);
  // typing shows on the page at once; anything with links or gaps in it waits for the saved version
  const typed = useCallback(
    (p: string, v: string) => {
      if (!/[{[<*&]| - /.test(v))
        tell({ type: "type", key: `${id}:${p}`, value: v.replace(MARKS, "") });
    },
    [id, tell],
  );
  const wide = SIZES[size][1],
    k = Math.min(1, (box.w - (size ? 32 : 0)) / wide),
    kind = kindOf(id),
    ids =
      kind == "page"
        ? GROUPS.flatMap(([, l]) => l.map((x) => `page__${x}`))
        : Object.keys(docs).filter(
            (i) => kindOf(i) == kind && !docs[i]._deleted,
          );
  if (!d)
    return (
      <p className="p-8">
        This page isn’t here any more.{" "}
        <button
          className="font-semibold underline"
          onClick={() => open("page__home")}
        >
          Open the home page
        </button>
      </p>
    );
  const home = pathOf(id, docs),
    sharedHere = home != path;
  return (
    <div className="grid min-h-0 grow grid-cols-1 lg:grid-cols-[minmax(360px,440px)_1fr]">
      <div role="tablist" className="flex border-b border-line lg:hidden">
        {(["form", "page"] as const).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={side == s}
            onClick={() => setSide(s)}
            className={cn(
              "h-11 grow font-semibold",
              side == s ? "bg-ink text-white" : "text-dim",
            )}
          >
            {s == "form" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>
      <div
        className={cn(
          "flex min-h-0 flex-col border-line lg:border-r",
          side == "page" && "max-lg:hidden",
        )}
      >
        <header className="border-b border-line p-3">
          <Pick
            aria-label="Page to edit"
            className="text-[17px] font-bold"
            value={id}
            onChange={(v) => open(v)}
            options={(ids.includes(id) ? ids : [id, ...ids]).map((i) => [
              i,
              titleOf(i, docs[i]),
            ])}
          />
          <div className="mt-2 flex items-center gap-1">
            <span className="mr-auto text-[14px] text-dim">
              {draft ? <Chip tone="gold">Not published yet</Chip> : "Published"}
              {sharedHere &&
              kind == "page" &&
              !["page__adsPaid", "page__adsSocial"].includes(id)
                ? " Shows on other pages too."
                : ""}
            </span>
            {sharedHere && docAt(path, docs) && docAt(path, docs) != id && (
              <Btn
                small
                kind="quiet"
                onClick={() => open(docAt(path, docs)!, path)}
              >
                Back to {titleOf(docAt(path, docs)!, docs[docAt(path, docs)!])}
              </Btn>
            )}
            <Btn small kind="quiet" onClick={() => setPast(true)}>
              History
            </Btn>
            {draft && now().live[id] !== null && (
              <Btn
                small
                kind="quiet"
                onClick={() => {
                  if (
                    confirm("Throw away the unpublished changes on this page?")
                  )
                    discard([id]);
                }}
              >
                Undo all
              </Btn>
            )}
          </div>
        </header>
        <div
          className="min-h-0 grow overflow-y-auto bg-wash/60 p-3 pb-24"
          onFocusCapture={(e) => {
            const p = (e.target as HTMLElement).closest<HTMLElement>(
              "[data-path]",
            )?.dataset.path;
            if (p) tell({ type: "find", key: `${id}:${p}` });
          }}
        >
          <Form key={id} id={id} go={pick.go} n={pick.n} typed={typed} />
        </div>
      </div>
      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-col",
          side == "form" && "max-lg:hidden",
        )}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-2.5">
          <div
            className="flex rounded-md border border-line p-0.5"
            role="group"
            aria-label="What a click does"
          >
            {(
              [
                [true, "Click to edit"],
                [false, "Browse"],
              ] as const
            ).map(([v, n]) => (
              <button
                key={n}
                aria-pressed={mode == v}
                onClick={() => setMode(v)}
                className={cn(
                  "h-8 rounded px-3 text-[14px] font-semibold",
                  mode == v ? "bg-ink text-white" : "text-dim hover:text-ink",
                )}
              >
                {n}
              </button>
            ))}
          </div>
          <span className="min-w-0 grow truncate text-center text-[14px] text-dim">
            bombayblokes.com{path}
          </span>
          <div className="flex" role="group" aria-label="Screen size">
            {SIZES.map(([n, , icon], i) => (
              <button
                key={n}
                aria-pressed={size == i}
                aria-label={n}
                title={n}
                onClick={() => setSize(i)}
                className={cn(
                  "grid size-9 place-items-center rounded",
                  size == i ? "bg-wash text-ink" : "text-dim hover:text-ink",
                )}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-5 fill-none stroke-current stroke-2"
                >
                  <path d={icon} />
                </svg>
              </button>
            ))}
          </div>
          <a
            href={`/api/cms/preview?path=${encodeURIComponent(path)}`}
            target="_blank"
            className="px-2 text-[14px] font-semibold underline"
          >
            Open in a tab
          </a>
        </div>
        <div
          ref={panel}
          className="relative min-h-0 grow overflow-hidden bg-wash"
        >
          <iframe
            ref={frame}
            title="Preview of the page"
            src={`/api/cms/preview?path=${encodeURIComponent(first)}`}
            style={{
              width: wide,
              height: box.h / k,
              transform: `scale(${k})`,
              left: Math.max(0, (box.w - wide * k) / 2),
            }}
            className="absolute top-0 origin-top-left border-0 bg-white"
          />
        </div>
      </div>
      {past && <History id={id} close={() => setPast(false)} />}
    </div>
  );
}

function History({ id, close }: { id: string; close: () => void }) {
  const [list, setList] = useState<
      { key: string; at: number; by: string; deleted: boolean }[] | null
    >(null),
    [first, setFirst] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api(`history?id=${encodeURIComponent(id)}`).then(
      (r) => {
        setList(r.versions as never);
        setFirst(r.original as boolean);
      },
      (e) => setError(e.message),
    );
  }, [id]);
  const back = async (key: string) => {
    setBusy(true);
    try {
      await api("history", "POST", { id, key });
      await load();
      again();
      close();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <Modal
      title="Published versions"
      text="Bringing one back makes it a draft. The site changes when you publish it."
      close={close}
    >
      <Oops>{error}</Oops>
      {!list && !error && <p className="text-dim">Loading…</p>}
      {list && (
        <ul className="divide-y divide-line">
          {list.map((v, i) => (
            <li
              key={v.key}
              className="flex items-center justify-between gap-4 py-3"
            >
              <span>
                <b className="block">
                  {new Date(v.at).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </b>
                <span className="text-[14px] text-dim">
                  {v.by}
                  {v.deleted ? ", removed" : ""}
                </span>
              </span>
              {i ? (
                <Btn small disabled={busy} onClick={() => back(v.key)}>
                  Bring back
                </Btn>
              ) : (
                <Chip>On the site now</Chip>
              )}
            </li>
          ))}
          {first && (
            <li className="flex items-center justify-between gap-4 py-3">
              <span>
                <b className="block">Original</b>
                <span className="text-[14px] text-dim">
                  Before any changes made here
                </span>
              </span>
              {list.length ? (
                <Btn small disabled={busy} onClick={() => back("original")}>
                  Bring back
                </Btn>
              ) : (
                <Chip>On the site now</Chip>
              )}
            </li>
          )}
        </ul>
      )}
    </Modal>
  );
}

/** Everything waiting to go on the site. */
export function Publish({
  close,
  open,
}: {
  close: () => void;
  open: (id: string) => void;
}) {
  const { docs, live, drafts } = useStore((s) => s),
    ids = Object.keys(drafts),
    [on, setOn] = useState(() => new Set(ids)),
    [busy, setBusy] = useState(false),
    [bad, setBad] = useState<Record<string, string>>({}),
    [error, setError] = useState(""),
    [done, setDone] = useState(0),
    chosen = ids.filter((i) => on.has(i));
  const parts = (id: string) => {
    const a = live[id],
      b = docs[id];
    if (!a) return "New";
    if (b?._deleted) return "Removed from the site";
    return (
      Object.keys(b ?? {})
        .filter(
          (k) =>
            k[0] != "_" &&
            JSON.stringify((a as Doc)[k]) != JSON.stringify(b[k]),
        )
        .map((k) => saying(k))
        .join(", ") || "Put back on the site"
    );
  };
  const run = async () => {
    setBusy(true);
    setError("");
    try {
      await settle();
      const r = await api<{
        done: string[];
        problems: { id: string; error: string }[];
      }>("publish", "POST", { ids: chosen });
      setBad(Object.fromEntries(r.problems.map((p) => [p.id, p.error])));
      setDone(r.done.length);
      await load();
      again();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  if (done && !Object.keys(bad).length)
    return (
      <Modal
        title="Published"
        close={close}
        foot={
          <>
            <span />
            <Btn kind="main" onClick={close}>
              Done
            </Btn>
          </>
        }
      >
        <p>
          {done == 1 ? "Your change is" : `All ${done} changes are`} on the new
          site now. Earlier versions are under History.
        </p>
      </Modal>
    );
  return (
    <Modal
      title="Publish changes"
      text={ids.length ? "Choose what goes on the new site." : undefined}
      close={close}
      foot={
        ids.length ? (
          <>
            <Btn
              kind="risk"
              disabled={!chosen.length || busy}
              onClick={() => {
                if (
                  confirm(
                    `Throw away ${chosen.length == 1 ? "this change" : `these ${chosen.length} changes`}? This can’t be undone.`,
                  )
                )
                  discard(chosen).then(
                    () => Object.keys(now().drafts).length || close(),
                    (e) => setError(e.message),
                  );
              }}
            >
              Throw away
            </Btn>
            <Btn kind="main" disabled={!chosen.length || busy} onClick={run}>
              {busy
                ? "Publishing…"
                : `Publish ${chosen.length == 1 ? "1 change" : `${chosen.length} changes`}`}
            </Btn>
          </>
        ) : undefined
      }
    >
      <Oops>{error}</Oops>
      {!ids.length && (
        <p className="text-dim">Everything is already published.</p>
      )}
      <ul className="divide-y divide-line">
        {ids.map((id) => (
          <li key={id} className="flex items-start gap-3 py-3">
            <input
              type="checkbox"
              id={`p-${id}`}
              className="mt-1 size-4.5 accent-ink"
              checked={on.has(id)}
              onChange={(e) => {
                const n = new Set(on);
                if (e.target.checked) n.add(id);
                else n.delete(id);
                setOn(n);
              }}
            />
            <label htmlFor={`p-${id}`} className="min-w-0 grow">
              <b className="block">
                {titleOf(id, docs[id] ?? live[id])}
                {kindOf(id) != "page" && (
                  <span className="font-normal text-dim">
                    , {KINDS[kindOf(id)]?.one ?? "list"}
                  </span>
                )}
              </b>
              <span className="block text-[14px] text-dim">{parts(id)}</span>
              {bad[id] && (
                <span className="block text-[14px] font-semibold text-alert">
                  {bad[id]}
                </span>
              )}
              <span className="block text-[13px] text-dim">
                {when(drafts[id].at)}
                {drafts[id].by && ` by ${drafts[id].by}`}
              </span>
            </label>
            {!docs[id]?._deleted && kindOf(id) != "list" && (
              <Btn
                small
                kind="quiet"
                onClick={() => {
                  close();
                  open(id);
                }}
              >
                Open
              </Btn>
            )}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
