// The city: one road from the Gateway of India, through town, over the Sea Link
// and on to Marine Drive. Distances are metres along the road ("s") and across it ("lat").
import { INV, T, U, Batch, Pen, M, mat, rnd } from "./ink.js";
const V3 = T.Vector3,
  PI = Math.PI,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => {
  x = clamp(x);
  return x * x * x * (x * (6 * x - 15) + 10);
};

/* ---------- the road ---------- */
const cx = (s) => -50 * sm((s - 60) / 270) + 74 * sm((s - 405) / 210);
const RISE = (s) => 5 * sm((s - 236) / 44) * (1 - sm((s - 408) / 40));
export function at(s, lat = 0, y = 0) {
  const d = cx(s + 0.5) - cx(s - 0.5),
    l = Math.hypot(d, 1),
    rx = 1 / l,
    rz = d / l;
  return new V3(cx(s) + rx * lat, y + RISE(s), -s + rz * lat);
}
const head = (s) => Math.atan2(-(cx(s + 0.5) - cx(s - 0.5)), 1); // yaw so local -z points down the road
const put = (s, lat = 0, y = 0, yaw = 0, sc = 1) => {
  const p = at(s, lat, y);
  return M(p.x, p.y, p.z, head(s) + yaw, 0, 0, sc);
};
const mul = (a, b) => a.clone().multiply(b);
const arr = (v) => [v.x, v.y, v.z];

/* ---------- shape helpers ---------- */
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
const ball = (r, n = 10) =>
  new T.SphereGeometry(r, n, Math.max(6, (n * 0.7) | 0));
function ribbon(s0, s1, a, b, ya, yb = ya, step = 4) {
  if (ya == yb && a > b) [a, b] = [b, a];
  const p = [],
    n = [],
    u = [],
    x = [];
  for (let s = s0, i = 0; s <= s1 + 0.01; s += step, i++) {
    const A = at(s, a, ya),
      B = at(s, b, yb),
      up =
        Math.abs(yb - ya) > Math.abs(b - a)
          ? [a < 0 ? 1 : -1, 0, 0]
          : [0, 1, 0];
    p.push(...arr(A), ...arr(B));
    n.push(...up, ...up);
    u.push(a, s, b, s);
    if (i) {
      const k = i * 2;
      x.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(u, 2));
  g.setIndex(x);
  return g;
}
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
const arch = (S, x, w, spring, top, y0 = 0) => {
  S.moveTo(x - w, y0);
  S.lineTo(x - w, spring);
  S.quadraticCurveTo(x - w, top - (top - spring) * 0.32, x, top);
  S.quadraticCurveTo(x + w, top - (top - spring) * 0.32, x + w, spring);
  S.lineTo(x + w, y0);
  S.lineTo(x - w, y0);
  return S;
};
const ext = (S, d, bev = 0) =>
  new T.ExtrudeGeometry(S, {
    depth: d,
    bevelEnabled: !!bev,
    bevelSize: bev,
    bevelThickness: bev,
    bevelSegments: 2,
    curveSegments: 8,
  });
const flat = (pts) => {
  const S = new T.Shape();
  pts.forEach((p, i) => (i ? S.lineTo(...p) : S.moveTo(...p)));
  return S;
};

export function makeCity(tex, phone) {
  const scene = new T.Scene(),
    P = new Batch(),
    A = new Batch(),
    K = new Batch(),
    F = new Batch(),
    L = new Batch(),
    Y = new Batch(),
    pen = new Pen();
  const END = 760;

  /* ground, sea, road */
  const land = new Batch();
  const ground = (x0, x1, s0, s1, y = -0.12) => {
    const g = new T.PlaneGeometry(x1 - x0, s1 - s0);
    g.rotateX(-PI / 2);
    g.translate((x0 + x1) / 2, y, -(s0 + s1) / 2);
    return g;
  };
  land.add(ground(-34, 500, -80, 236), null, 0.5);
  land.add(ground(-190, -34, 134, 236), null, 0.5);
  land.add(ribbon(436, END, -11, 260, -0.12), null, 0.5);
  const sea = new T.Mesh(
    new T.PlaneGeometry(2400, 2400).rotateX(-PI / 2),
    mat("water"),
  );
  sea.position.set(0, -5, -600);
  const sg = sea.geometry;
  sg.setAttribute(
    "aId",
    new T.Float32BufferAttribute(new Float32Array(4).fill(0.31), 1),
  );
  scene.add(sea);
  P.add(box(1, 5, 330), M(-34.4, -2.6, 31));
  P.add(box(540, 5, 1), M(230, -2.6, -236));
  P.add(box(160, 5, 1), M(-112, -2.6, -236));
  P.add(box(156, 5, 1), M(-112, -2.6, -134));
  const road = new Batch();
  road.add(ribbon(-60, END, -7, 7, 0.02, 0.02, 3), null, 0.62);
  scene.add(road.mesh(mat("road")));
  for (const sd of [-1, 1]) {
    for (const [a, b] of [
      [-60, 236],
      [436, END],
    ]) {
      Y.add(ribbon(a, b, sd * 7, sd * 7, 0.02, 0.32, 3), null, 0.71);
      Y.add(ribbon(a, b, sd * 7, sd * 7.35, 0.32, 0.32, 3), null, 0.73);
      P.add(ribbon(a, b, sd * 7.35, sd * 11, 0.3, 0.3, 3));
    }
    // bridge parapets, deck edge
    P.add(ribbon(236, 436, sd * 7, sd * 7, 0, 1.05));
    P.add(ribbon(236, 436, sd * 7, sd * 7.4, 1.05));
    P.add(ribbon(236, 436, sd * 7.4, sd * 7.4, -1.6, 1.05));
  }
  for (let s = 246; s < 432; s += 18)
    if (Math.abs(s - 318) > 8 && Math.abs(s - 378) > 8) {
      P.add(box(11, 1.4, 2.2), put(s, 0, -2.1));
      const h = 6 + RISE(s);
      P.add(box(4.5, h, 1.8), put(s, 0, -2.8 - h / 2));
    }

  /* Gateway of India */
  {
    const G = put(116, 80, 0, -0.6),
      add = (g, m) => P.add(g, mul(G, m));
    const mid = flat([
      [-8, 0],
      [8, 0],
      [8, 20.5],
      [-8, 20.5],
    ]);
    mid.holes.push(arch(new T.Path(), 0, 3.9, 8.5, 14.2));
    add(ext(mid, 7), M(0, 1.2, -3.5));
    for (const s of [-1, 1]) {
      const sd = flat([
        [-5.5, 0],
        [5.5, 0],
        [5.5, 14.5],
        [-5.5, 14.5],
      ]);
      sd.holes.push(arch(new T.Path(), 0, 1.9, 6, 9.6));
      add(ext(sd, 6), M(s * 14.6, 1.2, -3));
      add(box(12.4, 0.7, 7.4), M(s * 14.8, 15.6, 0));
      add(box(12, 0.5, 7), M(s * 14.8, 12.6, 0));
      add(box(11.4, 0.8, 6.6), M(s * 14.8, 16.6, 0));
      for (let i = 0; i < 6; i++)
        add(box(0.9, 1.1, 0.5), M(s * 14.8 - 4.6 + i * 1.85, 14, 3.1));
      for (const z of [-3, 3]) {
        add(cyl(1.5, 1.6, 21, 12), M(s * 8.1, 11.5, z));
        add(cyl(1.85, 1.85, 0.5, 12), M(s * 8.1, 15.8, z));
        add(cyl(1.85, 1.5, 0.8, 12), M(s * 8.1, 21.8, z));
        add(cyl(1.05, 1.15, 2.6, 8), M(s * 8.1, 23.4, z));
        add(cyl(1.6, 1.6, 0.3, 12), M(s * 8.1, 24.8, z));
        add(
          new T.LatheGeometry(
            [
              [1.35, 0],
              [1.5, 0.5],
              [1.25, 1.2],
              [0.6, 1.9],
              [0.12, 2.6],
              [0, 3.2],
            ].map((p) => new T.Vector2(...p)),
            10,
          ),
          M(s * 8.1, 24.9, z),
        );
      }
    }
    add(box(17.4, 0.8, 8), M(0, 22, 0));
    add(box(16.6, 0.5, 7.6), M(0, 17.4, 0));
    add(box(15.6, 1.1, 7), M(0, 23, 0));
    for (let i = 0; i < 9; i++)
      add(box(0.8, 2.4, 0.4), M(-5.2 + i * 1.3, 19.6, 3.6));
    add(box(43, 0.6, 13), M(0, 0.3, 0));
    add(box(41, 0.6, 11), M(0, 0.9, 0));
    add(box(8, 9, 0.3), M(0, 5, -5.4));
  }

  /* town: deco blocks, chawls, towers */
  const gaps = {
      "-1": [[60, 136]],
      1: [
        [60, 150],
        [172, 194],
      ],
    },
    free = (s, sd, w) => !gaps[sd].some((g) => s + w > g[0] && s < g[1]);
  const block = (s, lat, w, d, fl, kind) => {
    const h = fl * 3.4,
      B = put(s, lat, 0, 0),
      add = (Q, g, m) => Q.add(g, mul(B, m)),
      out = lat < 0 ? 1 : -1; // local x faces the road by "out"
    add(F, facade(d, h, w), M(0, h / 2 + 0.3, 0));
    if (kind == 0) {
      // deco: eyebrows over every floor, a rounded corner and a fin
      for (let f = 1; f <= fl; f++)
        add(P, box(d + 1.3, 0.24, w + 1.1), M(0, f * 3.4 + 0.1, 0));
      add(
        F,
        new T.CylinderGeometry(2.3, 2.3, h + 1.5, 14),
        M((out * d) / 2, h / 2 + 0.7, w / 2 - 1),
      );
      add(
        P,
        box(1.1, h * 0.42 + 5, 0.7),
        M((out * d) / 2 + out * 0.4, h + 1.4, w * 0.12),
      );
      add(
        P,
        box(0.6, h * 0.3 + 4, 0.5),
        M((out * d) / 2 + out * 0.3, h + 0.6, w * 0.12 + 1),
      );
      add(
        P,
        box(0.6, h * 0.3 + 4, 0.5),
        M((out * d) / 2 + out * 0.3, h + 0.6, w * 0.12 - 1),
      );
    } else if (kind == 1) {
      // chawl: galleries and a pitched roof
      for (let f = 1; f < fl; f++) {
        add(P, box(1.6, 0.2, w), M(out * (d / 2 + 0.8), f * 3.4 + 0.2, 0));
        add(P, box(0.1, 0.9, w), M(out * (d / 2 + 1.6), f * 3.4 + 0.7, 0));
      }
      const r = ext(
        flat([
          [-d / 2 - 2, 0],
          [d / 2 + 2, 0],
          [0, 3.6],
        ]),
        w + 0.8,
      );
      add(P, r, M(0, h + 0.3, -w / 2 - 0.4));
    } else {
      add(P, box(d + 0.5, 1, w + 0.5), M(0, h + 0.7, 0));
      add(P, box(d * 0.4, 3, w * 0.4), M(0, h + 2.6, 0));
    }
    if (kind != 1) {
      add(
        K,
        cyl(1.05, 1.05, 1.9, 10),
        M(-out * d * 0.2, h + (kind ? 2.4 : 1.5), -w * 0.28),
      );
      add(
        K,
        cyl(1.05, 1.05, 1.9, 10),
        M(-out * d * 0.2, h + (kind ? 2.4 : 1.5), -w * 0.28 + 2.5),
      );
    }
    // shopfront awnings
    const n = Math.max(1, (w / 4.4) | 0);
    for (let i = 0; i < n; i++) {
      const z = -w / 2 + ((i + 0.5) * w) / n;
      add(
        i % 2 ? A : P,
        box(2, 0.12, w / n - 0.5),
        mul(M(out * (d / 2 + 0.9), 3.3, z), M(0, 0, 0, 0, 0, -out * 0.38)),
      );
      add(P, box(0.2, 0.9, w / n - 0.7), M(out * (d / 2 + 0.15), 4.05, z));
    }
    const p = new V3(0, h + 1, 0).applyMatrix4(B);
    pen.line(arr(p), [p.x, p.y + 5 + rnd() * 3, p.z], 0.06);
  };
  for (const sd of [-1, 1])
    for (let s = sd < 0 ? 78 : 60, i = 0; s < 222;) {
      const w = 11 + rnd() * 8,
        d = 11 + rnd() * 5;
      if (free(s, sd, w))
        block(
          s + w / 2,
          sd * (11.6 + d / 2),
          w - 0.8,
          d,
          3 + ((rnd() * 5) | 0),
          [0, 1, 0, 2][i++ % 4],
        );
      s += w;
    }
  // second row and right-side Marine Drive
  for (let s = 95, i = 0; s < 224; s += 21) {
    if (s > 150) block(s, 60 + rnd() * 20, 16, 14, (9 + rnd() * 9) | 0, 2);
    if (s > 140)
      block(s, -52 - rnd() * 14, 15, 13, (7 + rnd() * 8) | 0, i++ % 2 ? 2 : 0);
  }
  for (let s = 446, i = 0; s < END - 20;) {
    const w = 15 + rnd() * 5;
    if (!((s + w > 438 && s < 496) || (s + w > 598 && s < 652)))
      block(
        s + w / 2,
        21 + rnd() * 2,
        w - 1,
        15,
        5 + ((rnd() * 3) | 0),
        i++ % 5 == 3 ? 2 : 0,
      );
    s += w;
  }
  for (let s = 450; s < END + 40; s += 24)
    block(s, 62 + rnd() * 26, 15, 15, (12 + rnd() * 16) | 0, 2);

  /* skyline across the bay */
  const sky = (x, z, w, h) => {
    F.add(facade(w, h, w * 0.8, 4.4, 4.6), M(x, h / 2 - 5, z));
    if (h > 60) {
      P.add(box(w * 0.5, 7, w * 0.4), M(x, h - 2, z));
      pen.line([x, h, z], [x, h + 16, z], 0.3);
    }
  };
  for (let i = 0; i < 46; i++)
    sky(
      -150 - i * 7.5 - rnd() * 4,
      -300 - Math.sin((i / 46) * PI) * 130 - rnd() * 40,
      9 + rnd() * 8,
      18 + rnd() * 34 + (rnd() > 0.78 ? 44 : 0),
    );
  for (let i = 0; i < 30; i++)
    sky(
      70 + i * 9 + rnd() * 5,
      -292 - rnd() * 70,
      10 + rnd() * 8,
      22 + rnd() * 44 + (rnd() > 0.7 ? 40 : 0),
    );
  // the Queen's Necklace
  for (let i = 0; i <= 84; i++) {
    const a = (i / 84) * PI * 1.02,
      x = -128 + Math.cos(a) * 142,
      z = -770 - Math.sin(a) * 170;
    L.add(ball(1.15, 6), M(x, 3.4, z));
    if (i % 2)
      sky(
        x * 1.03 - 4,
        z - 24 - rnd() * 14,
        11 + rnd() * 6,
        22 + rnd() * 40 + (rnd() > 0.8 ? 40 : 0),
      );
  }

  /* Sea Link */
  const beam = (a, b, w, d) => {
    const v = b.clone().sub(a),
      g = box(w, v.length(), d);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new V3(0, 1, 0),
        v.clone().normalize(),
      ),
    );
    const c = a.clone().add(b).multiplyScalar(0.5);
    g.translate(c.x, c.y, c.z);
    return g;
  };
  for (const s of [318, 378]) {
    const B = put(s),
      H = 78,
      top = 52;
    for (const x of [-1, 1]) {
      P.add(beam(new V3(x * 12, -1, 0), new V3(x * 1.5, top, 0), 1.9, 3), B);
      P.add(beam(new V3(x * 12, -1, 0), new V3(x * 7, -14, 0), 2.2, 3.2), B);
      P.add(box(1.7, H - top, 2.8), mul(B, M(x * 1.3, (H + top) / 2, 0)));
      for (let i = 1; i <= 13; i++)
        for (const q of [-1, 1]) {
          const a = new V3(x * 1.3, H - 3 - (13 - i) * 1.75, 0).applyMatrix4(B),
            ds = q * i * 3.9;
          pen.line(arr(a), arr(at(s + ds, x * 7.6, 1)), 0.07);
        }
    }
    P.add(box(26, 1.8, 3.4), mul(B, M(0, -1.6, 0)));
    P.add(box(5, 1.2, 3), mul(B, M(0, top, 0)));
    for (let i = 0; i < 5; i++)
      P.add(box(1.2, 0.5, 2.4), mul(B, M(0, top + 4 + i * 4.6, 0)));
  }

  /* street furniture */
  const clear = (s, sd) =>
    ![
      [42, 1],
      [124, -1],
      [188, 1],
      [262, 1],
      [482, 1],
      [632, 1],
    ].some(([b, d]) => d == sd && s > b - 42 && s < b + 3);
  const lamp = (s, sd, h = 7.4) => {
    if (!clear(s, sd)) return;
    const a = at(s, sd * 8.2),
      b = at(s, sd * 8.2, h),
      c = at(s, sd * 6, h + 0.5);
    pen.line(arr(a), arr(b), 0.13);
    pen.line(arr(b), arr(c), 0.1);
    L.add(box(0.5, 0.22, 1.1), put(s, sd * 5.7, h + 0.42));
  };
  for (let s = 20; s < 232; s += 23) {
    if (s > 60) lamp(s, -1);
    lamp(s + 11, 1);
  }
  for (let s = 250; s < 430; s += 24) {
    lamp(s, -1, 8);
    lamp(s, 1, 8);
  }
  for (let s = 442; s < END; s += 15) {
    const a = at(s, -9.8),
      b = at(s, -9.8, 5.2);
    pen.line(arr(a), arr(b), 0.13);
    L.add(ball(0.46, 10), put(s, -9.8, 5.6));
  }
  // overhead wires, because Bombay
  for (const s of [136, 146, 200, 209]) {
    const a = at(s, -11.5, 11),
      b = at(s + 14, 11.5, 12.5),
      c = a.clone().add(b).multiplyScalar(0.5);
    c.y -= 1.6;
    const e = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      e.push(
        arr(
          a
            .clone()
            .multiplyScalar((1 - t) ** 2)
            .add(c.clone().multiplyScalar(2 * t * (1 - t)))
            .add(b.clone().multiplyScalar(t * t)),
        ),
      );
    }
    pen.poly(e, 0.035);
  }
  // palms
  const frond = (() => {
    const S = new T.Shape();
    S.moveTo(0, 0);
    S.quadraticCurveTo(1.6, 0.95, 3.5, -0.9);
    S.quadraticCurveTo(1.5, 0.15, 0, 0);
    return new T.ShapeGeometry(S, 6);
  })();
  const palm = (s, lat, h) => {
    const b = at(s, lat, 0.2),
      lean = (rnd() - 0.5) * 1.4;
    let q = b.clone();
    for (let i = 1; i <= 5; i++) {
      const t = i / 5,
        n = new V3(b.x + lean * t * t, b.y + h * t, b.z);
      P.add(beam(q, n, 0.42 - t * 0.14, 0.42 - t * 0.14));
      q = n;
    }
    for (let i = 0; i < 9; i++)
      (i % 3 ? P : K).add(
        frond,
        M(
          q.x,
          q.y,
          q.z,
          (i / 9) * PI * 2 + rnd() * 0.3,
          0,
          i % 2 ? 0.28 : -0.12,
          1 + rnd() * 0.25,
        ),
      );
  };
  for (let s = 452; s < END; s += 15)
    if (clear(s, 1)) palm(s, 9.6, 8 + rnd() * 3);
  for (const [s, l] of [
    [60, 30],
    [68, 37],
    [82, 27],
    [96, 40],
    [140, 30],
  ])
    palm(s, l, 8 + rnd() * 3);
  // tetrapods along the sea wall
  const leg = cyl(0.34, 0.56, 1.7, 7).translate(0, 0.85, 0);
  for (let s = 440; s < END; s += 3.1)
    for (let r = 0; r < 2; r++) {
      const m = mul(
          put(s + rnd(), -13.4 - r * 2.2, -1.3 - r * 1.2),
          M(0, 0, 0, rnd() * 6, rnd() * 6, rnd() * 6),
        ),
        id = 0.02 + rnd() * 0.9;
      for (const e of [
        [0, 0],
        [1.91, 0],
        [1.91, 2.09],
        [1.91, 4.19],
      ])
        P.add(
          leg,
          mul(m, M(0, 0, 0, e[1], 0, 0).multiply(M(0, 0, 0, 0, e[0], 0))),
          id,
        );
    }

  /* clouds */
  const cloud = (x, y, z, w) => {
    const S = new T.Shape(),
      n = 6,
      q = (i) => {
        const a = PI - (i / n) * PI;
        return [
          (Math.cos(a) * w) / 2,
          Math.sin(a) * w * 0.17 * (1 + 0.35 * Math.sin(i * 2.3 + w)),
        ];
      };
    S.moveTo(...q(0));
    for (let i = 1; i <= n; i++) {
      const A = q(i - 1),
        B = q(i),
        dx = B[0] - A[0],
        dy = B[1] - A[1];
      S.bezierCurveTo(
        A[0] - dy * 0.55 - dx * 0.1,
        A[1] + dx * 0.55 + w * 0.03,
        B[0] - dy * 0.55 + dx * 0.1,
        B[1] + dx * 0.55 + w * 0.03,
        ...B,
      );
    }
    S.quadraticCurveTo(0, -w * 0.035, -w / 2, 0);
    P.add(new T.ShapeGeometry(S, 7), M(x, y, z));
  };
  [
    [-120, 88, -420, 62],
    [-30, 112, -480, 74],
    [64, 92, -430, 58],
    [150, 120, -470, 80],
    [-210, 124, -470, 80],
    [10, 128, -900, 90],
    [-150, 116, -960, 100],
    [140, 150, -960, 100],
  ].forEach((c) => cloud(...c));

  /* hoardings */
  const boards = [];
  function hoarding(s, lat, yaw, W, H, base, material) {
    const B = put(s, lat, 0, yaw),
      add = (Q, g, m) => Q.add(g, mul(B, m)),
      pt = (x, y, z) => arr(new V3(x, y, z).applyMatrix4(B)),
      t = 1.5;
    const f = new T.PlaneGeometry(W, H),
      face = new T.Mesh(f, material);
    f.setAttribute(
      "aId",
      new T.Float32BufferAttribute(new Float32Array(4).fill(0.33), 1),
    );
    face.applyMatrix4(mul(B, M(0, base + H / 2, 0.28)));
    scene.add(face);
    add(P, box(W + 0.4, H + 0.4, 0.5), M(0, base + H / 2, 0));
    add(P, box(W + 1, 0.16, 1.7), M(0, base - t, 0.5));
    const n = Math.round(W / 1.7);
    for (const z of [1.3, -0.3]) {
      pen.line(pt(-W / 2, base - 0.1, z), pt(W / 2, base - 0.1, z), 0.09);
      for (let i = 0; i < n; i++) {
        const a = -W / 2 + (i * W) / n,
          b = a + W / n;
        pen.line(pt(a, base - t, z), pt(b, base - 0.1, z), 0.05);
        pen.line(pt(b, base - t, z), pt(a, base - 0.1, z), 0.05);
        pen.line(pt(a, base - t, z), pt(a, base - 0.1, z), 0.05);
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = -W / 2 + ((i + 0.5) * W) / 6;
      pen.poly(
        [
          pt(a, base + H, 0.2),
          pt(a, base + H + 0.9, 0.9),
          pt(a, base + H + 0.8, 2.1),
        ],
        0.07,
      );
      add(L, box(0.9, 0.24, 0.5), M(a, base + H + 0.7, 2.2));
    }
    add(P, cyl(0.95, 1.15, base - t + 0.2, 14), M(0, (base - t) / 2, -0.2));
    add(P, box(4.4, 0.5, 1.7), M(0, base - t - 0.35, -0.1));
    for (const x of [-1, 1]) {
      pen.line(
        pt(x * 0.7, (base - t) * 0.42, 0),
        pt(x * W * 0.36, base - t, 0),
        0.16,
      );
      pen.line(
        pt(x * 0.7, (base - t) * 0.66, 0),
        pt(x * W * 0.2, base - t, 0),
        0.12,
      );
    }
    const c = new V3(0, base + H / 2, 0.3).applyMatrix4(B);
    const b = { s, lat, c, W, H, face, mat: material };
    boards.push(b);
    return b;
  }
  hoarding(
    42,
    7.5,
    -0.16,
    21,
    10.5,
    5.6,
    mat("slats", {
      uA: { value: tex.hero[0] },
      uB: { value: tex.hero[1] },
      uF: { value: 0 },
      uShade: { value: 1 },
    }),
  );
  const spots = [
    [124, -15.5, 0.3],
    [188, 15.5, -0.3],
    [262, 17, -0.26],
    [482, 16.5, -0.3],
  ];
  spots.forEach(([s, l, y], i) =>
    hoarding(
      s,
      l,
      y,
      21,
      7.875,
      6,
      mat("map", { uA: { value: tex.cases[i] } }),
    ),
  );
  hoarding(
    632,
    8.5,
    -0.14,
    24,
    12,
    5.8,
    mat("slats", {
      uA: { value: tex.end },
      uB: { value: tex.end },
      uF: { value: 0 },
    }),
  );

  /* their own drawings: the vada pav stall and the dabbawala */
  const cut = (t, w, h, s, lat, yaw) => {
    const g = new T.PlaneGeometry(w, h);
    g.setAttribute(
      "aId",
      new T.Float32BufferAttribute(new Float32Array(4).fill(-1), 1),
    );
    const m = new T.Mesh(g, mat("inkmap", { uA: { value: t } }));
    m.applyMatrix4(put(s, lat, h / 2 + 0.3, yaw));
    scene.add(m);
    return m;
  };
  cut(tex.stall, 4.1, 6.2, 52, -12.2, 0.2);
  cut(tex.stall, 3.4, 5.2, 598, 10, -0.1);
  const dabba = cut(tex.dabba, 4.4, 3.55, 30, 12, 0);

  /* vehicles */
  const taxiGeo = (() => {
    const b = {
        solid: new Batch(),
        accent: new Batch(),
        paper: new Batch(),
        lamp: new Batch(),
      },
      R = M(0, 0, 0, PI / 2),
      side = (S, w, y = 0) => mul(R, M(0, y, -w / 2)),
      low = new T.Shape();
    low.moveTo(-1.93, 0.34);
    low.lineTo(-1.96, 0.84);
    low.quadraticCurveTo(-1.94, 1, -1.7, 1.02);
    low.lineTo(1.0, 1.02);
    low.quadraticCurveTo(1.86, 0.98, 1.93, 0.78);
    low.lineTo(1.93, 0.34);
    low.lineTo(1.62, 0.34);
    low.absarc(1.24, 0.34, 0.38, 0, PI, false);
    low.lineTo(-0.84, 0.34);
    low.absarc(-1.22, 0.34, 0.38, 0, PI, false);
    low.lineTo(-1.93, 0.34);
    b.solid.add(ext(low, 1.5, 0.05), side(low, 1.5));
    const cab = new T.Shape();
    cab.moveTo(-1.36, 1.02);
    cab.lineTo(-1.0, 1.46);
    cab.lineTo(0.42, 1.46);
    cab.lineTo(0.92, 1.02);
    cab.lineTo(-1.36, 1.02);
    b.solid.add(ext(cab, 1.32, 0.03), side(cab, 1.32));
    const roof = new T.Shape();
    roof.moveTo(-1.08, 1.47);
    roof.quadraticCurveTo(-0.9, 1.6, -0.3, 1.61);
    roof.quadraticCurveTo(0.3, 1.6, 0.5, 1.47);
    roof.lineTo(-1.08, 1.47);
    b.accent.add(ext(roof, 1.3, 0.05), side(roof, 1.3));
    for (const x of [-1, 1]) {
      for (const q of [
        [
          [-1.16, 1.07],
          [-0.92, 1.4],
          [-0.32, 1.4],
          [-0.32, 1.07],
        ],
        [
          [-0.24, 1.07],
          [-0.24, 1.4],
          [0.38, 1.4],
          [0.7, 1.07],
        ],
      ])
        b.paper.add(
          new T.ShapeGeometry(flat(q)),
          mul(M(x * 0.71, 0, 0, PI / 2), M()),
        );
      b.accent.add(box(0.01, 0.06, 3.5), M(x * 0.81, 0.74, 0));
      b.lamp.add(box(0.26, 0.15, 0.05), M(x * 0.56, 0.82, 1.98));
      b.paper.add(
        cyl(0.13, 0.13, 0.08, 12),
        M(x * 0.55, 0.74, -1.98, 0, PI / 2),
      );
    }
    b.paper.add(box(1.02, 0.34, 0.02), mul(M(0, 1.24, 1.23, 0, -0.68), M()));
    b.paper.add(box(1.06, 0.4, 0.02), mul(M(0, 1.24, -0.73, 0, 0.85), M()));
    b.paper.add(box(1.62, 0.13, 0.12), M(0, 0.43, 2.04));
    b.paper.add(box(1.62, 0.13, 0.12), M(0, 0.43, -2.02));
    b.accent.add(box(0.62, 0.17, 0.03), M(0, 0.62, 2.0));
    // roof carrier, and the nimbu-mirchi off the back bumper
    const c = new Pen();
    for (const x of [-0.5, 0.5]) c.line([x, 1.72, -0.3], [x, 1.72, 0.8], 0.03);
    for (const z of [-0.3, 0.07, 0.44, 0.8])
      c.line([-0.5, 1.72, z], [0.5, 1.72, z], 0.03);
    for (const x of [-0.5, 0.5])
      for (const z of [-0.3, 0.8]) c.line([x, 1.6, z], [x, 1.72, z], 0.03);
    c.line([0.5, 0.4, 2.12], [0.5, 0.1, 2.12], 0.02);
    b.accent.add(ball(0.075, 8), M(0.5, 0.12, 2.13));
    for (const a of [-0.5, 0, 0.5])
      c.line(
        [0.5, 0.3, 2.13],
        [0.5 + a * 0.22, 0.22 + Math.abs(a) * 0.1, 2.13],
        0.03,
      );
    const wh = new Batch();
    for (const x of [-0.72, 0.72]) {
      wh.add(cyl(0.31, 0.31, 0.17, 18), M(x, 0, 0, 0, 0, PI / 2), 0.4);
    }
    const hub = new Batch();
    for (const x of [-0.82, 0.82]) {
      hub.add(cyl(0.17, 0.17, 0.02, 12), M(x, 0, 0, 0, 0, PI / 2), 0.6);
      hub.add(box(0.03, 0.3, 0.05), M(x * 1.01, 0, 0));
    }
    const o = {};
    for (const k in b) o[k] = b[k].mesh(mat(k));
    o.pen = c.mesh();
    o.wheel = wh.mesh(mat("solid"));
    o.hub = hub.mesh(mat("paper"));
    return o;
  })();
  const taxi = () => {
    const g = new T.Group(),
      w = [];
    for (const k of ["solid", "accent", "paper", "lamp", "pen"])
      g.add(taxiGeo[k].clone());
    for (const z of [-1.24, 1.22]) {
      const a = new T.Group();
      a.add(taxiGeo.wheel.clone(), taxiGeo.hub.clone());
      a.position.set(0, 0.31, z);
      g.add(a);
      w.push(a);
    }
    g.w = w;
    scene.add(g);
    return g;
  };
  const bus = (() => {
    const p = new Batch(),
      a = new Batch(),
      f = new Batch(),
      k = new Batch(),
      l = new Batch();
    f.add(facade(2.5, 1.5, 9, 1.25, 1.5), M(0, 1.95, 0), 0.7);
    f.add(facade(2.5, 1.5, 9, 1.25, 1.5), M(0, 3.75, 0), 0.7);
    p.add(box(2.56, 1.0, 9.06), M(0, 0.95, 0));
    a.add(box(2.6, 0.3, 9.12), M(0, 2.85, 0));
    a.add(box(2.6, 0.32, 9.12), M(0, 4.62, 0));
    p.add(box(2.3, 1.05, 0.1), M(0, 1.95, -4.55));
    k.add(box(1.5, 0.34, 0.1), M(0, 2.68, -4.62));
    a.add(new T.CircleGeometry(0.3, 3), M(0, 1.05, -4.6, PI, 0, PI / 2));
    for (const x of [-0.9, 0.9])
      l.add(cyl(0.15, 0.15, 0.1, 10), M(x, 0.8, -4.6, 0, PI / 2));
    for (const z of [-2.9, 2.6])
      for (const x of [-1.2, 1.2])
        k.add(cyl(0.48, 0.48, 0.3, 14), M(x, 0.48, z, 0, 0, PI / 2));
    const g = new T.Group();
    g.add(
      p.mesh(mat("paper")),
      a.mesh(mat("accent")),
      f.mesh(mat("facade")),
      k.mesh(mat("solid")),
      l.mesh(mat("lamp")),
    );
    scene.add(g);
    return g;
  })();
  // the local, crossing overhead
  const train = (() => {
    const g = new T.Group(),
      f = new Batch(),
      p = new Batch(),
      a = new Batch(),
      k = new Batch();
    for (let i = 0; i < 7; i++) {
      const x = i * 20.6;
      f.add(facade(20, 2.2, 3, 1.7, 2.2), M(x, 2.5, 0), 0.12);
      p.add(box(20, 1.3, 3.06), M(x, 0.8, 0));
      a.add(box(20.04, 0.28, 3.12), M(x, 1.5, 0));
      p.add(box(19.6, 0.5, 2.6), M(x, 3.8, 0));
      for (const d of [-6, 0, 6]) k.add(box(1.5, 2.5, 3.1), M(x + d, 2.1, 0));
      for (const d of [-7, 7]) k.add(box(3, 0.5, 2.4), M(x + d, 0.1, 0));
    }
    g.add(
      f.mesh(mat("facade")),
      p.mesh(mat("paper")),
      a.mesh(mat("accent")),
      k.mesh(mat("solid")),
    );
    scene.add(g);
    return g;
  })();
  const RB = at(222),
    rb = (x, y, z = 0) => M(RB.x + x, y, RB.z + z);
  P.add(box(230, 1.6, 6), rb(0, 9.4));
  P.add(box(230, 0.9, 0.2), rb(0, 10.6, 2.9));
  for (const x of [-52, -30, -11.5, 11.5, 30, 52])
    P.add(box(2, 9, 4), rb(x, 4.5));
  for (let i = -6; i < 7; i++)
    pen.poly(
      [
        [RB.x + i * 16, 10.2, RB.z - 2.6],
        [RB.x + i * 16, 16.4, RB.z - 2.6],
        [RB.x + i * 16, 16.2, RB.z + 0.6],
      ],
      0.1,
    );
  pen.line([RB.x - 100, 15.6, RB.z], [RB.x + 100, 15.6, RB.z], 0.05);

  const cab = taxi(),
    oncoming = [taxi(), taxi(), taxi()];
  const sun = new T.Mesh(new T.CircleGeometry(1, 56), mat("sun"));
  sun.geometry.setAttribute(
    "aId",
    new T.Float32BufferAttribute(new Float32Array(58).fill(0.97), 1),
  );
  sun.frustumCulled = false;
  scene.add(sun);

  land && scene.add(land.mesh(mat("paper", { uShade: { value: 0 } })));
  scene.add(
    P.mesh(mat("paper")),
    A.mesh(mat("accent")),
    K.mesh(mat("solid")),
    F.mesh(mat("facade")),
    L.mesh(mat("lamp")),
    Y.mesh(mat("kerb")),
    pen.mesh(),
  );

  /* time of day, by distance driven: paper turns gold over the Sea Link and black by Marine Drive */
  const C = (h) => new T.Color(h),
    W = C("#ffffff"),
    G = C("#fab31e"),
    N = C("#12100c");
  function light(s) {
    const g = sm((s - 192) / 34),
      n = sm((s - 268) / 50);
    U.uPaper.value.copy(W).lerp(G, g).lerp(N, n);
    U.uAccent.value.copy(G).lerp(W, g * (1 - n));
    U.uInk.value.copy(N).lerp(W, sm((n - 0.45) / 0.1));
    U.uSolid.value.copy(N);
    U.uNight.value = n;
    return { g, n };
  }
  const setCar = (g, s, lat, back) => {
    g.position.copy(at(s, lat, 0.03));
    const pitch = Math.atan(RISE(s + 0.5) - RISE(s - 0.5));
    g.rotation.set(back ? -pitch : pitch, head(s) + (back ? PI : 0), 0, "YXZ");
  };
  let last = 0;
  function step(s, t, lead) {
    const c = s + lead,
      d = c - last;
    last = c;
    setCar(cab, c, -3.2);
    cab.position.y += Math.sin(t * 17) * 0.008 * clamp(Math.abs(d) * 30);
    for (const w of cab.w) w.rotation.x -= d / 0.31;
    oncoming.forEach((o, i) => {
      const L = 340,
        q = ((((i * 121 + 14 - t * 9) % L) + L) % L) + s - 60;
      setCar(o, q, 3.3, true);
      for (const w of o.w) w.rotation.x = -t * 29;
      o.visible = q > -50;
    });
    setCar(bus, 176 - (s - 91) * 0.9, 3.6, true); // tied to scroll so it never parks in front of a hoarding
    train.position.set(RB.x + 190 - ((t * 14) % 420), 10.3, RB.z);
    const D = at(33, 9.8 + ((t * 0.4) % 12), 2.1);
    dabba.position.copy(D);
    return light(s);
  }
  return {
    scene,
    boards,
    step,
    sun,
    cx,
    at,
    slats: boards[0].mat,
    end: boards[5].mat,
  };
}

/* ---------- vada pav ---------- */
export function makeVadaPav(font) {
  const scene = new T.Scene(),
    g = new T.Group();
  scene.add(g);
  const solid = (geo, kind, id) => {
    const b = new Batch();
    b.add(geo, null, id);
    const m = b.mesh(mat(kind));
    g.add(m);
    return m;
  };
  const bun = (top) => {
    // squarish ladi pav, flat on the cut side
    const q = new T.SphereGeometry(1, 56, 40),
      p = q.attributes.position,
      e = 0.62,
      f = (v) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const r = Math.hypot(x, z) || 1e-6,
        a = f(x / r),
        b = f(z / r),
        k = r ** 0.72;
      y = top
        ? y > 0
          ? y ** 0.85 * 0.72
          : y * 0.1
        : y > 0
          ? y * 0.06
          : -((-y) ** 0.6) * 0.4;
      p.setXYZ(i, a * k * 1.42, y, b * k * 1.42);
    }
    q.computeVertexNormals();
    return q;
  };
  const lump = (r, sy, amp) => {
    const q = new T.SphereGeometry(r, 48, 34),
      p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        n =
          1 +
          amp *
            (Math.sin(x * 7 + z * 3) * Math.sin(y * 8 + 1) +
              0.5 * Math.sin(z * 11 - x * 5));
      p.setXYZ(i, x * n, y * n * sy, z * n);
    }
    q.computeVertexNormals();
    return q;
  };
  const bottom = solid(bun(0), "pav", 0.2),
    thecha = solid(lump(1.42, 0.1, 0.09), "thecha", 0.35),
    vada = solid(lump(1.12, 0.66, 0.035), "vada", 0.5),
    top = solid(bun(1), "pav", 0.7);
  // the cut faces: one sphere for each bite, placed and shaped in the shader
  const cuts = Array.from({ length: 5 }, (_, i) => {
    const m = new T.Mesh(
      new T.SphereGeometry(1, 72, 48),
      mat("cut", { uI: { value: i } }),
    );
    m.geometry.setAttribute(
      "aId",
      new T.Float32BufferAttribute(
        new Float32Array(m.geometry.attributes.position.count),
        1,
      ),
    );
    m.frustumCulled = false;
    scene.add(m);
    return m;
  });
  // fried chilli: fat at the stalk, thin and curled at the tip
  const pod = (pts, r) => {
    const c = new T.CatmullRomCurve3(pts.map((a) => new V3(...a))),
      q = new T.TubeGeometry(c, 36, 1, 12),
      p = q.attributes.position;
    for (let i = 0; i <= 36; i++) {
      const o = c.getPointAt(i / 36),
        k = r(i / 36);
      for (let j = 0; j <= 12; j++) {
        const n = i * 13 + j;
        p.setXYZ(
          n,
          o.x + (p.getX(n) - o.x) * k,
          o.y + (p.getY(n) - o.y) * k,
          o.z + (p.getZ(n) - o.z) * k,
        );
      }
    }
    q.computeVertexNormals();
    return q;
  };
  const chilli = solid(
    pod(
      [
        [2.05, -0.62, 1.55],
        [2.5, -0.6, 1.2],
        [2.72, -0.58, 0.55],
        [2.6, -0.6, -0.15],
        [2.2, -0.62, -0.62],
      ],
      (t) =>
        0.2 *
        Math.sin((Math.min(1, t / 0.07 + 0.25) * PI) / 2) *
        (1 - t) ** 0.62,
    ),
    "solid",
    0.8,
  );
  const stalk = solid(
    pod(
      [
        [2.1, -0.62, 1.52],
        [1.92, -0.58, 1.68],
        [1.72, -0.42, 1.72],
      ],
      (t) => 0.055 + 0.05 * (1 - t) ** 3,
    ),
    "accent",
    0.86,
  );
  void chilli;
  void stalk;
  const news = document.createElement("canvas");
  news.width = news.height = 1024;
  const n = news.getContext("2d");
  n.fillStyle = "#fff";
  n.fillRect(0, 0, 1024, 1024);
  n.fillStyle = "#12100c";
  n.font = "800 118px " + font;
  n.textAlign = "center";
  n.fillText("The Bombay Bloke", 512, 150);
  n.fillRect(50, 185, 924, 6);
  n.fillRect(50, 230, 924, 3);
  n.font = "800 62px " + font;
  n.fillText("Local agency eats lunch at desk again", 512, 300);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 26; r++) {
      if ((c == 1 && r < 10) || (c == 2 && r < 10)) continue;
      n.fillRect(
        60 + c * 232,
        350 + r * 25,
        208 - (r % 5 == 4 ? 80 : (r * 37) % 17),
        7,
      );
    }
  n.lineWidth = 6;
  n.strokeRect(294, 345, 436, 236);
  const nt = new T.CanvasTexture(news);
  nt.anisotropy = 8;
  nt.colorSpace = T.NoColorSpace;
  const sheet = new T.PlaneGeometry(6.4, 5, 24, 18),
    sp = sheet.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i),
      y = sp.getY(i);
    sp.setZ(
      i,
      0.16 * Math.sin(x * 1.1 + y * 0.6) + 0.05 * (x * x + y * y) * 0.22,
    );
  }
  sheet.setAttribute(
    "aId",
    new T.Float32BufferAttribute(new Float32Array(sp.count).fill(0.1), 1),
  );
  sheet.rotateX(-PI / 2);
  sheet.rotateY(0.32);
  const paper = new T.Mesh(sheet, mat("map", { uA: { value: nt } }));
  paper.position.y = -0.95;
  g.add(paper);
  const steam = new Pen();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28,
      x = Math.cos(a) * 0.75,
      z = Math.sin(a) * 0.5,
      e = [],
      h = 1.7 + (i % 3) * 0.55;
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      e.push([x + Math.sin(t * 7 + i) * 0.13 * (1 + t), 0.75 + t * h, z]);
    }
    steam.poly(e, 0.035);
  }
  const st = steam.mesh(1);
  g.add(st);
  const crumbs = solid(
    (() => {
      const b = new T.BufferGeometry(),
        all = [];
      for (let i = 0; i < 16; i++) {
        const q = new T.IcosahedronGeometry(0.03 + rnd() * 0.035, 2).scale(
          1.5,
          0.7,
          1,
        );
        q.rotateY(rnd() * 6);
        const a = 0.1 + rnd() * 2.3,
          r = 1.5 + rnd() * 0.8;
        q.translate(Math.cos(a) * r, -0.76, Math.sin(a) * r * 0.8);
        all.push(...q.attributes.position.array);
      }
      b.setAttribute("position", new T.Float32BufferAttribute(all, 3));
      b.computeVertexNormals();
      return b;
    })(),
    "pav",
    0.9,
  );
  const lerp = (a, b, t) => a + (b - a) * t;
  // v: 0 open, thecha showing. 1 first bite. 2 nearly gone. 3 a fresh one, steaming.
  function step(v, t) {
    const open = 1 - sm(v / 0.75) + sm((v - 2.45) / 0.4) * 0.12,
      e = sm(open);
    bottom.position.y = -0.42 - e * 0.1;
    thecha.position.y = -0.33 + e * 0.3;
    vada.position.y = 0.16 + e * 1.12;
    top.position.y = 0.42 + e * 2.0;
    top.rotation.z = -e * 0.14;
    vada.rotation.y = v * 0.3;
    g.rotation.y = -0.35 + v * 0.32 + Math.sin(t * 0.4) * 0.03;
    g.updateMatrixWorld();
    [bottom, thecha, vada, top].forEach((m, i) =>
      INV[i].copy(m.matrixWorld).invert(),
    );
    const b1 = sm((v - 0.62) / 0.28),
      b2 = sm((v - 1.45) / 0.4),
      back = 1 - sm((v - 2.4) / 0.3),
      bite = (i, x, y, z, r) => {
        const p = new V3(x, y, z).applyMatrix4(g.matrixWorld);
        U.uBite.value[i].set(p.x, p.y, p.z, Math.max(0, r));
      };
    bite(0, 0.95, 0.35, 1.5, 1.02 * b1 * back);
    bite(1, -0.1, 0.3, 1.75, 0.95 * b2 * back);
    bite(2, 1.75, 0.3, 0.35, 1.12 * b2 * back);
    bite(3, 0.9, 0.4, 0.2, 1.05 * sm((v - 1.6) / 0.4) * back);
    bite(4, -0.9, 0.4, 1.35, 0.8 * sm((v - 1.7) / 0.3) * back);
    cuts.forEach((m, i) => (m.visible = U.uBite.value[i].w > 0.01));
    crumbs.visible = b1 * back > 0.3;
    const s = Math.max(
      0.0001,
      sm((v - 2.45) / 0.45),
      0.4 * (1 - sm(v / 0.4)) * 0,
    );
    st.scale.set(1, s, 1);
    st.visible = s > 0.02;
    U.uPaper.value.set("#fab31e");
    U.uAccent.value.set("#fab31e");
    U.uInk.value.set("#12100c");
    U.uSolid.value.set("#12100c");
    U.uNight.value = 0;
  }
  return { scene, g, step };
}
