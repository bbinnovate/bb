"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { api, type Doc } from "./store";
import { box, Btn, Chip, cn, Oops, Pick } from "./ui";

type Row = Doc & { id: string; at: number; status: string; note: string };
export const BOXES: Record<
  string,
  { name: string; who: string; about: (r: Row) => string; states: string[] }
> = {
  applications: {
    name: "Job applications",
    who: "applicants",
    about: (r) => r.jobTitle ?? "",
    states: ["Shortlisted", "Interview", "Hired", "Rejected"],
  },
  contact: {
    name: "Contact form",
    who: "enquiries",
    about: (r) =>
      r.company ||
      (Array.isArray(r.services) ? r.services.join(", ") : r.services) ||
      "",
    states: ["Replied", "Won", "Closed", "Spam"],
  },
  estimates: {
    name: "Cost estimates",
    who: "estimates",
    about: (r) => String(r.serviceCalculator ?? "").replace(/-/g, " "),
    states: ["Replied", "Won", "Closed", "Spam"],
  },
  clients: {
    name: "Client registrations",
    who: "clients",
    about: (r) => r.contactPerson ?? "",
    states: ["Checked", "Onboarded", "Closed"],
  },
  ads: {
    name: "Ad page leads",
    who: "leads",
    about: (r) => r.brand || r.brandName || r.profile || "",
    states: ["Replied", "Won", "Closed", "Spam"],
  },
};
const NAME: Record<string, string> = {
  jobTitle: "Job",
  cvUrl: "CV",
  cvFilename: "CV file",
  gstin: "GSTIN",
  serviceCalculator: "Estimator",
  finalPrice: "Final price",
  companyName: "Company",
  contactPerson: "Contact person",
  performanceMarketing: "Performance marketing",
  adBudget: "Ad budget",
  agreementTimestamp: "Agreed on",
  termsVersion: "Terms version",
  customFields: "Extra answers",
};
const label = (k: string) =>
  NAME[k] ??
  k
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/^Utm/, "UTM");
const nameOf = (r: Row) =>
    r.name || r.companyName || r.email || "No name (unfinished)",
  day = (t: number) =>
    t
      ? new Date(t).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        })
      : "No date";
const HIDE = new Set([
    "id",
    "at",
    "status",
    "note",
    "draftEmailSent",
    "cvSize",
    "cvFilename",
    "updatedAt",
  ]),
  flat = (v: unknown): string =>
    v == null
      ? ""
      : Array.isArray(v)
        ? v.map(flat).filter(Boolean).join("; ")
        : typeof v == "object"
          ? "seconds" in v || "_seconds" in v
            ? day(((v as Doc).seconds ?? (v as Doc)._seconds) * 1000)
            : Object.entries(v)
                .filter(([, x]) => flat(x))
                .map(([k, x]) => `${label(k)}: ${flat(x)}`)
                .join(", ")
          : String(v);

/** Everything the site's forms have received, from the first day of the old site. */
export function Inbox({ kind, go }: { kind: string; go: (k: string) => void }) {
  const B = BOXES[kind] ?? BOXES.applications,
    [rows, setRows] = useState<Row[] | null>(null),
    [error, setError] = useState(""),
    [q, setQ] = useState(""),
    [about, setAbout] = useState(""),
    [state, setState] = useState(""),
    [span, setSpan] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [many, setMany] = useState(80),
    [on, setOn] = useState(""),
    find = useDeferredValue(q.trim().toLowerCase());
  useEffect(() => {
    let off = false;
    setRows(null);
    setError("");
    setAbout("");
    setState("");
    setOn("");
    setQ("");
    api<Row[]>(`inbox?kind=${kind}`).then(
      (r) => {
        if (!off) setRows(r);
      },
      (e) => {
        if (!off) setError(e.message);
      },
    );
    return () => {
      off = true;
    };
  }, [kind]);
  const subjects = useMemo(() => {
    const m = new Map<string, number>();
    rows?.forEach((r) => {
      const a =
        kind == "applications"
          ? r.jobTitle
          : kind == "estimates"
            ? r.serviceCalculator
            : "";
      if (a) m.set(a, (m.get(a) ?? 0) + 1);
    });
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [rows, kind]);
  const list = useMemo(() => {
    const since =
        span == "range"
          ? from
            ? Date.parse(from + "T00:00:00+05:30")
            : 0
          : span
            ? Date.now() - +span * 864e5
            : 0,
      until =
        span == "range" && to ? Date.parse(to + "T23:59:59+05:30") : Infinity;
    return (rows ?? []).filter(
      (r) =>
        (!about || r.jobTitle == about || r.serviceCalculator == about) &&
        (!state || (state == "none" ? !r.status : r.status == state)) &&
        r.at >= since &&
        r.at <= until &&
        (!find ||
          `${r.name} ${r.email} ${r.phone} ${r.companyName} ${r.company} ${r.message} ${r.jobTitle} ${r.note}`
            .toLowerCase()
            .includes(find)),
    );
  }, [rows, about, state, span, from, to, find]);
  const row = rows?.find((r) => r.id == on);
  const mark = (id: string, p: Partial<Row>) => {
    const was = rows!;
    setRows(was.map((r) => (r.id == id ? { ...r, ...p } : r)));
    api("inbox", "PATCH", { kind, id, ...p }).catch((e) => {
      setRows(was);
      setError(e.message);
    });
  };
  const save = () => {
    // opens cleanly in Excel, and no cell can run as a formula
    const keys = [...new Set(list.flatMap((r) => Object.keys(r)))].filter(
        (k) => !["id", "at", "draftEmailSent"].includes(k),
      ),
      cell = (v: string) =>
        `"${(/^[=@\t\r]|^[+-](?!\d)/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
    const csv =
        "\ufeff" +
        [
          ["Received", ...keys.map(label)],
          ...list.map((r) => [
            r.at
              ? new Date(r.at).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })
              : "",
            ...keys.map((k) => flat(r[k])),
          ]),
        ]
          .map((l) => l.map(cell).join(","))
          .join("\r\n"),
      a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <main className="flex min-h-0 grow flex-col">
      <nav
        aria-label="Inbox"
        className="flex shrink-0 gap-1 overflow-x-auto border-b border-line px-4"
      >
        {Object.entries(BOXES).map(([k, b]) => (
          <button
            key={k}
            aria-current={k == kind ? "page" : undefined}
            onClick={() => go(k)}
            className={cn(
              "h-12 shrink-0 border-b-3 px-3 text-[15px] font-semibold",
              k == kind
                ? "border-gold"
                : "border-transparent text-dim hover:text-ink",
            )}
          >
            {b.name}
          </button>
        ))}
      </nav>
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <input
          type="search"
          aria-label="Search"
          placeholder="Name, email, phone or words"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setMany(80);
          }}
          className={`${box} h-10 w-70`}
        />
        {subjects.length > 1 && (
          <Pick
            aria-label={kind == "applications" ? "Job" : "Estimator"}
            className="w-auto max-w-70"
            value={about}
            onChange={setAbout}
            options={[
              ["", kind == "applications" ? "All jobs" : "All estimators"],
              ...subjects.map(
                ([s, n]) => [s, `${s} (${n})`] as [string, string],
              ),
            ]}
          />
        )}
        <Pick
          aria-label="Status"
          className="w-auto"
          value={state}
          onChange={setState}
          options={[
            ["", "Any status"],
            ["none", "No status yet"],
            ...B.states.map((s) => [s, s] as [string, string]),
          ]}
        />
        <Pick
          aria-label="Received"
          className="w-auto"
          value={span}
          onChange={setSpan}
          options={[
            ["", "Any date"],
            ["1", "Last 24 hours"],
            ["7", "Last 7 days"],
            ["30", "Last 30 days"],
            ["90", "Last 90 days"],
            ["range", "Between dates"],
          ]}
        />
        {span == "range" && (
          <>
            <input
              type="date"
              aria-label="From"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={`${box} h-10 w-auto`}
            />
            <input
              type="date"
              aria-label="To"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={`${box} h-10 w-auto`}
            />
          </>
        )}
        <span className="ml-auto text-[15px] text-dim">
          {rows
            ? `${list.length.toLocaleString("en-IN")} ${list.length == rows.length ? B.who : `of ${rows.length.toLocaleString("en-IN")}`}`
            : ""}
        </span>
        <Btn disabled={!list.length} onClick={save}>
          Download CSV
        </Btn>
      </div>
      <div
        className={cn("grid min-h-0 grow", row && "lg:grid-cols-[1fr_440px]")}
      >
        <div className={cn("min-h-0 overflow-y-auto", row && "max-lg:hidden")}>
          <div className="p-4 empty:hidden">
            <Oops>{error}</Oops>
            {!rows && !error && <p className="text-dim">Loading…</p>}
            {rows && !list.length && (
              <p className="text-dim">Nothing matches these filters.</p>
            )}
          </div>
          <ul>
            {list.slice(0, many).map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  aria-pressed={r.id == on}
                  onClick={() => setOn(r.id)}
                  className={cn(
                    "grid w-full grid-cols-[1fr_auto] items-center gap-x-4 border-b border-line px-4 py-2.5 text-left sm:grid-cols-[1.1fr_1.2fr_auto_auto]",
                    r.id == on ? "bg-gold/20" : "hover:bg-wash",
                  )}
                >
                  <b className="truncate">{nameOf(r)}</b>
                  <span className="truncate text-[15px] text-dim max-sm:order-last">
                    {B.about(r)}
                  </span>
                  <span className="min-w-22 text-right">
                    {r.status && (
                      <Chip
                        tone={
                          /Hired|Won|Onboarded/.test(r.status)
                            ? "gold"
                            : /Rejected|Spam|Closed/.test(r.status)
                              ? "grey"
                              : "blue"
                        }
                      >
                        {r.status}
                      </Chip>
                    )}
                  </span>
                  <span className="w-26 text-right text-[14px] text-dim">
                    {day(r.at)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {list.length > many && (
            <Btn className="m-4" onClick={() => setMany(many + 200)}>
              Show more ({(list.length - many).toLocaleString("en-IN")} left)
            </Btn>
          )}
        </div>
        {row && (
          <aside
            className="min-h-0 overflow-y-auto border-line p-5 lg:border-l"
            key={row.id}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[24px] leading-tight font-bold break-words">
                {nameOf(row)}
              </h2>
              <Btn small kind="quiet" onClick={() => setOn("")}>
                Close
              </Btn>
            </div>
            <p className="mb-4 text-dim">
              {day(row.at)}
              {B.about(row) && `, ${B.about(row)}`}
            </p>
            <div className="mb-5 flex flex-wrap gap-2">
              {/^https:/.test(row.cvUrl ?? "") && (
                <a
                  href={row.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center rounded-md bg-gold px-4 font-semibold hover:bg-ink hover:text-white"
                >
                  Open CV
                </a>
              )}
              {row.email && (
                <a
                  href={`mailto:${row.email}`}
                  className="inline-flex h-10 items-center rounded-md border border-line px-4 font-semibold hover:border-ink"
                >
                  Email
                </a>
              )}
              {row.phone && (
                <a
                  href={`tel:${row.phone}`}
                  className="inline-flex h-10 items-center rounded-md border border-line px-4 font-semibold hover:border-ink"
                >
                  Call
                </a>
              )}
            </div>
            <label className="mb-4 grid gap-1 text-[14px] font-semibold">
              Status
              <Pick
                value={row.status}
                onChange={(s) => mark(row.id, { status: s })}
                options={[
                  ["", "No status yet"],
                  ...B.states.map((s) => [s, s] as [string, string]),
                ]}
              />
            </label>
            <Note row={row} save={(note) => mark(row.id, { note })} />
            <dl className="mt-5 grid gap-3">
              {Object.entries(row)
                .filter(([k, v]) => !HIDE.has(k) && k != "cvUrl" && flat(v))
                .map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[14px] text-dim">{label(k)}</dt>
                    <dd className="break-words whitespace-pre-line">
                      {typeof v == "string" && /^https?:\/\//.test(v) ? (
                        <a
                          className="underline"
                          href={v}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {v}
                        </a>
                      ) : k == "quote" && Array.isArray(v) ? (
                        <ul className="grid gap-1.5">
                          {v.map((x: Doc, i) => (
                            <li
                              key={i}
                              className="border-l-3 border-line pl-2.5"
                            >
                              {flat(x)}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        flat(v)
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
          </aside>
        )}
      </div>
    </main>
  );
}
function Note({ row, save }: { row: Row; save: (s: string) => void }) {
  const [v, set] = useState(row.note);
  return (
    <label className="grid gap-1 text-[14px] font-semibold">
      Private note
      <textarea
        rows={3}
        value={v}
        onChange={(e) => set(e.target.value)}
        onBlur={() => v != row.note && save(v)}
        className={box}
        placeholder="Only people with access to this panel see it"
      />
    </label>
  );
}
