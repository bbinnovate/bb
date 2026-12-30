"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { decode, MARKS } from "@/lib/cms/marks";

// Runs on the site's own pages while unpublished work is showing. Inside /admin it lets a click on any
// text or picture open its field, and shows typing as it happens. In an ordinary tab it only says that
// this is a preview. Visitors never load it.
type Spot = {
  node: Text | Element;
  key: string;
  kind: "text" | "picture" | "hint";
};
const LINE =
  "p,li,h1,h2,h3,h4,h5,h6,blockquote,figcaption,dt,dd,td,label,summary,button,a";
const HINTS = ["placeholder", "aria-label"];

export default function Preview() {
  const router = useRouter(),
    path = usePathname(),
    [framed, setFramed] = useState(true),
    edit = useRef(true),
    spots = useRef(new Map<Node, Spot>()),
    box = useRef<HTMLDivElement>(null),
    name = useRef<HTMLSpanElement>(null);
  const tell = (m: object) =>
    parent.postMessage({ from: "cms-preview", ...m }, location.origin);

  // read each text's address, then take it out of the page
  useEffect(() => {
    const read = (n: Node) => {
      if (n.nodeType == 3) {
        const t = n as Text,
          m = t.data.match(MARKS);
        if (m) {
          spots.current.set(t, {
            node: t,
            key: decode(m[m.length - 1]),
            kind: "text",
          });
          t.data = t.data.replace(MARKS, "");
        }
        return;
      }
      if (n.nodeType != 1) return;
      const e = n as Element,
        own = e.getAttribute("data-cms");
      if (own) spots.current.set(e, { node: e, key: own, kind: "text" });
      const alt = e.getAttribute("alt")?.match(MARKS);
      if (alt) {
        spots.current.set(e, {
          node: e,
          key: decode(alt[alt.length - 1]),
          kind: "picture",
        });
        e.setAttribute("alt", e.getAttribute("alt")!.replace(MARKS, ""));
      }
      for (const h of HINTS) {
        const v = e.getAttribute(h),
          m = v?.match(MARKS);
        if (m) {
          if (!spots.current.has(e))
            spots.current.set(e, {
              node: e,
              key: decode(m[m.length - 1]),
              kind: "hint",
            });
          e.setAttribute(h, v!.replace(MARKS, ""));
        }
      }
      e.childNodes.forEach(read);
    };
    const see = new MutationObserver((l) =>
      l.forEach((m) =>
        m.type == "childList" ? m.addedNodes.forEach(read) : read(m.target),
      ),
    );
    const start = setTimeout(() => {
      read(document.body);
      see.observe(document.body, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["alt", "data-cms", ...HINTS],
        subtree: true,
      });
      tell({ type: "ready" });
    }, 60); // after React has taken over the page
    return () => {
      clearTimeout(start);
      see.disconnect();
    };
  }, []);

  useEffect(() => {
    setFramed(parent != window);
    tell({ type: "page", path });
  }, [path]);

  useEffect(() => {
    if (parent == window) return;
    const place = (s: Spot) => {
      if (s.node.nodeType == 1)
        return [(s.node as Element).getBoundingClientRect()];
      const r = document.createRange();
      r.selectNodeContents(s.node);
      return [...r.getClientRects()];
    };
    const under = (x: number, y: number): Spot | null => {
      const inside = (s: Spot) =>
        place(s).some(
          (r) =>
            x >= r.left - 2 &&
            x <= r.right + 2 &&
            y >= r.top - 2 &&
            y <= r.bottom + 2,
        );
      let picture: Spot | null = null;
      for (const e of document.elementsFromPoint(x, y)) {
        if (e == box.current) continue;
        const own = spots.current.get(e);
        if (own?.kind == "picture") picture ||= own;
        else if (own) return own;
        for (const c of e.childNodes) {
          const s = spots.current.get(c);
          if (s && inside(s)) return s;
        }
      }
      if (picture) return picture;
      for (const e of document.elementsFromPoint(x, y)) {
        // a bold word or a link in a longer text belongs to that text
        if (!e.matches(LINE)) continue;
        const s = [...spots.current.values()].find(
          (s) => s.kind == "text" && s.node.isConnected && e.contains(s.node),
        );
        if (s) return e.matches("a,button") ? s : { ...s, node: e };
      }
      for (const s of spots.current.values())
        if (
          s.kind == "picture" &&
          s.node.isConnected &&
          inside(s) &&
          getComputedStyle(s.node as Element).visibility != "hidden" &&
          (s.node as Element).getBoundingClientRect().width > 8
        )
          return s; // art the 3D scene draws over
      return null;
    };
    const show = (s: Spot | null, held = false) => {
      const b = box.current!;
      if (!s) {
        b.style.opacity = "0";
        return;
      }
      const r = place(s),
        l = Math.min(...r.map((r) => r.left)),
        t = Math.min(...r.map((r) => r.top)),
        w = Math.max(...r.map((r) => r.right)) - l,
        h = Math.max(...r.map((r) => r.bottom)) - t;
      Object.assign(b.style, {
        opacity: "1",
        transform: `translate(${l - 5}px,${t - 5}px)`,
        width: `${w + 10}px`,
        height: `${h + 10}px`,
      });
      b.dataset.held = String(held);
      name.current!.textContent =
        s.node.nodeName == "VIDEO"
          ? "Change video"
          : s.kind == "picture"
            ? "Change picture"
            : "Edit text";
      name.current!.style.top = t < 34 ? "100%" : "-27px";
    };
    let held: Spot | null = null,
      raf = 0;
    const move = (e: PointerEvent) => {
      if (!edit.current || e.pointerType == "touch") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const s = under(e.clientX, e.clientY);
        document.documentElement.style.cursor = s ? "pointer" : "";
        show(s ?? held, !s);
      });
    };
    const click = (e: MouseEvent) => {
      if (!edit.current || e.metaKey || e.ctrlKey) return;
      const s = under(e.clientX, e.clientY);
      if (s) {
        e.preventDefault();
        e.stopPropagation();
        held = s;
        show(s, true);
        tell({ type: "pick", key: s.key });
        return;
      }
      if ((e.target as Element).closest?.("a")) {
        e.preventDefault();
        e.stopPropagation();
      } // links are followed in Browse
    };
    const again = () => show(held?.node.isConnected ? held : null, true);
    const hear = (e: MessageEvent) => {
      if (e.origin != location.origin || e.data?.from != "cms") return;
      const m = e.data;
      if (m.type == "mode") {
        edit.current = m.edit;
        held = null;
        show(null);
        document.documentElement.style.cursor = "";
      }
      if (m.type == "type")
        for (const s of spots.current.values())
          if (s.key == m.key && s.node.nodeType == 3 && s.node.isConnected) {
            (s.node as Text).data = m.value;
            if (held?.key == m.key) show(s, true);
          }
      if (m.type == "refresh") {
        if (document.querySelector("[data-missing]")) location.reload();
        else router.refresh();
      } // a page that has only now come to be needs a fresh start
      if (m.type == "go" && m.path != location.pathname) router.push(m.path);
      if (m.type == "find") {
        const s = [...spots.current.values()].find(
          (s) =>
            s.key == m.key &&
            s.node.isConnected &&
            place(s).some((r) => r.width),
        );
        if (!s) return;
        const r = place(s)[0];
        if (r.top < 90 || r.bottom > innerHeight - 60)
          scrollTo({
            top: scrollY + r.top - innerHeight * 0.35,
            behavior: "smooth",
          });
        held = s;
        setTimeout(() => show(s, true), 30);
      }
    };
    document.addEventListener("pointermove", move);
    window.addEventListener("click", click, true);
    window.addEventListener("message", hear);
    window.addEventListener("scroll", again, { passive: true });
    window.addEventListener("resize", again);
    return () => {
      document.removeEventListener("pointermove", move);
      window.removeEventListener("click", click, true);
      window.removeEventListener("message", hear);
      window.removeEventListener("scroll", again);
      window.removeEventListener("resize", again);
      cancelAnimationFrame(raf);
    };
  }, [router]);

  const bar: React.CSSProperties = {
    font: "600 15px/1.2 system-ui, sans-serif",
    color: "#fff",
  };
  return framed ? (
    <div
      ref={box}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 2147483646,
        pointerEvents: "none",
        opacity: 0,
        border: "2px solid #1769ff",
        borderRadius: 3,
      }}
    >
      <span
        ref={name}
        style={{
          ...bar,
          fontSize: 12,
          position: "absolute",
          left: -2,
          padding: "6px 8px",
          background: "#1769ff",
          whiteSpace: "nowrap",
        }}
      />
    </div>
  ) : (
    <div
      style={{
        ...bar,
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2147483646,
        display: "flex",
        gap: 18,
        alignItems: "center",
        padding: "12px 18px",
        background: "#12100c",
        border: "2px solid #fff",
        whiteSpace: "nowrap",
      }}
    >
      <span>You’re seeing unpublished changes</span>
      <a
        style={{ color: "#fab31e" }}
        href={`/admin/edit?path=${encodeURIComponent(path)}`}
      >
        Edit this page
      </a>
      <a
        style={{ color: "#fab31e" }}
        href={`/api/cms/preview?off=1&path=${encodeURIComponent(path)}`}
      >
        Leave preview
      </a>
    </div>
  );
}
