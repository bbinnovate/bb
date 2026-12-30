"use client";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { titleOf } from "./labels";
import {
  addFile,
  api,
  dropFile,
  library,
  texts,
  thumb,
  useStore,
  type File as Item,
} from "./store";
import { box, Btn, Modal, Oops, Pick } from "./ui";

const MAX = 2400;
/** Phone and camera pictures are far bigger than any screen needs: send a 2400px WebP instead. */
async function lighter(
  f: File,
): Promise<{ blob: Blob; name: string; w: number; h: number }> {
  if (f.type.startsWith("video/")) return { blob: f, name: f.name, w: 0, h: 0 };
  const b = await createImageBitmap(f).catch(() => {
      throw new Error(
        `${f.name} can’t be opened as a picture. Use JPG, PNG or WebP.`,
      );
    }),
    k = Math.min(1, MAX / Math.max(b.width, b.height)),
    w = Math.round(b.width * k),
    h = Math.round(b.height * k);
  if (f.type == "image/gif" || (k == 1 && f.size < 3e5))
    return { blob: f, name: f.name, w: b.width, h: b.height };
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d")!.drawImage(b, 0, 0, w, h);
  const out = await new Promise<Blob | null>((r) =>
    c.toBlob(r, "image/webp", 0.86),
  );
  return out && out.type == "image/webp" && out.size < f.size
    ? { blob: out, name: f.name, w, h }
    : { blob: f, name: f.name, w: b.width, h: b.height };
}
export async function upload(
  f: File,
  tell: (part: number) => void,
): Promise<Item> {
  const { blob, name, w, h } = await lighter(f),
    { id, url } = await api<{ id: string; url: string }>("media", "POST", {
      name,
      type: blob.type,
      size: blob.size,
    });
  await new Promise<void>((ok, no) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", blob.type);
    x.upload.onprogress = (e) => tell(e.loaded / e.total);
    x.onload = () =>
      x.status < 300
        ? ok()
        : no(new Error("The file didn’t arrive. Try again."));
    x.onerror = () =>
      no(new Error("The connection dropped while uploading. Try again."));
    x.send(blob);
  });
  const { file } = await api<{ file: Item }>("media", "PUT", { id, w, h });
  addFile(file);
  return file;
}

export function useUpload(done?: (f: Item) => void) {
  const [part, setPart] = useState(-1),
    [error, setError] = useState("");
  const run = async (files: FileList | File[]) => {
    setError("");
    try {
      for (const f of [...files]) {
        setPart(0);
        const x = await upload(f, setPart);
        done?.(x);
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setPart(-1);
  };
  return {
    run,
    error,
    busy: part >= 0,
    label: part >= 0 ? `Uploading ${Math.round(part * 100)}%` : "",
  };
}

export function Shot({
  f,
  className = "",
}: {
  f: { src: string; type?: string };
  className?: string;
}) {
  if (!f.src) return <span className={`block bg-wash ${className}`} />;
  return f.type?.startsWith("video") || /\.(mp4|webm)(\?|$)/.test(f.src) ? (
    <video
      src={f.src}
      muted
      preload="metadata"
      className={`bg-ink object-cover ${className}`}
    />
  ) : (
    <img
      src={thumb(f.src)}
      alt=""
      loading="lazy"
      className={`bg-[repeating-conic-gradient(#d9d7d2_0_25%,#eceae6_0_50%)] bg-size-[16px_16px] object-contain ${className}`}
    />
  );
}

/** The library of pictures and videos, as a screen of its own or to choose one from. */
export function Library({
  choose,
  video,
}: {
  choose?: (f: Item) => void;
  video?: boolean;
}) {
  const files = useStore((s) => s.files),
    docs = useStore((s) => s.docs),
    [q, setQ] = useState(""),
    [from, setFrom] = useState("all"),
    [many, setMany] = useState(60),
    [open, setOpen] = useState<Item | null>(null),
    [error, setError] = useState(""),
    [over, setOver] = useState(false),
    input = useRef<HTMLInputElement>(null),
    find = useDeferredValue(q.toLowerCase());
  const up = useUpload((f) => choose?.(f));
  const all = useMemo(library, [files, docs]),
    used = useMemo(() => {
      const m = new Map<string, Set<string>>();
      for (const [id, d] of Object.entries(docs))
        texts(d, (s) => {
          if (/^(\/|https?:)/.test(s))
            (m.get(s) ?? m.set(s, new Set()).get(s)!).add(id);
        });
      return m;
    }, [docs]);
  const list = all.filter(
    (f) =>
      (video
        ? f.type.startsWith("video")
        : !choose || !f.type.startsWith("video")) &&
      (from == "all" ||
        (from == "up"
          ? !!f.id
          : from == "unused"
            ? !used.has(f.src)
            : used.has(f.src))) &&
      (!find ||
        f.name.toLowerCase().includes(find) ||
        [...(used.get(f.src) ?? [])].some((i) =>
          titleOf(i, docs[i]).toLowerCase().includes(find),
        )),
  );
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        up.run(e.dataTransfer.files);
      }}
      className={over ? "rounded-lg ring-3 ring-blue" : ""}
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Search files"
          placeholder="Search by file or page"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setMany(60);
          }}
          className={`${box} h-10 max-w-70`}
        />
        <Pick
          aria-label="Show"
          className="w-auto"
          value={from}
          onChange={setFrom}
          options={[
            ["all", "Everything"],
            ["up", "Uploads"],
            ["used", "In use"],
            ["unused", "Not in use"],
          ]}
        />
        <Btn
          kind="main"
          disabled={up.busy}
          onClick={() => input.current!.click()}
        >
          {up.label || (video ? "Upload a video" : "Upload")}
        </Btn>
        <input
          ref={input}
          type="file"
          hidden
          multiple={!choose}
          accept={
            video
              ? "video/mp4,video/webm"
              : "image/*" + (choose ? "" : ",video/mp4,video/webm")
          }
          onChange={(e) => {
            up.run(e.target.files!);
            e.target.value = "";
          }}
        />
        <span className="text-[14px] text-dim">
          or drop files anywhere here
        </span>
      </div>
      <Oops>{up.error}</Oops>
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
        {list.slice(0, many).map((f) => (
          <li key={f.src}>
            <button
              type="button"
              onClick={() => (choose ? choose(f) : (setError(""), setOpen(f)))}
              className="group block w-full rounded-md border border-line p-1.5 text-left hover:border-ink"
            >
              <Shot f={f} className="aspect-[4/3] w-full rounded-sm" />
              <span className="mt-1.5 block truncate text-[14px] font-semibold">
                {f.name}
              </span>
              <span className="block text-[13px] text-dim">
                {f.w
                  ? `${f.w} × ${f.h}`
                  : f.type.startsWith("video")
                    ? "Video"
                    : "Picture"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {list.length > many ? (
        <Btn className="mt-5" onClick={() => setMany(many + 120)}>
          Show more ({list.length - many} left)
        </Btn>
      ) : (
        !list.length && (
          <p className="py-10 text-dim">
            Nothing matches. Clear the search or upload a file.
          </p>
        )
      )}
      {open && (
        <Modal
          title={open.name}
          text={
            open.w
              ? `${open.w} × ${open.h} pixels${open.size ? `, ${Math.ceil(open.size / 1024)} KB` : ""}`
              : undefined
          }
          close={() => setOpen(null)}
          foot={
            <>
              <a
                className="text-[15px] font-semibold underline"
                href={open.src}
                target="_blank"
                rel="noreferrer"
              >
                Open the file
              </a>
              {open.id && (
                <Btn
                  kind="risk"
                  disabled={used.has(open.src)}
                  onClick={() =>
                    api("media", "DELETE", { id: open.id }).then(
                      () => {
                        dropFile(open.id!);
                        setOpen(null);
                      },
                      (e) => setError(e.message),
                    )
                  }
                >
                  Delete file
                </Btn>
              )}
            </>
          }
        >
          {open.type.startsWith("video") ? (
            <video src={open.src} controls className="max-h-90 w-full" />
          ) : (
            <img
              src={thumb(open.src, 760)}
              alt=""
              className="mx-auto max-h-90"
            />
          )}
          <h3 className="mt-5 font-bold">Used on</h3>
          {used.has(open.src) ? (
            <ul className="mt-1">
              {[...used.get(open.src)!].map((i) => (
                <li key={i}>
                  <a className="underline" href={`/admin/edit/${i}`}>
                    {titleOf(i, docs[i])}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-dim">Nowhere yet.</p>
          )}
          <div className="mt-3">
            <Oops>{error}</Oops>
          </div>
        </Modal>
      )}
    </div>
  );
}
export const Chooser = ({
  choose,
  close,
  video,
}: {
  choose: (f: Item) => void;
  close: () => void;
  video?: boolean;
}) => (
  <Modal
    wide
    title={video ? "Choose a video" : "Choose a picture"}
    close={close}
  >
    <Library
      choose={(f) => {
        choose(f);
        close();
      }}
      video={video}
    />
  </Modal>
);
