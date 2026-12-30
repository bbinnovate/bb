import { Ink, T, U, release, rest } from "./ink";
import { makeCity, makeVadaPav } from "./city";

// Wires up the page inside `root` and returns a function that undoes all of it.
export function mount(root, copy) {
  const { hoarding: says, brief: ask } = copy,
    named = (s, n) => s.replace("{brand}", n),
    rows = (s) => s.split("\n").filter(Boolean);
  const off = new AbortController(),
    bin = [];
  const on = (el, type, fn, opt) =>
    el.addEventListener(type, fn, { ...opt, signal: off.signal });
  const font = getComputedStyle(root).fontFamily;

  const $ = (q, e = root) => e.querySelector(q),
    $$ = (q, e = root) => [...e.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    lerp = (a, b, t) => a + (b - a) * t,
    ease = (x) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };
  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch {}
    },
  };

  /* ---------- page parts that do not need the city ---------- */

  // in-page links glide, without setting scroll-behavior for the whole site
  on(root, "click", (e) => {
    const a = e.target.closest('a[href^="#"]'),
      t = a && $(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    if (a.classList.contains("skip")) {
      t.tabIndex = -1;
      t.focus({ preventScroll: true });
    }
  });

  const strip = $("#strip"),
    go = (d) =>
      strip.scrollBy({
        left: d * strip.clientWidth * 0.6,
        behavior: calm ? "auto" : "smooth",
      });
  $$("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
  strip.onkeydown = (e) => {
    if (e.key == "ArrowRight" || e.key == "ArrowLeft") {
      e.preventDefault();
      go(e.key == "ArrowRight" ? 1 : -1);
    }
  };

  const reel = $("#reel"),
    play = $("#play");
  let want = !calm;
  reel.muted = true;
  const label = () => (play.textContent = reel.paused ? copy.play : copy.pause);
  reel.onplay = reel.onpause = label;
  label();
  play.onclick = () => {
    want = reel.paused;
    want ? reel.play().catch(label) : reel.pause();
  };
  const seen = new IntersectionObserver(
    (e) => {
      e[0].isIntersecting && want ? reel.play().catch(label) : reel.pause();
    },
    { threshold: 0.25 },
  );
  seen.observe(reel);
  bin.push(() => {
    seen.disconnect();
    reel.pause();
  });

  const form = $("#brief");
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = (id) => $("#" + id).value.trim(),
      miss = ["b-name", "b-reach"].filter((i) => {
        const m = !v(i);
        $("#" + i).setAttribute("aria-invalid", m);
        return m;
      });
    $("#err").textContent =
      miss.length > 1
        ? ask.missingBoth
        : miss[0] == "b-name"
          ? ask.missingName
          : miss.length
            ? ask.missingReach
            : "";
    if (miss.length) return $("#" + miss[0]).focus();
    const reach = v("b-reach");
    if (
      !/^\S+@\S+\.\S{2,}$/.test(reach) &&
      reach.replace(/\D/g, "").length < 8
    ) {
      $("#b-reach").setAttribute("aria-invalid", true);
      $("#err").textContent = ask.badReach;
      return $("#b-reach").focus();
    }
    const need = $$("#needs input:checked")
      .map((i) => i.value)
      .join(", ");
    const t = [
      `Name: ${v("b-name")}`,
      v("b-brand") && `Brand: ${v("b-brand")}`,
      need && `Needs: ${need}`,
      `Reach me at: ${v("b-reach")}`,
      v("b-note") && `\n${v("b-note")}`,
    ]
      .filter(Boolean)
      .join("\n");
    $("#text").textContent = t;
    $("#mail").href =
      `mailto:${copy.email}?subject=${encodeURIComponent(ask.subject + (v("b-brand") ? ": " + v("b-brand") : ""))}&body=${encodeURIComponent(t)}`;
    $("#done").hidden = false;
    $("#done").focus();
    if (!document.documentElement.dataset.draft)
      location.href = $("#mail").href;
  };
  $("#copy").onclick = async (e) => {
    try {
      await navigator.clipboard.writeText($("#text").textContent);
      e.target.textContent = ask.copied;
    } catch {
      getSelection().selectAllChildren($("#text"));
      e.target.textContent = "Selected, now copy";
    }
    setTimeout(() => (e.target.textContent = ask.copy), 2200);
  };

  // keep an unsent brief if the page reloads
  const fields = $$("#brief input,#brief textarea");
  on(form, "input", () =>
    store.set(
      "bb-brief",
      JSON.stringify(
        Object.fromEntries(
          fields.map((i) => [i.id, i.type == "checkbox" ? i.checked : i.value]),
        ),
      ),
    ),
  );
  try {
    const d = JSON.parse(store.get("bb-brief") || "{}");
    fields.forEach((i) => {
      if (i.id in d)
        i.type == "checkbox"
          ? (i.checked = d[i.id] === true)
          : (i.value = String(d[i.id]));
    });
  } catch {}

  /* ---------- lettering for the hoardings: every line is stretched to fill the board ---------- */
  function letter(cv, lines, foot) {
    const x = cv.getContext("2d"),
      W = cv.width,
      H = cv.height,
      pad = W * 0.055,
      w = W - pad * 2,
      fh = foot ? H * 0.13 : 0,
      room = H - pad * 1.5 - fh;
    x.fillStyle = "#fab31e";
    x.fillRect(0, 0, W, H);
    x.fillStyle = "#12100c";
    x.textBaseline = "alphabetic";
    x.textAlign = "left";
    const F = (s, st) => `800 ${st} ${s}px ${font}`;
    let set = lines.map((l) => {
      let best;
      for (const st of [
        "condensed",
        "semi-condensed",
        "normal",
        "semi-expanded",
        "expanded",
      ]) {
        x.font = F(200, st);
        const s = Math.min(
            (200 * w) / x.measureText(l).width,
            lines.length > 1 ? room * 0.78 : 1e4,
          ),
          d = Math.abs(s * 0.8 - room / lines.length);
        if (!best || d < best.d) best = { l, st, s, d };
      }
      return best;
    });
    const tot = set.reduce((a, b) => a + b.s * 0.82, 0),
      k = Math.min(1, room / tot);
    set.forEach((o) => {
      o.s *= k;
      if (k < 1) {
        o.fx = 1 / k;
      }
    });
    let y = pad * 0.75 + (room - tot * k) / 2;
    for (const o of set) {
      x.font = F(o.s, o.st);
      y += o.s * 0.82;
      x.save();
      const m = x.measureText(o.l).width,
        sx = Math.min(1.12, w / m);
      x.translate(W / 2 - (m * sx) / 2, y - o.s * 0.11);
      x.scale(sx, 1);
      x.fillText(o.l, 0, 0);
      x.restore();
    }
    if (foot) {
      x.fillRect(0, H - fh, W, fh);
      x.fillStyle = "#fab31e";
      x.font = F(fh * 0.56, "normal");
      x.textBaseline = "middle";
      x.fillText(says.footer, pad, H - fh * 0.44);
      x.textAlign = "right";
      x.fillText(copy.phone, W - pad, H - fh * 0.44);
    }
  }
  const canvasTex = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new T.CanvasTexture(c);
    t.anisotropy = 8;
    t.colorSpace = T.NoColorSpace;
    return t;
  };
  const loadTex = (u) =>
    new Promise((ok, no) =>
      new T.TextureLoader().load(
        u,
        async (t) => {
          t.anisotropy = 8;
          t.colorSpace = T.NoColorSpace;
          await t.image.decode().catch(() => {}); // unpack it off the main thread
          ok(t);
        },
        null,
        no,
      ),
    );
  // a hoarding is 8 by 3: a picture of another shape is cropped to fill it, not stretched
  const poster = async (u) => {
    const t = await loadTex(u),
      { width: w, height: h } = t.image,
      k = 8 / 3;
    if (Math.abs(w / h / k - 1) < 0.02) return t;
    const c = canvasTex(1600, 600),
      s = Math.max(1600 / w, 600 / h);
    c.image
      .getContext("2d")
      .drawImage(t.image, 800 - (w * s) / 2, 300 - (h * s) / 2, w * s, h * s);
    c.needsUpdate = true;
    t.dispose();
    return c;
  };

  let brand = "";
  const LINES = says.lines.map(rows);
  const paintNames = () => {
    $$("[data-brand]").forEach(
      (e) => (e.textContent = brand || e.dataset.brand),
    );
    $("#b-brand").value ||= brand;
    $("#up").hidden = !brand;
    $("#paint label").classList.toggle("vh", !!brand);
  };

  /* ---------- the city ---------- */
  async function start() {
    // a fresh canvas each time: a released WebGL context can't be reused
    const phone = innerWidth < 760,
      holder = $("#city"),
      cvs = document.createElement("canvas");
    holder.replaceChildren(cvs);
    let ink;
    try {
      ink = new Ink(cvs, phone);
    } catch (e) {
      cvs.remove();
      root.classList.add("nogl");
      return null;
    }
    bin.push(() => {
      ink.dispose();
      cvs.remove();
      root.classList.remove("gl");
    });
    await Promise.all(
      [`800 condensed 40px ${font}`, `800 expanded 40px ${font}`].map((f) =>
        document.fonts.load(f),
      ),
    ).catch(() => {});
    const size = phone ? [1024, 512] : [2048, 1024],
      hero = [canvasTex(...size), canvasTex(...size)],
      end = canvasTex(...size);
    const [stall, dabba, ...cases] = await Promise.all([
      loadTex("/lp/stall.webp"),
      loadTex("/lp/dabba.webp"),
      ...$$(".stop .still")
        .slice(0, 4)
        .map((i) => poster(i.getAttribute("src"))),
    ]);
    if (off.signal.aborted) return null;
    const city = makeCity({ hero, end, cases, stall, dabba }, phone);
    // the second scene is further down the page: it is built once the first is up, or when reached
    let pav;
    const food = () => (pav ||= makeVadaPav(font));
    bin.push(() => {
      for (const s of [city, pav])
        s?.scene.traverse((o) => {
          if (!o.isMesh) return;
          o.geometry.dispose();
          for (const k of ["uA", "uB"]) o.material.uniforms[k]?.value.dispose();
          o.material.dispose();
        });
      release();
    });
    const cam = new T.PerspectiveCamera(42, 1, 0.5, 2200),
      pcam = new T.PerspectiveCamera(30, 1, 0.1, 60);

    /* tri-vision slats: the hero board turns over to its next line */
    const flip = { f: 0, busy: false, i: 0, wait: 5 },
      m = city.slats.uniforms;
    letter(hero[0].image, LINES[0], true);
    hero[0].needsUpdate = true;
    const turn = (lines) => {
      const t = m.uB.value;
      letter(t.image, lines, true);
      t.needsUpdate = true;
      flip.f = 0;
      flip.busy = true;
    };
    const paintEnd = () => {
      letter(
        end.image,
        rows(brand ? named(says.lastNamed, brand) : says.last),
        true,
      );
      end.needsUpdate = true;
    };
    paintEnd();
    const paint = (name, say) => {
      brand = name;
      paintNames();
      paintEnd();
      if (name) {
        turn(rows(named(says.named, name)));
        flip.wait = 1e9;
        if (say)
          $("#painted").textContent =
            `The hoarding now reads: ${rows(named(says.named, name)).join(" ")}`;
      } else {
        turn(LINES[0]);
        flip.i = 0;
        flip.wait = 6;
      }
    };

    /* scroll keys: which board fills the view, and where on screen it sits */
    let keys = [],
      W,
      H,
      tall,
      zones = [];
    const secs = $$(".see"),
      toned = $$("[data-tone]").filter((e) => e.id != "head"),
      head = $("#head");
    const top = (e) => e.getBoundingClientRect().top + scrollY;
    const dist = (b, fw, fh) =>
      Math.max(
        b.W / (2 * fw * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect),
        b.H / (2 * fh * Math.tan((cam.fov * Math.PI) / 360)),
      );
    function measure() {
      W = innerWidth;
      H = innerHeight;
      tall = matchMedia("(max-width:760px),(max-aspect-ratio:17/20)").matches;
      const ch = cvs.clientHeight || H;
      ink.size(W, ch);
      cam.aspect = pcam.aspect = W / ch;
      cam.fov = tall ? 58 : 42;
      pcam.fov = tall ? 40 : 30;
      const B = city.boards,
        // on short screens the hoarding also makes room for the "keep scrolling" tab
        bar =
          ($(".dash").offsetHeight + (H < 700 ? $(".more").offsetHeight : 0)) /
          ch,
        key = (y, b, tx, ty, fw, fh) => ({
          y,
          s: b.s - dist(b, fw, fh),
          b,
          tx,
          ty,
        });
      keys = [
        key(
          0,
          B[0],
          tall ? 0.5 : 0.47,
          0.09 + (1 - bar) * 0.36,
          tall ? 0.93 : 0.48,
          tall ? 0.5 : 0.43,
        ),
      ];
      $$(".stop").forEach((e) => {
        const b = B[+e.dataset.board],
          l = e.classList.contains("l");
        const cd = $(".card", e);
        keys.push(
          key(
            tall
              ? top(cd) + cd.offsetHeight - H + 16
              : top(e) + e.offsetHeight / 2 - H / 2,
            b,
            tall ? 0.5 : l ? 0.655 : 0.345,
            tall ? 0.3 : 0.42,
            tall ? 0.94 : 0.56,
            0.6,
          ),
        );
      });
      const n = $(".night");
      keys.splice(4, 0, { y: top(n) + n.offsetHeight / 2 - H / 2, s: 338 });
      const w = $("#work");
      keys.push({ y: top(w) + w.offsetHeight, s: 512 });
      const c = $("#contact"),
        e = B[5];
      keys.push(
        { y: top(c) - H, s: 548 },
        key(
          top(c) + H * 0.25,
          e,
          0.5,
          tall ? 0.42 : 0.46,
          tall ? 0.94 : 0.6,
          0.62,
        ),
        {
          ...key(top(c) + c.offsetHeight, e, 0.5, 0.4, tall ? 0.98 : 0.66, 0.7),
        },
      );
      zones = secs.map((e) => ({ e, a: top(e), b: top(e) + e.offsetHeight }));
      steps = $$(".step[data-v]").map((e) => ({
        y: top(e) + e.offsetHeight / 2 - H * (tall ? 0.62 : 0.5),
        v: +e.dataset.v,
      }));
    }
    let steps = [];
    const v1 = new T.Vector3(),
      v2 = new T.Vector3(),
      v3 = new T.Vector3(),
      mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    on(
      window,
      "pointermove",
      (e) => {
        if (e.pointerType == "mouse") {
          mouse.tx = e.clientX / innerWidth - 0.5;
          mouse.ty = e.clientY / innerHeight - 0.5;
        }
      },
      { passive: true },
    );

    function shot(y, t) {
      let i = 0;
      while (i < keys.length - 2 && y > keys[i + 1].y) i++;
      const a = keys[i],
        b = keys[i + 1],
        u = clamp((y - a.y) / (b.y - a.y)),
        s = lerp(a.s, b.s, lerp(u, ease(u), 0.8));
      const wa = a.b ? 1 - ease(u / 0.42) : 0,
        wb = b.b ? ease((u - 0.42) / 0.5) : 0,
        k = Math.max(wa, wb),
        f = wa > wb ? a : b;
      const gate = a.b && b.b && a.b == b.b;
      const near = Math.max(wa, wb),
        lead = (tall ? 14 : 11) + near * (tall ? 13 : i == 0 ? 11 : 8),
        L = city.step(s, t, lead),
        p = city.at(s, -1.1 + mouse.x * 1.6, 3.6 - near * 1.1 - mouse.y * 0.8);
      cam.position.copy(p);
      v1.copy(city.at(s + 46, 0, 8.5))
        .sub(p)
        .normalize();
      if (f.b) {
        v2.copy(f.b.c).sub(p).normalize();
        v1.lerp(v2, gate ? 1 : k).normalize();
      }
      cam.up.set(0, 1, 0);
      cam.lookAt(v3.copy(p).add(v1));
      const kk = gate ? 1 : k,
        tx = f.b ? lerp(0.5, gate ? lerp(a.tx, b.tx, u) : f.tx, kk) : 0.5,
        ty = f.b
          ? lerp(tall ? 0.42 : 0.46, gate ? lerp(a.ty, b.ty, u) : f.ty, kk)
          : tall
            ? 0.42
            : 0.46;
      cam.setViewOffset(
        ink.w,
        ink.h,
        (0.5 - tx) * ink.w,
        (0.5 - ty) * ink.h,
        ink.w,
        ink.h,
      );
      const g = L.g,
        sunK = clamp((s - 225) / 60),
        az = L.n > 0.5 ? (s > 500 ? -0.2 : -0.3) : -0.05,
        el = L.n > 0.5 ? 0.36 : 0.43 - sunK * 0.6;
      city.sun.visible = g > 0.02 && !(L.n > 0.4 && L.n < 0.6);
      const hd = Math.atan2(-(city.cx(s + 30) - city.cx(s - 1)), 31);
      city.sun.position.set(
        p.x - Math.sin(hd - az) * 900,
        el * 900,
        p.z - Math.cos(hd - az) * 900,
      );
      city.sun.scale.setScalar(L.n > 0.5 ? 34 : 105);
      city.sun.lookAt(p);
      return L;
    }
    function shotPav(y, t) {
      let i = 0;
      while (i < steps.length - 2 && y > steps[i + 1].y) i++;
      const a = steps[i],
        b = steps[i + 1],
        u = clamp((y - a.y) / (b.y - a.y));
      const v = lerp(a.v, b.v, ease((u - 0.12) / 0.76));
      food().step(v, t);
      const op = 1 - ease(v / 0.8);
      pcam.position.set(
        Math.sin(mouse.x * 0.5) * 9,
        tall ? 6 : 3.8 - mouse.y,
        tall ? 17.6 : 12.6,
      );
      pcam.lookAt(0, 0.35 + op * 0.75, 0);
      if (tall)
        pcam.setViewOffset(ink.w, ink.h, 0, ink.h * 0.245, ink.w, ink.h);
      else pcam.setViewOffset(ink.w, ink.h, -ink.w * 0.2, 0, ink.w, ink.h);
    }

    // phones: a step's words fade as they leave their half, so they never cross the drawing
    const words = $$(".step .in");
    let faded = false;
    const fade = () => {
      if (!tall && !faded) return;
      faded = tall;
      words.forEach((w) => {
        const o = tall
          ? clamp(1 - (H * 0.52 - w.getBoundingClientRect().top - 2) / 56)
          : 1;
        w.style.opacity = o;
        w.style.visibility = o < 0.02 ? "hidden" : "";
      });
    };
    // the intro bar drops out of the way on the first scroll, instead of riding up through the scene
    const deck = $(".deck"),
      more = $(".more"),
      box = $("#brand"),
      vv = window.visualViewport,
      touch = vv && matchMedia("(pointer:coarse)").matches;
    let drop = -1,
      typing = false,
      since = 0,
      lift = 0,
      shift = 0;
    on(deck, "focusin", () => {
      if (drop > 0.5) scrollTo(0, 0);
    });
    on(more, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      scrollTo({ top: keys[1].y, behavior: calm ? "auto" : "smooth" });
    });
    // Phones scroll the page to make room for the keyboard. While the brand box is in use the scene
    // ignores that: the box stands on the keyboard and the hoarding stays in view above it.
    const type = () => {
        if (typing) return;
        typing = true;
        since = performance.now();
        root.classList.add("typing");
      },
      settle = () => {
        typing = false;
        drop = -1;
        root.classList.remove("typing");
      },
      aim = (up, by, top = 0) => {
        lift = up;
        shift = by;
        // moved by layout, not transform: iOS draws the cursor itself and only follows layout
        deck.style.transform = "";
        deck.style.bottom = up ? `${up}px` : "";
        head.style.transform = top ? `translateY(${top}px)` : "";
        holder.style.transform = by ? `translateY(${by}px)` : "";
      },
      // where the bar and the scene belong: [up, by, top]
      place = () => {
        const open = vv.height < H * 0.85;
        // until the keyboard is up, guess that it takes half the screen. A real keyboard never shows one
        if (!typing || (!open && performance.now() - since > 1000))
          return [0, 0, 0];
        // iOS measures from the top of what is visible, Android from the top of the page's window.
        // Where the scene's fixed box sits tells the two apart
        const base = holder.getBoundingClientRect().top - shift,
          top = base + vv.offsetTop,
          r = deck.getBoundingClientRect(),
          up = Math.max(
            0,
            r.bottom + lift - top - (open ? vv.height : H * 0.5),
          ),
          mid = (top + head.offsetHeight + r.top + lift - up) / 2;
        return [up, mid - base - keys[0].ty * cvs.clientHeight, vv.offsetTop];
      },
      hold = (dt) => {
        const [up, by, top] = place(),
          k = calm ? 1 : 1 - Math.exp(-dt * 16),
          near = Math.abs(up - lift) + Math.abs(by - shift) < 1;
        if (near) aim(up, by, top);
        else aim(lerp(lift, up, k), lerp(shift, by, k), top);
      };
    if (touch) {
      on(box, "focus", type);
      on(box, "blur", () =>
        setTimeout(() => {
          const e = document.activeElement;
          if (e == box || !typing) return;
          settle();
          // gone to another field: let the page follow it. Otherwise back to the full hoarding
          if (e?.matches("input,textarea")) aim(0, 0);
          else scrollTo(0, 0);
        }, 60),
      );
      // iOS only leaves the page still if the box is already clear of the keyboard when it is
      // focused. So on a tap: lift it, focus it, and put it back to rise into place
      let from;
      if (CSS.supports("-webkit-touch-callout", "none")) {
        on(deck, "touchstart", (e) => (from = e.touches[0].clientY), {
          passive: true,
        });
        on(deck, "touchend", (e) => {
          if (
            typing ||
            !e.target.closest("#brand,#paint label") ||
            Math.abs(e.changedTouches[0].clientY - from) > 10
          )
            return;
          e.preventDefault();
          type();
          aim(...place());
          box.focus({ preventScroll: true });
          aim(0, 0);
        });
      }
      on(
        window,
        "touchmove",
        (e) => {
          if (!typing || deck.contains(e.target)) return;
          settle();
          aim(0, 0);
          box.blur();
        },
        { passive: true },
      );
      if (document.activeElement == box) type();
    }
    const lower = (dt) => {
      if (typing || lift || shift) return hold(dt);
      const d = clamp(scrollY / (H * 0.35));
      if (d == drop) return;
      deck.style.transform = `translateY(${(drop = d) * 101}%)`;
      more.style.opacity = clamp(1 - d * 3);
      more.style.visibility = d > 0.33 ? "hidden" : "";
    };

    let hp0 = "";
    const tone = () => {
      const y = 40,
        e =
          toned.find((s) => {
            const r = s.getBoundingClientRect();
            return r.top <= y && r.bottom > y;
          }) || toned[0];
      let t = e.dataset.tone;
      if (t == "scene") {
        const p = U.uPaper.value,
          l = p.r * 0.3 + p.g * 0.59 + p.b * 0.11;
        t = l < 0.4 ? "dark" : p.b < 0.7 ? "gold" : "light";
      }
      if (head.dataset.tone != t) head.dataset.tone = t;
      const hp =
        e.dataset.tone == "scene"
          ? "var(--paper)"
          : t == "dark"
            ? "var(--black)"
            : t == "gold"
              ? "var(--gold)"
              : "var(--white)";
      if (hp != hp0) head.style.setProperty("--hp", (hp0 = hp));
    };
    const hex = (c) => "#" + c.getHexString(T.LinearSRGBColorSpace);
    let css = "";
    let y = scrollY,
      t0 = performance.now(),
      T0 = 0,
      slow = 0,
      frames = 0;
    function frame(now, force) {
      const dt = Math.min(0.06, (now - t0) / 1000);
      t0 = now;
      if (!calm) T0 += dt;
      const target = typing ? 0 : scrollY;
      y = force || calm ? target : lerp(y, target, 1 - Math.exp(-dt * 9));
      mouse.x = lerp(mouse.x, calm ? 0 : mouse.tx, 0.05);
      mouse.y = lerp(mouse.y, calm ? 0 : mouse.ty, 0.05);
      const z = zones.find((z) => target + H > z.a && target < z.b);
      if (z) {
        if (z.e.id == "services") {
          shotPav(y, T0);
          ink.u.uFog.value = 300;
          U.uTime.value = T0;
          ink.u.uDraw.value = 1.6;
          ink.draw(pav.scene, pcam);
        } else {
          if (z.e.id != "top" || target < H) {
            if (flip.busy) {
              flip.f += dt / 1.5;
              if (flip.f >= 1 || calm) {
                const a = m.uA.value;
                m.uA.value = m.uB.value;
                m.uB.value = a;
                flip.f = 0;
                flip.busy = false;
              }
              m.uF.value = flip.f;
            } else if ((flip.wait -= dt) < 0 && !calm && !brand) {
              flip.i = (flip.i + 1) % LINES.length;
              turn(LINES[flip.i]);
              flip.wait = 5.5;
            }
          }
          shot(y, T0);
          U.uTime.value = T0;
          ink.u.uDraw.value = calm
            ? 1.6
            : Math.min(1.6, ink.u.uDraw.value + dt * 0.62);
          const c = [U.uPaper, U.uInk, U.uAccent]
            .map((u) => hex(u.value))
            .join();
          if (c != css) {
            css = c;
            const [p, i, a] = c.split(",");
            root.style.setProperty("--paper", p);
            root.style.setProperty("--ink", i);
            root.style.setProperty("--accent", a);
          }
          ink.draw(city.scene, cam);
        }
        ink.u.uBoil.value = calm ? 0 : Math.floor(T0 * 5) % 4;
        // drop resolution on machines that can't keep up
        if (++frames > 40 && !force) {
          slow = lerp(slow, dt, 0.06);
          if (slow > 0.03 && ink.dpr > 0.9) {
            ink.dpr = Math.max(0.9, ink.dpr * 0.82);
            ink.u.uTwo.value = 0;
            ink.size(ink.w, ink.h);
            slow = 0.016;
            frames = 0;
          }
        }
      } else slow = 0.016;
      tone();
      fade();
      lower(dt);
      const st = $("#stations").getBoundingClientRect();
      if (st.top < H && st.bottom > 0)
        $("#train").style.transform =
          `translateX(${clamp((H * 0.92 - st.top) / (H * 0.85)) * (W * 0.86) - 60}px)`;
    }
    // with the still already on screen, take over from it. Without it, draw the scene on
    const still = $("#poster img");
    await rest();
    if (off.signal.aborted) return null;
    await ink.prepare(city.scene, cam, off.signal);
    if (off.signal.aborted) return null;
    y = scrollY;
    measure();
    ink.u.uDraw.value =
      calm || (still.complete && still.naturalWidth) ? 1.6 : 0;
    frame(performance.now(), true);
    root.classList.add("gl");
    const warm = setTimeout(async () => {
      food();
      await rest();
      if (off.signal.aborted) return;
      await ink.prepare(pav.scene, pcam, off.signal);
      if (off.signal.aborted) return;
      ink.r.setRenderTarget(ink.rt);
      ink.r.render(pav.scene, pcam);
      ink.r.setRenderTarget(null);
    }, 1500);
    bin.push(() => clearTimeout(warm)); // warm up the second scene before it is needed
    let rw = innerWidth;
    on(window, "resize", () => {
      if (innerWidth != rw || !phone) {
        rw = innerWidth;
        measure();
      }
    });
    const ro = new ResizeObserver(() => {
      const n = top($("#contact"));
      if (Math.abs(n - zones[zones.length - 1].a) > 4) measure();
    });
    ro.observe($("main"));
    bin.push(() => ro.disconnect());
    document.fonts.ready.then(() => off.signal.aborted || measure());
    let raf = 0;
    const loop = (n) => {
      raf = requestAnimationFrame(loop);
      frame(n);
    };
    if (window.__lpDebug != "still") raf = requestAnimationFrame(loop);
    bin.push(() => cancelAnimationFrame(raf));
    const api = {
      paint,
      frame,
      ink,
      city,
      get pav() {
        return food();
      },
      measure,
      get keys() {
        return keys;
      },
      get steps() {
        return steps;
      },
      tick(ms = 0) {
        t0 = performance.now() - ms;
        measure();
        ink.u.uDraw.value = 1.6;
        frame(performance.now(), true);
      },
    };
    if (window.__lpDebug) window.__bb = api; // set before load to drive the scene from tests
    return api;
  }
  const live = start().catch((e) => {
    if (off.signal.aborted) return null;
    console.error(e);
    root.classList.remove("gl");
    root.classList.add("nogl");
    return null;
  });
  // without the scene, the header still has to match the section under it
  live.then((c) => {
    if (c) return;
    const head = $("#head"),
      parts = $$("[data-tone]").filter((e) => e != head);
    const match = () => {
      const e = parts.find((s) => {
          const r = s.getBoundingClientRect();
          return r.top <= 36 && r.bottom > 36;
        }),
        t = e && e.dataset.tone != "scene" ? e.dataset.tone : "light";
      head.dataset.tone = t;
      head.style.setProperty(
        "--hp",
        `var(--${{ dark: "black", gold: "gold", light: "white" }[t]})`,
      );
    };
    if (off.signal.aborted) return;
    match();
    on(window, "scroll", match, { passive: true });
  });
  const setBrand = (n, say) =>
    live.then((c) => {
      store.set("bb-brand", n);
      c ? c.paint(n, say) : ((brand = n), paintNames());
    });
  $("#paint").onsubmit = (e) => {
    e.preventDefault();
    const n = $("#brand").value.trim().replace(/\s+/g, " ");
    $("#brand").blur();
    if ($("#b-brand").value == brand) $("#b-brand").value = "";
    setBrand(n, true);
  };
  {
    const b = (store.get("bb-brand") || "").slice(0, 22);
    if (b) {
      $("#brand").value = b;
      setBrand(b);
    }
  }

  return () => {
    off.abort();
    bin.reverse().forEach((f) => f());
  };
}
