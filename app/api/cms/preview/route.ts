import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { me } from "@/lib/cms/access";

/** Shows this browser the unpublished version of the site, or goes back to the public one. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams,
    path = q.get("path") ?? "/",
    to = /^\/(?![/\\])/.test(path) ? path : "/";
  if (q.has("off")) {
    (await draftMode()).disable();
    redirect(to);
  }
  if (!(await me())) redirect("/login");
  (await draftMode()).enable();
  redirect(to);
}
