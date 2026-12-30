// The platform every inner page opens on. One drawing, re-dressed per page:
// what the board says, the time of day, and what is standing on the platform.
import { Ink, T, U, Batch, Pen, M, mat, rnd, release } from "../landing/ink";
import { gsap } from "gsap";

const PI = Math.PI,
  box = (w, h, d) => new T.BoxGeometry(w, h, d),
  cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n);
const mul = (a, b) => a.clone().multiply(b);
const texture = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  t.colorSpace = T.NoColorSpace;
  return t;
};
const load = (u) =>
  new Promise((ok, no) =>
    new T.TextureLoader().load(
      u,
      (t) => {
        t.anisotropy = 8;
        t.colorSpace = T.NoColorSpace;
        ok(t);
      },
      null,
      no,
    ),
  );
const LIGHT = {
  day: ["#ffffff", "#12100c", "#fab31e", 0],
  dusk: ["#fab31e", "#12100c", "#ffffff", 0.25],
  night: ["#12100c", "#ffffff", "#fab31e", 1],
};

function facade(w, h, d, bay = 3.1, flr = 3.3) {
  const g = box(w, h, d),
    u = g.attributes.uv,
    nw = Math.max(1, Math.round(w / bay)),
    nd = Math.max(1, Math.round(d / bay)),
    nh = Math.max(1, Math.round(h / flr));
  for (let i = 0; i < 24; i++) {
    const f = (i / 4) | 0;
    if (f == 2 || f == 3) {
      u.setXY(i, -99, -99);
      continue;
    }
    u.setXY(i, u.getX(i) * (f < 2 ? nd : nw) + f * 17, u.getY(i) * nh);
  }
  return g;
}

function boardTexture({ lines, size, lift, mr, hi }, fonts) {
  return texture(1536, 720, (x, W, H) => {
    const u = W / 100;
    x.fillStyle = "#fab31e";
    x.fillRect(0, 0, W, H);
    x.fillStyle = x.strokeStyle = "#12100c";
    x.lineWidth = u * 0.9;
    x.strokeRect(u * 1.6, u * 1.6, W - u * 3.2, H - u * 3.2);
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.letterSpacing = "0px";
    const rows = lines.length,
      mid = H / 2 - lift * u,
      step = size * 0.88 * u,
      side = 6.4 * u;
    x.font = `700 ${side}px ${fonts.deva}`;
    x.fillText(mr, W / 2, 7.6 * u);
    x.fillText(hi, W / 2, H - 6.6 * u);
    x.font = `800 condensed ${size * u}px ${fonts.anek}`;
    x.letterSpacing = `${-0.02 * size * u}px`;
    lines.forEach((l, i) =>
      x.fillText(l, W / 2, mid + (i - (rows - 1) / 2) * step),
    );
  });
}

export function mountStation(host, face, opt) {
  const bin = [],
    dead = { now: false },
    calm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    cv = document.createElement("canvas");
  cv.style.cssText = "display:block;width:100%;height:100%";
  host.replaceChildren(cv);
  const phone = innerWidth < 760;
  let ink;
  try {
    ink = new Ink(cv, phone);
  } catch {
    cv.remove();
    return null;
  }
  const undo = () => {
    dead.now = true;
    bin.reverse().forEach((f) => f());
  };
  bin.push(() => {
    ink.dispose();
    cv.remove();
    release();
  });
  const css = getComputedStyle(host),
    fonts = {
      anek: css.fontFamily,
      deva: css.getPropertyValue("--ff-deva") || css.fontFamily,
    };

  (async () => {
    const cutouts = opt.props.filter((p) => p == "stall" || p == "dabba");
    const [art, ...cuts] = await Promise.all([
      opt.image ? load(opt.image) : null,
      ...cutouts.map((p) => load(`/lp/${p}.webp`)),
      ...[`800 condensed 40px ${fonts.anek}`, `700 40px ${fonts.deva}`].map(
        (f, i) => document.fonts.load(f, i ? opt.mr : "A").catch(() => {}),
      ),
    ]);
    if (dead.now) return;
    const [paper, inkc, accent, night] = LIGHT[opt.light];
    U.uPaper.value.set(paper);
    U.uInk.value.set(inkc);
    U.uAccent.value.set(accent);
    U.uNight.value = night;
    U.uSolid.value.set("#12100c");

    const scene = new T.Scene(),
      P = new Batch(),
      A = new Batch(),
      K = new Batch(),
      F = new Batch(),
      L = new Batch(),
      Y = new Batch(),
      G = new Batch(),
      pen = new Pen();
    const plane = (tex, w, h, m, id = 0.33) => {
      const g = new T.PlaneGeometry(w, h);
      g.setAttribute(
        "aId",
        new T.Float32BufferAttribute(new Float32Array(4).fill(id), 1),
      );
      const o = new T.Mesh(g, mat("map", { uA: { value: tex } }));
      o.applyMatrix4(m);
      return o;
    };

    const box0 = host.getBoundingClientRect(),
      tall = phone || box0.width / box0.height < 0.85,
      wires = tall ? -10 : 16; // on phones the wires would cross the board

    /* platform, edge, tracks */
    const slab = (x0, x1, z0, z1, y, id) => {
      const g = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2);
      g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
      G.add(g, null, id);
    };
    slab(-9, 1.8, -170, 12, 0, 0.5);
    slab(-200, 200, -420, 12, -1.15, 0.55);
    slab(9.4, 15, -170, 12, 0, 0.52);
    A.add(box(0.55, 0.03, 182), M(1.1, 0.02, -79));
    for (const x of [0.4, -4.6]) pen.line([x, 0.02, 10], [x, 0.02, -160], 0.03);
    for (let z = 6; z > -70; z -= 3)
      pen.line([-9, 0.02, z], [0.4, 0.02, z], 0.02);
    const lip = new T.PlaneGeometry(182, 1.1),
      uv = lip.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, 0, uv.getX(i) * 91);
    Y.add(lip, M(1.8, -0.55, -79, PI / 2), 0.71);
    Y.add(lip, M(9.4, -0.55, -79, -PI / 2), 0.73);
    P.add(box(0.2, 1.3, 182), M(-9.1, 0.65, -79));
    for (const x of [3.7, 7.5]) {
      for (const s of [-0.72, 0.72])
        K.add(box(0.09, 0.14, 182), M(x + s, -1, -79));
      for (let z = 8; z > -80; z -= 0.95)
        P.add(box(2.5, 0.1, 0.28), M(x, -1.1, z));
    }

    /* overhead line */
    for (let z = -10; z > -170; z -= 26) {
      K.add(box(0.22, 8.6, 0.22), M(9.7, 3.4, z));
      pen.poly(
        [
          [9.7, 7.2, z],
          [2.4, 7.2, z],
        ],
        0.1,
      );
      pen.line([9.7, 5.8, z], [6.2, 7.2, z], 0.07);
      for (const x of [3.7, 7.5]) pen.line([x, 7.2, z], [x, 6.1, z], 0.05);
    }
    for (const x of [3.7, 7.5]) {
      pen.line([x, 5.95, wires - 2], [x, 5.95, -170], 0.025);
      for (let z = wires; z > -160; z -= 26) {
        const e = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8;
          e.push([x, 7.1 - 2.6 * t * (1 - t), z - 26 * t]);
        }
        pen.poly(e, 0.025);
        for (let i = 1; i < 6; i++)
          pen.line(
            [x, 7.1 - ((2.6 * i) / 6) * (1 - i / 6), z - (26 * i) / 6],
            [x, 5.95, z - (26 * i) / 6],
            0.012,
          );
      }
    }

    /* roofs: butterfly canopies on both platforms */
    const roof = (cx, z0, half) => {
      for (let z = z0; z > -140; z -= 7.5) {
        P.add(box(0.34, 4.7, 0.34), M(cx, 2.35, z));
        P.add(box(0.8, 0.35, 0.8), M(cx, 0.17, z));
        for (const s of [-1, 1]) {
          pen.line([cx, 3.4, z], [cx + s * half * 0.55, 5.05, z], 0.09);
          pen.line([cx, 4.7, z], [cx + s * half, 5.5, z], 0.09);
          L.add(box(0.9, 0.1, 0.2), M(cx + s * half * 0.5, 4.55, z - 3.4));
          pen.line(
            [cx + s * half * 0.5, 4.6, z - 3.4],
            [cx + s * half * 0.5, 5.1, z - 3.4],
            0.03,
          );
        }
      }
      const len = z0 + 141;
      for (const s of [-1, 1])
        P.add(
          box(half + 0.1, 0.16, len),
          mul(
            M(cx + (s * half) / 2, 5.18, z0 + 1 - len / 2),
            M(0, 0, 0, 0, 0, s * 0.165),
          ),
        );
      A.add(box(half * 2 + 0.3, 0.42, 0.1), M(cx, 5.62, z0 + 1.05));
    };
    roof(-3.4, opt.image ? -17 : -14, 4.6);
    roof(12.2, -6, 2.7);

    /* foot overbridge */
    for (const x of [-10.4, 1, 10, 17]) P.add(box(0.5, 8, 0.5), M(x, 3, -62));
    F.add(facade(34, 2.6, 3, 2, 2.6), M(3, 8.4, -62), 0.4);
    P.add(box(35, 0.5, 3.6), M(3, 6.9, -62));
    A.add(box(35, 0.4, 3.8), M(3, 9.9, -62));

    /* the city behind */
    for (const s of [-1, 1])
      for (let z = -18, i = 0; z > -190; i++) {
        const w = 9 + rnd() * 7,
          d = 10 + rnd() * 7,
          h = 9 + rnd() * 17 + (rnd() > 0.72 ? 22 : 0),
          x = s < 0 ? -15 - w / 2 - rnd() * 5 : 19 + w / 2 + rnd() * 5;
        F.add(facade(w, h, d), M(x, h / 2 - 1.1, z - d / 2));
        if (i % 3 == 0)
          for (let f = 1; f < h / 3.4; f++)
            P.add(box(w + 1.1, 0.22, d + 0.9), M(x, f * 3.4 - 1, z - d / 2));
        else P.add(box(w + 0.5, 0.8, d + 0.5), M(x, h - 0.9, z - d / 2));
        K.add(cyl(1, 1, 1.9), M(x + w * 0.2, h + 0.3, z - d * 0.3));
        pen.line([x, h - 1, z - d / 2], [x, h + 4, z - d / 2], 0.06);
        z -= d + 1;
      }
    for (let i = 0; i < 26; i++) {
      const h = 24 + rnd() * 48,
        x = -95 + i * 8 + rnd() * 4;
      F.add(
        facade(8 + rnd() * 5, h, 8, 3.8, 4),
        M(x, h / 2 - 1, -260 - rnd() * 60),
      );
    }

    /* the board. Its corners match the HTML board, which it takes over from */
    // on phones it stands taller and nearer the edge, so the train pulls in underneath it
    const wide = !!opt.image,
      BW = wide ? 10.6 : 6.4,
      BH = wide ? 10.6 * opt.ratio : 3,
      dx = tall ? 4.2 : 0;
    const B = {
      x: tall ? 0.2 : wide ? -3.6 : -2.5,
      y: (tall ? (wide ? 4.5 : 3.55) : wide ? 2.2 : 1.55) + BH / 2,
      z: wide ? -9 : -7,
    };
    const tex = wide ? art : boardTexture(opt, fonts);
    scene.add(plane(tex, BW, BH, M(B.x, B.y, B.z)));
    bin.push(() => tex.dispose());
    if (wide) {
      const b0 = B.y - BH / 2,
        L0 = B.x - BW / 2;
      P.add(box(BW + 0.3, BH + 0.3, 0.3), M(B.x, B.y, B.z - 0.2));
      P.add(box(BW + 0.6, 0.12, 1.1), M(B.x, b0 - 0.75, B.z + 0.1));
      for (let i = 0; i < 9; i++) {
        const a = L0 + (i * BW) / 9,
          b = a + BW / 9;
        pen.line([a, b0 - 0.75, B.z + 0.5], [b, b0 - 0.15, B.z + 0.1], 0.035);
        pen.line([b, b0 - 0.75, B.z + 0.5], [a, b0 - 0.15, B.z + 0.1], 0.035);
      }
      for (let i = 0; i < 5; i++) {
        const a = L0 + ((i + 0.5) * BW) / 5;
        pen.poly(
          [
            [a, B.y + BH / 2, B.z],
            [a, B.y + BH / 2 + 0.55, B.z + 0.5],
            [a, B.y + BH / 2 + 0.5, B.z + 1.2],
          ],
          0.05,
        );
        L.add(box(0.6, 0.16, 0.34), M(a, B.y + BH / 2 + 0.44, B.z + 1.3));
      }
      for (const x of tall ? [-0.38, -0.12, 0.14] : [-0.34, 0, 0.34])
        K.add(cyl(0.17, 0.2, b0, 10), M(B.x + x * BW, b0 / 2 - 0.4, B.z - 0.2));
    } else {
      P.add(box(BW + 0.24, BH + 0.24, 0.16), M(B.x, B.y, B.z - 0.1));
      for (const s of tall ? [-1, 0.4] : [-1, 1]) {
        K.add(
          cyl(0.11, 0.11, B.y + BH / 2 + 0.1, 10),
          M(B.x + s * BW * 0.4, (B.y + BH / 2) / 2, B.z - 0.22),
        );
        P.add(
          cyl(0.22, 0.26, 0.3, 10),
          M(B.x + s * BW * 0.4, 0.15, B.z - 0.22),
        );
      }
    }

    /* what is standing on the platform */
    const put = {
      bench() {
        const x = (wide ? -7.6 : -6.9) + dx,
          z = wide ? -7 : -6.4;
        for (const y of [0.5, 0.82, 1.04])
          P.add(
            box(2.1, 0.07, y > 0.6 ? 0.06 : 0.55),
            M(x, y, z - (y > 0.6 ? 0.3 : 0)),
          );
        for (const s of [-0.85, 0.85])
          (K.add(box(0.08, 1.05, 0.1), M(x + s, 0.52, z - 0.3)),
            K.add(box(0.08, 0.5, 0.1), M(x + s, 0.25, z + 0.2)));
      },
      letterbox() {
        if (tall && opt.short) return;
        const x = tall ? -1.7 : 0,
          z = -4.4;
        A.add(cyl(0.33, 0.33, 1.35, 18), M(x, 0.85, z));
        K.add(cyl(0.37, 0.37, 0.18, 18), M(x, 0.1, z));
        K.add(cyl(0.42, 0.42, 0.1, 18), M(x, 1.56, z));
        A.add(
          new T.SphereGeometry(0.38, 18, 9, 0, PI * 2, 0, PI / 2),
          M(x, 1.6, z),
        );
        K.add(box(0.34, 0.06, 0.06), M(x, 1.3, z + 0.32));
        P.add(box(0.3, 0.3, 0.05), M(x, 0.9, z + 0.32));
      },
      bookstall() {
        const x = -7.4 + dx,
          z = -8.4;
        P.add(box(2.7, 1.05, 1.1), M(x, 0.52, z));
        P.add(box(2.7, 2.7, 0.1), M(x, 1.35, z - 1));
        A.add(box(3.1, 0.1, 1.7), M(x, 2.75, z - 0.3, 0, 0.14));
        for (const s of [-1.3, 1.3])
          K.add(box(0.09, 2.7, 0.09), M(x + s, 1.35, z + 0.4));
        for (let i = 0; i < 6; i++)
          (i % 3 ? P : A).add(
            box(0.36, 0.02, 0.5),
            M(x - 1.05 + i * 0.42, 1.1, z + 0.1, 0, 0.3),
          );
        for (let i = 0; i < 8; i++)
          (i % 2 ? P : i % 3 ? K : A).add(
            box(0.44, 0.56, 0.03),
            M(x - 0.95 + (i % 4) * 0.63, 1.62 + ((i / 4) | 0) * 0.64, z - 0.9),
          );
      },
      indicator() {
        const x = -3.4,
          z = -13.3;
        K.add(box(3.6, 0.95, 0.4), M(x, 4.05, z));
        for (const s of [-1.4, 1.4])
          pen.line([x + s, 4.5, z], [x + s, 5.2, z], 0.06);
        led(x, 4.05, z + 0.22, 3.4, 0.8, "Bombay Blokes", "Platform 1");
      },
    };
    function led(x, y, z, w, h, a, b, parent) {
      const t = texture(1024, Math.round((1024 * h) / w), (c, W, H) => {
        c.fillStyle = "#12100c";
        c.fillRect(0, 0, W, H);
        c.fillStyle = "#fab31e";
        c.textBaseline = "middle";
        c.font = `700 ${H * (b ? 0.42 : 0.7)}px ${fonts.anek}`;
        if (b) {
          c.fillText(a, W * 0.04, H * 0.3);
          c.fillText(b, W * 0.04, H * 0.76);
        } else {
          c.textAlign = "center";
          c.fillText(a, W / 2, H * 0.56, W * 0.94);
        }
      });
      const o = plane(t, w, h, M(x, y, z), 0.47);
      (parent || scene).add(o);
      bin.push(() => t.dispose());
      return o;
    }
    opt.props.forEach((p) => put[p]?.());
    cutouts.forEach((p, i) => {
      const [w, h, x, z] =
          p == "stall"
            ? [2.9, 4.4, wide ? -8 : -7.3, -8.6]
            : [3.1, 2.5, -7.2, -3.6],
        g = new T.PlaneGeometry(w, h);
      g.setAttribute(
        "aId",
        new T.Float32BufferAttribute(new Float32Array(4).fill(-1), 1),
      );
      const m = new T.Mesh(g, mat("inkmap", { uA: { value: cuts[i] } }));
      m.position.set(x + dx, h / 2, z);
      scene.add(m);
      bin.push(() => cuts[i].dispose());
    });

    /* the local */
    const train = new T.Group();
    {
      const p = new Batch(),
        a = new Batch(),
        k = new Batch(),
        f = new Batch(),
        l = new Batch(),
        e = new Pen(),
        w = 3.1;
      for (let i = 0; i < 6; i++) {
        const z = -10.4 - i * 20.6;
        p.add(box(w, 1.35, 20), M(0, 0.55, z), 0.2 + i * 0.01);
        f.add(facade(w - 0.04, 1.5, 20, 1.55, 1.5), M(0, 1.97, z), 0.12);
        a.add(box(w + 0.05, 0.26, 20.02), M(0, 1.2, z));
        p.add(box(w, 0.5, 20), M(0, 2.95, z));
        p.add(box(w - 0.5, 0.35, 19.6), M(0, 3.3, z));
        for (const d of [-6.4, 0, 6.4]) {
          k.add(box(w + 0.1, 2.15, 1.35), M(0, 1.05, z + d));
          p.add(box(w + 0.14, 0.1, 1.5), M(0, 2.2, z + d));
        }
        k.add(box(2.3, 0.6, 16), M(0, -0.5, z));
        p.add(box(1.7, 0.3, 3), M(0, 3.6, z + 5));
        if (i % 3 == 1)
          e.poly(
            [
              [-0.8, 3.75, z - 4],
              [0, 4.7, z - 3],
              [-0.8, 5.6, z - 4],
              [0.8, 5.6, z - 4],
              [0, 4.7, z - 3],
            ],
            0.05,
          );
      }
      const cab = new T.Shape();
      [
        [0, -0.2],
        [0.55, -0.2],
        [0.62, 1.45],
        [0.1, 3.0],
        [-0.5, 3.45],
        [-1.4, 3.45],
        [-1.4, -0.2],
      ].forEach((q, i) => (i ? cab.lineTo(...q) : cab.moveTo(...q)));
      const cg = new T.ExtrudeGeometry(cab, { depth: w, bevelEnabled: false });
      p.add(cg, mul(M(w / 2, 0, 0), M(0, 0, 0, -PI / 2)), 0.44);
      const tilt = Math.atan2(0.52, 1.55),
        gl = (x, ww, hh, y, z, m, dz = 0) =>
          m.add(box(ww, hh, 0.06), mul(M(x, y, z + dz, 0, -tilt), M()));
      gl(-0.72, 1.28, 1.12, 2.08, 0.43, k);
      gl(0.72, 1.28, 1.12, 2.08, 0.43, k);
      a.add(box(w + 0.04, 0.3, 0.08), M(0, 1.2, 0.64));
      k.add(box(w * 0.96, 0.5, 0.5), M(0, -0.35, 0.5));
      k.add(box(2.4, 0.22, 0.2), M(0, 0.1, 0.64));
      for (const x of [-1.12, 1.12]) {
        l.add(cyl(0.2, 0.2, 0.1, 16), M(x, 0.72, 0.66, 0, PI / 2));
        l.add(cyl(0.11, 0.11, 0.1, 12), M(x * 0.66, 0.72, 0.66, 0, PI / 2));
      }
      e.line([0.2, 1.6, 0.7], [0.9, 2.4, 0.42], 0.03);
      e.line([-1.2, 1.6, 0.7], [-0.5, 2.4, 0.42], 0.03);
      train.add(
        p.mesh(mat("paper")),
        a.mesh(mat("accent")),
        k.mesh(mat("solid")),
        f.mesh(mat("facade")),
        l.mesh(mat("lamp")),
        e.mesh(),
      );
      const d = led(0, 2.93, 0.24, 2.3, 0.4, opt.next || "Bombay", "", train);
      d.rotation.x = -0.62;
      train.position.set(3.7, 0.06, -190);
      scene.add(train);
    }
    if (opt.light != "day") {
      const s = new T.CircleGeometry(1, 56);
      s.setAttribute(
        "aId",
        new T.Float32BufferAttribute(new Float32Array(58).fill(0.97), 1),
      );
      const o = new T.Mesh(s, mat("sun"));
      const r = opt.light == "dusk" ? 62 : 17;
      o.scale.setScalar(r);
      o.position.set(
        opt.light == "dusk" ? 96 : 150,
        opt.light == "dusk" ? 92 : 170,
        -520,
      );
      scene.add(o);
    }
    scene.add(
      G.mesh(mat("paper", { uShade: { value: 0 } })),
      P.mesh(mat("paper")),
      A.mesh(mat("accent")),
      K.mesh(mat("solid")),
      F.mesh(mat("facade")),
      L.mesh(mat("lamp")),
      Y.mesh(mat("kerb")),
      pen.mesh(),
    );
    bin.push(() =>
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      }),
    );

    /* framing: put the drawn board exactly where the HTML one sits */
    const cam = new T.PerspectiveCamera(42, 1, 0.3, 1200),
      mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let W, H, base;
    const measure = () => {
      const h = host.getBoundingClientRect(),
        f = face.getBoundingClientRect();
      W = h.width;
      H = h.height;
      if (!W || !H) return;
      ink.size(W, H);
      cam.aspect = W / H;
      cam.fov = tall ? 58 : 42;
      const tan = Math.tan((cam.fov * PI) / 360),
        D = BW / (2 * (f.width / W) * tan * cam.aspect);
      base = {
        D,
        tan,
        tx: (f.left - h.left + f.width / 2) / W,
        ty: (f.top - h.top + f.height / 2) / H,
      };
    };
    const aim = (p, t) => {
      const { D, tan, tx, ty } = base,
        z = B.z + D,
        cx = -1.15 + mouse.x * 0.5 * free,
        cy = 1.75 - mouse.y * 0.25 * free;
      cam.position.set(cx, cy, z - p * 2.2 * free);
      cam.rotation.set(0, 0, 0);
      const d = D,
        turn = tall ? 0 : (opt.turn || 0) * free * free * (3 - 2 * free),
        rx = cx - B.x,
        sn = Math.sin(turn),
        cs = Math.cos(turn),
        rz = z - p * 2.2 * free - B.z,
        px = (0.5 + (B.x - -1.15) / (2 * d * tan * cam.aspect)) * W,
        py = (0.5 - (B.y - 1.75) / (2 * d * tan)) * H;
      cam.position.set(B.x + rx * cs + rz * sn, cy, B.z - rx * sn + rz * cs);
      cam.rotation.y = turn;
      cam.setViewOffset(W, H, px - tx * W, py - ty * H, W, H);
    };
    // it pulls in when the page opens, and leaves as you scroll away
    const stop = tall ? (wide ? -11 : -9) : wide ? -13 : -9.5,
      run = { z: -190, go: 0 };
    if (calm) run.z = stop;
    else {
      const tw = gsap.to(run, {
        z: stop,
        duration: 3.2,
        ease: "power3.out",
        delay: 0.15,
      });
      bin.push(() => tw.kill());
    }
    let t0 = performance.now(),
      t = 0,
      slow = 0.016,
      n = 0,
      on = true,
      raf = 0,
      swapped = false,
      free = 0; // the camera holds still until the drawn board has replaced the HTML one
    const frame = (now, force) => {
      const dt = Math.min(0.06, (now - t0) / 1000);
      t0 = now;
      if (!base || (!on && !force)) return;
      if (!calm) t += dt;
      const r = host.getBoundingClientRect(),
        p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      if (swapped || calm) free = Math.min(1, free + dt * 0.7);
      run.go += (p - run.go) * (calm ? 1 : 1 - Math.exp(-dt * 7));
      train.position.z = run.z + run.go ** 1.6 * 46;
      train.position.y = 0.06 + (calm ? 0 : Math.sin(t * 3) * 0.004);
      aim(run.go, t);
      U.uTime.value = t;
      ink.u.uDraw.value =
        calm || force ? 1.6 : Math.min(1.6, ink.u.uDraw.value + dt * 0.85);
      if (!swapped && ink.u.uDraw.value > 1.45) {
        swapped = true;
        opt.swap();
      }
      ink.u.uBoil.value = calm ? 0 : Math.floor(t * 5) % 4;
      ink.u.uFog.value = 150;
      ink.draw(scene, cam);
      if (++n > 40 && !force) {
        slow += (dt - slow) * 0.06;
        if (slow > 0.03 && ink.dpr > 0.9) {
          ink.dpr = Math.max(0.9, ink.dpr * 0.82);
          ink.u.uTwo.value = 0;
          ink.size(W, H);
          slow = 0.016;
          n = 0;
        }
      }
    };
    const move = (e) => {
      if (e.pointerType == "mouse" && !calm) {
        mouse.tx = e.clientX / innerWidth - 0.5;
        mouse.ty = e.clientY / innerHeight - 0.5;
      }
    };
    addEventListener("pointermove", move, { passive: true });
    bin.push(() => removeEventListener("pointermove", move));
    const io = new IntersectionObserver((e) => {
      on = e[0].isIntersecting;
    });
    io.observe(host);
    const ro = new ResizeObserver(() => {
      measure();
      if (calm) frame(performance.now(), true);
    });
    ro.observe(host);
    ro.observe(face);
    bin.push(() => {
      io.disconnect();
      ro.disconnect();
    });
    measure();
    frame(performance.now());
    opt.ready();
    if (window.__still) {
      run.z = stop;
      window.__scene = { run, frame: () => frame(performance.now(), true) };
      frame(performance.now(), true);
      return;
    }
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      frame(now);
    };
    raf = requestAnimationFrame(loop);
    bin.push(() => cancelAnimationFrame(raf));
  })().catch((e) => {
    if (!dead.now) {
      console.error(e);
      undo();
      opt.fail();
    }
  });
  return undo;
}
