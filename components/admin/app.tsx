"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Edit, Publish } from "./edit";
import { BOXES, Inbox } from "./inbox";
import {
  docAt,
  GROUPS,
  KINDS,
  kindOf,
  pathOf,
  titleOf,
  when,
  where,
} from "./labels";
import { List } from "./lists";
import { Library } from "./media";
import { People } from "./people";
import { api, load, texts, unsaved, useStore } from "./store";
import { box, Btn, Chip, cn, Modal, Oops } from "./ui";

const NAV: [string, string][] = [
  ["Pages", "/admin"],
  ...["service", "case", "post", "job", "estimator"].map(
    (k) => [KINDS[k].many, KINDS[k].path] as [string, string],
  ),
  ["Pictures", "/admin/media"],
  ["Inbox", "/admin/inbox/applications"],
  ["People", "/admin/people"],
];

export default function Admin({ me }: { me: { email: string; role: string } }) {
  const router = useRouter(),
    at = usePathname(),
    q = useSearchParams(),
    { ready, saving, error, clash } = useStore((s) => s),
    docs = useStore((s) => s.docs),
    waiting = useStore((s) => Object.keys(s.drafts).length),
    [failed, setFailed] = useState(""),
    [find, setFind] = useState(false),
    [out, setOut] = useState(false),
    [, view, id = ""] = at.split("/").slice(1);
  useEffect(() => {
    load().catch((e) => setFailed(e.message));
  }, []);
  useEffect(() => {
    const stay = (e: BeforeUnloadEvent) => {
        if (unsaved()) e.preventDefault();
      },
      key = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key == "k") {
          e.preventDefault();
          setFind(true);
        }
      };
    addEventListener("beforeunload", stay);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("beforeunload", stay);
      removeEventListener("keydown", key);
    };
  }, []);
  const to = useCallback((p: string) => {
    history.pushState(null, "", p);
    scrollTo(0, 0);
  }, []);
  const open = useCallback(
    (i: string, path?: string, go?: string) =>
      to(
        `/admin/edit/${encodeURIComponent(i)}?${new URLSearchParams({ ...(path ? { path } : {}), ...(go ? { go } : {}) })}`,
      ),
    [to],
  );
  const doc =
      decodeURIComponent(id) ||
      (q.get("path") && docAt(q.get("path")!, docs)) ||
      "page__home",
    here =
      view == "edit"
        ? (KINDS[kindOf(doc)]?.path ?? "/admin")
        : view == "inbox"
          ? "/admin/inbox/applications"
          : at;
  const leave = async () => {
    await api("session", "DELETE").catch(() => {});
    router.push("/login");
  };
  if (failed)
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <div className="grid gap-4">
          <Oops>{failed}</Oops>
          <Btn onClick={() => location.reload()}>Try again</Btn>
        </div>
      </main>
    );
  return (
    <div
      className={cn(
        "flex flex-col",
        view == "edit" || view == "inbox" ? "h-dvh" : "min-h-dvh",
      )}
    >
      <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center gap-x-3 border-b border-ink bg-ink pr-3 pl-4 text-white">
        <a
          href="/admin"
          aria-label="Bombay Blokes admin"
          className="shrink-0 py-3"
          onClick={(e) => {
            if (!e.metaKey) {
              e.preventDefault();
              to("/admin");
            }
          }}
        >
          <img src="/lp/logo-paper.svg" width={134} height={20} alt="" />
        </a>
        <nav
          aria-label="Admin"
          className="flex min-w-0 grow overflow-x-auto [scrollbar-width:none] max-md:order-last max-md:-mx-1 max-md:w-full max-md:border-t max-md:border-white/20 md:basis-0"
        >
          {NAV.map(([n, p]) => (
            <a
              key={p}
              href={p}
              aria-current={here == p ? "page" : undefined}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  to(p);
                }
              }}
              className={cn(
                "flex h-14 shrink-0 items-center border-b-3 max-md:h-11 px-3 text-[15px] font-semibold",
                here == p
                  ? "border-gold text-gold"
                  : "border-transparent text-white/80 hover:text-white",
              )}
            >
              {n}
            </a>
          ))}
        </nav>
        <span
          aria-live="polite"
          className="shrink-0 text-[14px] text-white/70 max-xl:sr-only"
        >
          {error
            ? "Not saved"
            : saving
              ? "Saving…"
              : ready && waiting
                ? "Saved as draft"
                : ""}
        </span>
        <button
          type="button"
          aria-label="Find any text"
          title="Find any text (Ctrl K)"
          onClick={() => setFind(true)}
          className="grid size-9 shrink-0 place-items-center rounded text-white/80 hover:bg-white/15 max-md:ml-auto"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-current stroke-2"
          >
            <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={leave}
          className="shrink-0 text-[14px] text-white/80 underline hover:text-white"
        >
          Sign out
        </button>
        <Btn
          kind="main"
          className="hover:bg-white hover:text-ink"
          disabled={!ready || !waiting}
          onClick={() => setOut(true)}
        >
          Publish{waiting ? ` (${waiting})` : ""}
        </Btn>
      </header>
      {error && (
        <div className="p-2">
          <Oops>{error}</Oops>
        </div>
      )}
      {!ready ? (
        <p className="p-8 text-dim">Loading…</p>
      ) : view == "edit" ? (
        <Edit
          id={doc}
          path={q.get("path") || pathOf(doc, docs)}
          go={q.get("go") ?? ""}
          open={open}
        />
      ) : view == "list" && KINDS[id] ? (
        <List key={id} kind={id} open={(i) => open(i)} />
      ) : view == "media" ? (
        <main className="w-full grow p-5 lg:px-8 lg:py-8">
          <h1 className="text-[30px] leading-tight font-bold">
            Pictures and videos
          </h1>
          <p className="mb-5 text-dim">
            Big pictures are made lighter as they upload.
          </p>
          <Library />
        </main>
      ) : view == "inbox" ? (
        <Inbox
          kind={BOXES[id] ? id : "applications"}
          go={(k) => to(`/admin/inbox/${k}`)}
        />
      ) : view == "people" ? (
        <People me={me} />
      ) : (
        <Home open={(i) => open(i)} to={to} publish={() => setOut(true)} />
      )}
      {find && <Find close={() => setFind(false)} open={open} />}
      {out && <Publish close={() => setOut(false)} open={(i) => open(i)} />}
      {clash && (
        <Modal
          title="Someone else changed this page"
          text={titleOf(clash, docs[clash])}
          close={() => load()}
          foot={
            <>
              <span />
              <Btn kind="main" onClick={() => load()}>
                Show their version
              </Btn>
            </>
          }
        >
          <p>
            They saved while you were typing, so your last change wasn’t kept.
            Load their version, then make it again.
          </p>
        </Modal>
      )}
    </div>
  );
}

function Home({
  open,
  to,
  publish,
}: {
  open: (id: string) => void;
  to: (p: string) => void;
  publish: () => void;
}) {
  const docs = useStore((s) => s.docs),
    drafts = useStore((s) => s.drafts),
    [counts, setCounts] = useState<
      Record<string, { all: number; week: number }>
    >({}),
    waiting = Object.entries(drafts).sort((a, b) => b[1].at - a[1].at);
  useEffect(() => {
    api<Record<string, { all: number; week: number }>>("inbox").then(
      setCounts,
      () => {},
    );
  }, []);
  return (
    <main className="mx-auto grid w-full max-w-[1240px] grow grid-cols-1 items-start gap-x-12 gap-y-8 p-5 lg:grid-cols-[1fr_330px] lg:py-8">
      <div>
        <h1 className="text-[30px] leading-tight font-bold">Pages</h1>
        <p className="mb-6 text-dim">
          Open one to change its words and pictures beside a live preview.
        </p>
        {GROUPS.map(([name, list]) => (
          <section key={name} className="mb-7">
            <h2 className="mb-2 font-bold">{name}</h2>
            <ul className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2">
              {list.map((p) => {
                const id = `page__${p}`;
                return (
                  <li key={p}>
                    <a
                      href={`/admin/edit/${id}`}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey) {
                          e.preventDefault();
                          open(id);
                        }
                      }}
                      className="flex min-h-13 items-center justify-between gap-3 rounded-md border border-line bg-white px-4 py-2 hover:border-ink"
                    >
                      <span className="min-w-0">
                        <b className="block truncate">{titleOf(id)}</b>
                      </span>
                      {drafts[id] ? (
                        <Chip tone="gold">Not published</Chip>
                      ) : (
                        name == "Main pages" && (
                          <span className="truncate text-[14px] text-dim">
                            {pathOf(id, docs)}
                          </span>
                        )
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <aside className="grid gap-8">
        <section>
          <h2 className="mb-2 text-[20px] font-bold">
            Waiting to be published
          </h2>
          {waiting.length ? (
            <>
              <ul className="divide-y divide-line border-y border-line">
                {waiting.slice(0, 6).map(([id, d]) => (
                  <li
                    key={id}
                    className="flex items-baseline justify-between gap-3 py-2.5"
                  >
                    <button
                      className="truncate text-left font-semibold hover:underline"
                      onClick={() =>
                        kindOf(id) == "list" || docs[id]?._deleted
                          ? publish()
                          : open(id)
                      }
                    >
                      {titleOf(id, docs[id])}
                    </button>
                    <span className="shrink-0 text-[14px] text-dim">
                      {when(d.at)}
                    </span>
                  </li>
                ))}
              </ul>
              <Btn kind="main" className="mt-3" onClick={publish}>
                Review and publish
              </Btn>
            </>
          ) : (
            <p className="text-dim">
              Nothing. The site shows the latest version.
            </p>
          )}
        </section>
        <section>
          <h2 className="mb-2 text-[20px] font-bold">Inbox</h2>
          <ul className="divide-y divide-line border-y border-line">
            {Object.entries(BOXES).map(([k, b]) => (
              <li key={k}>
                <button
                  onClick={() => to(`/admin/inbox/${k}`)}
                  className="flex w-full items-baseline justify-between gap-3 py-2.5 text-left hover:underline"
                >
                  <b>{b.name}</b>
                  <span className="text-[14px] text-dim">
                    {counts[k]
                      ? `${counts[k].week ? `${counts[k].week} this week, ` : ""}${counts[k].all.toLocaleString("en-IN")} in all`
                      : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </main>
  );
}

/** Looks through every word on the site and opens the field that holds it. */
function Find({
  close,
  open,
}: {
  close: () => void;
  open: (id: string, path?: string, go?: string) => void;
}) {
  const docs = useStore((s) => s.docs),
    [q, setQ] = useState(""),
    hits = useMemo(() => {
      const w = q.trim().toLowerCase(),
        l: { id: string; path: string; s: string }[] = [];
      if (w.length < 2) return l;
      for (const [id, d] of Object.entries(docs)) {
        if (kindOf(id) == "list" || d._deleted) continue;
        texts(d, (s, path) => {
          if (
            l.length < 80 &&
            !/(^|\.)(src|slug|id)$/.test(path) &&
            s
              .replace(/<[^>]+>/g, "")
              .toLowerCase()
              .includes(w)
          )
            l.push({ id, path, s: s.replace(/<[^>]+>|&nbsp;/g, " ") });
        });
      }
      return l;
    }, [q, docs]);
  const cut = (s: string) => {
    const i = s.toLowerCase().indexOf(q.trim().toLowerCase()),
      a = Math.max(0, i - 40);
    return (
      <>
        {a > 0 && "…"}
        {s.slice(a, i)}
        <mark className="bg-gold/50">{s.slice(i, i + q.trim().length)}</mark>
        {s.slice(i + q.trim().length, i + 110)}
      </>
    );
  };
  return (
    <Modal title="Find any text" close={close}>
      <input
        autoFocus
        type="search"
        aria-label="Words to find"
        placeholder="Type words you see on the site"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className={box}
      />
      <ul className="mt-3 divide-y divide-line">
        {hits.map((h) => (
          <li key={h.id + h.path}>
            <button
              className="w-full py-2.5 text-left hover:bg-wash"
              onClick={() => {
                close();
                open(h.id, undefined, h.path);
              }}
            >
              <span className="block">{cut(h.s)}</span>
              <span className="block text-[14px] text-dim">
                {titleOf(h.id, docs[h.id])}, {where(h.path)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {q.trim().length > 1 && !hits.length && (
        <p className="mt-4 text-dim">No text on the site matches.</p>
      )}
    </Modal>
  );
}
