import { adminDB } from "@/lib/firebase-admin";
import { fail, guard, reply } from "@/lib/cms/access";
import { INBOX, type Doc } from "@/lib/cms/store";

// What visitors sent through the site's forms, old and new. The entries themselves are only read;
// statuses and notes are kept beside them.
const FROM: Record<string, string> = {
  applications: "careerApplications",
  contact: "contactSubmissions",
  estimates: "calculatorApplications",
  clients: "clientApplications",
  ads: "adsEnquiries",
};
const time = (v: unknown): number => {
  const t = v as {
    toMillis?: () => number;
    seconds?: number;
    _seconds?: number;
  } | null;
  return (
    t?.toMillis?.() ??
    ((t?.seconds ?? t?._seconds)
      ? (t.seconds ?? t._seconds)! * 1000
      : typeof v == "number"
        ? v
        : Date.parse(String(v)) || 0)
  );
};

export const GET = guard(async (req) => {
  const kind = new URL(req.url).searchParams.get("kind") ?? "";
  if (!kind) {
    // the numbers on the first screen
    const week = new Date(Date.now() - 7 * 864e5);
    return reply(
      Object.fromEntries(
        await Promise.all(
          Object.entries(FROM).map(async ([k, c]) => {
            const [all, fresh] = await Promise.all([
              adminDB().collection(c).count().get(),
              adminDB()
                .collection(c)
                .where("createdAt", ">=", week)
                .count()
                .get(),
            ]);
            return [k, { all: all.data().count, week: fresh.data().count }];
          }),
        ),
      ),
    );
  }
  if (!FROM[kind]) return fail(404, "No such list.");
  const [rows, marks] = await Promise.all([
      adminDB().collection(FROM[kind]).get(),
      adminDB().collection(INBOX).where("kind", "==", kind).get(),
    ]),
    kept = new Map(marks.docs.map((d) => [d.id, d.data()]));
  const list = rows.docs
    .map((d) => {
      const { createdAt, ...x } = d.data() as Doc,
        m = kept.get(`${kind}__${d.id}`);
      return {
        ...x,
        id: d.id,
        at: time(createdAt),
        status: m?.status ?? "",
        note: m?.note ?? "",
      };
    })
    .sort((a, b) => b.at - a.at);
  // sent in pieces: thousands of applications are more than one plain response may hold
  const enc = new TextEncoder();
  let i = 0;
  return new Response(
    new ReadableStream({
      pull(c) {
        if (i == 0) c.enqueue(enc.encode("["));
        const part = list.slice(i, i + 200);
        if (part.length)
          c.enqueue(
            enc.encode(
              (i ? "," : "") + part.map((r) => JSON.stringify(r)).join(","),
            ),
          );
        i += 200;
        if (i >= list.length) {
          c.enqueue(enc.encode("]"));
          c.close();
        }
      },
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store",
      },
    },
  );
});
export const PATCH = guard(async (req, me) => {
  const { kind, id, status, note } = await req.json();
  if (!FROM[kind] || !/^[\w-]{1,128}$/.test(id))
    return fail(400, "Which entry?");
  const set: Doc = { kind, at: Date.now(), by: me.email };
  if (typeof status == "string") set.status = status.slice(0, 40);
  if (typeof note == "string") set.note = note.slice(0, 5000);
  await adminDB()
    .collection(INBOX)
    .doc(`${kind}__${id}`)
    .set(set, { merge: true });
  return reply({ ok: true });
});
