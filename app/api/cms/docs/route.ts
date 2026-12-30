import { adminDB } from "@/lib/firebase-admin";
import { fail, guard, reply } from "@/lib/cms/access";
import { ID, save, state } from "@/lib/cms/edit";
import { DRAFTS } from "@/lib/cms/store";

/** Everything the editor needs: each document as it stands, what the site shows now, and who changed what. */
export const GET = guard(async () => {
  const { now, live, drafts, first } = await state(),
    show = Object.fromEntries(
      Object.entries(now).filter(([id, d]) => !d._deleted || drafts[id]),
    );
  return reply({
    docs: show,
    live: Object.fromEntries(
      Object.keys(drafts).map((id) => [
        id,
        live[id]?._deleted ? null : (live[id] ?? null),
      ]),
    ),
    drafts: Object.fromEntries(
      Object.entries(drafts).map(([id, d]) => [
        id,
        { rev: d.rev, at: d.at, by: d.by },
      ]),
    ),
    first: Object.keys(first),
  });
});
export const PUT = guard(async (req, me) => {
  const { id, data, rev } = await req.json();
  if (!ID.test(id) || !data || typeof data != "object")
    return fail(400, "This change couldn’t be read.");
  if (JSON.stringify(data).length > 9e5)
    return fail(413, "This is too long to save. Split it into two.");
  const r = await save(id, data, Number(rev) || 0, me.email);
  return r
    ? reply(r)
    : fail(409, "Someone else changed this while you were editing.");
});
/** Throws a draft away: the site's version comes back. */
export const DELETE = guard(async (req) => {
  const { ids } = await req.json();
  if (!Array.isArray(ids) || !ids.every((i) => ID.test(i)))
    return fail(400, "This change couldn’t be read.");
  const batch = adminDB().batch();
  ids
    .slice(0, 400)
    .forEach((i) => batch.delete(adminDB().collection(DRAFTS).doc(i)));
  await batch.commit();
  return reply({ ok: true });
});
