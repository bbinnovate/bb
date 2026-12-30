import { cookies, draftMode } from "next/headers";
import { adminAuth, connected } from "@/lib/firebase-admin";
import { COOKIE, DAYS, fail, reply, roleOf, sameSite } from "@/lib/cms/access";
import { OPEN } from "@/lib/cms/open";

/** Swaps a fresh Firebase sign-in for this site's own cookie, which scripts on the page can't read. */
export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403, "This request came from another site.");
  if (!OPEN) return fail(403, "The admin panel isn’t open yet.");
  if (!connected()) return fail(503, "The database isn’t connected here.");
  const { idToken } = await req.json().catch(() => ({}));
  try {
    const t = await adminAuth().verifyIdToken(String(idToken));
    if (Date.now() / 1000 - t.auth_time > 300)
      return fail(401, "Sign in again.");
    if (!(await roleOf(t.uid)))
      return fail(
        403,
        "This account has no access to the admin panel. Ask an admin to add it under People.",
      );
    const expiresIn = DAYS * 864e5;
    (await cookies()).set(
      COOKIE,
      await adminAuth().createSessionCookie(String(idToken), { expiresIn }),
      {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: expiresIn / 1000,
      },
    );
    return reply({ ok: true });
  } catch {
    return fail(401, "Sign in again.");
  }
}
export async function DELETE(req: Request) {
  if (!sameSite(req)) return fail(403, "This request came from another site.");
  (await cookies()).delete(COOKIE);
  (await draftMode()).disable();
  return reply({ ok: true });
}
