"use client";
import { useState } from "react";
import { At, Fields, Ic } from "./form";
import { KINDS, kindOf, pathOf, titleOf, when } from "./labels";
import { Shot } from "./media";
import {
  blank,
  change,
  discard,
  fresh,
  now,
  settle,
  slugify,
  useStore,
  type Doc,
} from "./store";
import { box, Btn, Chip, Modal, Oops, Pick } from "./ui";

const say = (v: string) => v.charAt(0) + v.slice(1).toLowerCase();
/** All case studies, posts, jobs and so on: open, reorder, add, copy, hide or remove. */
export function List({
  kind,
  open,
}: {
  kind: string;
  open: (id: string) => void;
}) {
  const docs = useStore((s) => s.docs),
    drafts = useStore((s) => s.drafts),
    live = useStore((s) => s.live),
    [q, setQ] = useState(""),
    [by, setBy] = useState(""),
    [add, setAdd] = useState(false),
    [teams, setTeams] = useState(false),
    K = KINDS[kind],
    ordered = ["service", "case", "job"].includes(kind);
  const order = (docs[`list__order-${kind}`]?.ids ?? []) as string[],
    place = (i: string) => {
      const n = order.indexOf(i);
      return n < 0 ? 1e6 : n;
    };
  const all = Object.entries(docs)
      .filter(([i]) => kindOf(i) == kind)
      .sort(([a, x], [b, y]) =>
        kind == "post"
          ? Date.parse(y.date || 0) - Date.parse(x.date || 0)
          : place(a) - place(b),
      ),
    service = (s: string) =>
      Object.values(docs).find((d) => d.board && d.slug == s && d.stops)
        ?.name ?? s,
    team = (s: string) =>
      ((docs.list__teams?.teams as Doc[]) ?? []).find((t) => t.slug == s)
        ?.name ?? "";
  const list = all.filter(
    ([i, d]) =>
      (!q || titleOf(i, d).toLowerCase().includes(q.toLowerCase())) &&
      (!by || d.service == by || d.team == by || d.category == by),
  );
  const move = (i: number, to: number) => {
    const ids = all.map(([x]) => x),
      [x] = ids.splice(i, 1);
    ids.splice(to, 0, x);
    change(`list__order-${kind}`, "ids", ids, 0);
  };
  const copy = async (id: string, d: Doc) => {
    const to = fresh(kind),
      k = kind == "case" ? "client" : kind == "service" ? "name" : "title";
    const { _deleted, ...rest } = structuredClone(d);
    void _deleted;
    change(
      to,
      "",
      {
        ...rest,
        [k]: `${d[k]} copy`,
        ...(d.slug ? { slug: `${d.slug}-copy` } : {}),
        ...(kind == "post" ? { date: new Date().toISOString() } : {}),
      },
      0,
    );
    await settle().catch(() => {});
    open(to);
  };
  const remove = (id: string, d: Doc) => {
    const isNew = live[id] === null || (!(id in live) && !!drafts[id]);
    if (
      confirm(
        isNew
          ? `Delete “${titleOf(id, d)}”? It was never published, so it can’t be brought back.`
          : `Remove “${titleOf(id, d)}” from the site? It goes when you publish, and History keeps it.`,
      )
    ) {
      if (isNew) discard([id]);
      else change(id, "_deleted", true, 0);
    }
  };
  const filters: [string, string][] =
    kind == "case"
      ? all.reduce<[string, string][]>(
          (l, [, d]) =>
            l.some(([x]) => x == d.service)
              ? l
              : [...l, [d.service, service(d.service)]],
          [],
        )
      : kind == "job"
        ? all.reduce<[string, string][]>(
            (l, [, d]) =>
              !d.team || l.some(([x]) => x == d.team)
                ? l
                : [...l, [d.team, team(d.team)]],
            [],
          )
        : kind == "post"
          ? [...new Set(all.map(([, d]) => d.category as string))].map((c) => [
              c,
              say(c),
            ])
          : [];
  return (
    <main className="mx-auto w-full max-w-[1080px] grow p-5 lg:py-8">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] leading-tight font-bold">{K.many}</h1>
          <p className="text-dim">{K.about}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {kind == "job" && <Btn onClick={() => setTeams(true)}>Teams</Btn>}
          {kind != "estimator" && (
            <Btn kind="main" onClick={() => setAdd(true)}>
              New {K.one}
            </Btn>
          )}
        </div>
      </header>
      {all.length > 6 && (
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="search"
            aria-label={`Search ${K.many.toLowerCase()}`}
            placeholder="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={`${box} h-10 max-w-70`}
          />
          {filters.length > 1 && (
            <Pick
              aria-label="Filter"
              className="w-auto"
              value={by}
              onChange={setBy}
              options={[["", "All"], ...filters]}
            />
          )}
        </div>
      )}
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {list.map(([id, d]) => {
          const i = all.findIndex(([x]) => x == id),
            pic = d.hero ?? d.cover ?? d.listImages?.[0],
            gone = !!d._deleted,
            name = titleOf(id, d),
            ahead = kind == "post" && Date.parse(d.date) > Date.now();
          return (
            <li
              key={id}
              className="flex items-center gap-3 p-2.5 pr-3 max-sm:flex-wrap"
            >
              {pic && (
                <Shot f={pic} className="h-14 w-20 shrink-0 rounded-sm" />
              )}
              <button
                type="button"
                disabled={gone}
                onClick={() => open(id)}
                className="min-w-0 grow py-1.5 text-left disabled:opacity-50 max-sm:basis-1/2"
              >
                <b
                  className={`block truncate text-[17px] ${gone ? "line-through" : "hover:underline"}`}
                >
                  {name}
                </b>
                <span className="block truncate text-[14px] text-dim">
                  {kind == "case"
                    ? `${service(d.service)}. ${d.line}`
                    : kind == "job"
                      ? team(d.team) || "No team"
                      : kind == "post"
                        ? `${say(d.category)}, ${d.date ? new Date(d.date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "no date"}`
                        : pathOf(id, docs)}
                </span>
              </button>
              <span className="flex shrink-0 flex-wrap justify-end gap-1.5">
                {gone ? (
                  <Chip tone="red">Leaves on publish</Chip>
                ) : (
                  drafts[id] && (
                    <Chip tone="gold">
                      {live[id] === null
                        ? "New, not published"
                        : `Edited ${when(drafts[id].at)}`}
                    </Chip>
                  )
                )}
                {d.show === false && <Chip>Hidden</Chip>}
                {ahead && <Chip tone="blue">Scheduled</Chip>}
              </span>
              {gone ? (
                <Btn small onClick={() => change(id, "_deleted", false, 0)}>
                  Keep it
                </Btn>
              ) : (
                <span className="flex shrink-0 text-dim max-sm:ml-auto">
                  {ordered && !q && !by && (
                    <>
                      <Tool
                        label={`Move ${name} up`}
                        off={!i}
                        run={() => move(i, i - 1)}
                        d="M12 19V5M6 11l6-6 6 6"
                      />
                      <Tool
                        label={`Move ${name} down`}
                        off={i == all.length - 1}
                        run={() => move(i, i + 1)}
                        d="M12 5v14M6 13l6 6 6-6"
                      />
                    </>
                  )}
                  {kind != "estimator" && (
                    <>
                      <Tool
                        label={`Copy ${name}`}
                        run={() => copy(id, d)}
                        d="M9 9h11v11H9zM5 15H4V4h11v1"
                      />
                      <Tool
                        label={`Remove ${name}`}
                        run={() => remove(id, d)}
                        d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"
                      />
                    </>
                  )}
                </span>
              )}
            </li>
          );
        })}
        {!list.length && <li className="p-8 text-dim">Nothing matches.</li>}
      </ul>
      {add && <New kind={kind} close={() => setAdd(false)} open={open} />}
      {teams && (
        <Modal
          title="Teams"
          text="Jobs are grouped by these on the Careers page."
          close={() => setTeams(false)}
        >
          <At.Provider
            value={{ id: "list__teams", go: "teams", n: 1, typed: () => {} }}
          >
            <Fields path="" v={{ teams: docs.list__teams?.teams ?? [] }} />
          </At.Provider>
        </Modal>
      )}
    </main>
  );
}
const Tool = ({
  label,
  d,
  run,
  off,
}: {
  label: string;
  d: string;
  run: () => void;
  off?: boolean;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label.split(" ")[0]}
    disabled={off}
    onClick={run}
    className="grid size-9 place-items-center rounded hover:bg-wash hover:text-ink disabled:opacity-25"
  >
    <Ic d={d} />
  </button>
);

function New({
  kind,
  close,
  open,
}: {
  kind: string;
  close: () => void;
  open: (id: string) => void;
}) {
  const [name, setName] = useState(""),
    [slug, setSlug] = useState(""),
    docs = useStore((s) => s.docs),
    services = Object.entries(docs).filter(
      ([i, d]) => kindOf(i) == "service" && !d._deleted,
    ),
    [service, setService] = useState(services[0]?.[1].slug ?? ""),
    [error, setError] = useState(""),
    at = slug || slugify(name),
    K = KINDS[kind];
  const make = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give it a name first.");
    if (
      kind != "job" &&
      Object.entries(now().docs).some(
        ([i, d]) =>
          kindOf(i) == kind &&
          d.slug == at &&
          (kind != "case" || d.service == service),
      )
    )
      return setError("Another one already uses this web address.");
    const from = Object.entries(now().docs).find(
        ([i]) => kindOf(i) == kind,
      )?.[1],
      id = fresh(kind),
      t = name.trim(),
      text = [{ type: "paragraph", text: "" }],
      seo = {
        title: `${t} | Bombay Blokes`,
        description: "",
        image: { src: "/lp/poster-d.webp", alt: "" },
      };
    const d: Doc =
      kind == "post"
        ? {
            title: t,
            slug: at,
            category: "ALL",
            cover: { src: "", alt: "" },
            date: new Date().toISOString(),
            show: true,
            blocks: text,
          }
        : kind == "job"
          ? {
              title: t,
              team: "",
              immediate: false,
              show: true,
              slug: "",
              blocks: text,
            }
          : kind == "case"
            ? {
                ...(blank(from) as Doc),
                client: t,
                title: t,
                slug: at,
                service,
                light: "day",
                challenge: [""],
                steps: [{ title: "", text: "" }],
                result: [""],
                seo,
              }
            : {
                ...(blank(from) as Doc),
                name: t,
                slug: at,
                inSentence: t.toLowerCase(),
                board: {
                  name: t,
                  mr: "",
                  hi: "",
                  light: "day",
                  props: ["bench"],
                },
                stops: [{ title: "", text: "", tags: [] }],
                seo,
              };
    change(id, "", d, 0);
    try {
      await settle();
    } catch (x) {
      return setError((x as Error).message);
    }
    close();
    open(id);
  };
  return (
    <Modal
      title={`New ${K.one}`}
      text="It stays a draft until you publish it."
      close={close}
    >
      <form onSubmit={make} className="grid gap-4">
        <label className="grid gap-1 font-semibold">
          {kind == "case"
            ? "Client"
            : kind == "service"
              ? "Service name"
              : "Title"}
          <input
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            className={box}
          />
        </label>
        {kind == "case" && (
          <label className="grid gap-1 font-semibold">
            Service
            <Pick
              value={service}
              onChange={setService}
              options={services.map(([, d]) => [d.slug, d.name])}
            />
          </label>
        )}
        {kind != "job" && (
          <label className="grid gap-1 font-semibold">
            Web address
            <input
              value={at}
              onChange={(e) =>
                setSlug(
                  e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
                )
              }
              className={box}
            />
          </label>
        )}
        <Oops>{error}</Oops>
        <div>
          <Btn kind="main" type="submit">
            Create
          </Btn>
        </div>
      </form>
    </Modal>
  );
}
