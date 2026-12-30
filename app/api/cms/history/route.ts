import { fail, guard, reply } from "@/lib/cms/access";
import { over } from "@/lib/cms/base";
import { ID, save, state, versions } from "@/lib/cms/edit";
import type { Doc } from "@/lib/cms/store";

export const GET = guard(async (req) => {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!ID.test(id)) return fail(400, "Which page?");
  const [list, { first }] = await Promise.all([versions(id), state()]);
  return reply({
    versions: list.map(({ key, at, by, data }) => ({
      key,
      at,
      by,
      deleted: !!data._deleted,
    })),
    original: !!first[id],
  });
});
/** Brings an earlier version back as a draft, to look at before publishing it. */
export const POST = guard(async (req, me) => {
  const { id, key } = await req.json();
  if (!ID.test(id)) return fail(400, "Which page?");
  const { first, live } = await state(),
    v =
      key == "original"
        ? { data: {} }
        : (await versions(id)).find((v) => v.key == key);
  if (!v) return fail(404, "That version is gone.");
  const next = over(first[id], v.data) as Doc;
  if (live[id]?._deleted && !next._deleted) next._deleted = false;
  await save(id, next, null, me.email);
  return reply({ ok: true });
});
