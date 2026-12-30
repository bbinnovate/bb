import { adminAuth, adminDB } from "@/lib/firebase-admin";
import { fail, guard, reply } from "@/lib/cms/access";
import { ACCESS } from "@/lib/cms/store";

const all = () => adminDB().collection(ACCESS);
/** Who can sign in here, and who could sign in to the previous panel. */
export const GET = guard(async (_, me) => {
  const [here, before] = await Promise.all([
      all().get(),
      adminDB().collection("users").where("role", "==", "admin").get(),
    ]),
    in_ = new Set(here.docs.map((d) => d.id));
  return reply({
    me,
    people: here.docs.map((d) => ({ uid: d.id, ...d.data() })),
    before: before.docs
      .filter((d) => !in_.has(d.id) && d.id != me.uid)
      .map((d) => ({
        uid: d.id,
        email: d.data().email ?? "",
        name: d.data().name ?? "",
      })),
  });
}, "admin");
/** Gives an account access, creating it first when the address is new. */
export const POST = guard(async (req, me) => {
  const { email, name = "", role, password } = await req.json();
  if (!/^\S+@\S+\.\S+$/.test(email ?? ""))
    return fail(400, "Check the email address.");
  if (role != "admin" && role != "editor")
    return fail(400, "Choose what they can do.");
  let user = await adminAuth()
    .getUserByEmail(email)
    .catch(() => null);
  if (!user) {
    if (String(password ?? "").length < 10)
      return fail(
        400,
        "This person is new. Give them a password of at least 10 characters.",
      );
    user = await adminAuth().createUser({
      email,
      password,
      displayName: String(name).slice(0, 80),
    });
  }
  await all()
    .doc(user.uid)
    .set({
      email: user.email,
      name: String(name).slice(0, 80),
      role,
      at: Date.now(),
      by: me.email,
    });
  return reply({ ok: true });
}, "admin");
export const DELETE = guard(async (req, me) => {
  const { uid } = await req.json();
  if (uid == me.uid) return fail(400, "You can’t remove yourself.");
  await all().doc(String(uid)).delete();
  await adminAuth()
    .revokeRefreshTokens(String(uid))
    .catch(() => {});
  return reply({ ok: true });
}, "admin");
/** Changes your own password. */
export const PATCH = guard(async (req, me) => {
  const { password } = await req.json();
  if (String(password ?? "").length < 10)
    return fail(400, "Use at least 10 characters.");
  await adminAuth().updateUser(me.uid, { password });
  return reply({ ok: true });
});
