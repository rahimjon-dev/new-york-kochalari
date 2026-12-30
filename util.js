// Umumiy yordamchilar: tasodif, ranglar, geometriya yig'uvchi, teksturalar
const T = window.THREE;
let _seed = 20;
const rnd = () => { _seed = (_seed + 0x6D2B79F5) | 0; let t = Math.imul(_seed ^ _seed >>> 15, 1 | _seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const col = h => new T.Color(h).convertSRGBToLinear();

// Ko'p shakllarni bitta meshga yig'adi (kam draw call = kuchsiz videokartada ham tez)
class Bag {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, k, uv, shade) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    uv = uv || [0, 0, 1, 1]; const U = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], V = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const s = shade && i < 2 ? shade : 1;
      this.p.push(V[i][0], V[i][1], V[i][2]); this.n.push(x, y, z); this.u.push(U[i][0], U[i][1]); this.c.push(k.r * s, k.g * s, k.b * s);
    }
  }
  // sides: {uvx, uvz} — fasad teksturasi; top: tom rangi yoki false
  box(x0, x1, y0, y1, z0, z1, k, o = {}) {
    const ux = o.uvx, uz = o.uvz, s = o.shade;
    if (!o.noSides) {
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k, ux, s);
      this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], k, ux, s);
      this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], k, uz || ux, s);
      this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], k, uz || ux, s);
    }
    if (o.top !== false) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o.topCol || k, o.uvt);
    if (o.bottom) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], k);
  }
  cbox(x, y, z, w, h, d, k, o) { this.box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, k, Object.assign({ bottom: true }, o)); }
  geo(g, k, m) {
    g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv && g.attributes.uv.array;
    for (let i = 0; i < P.length / 3; i++) { this.p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); this.n.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); this.u.push(U ? U[i * 2] : 0, U ? U[i * 2 + 1] : 0); this.c.push(k.r, k.g, k.b); }
  }
  cyl(x, y, z, r0, r1, h, k, seg = 10) { this.geo(new T.CylinderGeometry(r1, r0, h, seg), k, new T.Matrix4().makeTranslation(x, y + h / 2, z)); }
  // ikki nuqta orasidagi to'sin
  bar(a, b, w, h, k) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), m = new T.Matrix4().lookAt(B, A, Math.abs(B.y - A.y) > L * .98 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0));
    m.setPosition(A.add(B).multiplyScalar(.5)); this.geo(new T.BoxGeometry(w, h, L), k, m);
  }
  build() {
    const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3));
    this.p = this.n = this.u = this.c = null; return g;
  }
}
const TR = (x, y, z, ry = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));

function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); if (!o.linear) t.encoding = T.sRGBEncoding;
  if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = o.aniso || 4; return t;
}
const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

// To'qnashuv xaritasi
const Hash = {
  S: 24, m: new Map(),
  key(x, z) { return Math.floor(x / this.S) * 4096 + Math.floor(z / this.S); },
  box(x0, x1, z0, z1) { const o = { k: 'b', x0, x1, z0, z1 }, S = this.S; for (let a = Math.floor(x0 / S); a <= Math.floor(x1 / S); a++) for (let b = Math.floor(z0 / S); b <= Math.floor(z1 / S); b++) this._add(a * 4096 + b, o); return o; },
  put(o) { this._add(this.key(o.x, o.z), o); return o; },
  circle(x, z, r) { return this.put({ k: 'c', x, z, r }); },
  _add(k, o) { const l = this.m.get(k); l ? l.push(o) : this.m.set(k, [o]); },
  near(x, z, R, out) { out.length = 0; const S = this.S; for (let a = Math.floor((x - R) / S); a <= Math.floor((x + R) / S); a++) for (let b = Math.floor((z - R) / S); b <= Math.floor((z + R) / S); b++) { const l = this.m.get(a * 4096 + b); if (l) for (const o of l) if (!out.includes(o)) out.push(o); } return out; }
};

// Ko'p nusxali meshlardan faqat ko'rinadiganlarini chizish: to'liq ro'yxat mA/cA da, GPU ga yaqin va oldindagilar boradi
const Cull = {
  L: [], v: [0, 0, 0, 1],
  add(im, R) { im.mA = Float32Array.from(im.instanceMatrix.array); im.cA = im.instanceColor ? Float32Array.from(im.instanceColor.array) : null; im.N = im.count; im.R = R; im.setMatrixAt = (i, m) => m.toArray(im.mA, i * 16); this.L.push(im); },
  see(x, z, R) { const v = this.v, dx = x - v[0], dz = z - v[1], d = Math.hypot(dx, dz); return d < 38 || (d < R && dx * v[2] + dz * v[3] > d * .42); },
  run(cam, k) { const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; this.v = [e[12], e[14], -e[8] / l, -e[10] / l]; for (const im of this.L) { const A = im.mA, B = im.instanceMatrix.array, C = im.cA, D = C && im.instanceColor.array, R = im.R * k; let n = 0; for (let i = 0; i < im.N; i++) { const o = i * 16; if (!this.see(A[o + 12], A[o + 14], R)) continue; for (let j = 0, q = n * 16; j < 16; j++) B[q + j] = A[o + j]; if (C) { D[n * 3] = C[i * 3]; D[n * 3 + 1] = C[i * 3 + 1]; D[n * 3 + 2] = C[i * 3 + 2]; } n++; } im.count = n; im.instanceMatrix.needsUpdate = true; if (C) im.instanceColor.needsUpdate = true; } }
};
