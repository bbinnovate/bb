import { revalidatePath, revalidateTag } from "next/cache";
import { fail, guard, reply } from "@/lib/cms/access";
import { ID, publish } from "@/lib/cms/edit";

export const maxDuration = 60;
export const POST = guard(async (req, me) => {
  const { ids } = await req.json();
  if (!Array.isArray(ids) || !ids.length || !ids.every((i) => ID.test(i)))
    return fail(400, "Choose what to publish.");
  const r = await publish(ids, me.email);
  revalidateTag("cms");
  revalidatePath("/", "layout");
  return reply(r);
});
