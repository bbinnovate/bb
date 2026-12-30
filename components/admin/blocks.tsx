"use client";
import { useContext, useLayoutEffect, useRef, useState } from "react";
import { At, Move, Picture } from "./form";
import { change, get, useStore, type Doc } from "./store";
import { box, Btn } from "./ui";

// The writing area for blog posts and job descriptions. Paragraphs, headings and list items take bold,
// italics and links; anything pasted arrives as plain text.
const KEEP = /^(B|STRONG|I|EM|A|BR)$/;
function tidy(root: Node): string {
  let out = "";
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\u00a0/g, " ");
  root.childNodes.forEach((n) => {
    if (n.nodeType == 3) {
      out += esc(n.textContent ?? "");
      return;
    }
    if (n.nodeType != 1) return;
    const e = n as HTMLElement,
      inside = tidy(e);
    if (e.tagName == "BR") out += "<br>";
    else if (!KEEP.test(e.tagName))
      out += (e.tagName == "DIV" && out ? "<br>" : "") + inside;
    else if (e.tagName == "A") {
      const h = e.getAttribute("href") ?? "";
      out += /^(https?:|mailto:|tel:|\/)/.test(h)
        ? `<a href="${h.replace(/"/g, "&quot;")}">${inside}</a>`
        : inside;
    } else if (inside) {
      const t = /^(B|STRONG)$/.test(e.tagName) ? "b" : "i";
      out += `<${t}>${inside}</${t}>`;
    }
  });
  return out;
}
/** Shown while editing, so only the same safe tags get in. */
const safe = (html: string) => {
  const d = new DOMParser().parseFromString(html, "text/html");
  return tidy(d.body);
};

function Rich({
  path,
  html,
  set,
  enter,
  back,
  label,
  big,
}: {
  path: string;
  html: string;
  set: (h: string) => void;
  enter?: () => void;
  back?: () => void;
  label: string;
  big?: boolean;
}) {
  const el = useRef<HTMLDivElement>(null),
    said = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (said.current !== html && el.current) {
      el.current.innerHTML = safe(html);
      said.current = html;
    }
  }, [html]);
  const send = () => {
    const h = tidy(el.current!).replace(/(<br>)+$/, "");
    said.current = h;
    set(h);
  };
  return (
    <div
      ref={el}
      data-path={path}
      role="textbox"
      aria-label={label}
      aria-multiline="true"
      contentEditable
      suppressContentEditableWarning
      onInput={send}
      className={`${box} min-h-10 [&_a]:text-blue [&_a]:underline ${big ? "text-[18px] font-bold" : ""}`}
      onPaste={(e) => {
        e.preventDefault();
        document.execCommand(
          "insertText",
          false,
          e.clipboardData.getData("text/plain"),
        );
      }}
      onKeyDown={(e) => {
        if (e.key == "Enter" && !e.shiftKey && enter) {
          e.preventDefault();
          enter();
        }
        if (e.key == "Backspace" && back && !el.current!.textContent) {
          e.preventDefault();
          back();
        }
      }}
    />
  );
}
const TYPES: [string, string][] = [
  ["paragraph", "Paragraph"],
  ["header", "Heading"],
  ["list", "List"],
  ["image", "Picture"],
  ["video", "Video"],
];
const make = (type: string, from?: Doc): Doc => {
  const text = from?.text ?? from?.items?.join("<br>") ?? "";
  return type == "list"
    ? { type, ordered: false, items: text ? text.split(/<br>/) : [""] }
    : type == "image"
      ? { type, image: { src: "", alt: "" }, caption: "" }
      : type == "video"
        ? { type, url: "" }
        : { type, text };
};

export function BlocksEditor({ path }: { path: string }) {
  const { id } = useContext(At),
    list = (useStore((s) => get(s.docs[id], path)) ?? []) as Doc[],
    root = useRef<HTMLDivElement>(null),
    [key, setKey] = useState(0);
  const set = (l: Doc[], wait = 500) => change(id, path, l, wait),
    at = (i: number, b: Doc, wait?: number) =>
      set(
        list.map((x, k) => (k == i ? b : x)),
        wait,
      ),
    redraw = () => setKey((k) => k + 1);
  // the cursor moves in the same breath as the redraw, so fast typing never falls between two lines
  const want = useRef(""),
    focus = (p: string) => {
      want.current = p;
    };
  useLayoutEffect(() => {
    const e =
      want.current &&
      root.current?.querySelector<HTMLElement>(`[data-path="${want.current}"]`);
    want.current = "";
    if (e) {
      e.focus();
      if (e.isContentEditable) {
        getSelection()?.selectAllChildren(e);
        getSelection()?.collapseToEnd();
      }
    }
  }, [key]);
  const insert = (i: number, type: string) => {
    set([...list.slice(0, i), make(type), ...list.slice(i)], 0);
    redraw();
    focus(
      `${path}.${i}.${type == "list" ? "items.0" : type == "video" ? "url" : "text"}`,
    );
  };
  const link = () => {
    const sel = getSelection();
    if (!sel || sel.isCollapsed)
      return alert("Select the words to link first.");
    const u = prompt(
      "Where should it go? Paste a full link, or a page like /contactus",
    );
    if (u && /^(https?:|mailto:|tel:|\/)/.test(u))
      document.execCommand("createLink", false, u);
  };
  const tool =
    "grid h-8 min-w-8 place-items-center rounded px-2 text-[15px] hover:bg-wash";
  return (
    <div ref={root} data-path={path} tabIndex={-1} className="outline-none">
      <div className="sticky top-0 z-10 mb-2 flex items-center gap-1 border-b border-line bg-white py-1.5">
        <span className="mr-auto text-[14px] font-semibold">Text</span>
        <button
          type="button"
          className={`${tool} font-bold`}
          aria-label="Bold"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => document.execCommand("bold")}
        >
          B
        </button>
        <button
          type="button"
          className={`${tool} italic`}
          aria-label="Italic"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => document.execCommand("italic")}
        >
          I
        </button>
        <button
          type="button"
          className={`${tool} underline`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={link}
        >
          Link
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3" key={key}>
        {list.map((b, i) => {
          const p = `${path}.${i}`;
          return (
            <div key={i}>
              <div className="flex items-center justify-between">
                <select
                  aria-label="Kind of block"
                  value={b.type == "raw" ? "paragraph" : b.type}
                  onChange={(e) => {
                    at(i, make(e.target.value, b), 0);
                    redraw();
                  }}
                  className="h-8 rounded bg-transparent text-[14px] text-dim hover:text-ink"
                >
                  {TYPES.map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
                <Move
                  i={i}
                  n={list.length}
                  name={`block ${i + 1}`}
                  set={(f) => {
                    set(f(list) as Doc[], 0);
                    redraw();
                  }}
                />
              </div>
              {b.type == "list" ? (
                <div className="grid gap-1.5">
                  {(b.items as string[]).map((x, k) => (
                    <div key={k} className="flex items-start gap-2">
                      <span className="w-4 pt-2 text-right text-dim">
                        {b.ordered ? k + 1 : "•"}
                      </span>
                      <div className="min-w-0 grow">
                        <Rich
                          label={`List item ${k + 1}`}
                          path={`${p}.items.${k}`}
                          html={x}
                          set={(h) =>
                            at(i, {
                              ...b,
                              items: b.items.map((y: string, n: number) =>
                                n == k ? h : y,
                              ),
                            })
                          }
                          enter={() => {
                            at(
                              i,
                              {
                                ...b,
                                items: [
                                  ...b.items.slice(0, k + 1),
                                  "",
                                  ...b.items.slice(k + 1),
                                ],
                              },
                              0,
                            );
                            redraw();
                            focus(`${p}.items.${k + 1}`);
                          }}
                          back={() => {
                            if (b.items.length < 2) return;
                            at(
                              i,
                              {
                                ...b,
                                items: b.items.filter(
                                  (_: string, n: number) => n != k,
                                ),
                              },
                              0,
                            );
                            redraw();
                            focus(`${p}.items.${Math.max(0, k - 1)}`);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <label className="ml-6 flex items-center gap-2 text-[14px] text-dim">
                    <input
                      type="checkbox"
                      className="accent-ink"
                      checked={!!b.ordered}
                      onChange={(e) =>
                        at(i, { ...b, ordered: e.target.checked }, 0)
                      }
                    />
                    Numbered
                  </label>
                </div>
              ) : b.type == "image" ? (
                <div className="grid gap-2">
                  <Picture path={`${p}.image`} k="image" bare />
                  <input
                    aria-label="Caption"
                    placeholder="Caption (optional)"
                    value={b.caption ?? ""}
                    onChange={(e) => at(i, { ...b, caption: e.target.value })}
                    className={box}
                  />
                </div>
              ) : b.type == "video" ? (
                <input
                  data-path={`${p}.url`}
                  aria-label="Video link"
                  placeholder="YouTube, Vimeo or Instagram link"
                  value={b.url}
                  onChange={(e) => at(i, { ...b, url: e.target.value })}
                  className={box}
                />
              ) : (
                <Rich
                  label={b.type == "header" ? "Heading" : "Paragraph"}
                  big={b.type == "header"}
                  path={`${p}.text`}
                  html={b.text ?? ""}
                  set={(h) => at(i, { ...b, text: h })}
                  enter={() => insert(i + 1, "paragraph")}
                  back={() => {
                    if (list.length < 2) return;
                    set(
                      list.filter((_, k) => k != i),
                      0,
                    );
                    redraw();
                    if (i) focus(`${path}.${i - 1}.text`);
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {TYPES.map(([v, n]) => (
          <Btn key={v} small onClick={() => insert(list.length, v)}>
            Add {n.toLowerCase()}
          </Btn>
        ))}
      </div>
    </div>
  );
}
