import "server-only";
import { cookies } from "next/headers";
import { adminAuth, adminDB, connected } from "@/lib/firebase-admin";
import { OPEN } from "./open";
import { ACCESS } from "./store";

export type Role = "owner" | "admin" | "editor";
export type Me = { uid: string; email: string; role: Role };
export const COOKIE = "bb-cms",
  DAYS = 7;
// The agency's own admin account. It can always sign in; it gives everyone else their access.
const OWNER = process.env.CMS_OWNER_UID || "oNPQtWZYYodI7MR3vrZtA61fshH3";

export async function roleOf(uid: string): Promise<Role | null> {
  if (uid == OWNER) return "owner";
  const role = (await adminDB().collection(ACCESS).doc(uid).get()).data()?.role;
  return role == "admin" || role == "editor" ? role : null;
}
/** Whoever is signed in to the CMS, checked against the access list each time. */
export async function me(): Promise<Me | null> {
  if (!OPEN) return null;
  const cookie = (await cookies()).get(COOKIE)?.value;
  if (!cookie || !connected()) return null;
  try {
    const t = await adminAuth().verifySessionCookie(cookie, true),
      role = await roleOf(t.uid);
    return role && { uid: t.uid, email: t.email ?? "", role };
  } catch {
    return null;
  }
}

export const fail = (status: number, error: string, more = {}) =>
  Response.json(
    { error, ...more },
    { status, headers: { "Cache-Control": "no-store" } },
  );
export const reply = (data: unknown) =>
  Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
/** Wraps a CMS route: signed in, right role, and for changes, sent from this site. */
export const guard =
  (
    run: (req: Request, me: Me) => Promise<Response>,
    need: "any" | "admin" = "any",
  ) =>
  async (req: Request) => {
    if (req.method != "GET" && !sameSite(req))
      return fail(403, "This request came from another site.");
    if (!OPEN) return fail(403, "The admin panel isn’t open yet.");
    const who = await me();
    if (!who)
      return fail(
        401,
        "Your sign-in has ended. Sign in again to keep working.",
      );
    if (need == "admin" && who.role == "editor")
      return fail(403, "Only an admin can do this.");
    try {
      return await run(req, who);
    } catch (e) {
      console.error("cms", new URL(req.url).pathname, (e as Error).message);
      return fail(500, "That didn’t go through. Try again in a moment.");
    }
  };
export function sameSite(req: Request) {
  const o = req.headers.get("origin");
  try {
    return (
      !!o &&
      new URL(o).host ==
        (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))
    );
  } catch {
    return false;
  }
}
