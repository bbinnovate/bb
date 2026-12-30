import { randomUUID } from "node:crypto";
import { adminDB, adminFiles, FILES } from "@/lib/firebase-admin";
import { fail, guard, reply } from "@/lib/cms/access";
import { state } from "@/lib/cms/edit";
import { MEDIA } from "@/lib/cms/store";

const KINDS: Record<string, [string, number]> = {
  "image/webp": ["webp", 15],
  "image/jpeg": ["jpg", 15],
  "image/png": ["png", 15],
  "image/gif": ["gif", 15],
  "image/avif": ["avif", 15],
  "video/mp4": ["mp4", 200],
  "video/webm": ["webm", 200],
};
const all = () => adminDB().collection(MEDIA);

export const GET = guard(async () =>
  reply({
    files: (await all().orderBy("at", "desc").get()).docs
      .filter((d) => d.data().ready)
      .map((d) => ({ id: d.id, ...d.data() })),
  }),
);
/** Opens an upload. The browser then sends the file straight to storage, so its size isn't limited by this server. */
export const POST = guard(async (req, me) => {
  const { name, type, size } = await req.json(),
    kind = KINDS[type];
  if (!kind)
    return fail(
      415,
      "Use a JPG, PNG, WebP, GIF or AVIF picture, or an MP4 video.",
    );
  if (!(size > 0) || size > kind[1] * 1048576)
    return fail(413, `That file is too big. The limit is ${kind[1]} MB.`);
  const clean =
      String(name)
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "file",
    path = `cms/${Date.now().toString(36)}-${clean}.${kind[0]}`,
    token = randomUUID();
  const [url] = await adminFiles()
    .file(path)
    .createResumableUpload({
      origin: req.headers.get("origin") ?? undefined,
      metadata: {
        contentType: type,
        cacheControl: "public, max-age=31536000, immutable",
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });
  const doc = await all().add({
    name: String(name).slice(0, 200),
    path,
    type,
    size,
    src: `${FILES()}/v0/b/${adminFiles().name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`,
    at: Date.now(),
    by: me.email,
    ready: false,
  });
  return reply({ id: doc.id, url });
});
export const PUT = guard(async (req) => {
  const { id, w, h } = await req.json(),
    ref = all().doc(String(id)),
    d = (await ref.get()).data();
  if (!d) return fail(404, "That upload has ended. Try again.");
  const [there] = await adminFiles().file(d.path).exists();
  if (!there) return fail(409, "The file didn’t arrive. Try again.");
  const add = {
    ready: true,
    ...(w > 0 && h > 0 ? { w: Math.round(w), h: Math.round(h) } : {}),
  };
  await ref.update(add);
  return reply({ file: { id, ...d, ...add } });
});
/** Only uploads made here can be removed, and only when nothing on the site or in a draft uses them. */
export const DELETE = guard(async (req) => {
  const { id } = await req.json(),
    ref = all().doc(String(id)),
    d = (await ref.get()).data();
  if (!d) return fail(404, "That file is already gone.");
  const { now, live } = await state();
  if (JSON.stringify([now, live]).includes(encodeURIComponent(d.path)))
    return fail(409, "This file is in use. Replace it on the page first.");
  await adminFiles().file(d.path).delete({ ignoreNotFound: true });
  await ref.delete();
  return reply({ ok: true });
});
