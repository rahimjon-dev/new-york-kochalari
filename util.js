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
// o'sib boruvchi ixcham massiv: shahar geometriyasi oddiy massivga qaraganda bir necha barobar kam xotira oladi
class Buf {
  constructor(A, k, pad) { this.A = A; this.k = k; this.pad = pad; this.a = null; this.length = 0; }
  push(x, y, z) { const m = z === undefined ? 2 : this.pad ? 4 : 3, n = this.length; if (!this.a) this.a = new this.A(m * 48); else if (n + m > this.a.length) { const b = new this.A(Math.ceil(this.a.length * 1.7 / 12) * 12); b.set(this.a); this.a = b; } const a = this.a, k = this.k; a[n] = x * k; a[n + 1] = y * k; if (m > 2) a[n + 2] = z * k; this.length = n + m; }
  done() { return this.a.slice(0, this.length); }
}
class Bag {
  constructor(small) { if (small) { this.p = new Buf(Float32Array, 1); this.n = new Buf(Int8Array, 127, 1); this.u = new Buf(Float32Array, 1); this.c = new Buf(Uint16Array, 65535, 1); } else { this.p = []; this.n = []; this.u = []; this.c = []; } }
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
  build(small) {
    const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n);
    if (small) { const A = (b, n, q) => { const t = new T.BufferAttribute(b.done(), n, q); b.a = null; t.onUpload(function () { this.array = null; }); return t; }; g.setAttribute('position', A(this.p, 3)); g.computeBoundingSphere(); g.setAttribute('normal', A(this.n, 4, true)); g.setAttribute('uv', A(this.u, 2)); g.setAttribute('color', A(this.c, 4, true)); this.p = this.n = this.u = this.c = null; return g; }
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3));
    if (this.wh) { const L = new Float32Array(this.p.length / 3 * 2); for (const [r, z, i, j] of this.wh) for (let k = i; k < j; k++) { L[k * 2] = r; L[k * 2 + 1] = z; } g.setAttribute('gl', new T.BufferAttribute(L, 2)); g.wh = this.wh; } // aylanadigan g'ildirak nuqtalari: radius va markaz
    this.p = this.n = this.u = this.c = null; return g;
  }
}
const TR = (x, y, z, ry = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));

const TEL = matchMedia('(pointer:coarse)').matches;
function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); if (!o.linear) t.encoding = T.sRGBEncoding;
  if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = TEL ? Math.min(o.aniso || 4, 4) : o.aniso || 4; return t;
}
const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

// katta faylni olish: internet uzilsa, 4 soniyadan keyin yana bir urinadi
const olib = (u, n = 1) => fetch(u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r.arrayBuffer(); }).catch(e => { if (!n) throw e; return new Promise(r => setTimeout(r, 4000)).then(() => olib(u, n - 1)); });

// To'qnashuv xaritasi
const Hash = {
  S: 24, m: new Map(),
  key(x, z) { return Math.floor(x / this.S) * 4096 + Math.floor(z / this.S); },
  box(x0, x1, z0, z1) { const o = { k: 'b', x0, x1, z0, z1 }, S = this.S; if (this.rec) this.rec.push(o); for (let a = Math.floor(x0 / S); a <= Math.floor(x1 / S); a++) for (let b = Math.floor(z0 / S); b <= Math.floor(z1 / S); b++) this._add(a * 4096 + b, o); return o; },
  put(o) { if (this.rec) this.rec.push(o); this._add(this.key(o.x, o.z), o); return o; },
  // bo'lak o'chirilganda uning to'siqlari ham olinadi
  del(o) { const S = this.S, cut = k => { const l = this.m.get(k), i = l ? l.indexOf(o) : -1; if (i >= 0) { if (l.length === 1) this.m.delete(k); else { l[i] = l[l.length - 1]; l.pop(); } } }; if (o.x0 === undefined) return cut(this.key(o.x, o.z)); for (let a = Math.floor(o.x0 / S); a <= Math.floor(o.x1 / S); a++) for (let b = Math.floor(o.z0 / S); b <= Math.floor(o.z1 / S); b++) cut(a * 4096 + b); },
  circle(x, z, r) { return this.put({ k: 'c', x, z, r }); },
  _add(k, o) { const l = this.m.get(k); l ? l.push(o) : this.m.set(k, [o]); },
  near(x, z, R, out) { out.length = 0; const S = this.S; for (let a = Math.floor((x - R) / S); a <= Math.floor((x + R) / S); a++) for (let b = Math.floor((z - R) / S); b <= Math.floor((z + R) / S); b++) { const l = this.m.get(a * 4096 + b); if (l) for (const o of l) if (!out.includes(o)) out.push(o); } return out; }
};

// Ko'p nusxali meshlardan faqat ko'rinadiganlarini chizish: to'liq ro'yxat mA/cA da, GPU ga yaqin va oldindagilar boradi
// videokartaga faqat ko'rinadigan nusxalarni yuborish: butun ro'yxat (bir necha MB) yuborilsa, telefonda o'yin qotib-qotib yuradi
const qis = (n, ...L) => { if (n > 0) for (const a of L) if (a) { a.updateRange.offset = 0; a.updateRange.count = Math.min(n * a.itemSize, a.array.length); a.needsUpdate = true; } };
const Cull = {
  L: [], v: [0, 0, 0, 1],
  add(im, R, R0 = 0) { im.R0 = R0; im.mA = Float32Array.from(im.instanceMatrix.array); im.cA = im.instanceColor ? Float32Array.from(im.instanceColor.array) : null; im.N = im.count; im.R = R; im.setMatrixAt = (i, m) => m.toArray(im.mA, i * 16); this.L.push(im); },
  see(x, z, R) { const v = this.v, dx = x - v[0], dz = z - v[1], d = Math.hypot(dx, dz); return d < 38 || (d < R && dx * v[2] + dz * v[3] > d * .42); },
  // p berilsa, ro'yxatning faqat to'rtdan biri yangilanadi: ish kadrlarga bo'linadi
  run(cam, k, p = -1) { const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; this.v = [e[12], e[14], -e[8] / l, -e[10] / l]; for (let j0 = p < 0 ? 0 : p; j0 < this.L.length; j0 += p < 0 ? 1 : 4) { const im = this.L[j0], A = im.mA, B = im.instanceMatrix.array, C = im.cA, D = C && im.instanceColor.array, R = im.R * (im.R0 || im.R > 70 ? k : 1), R0 = im.R0; let n = 0; for (let i = 0; i < im.N; i++) { const o = i * 16; if (!this.see(A[o + 12], A[o + 14], R) || (R0 && Math.abs(A[o + 12] - this.v[0]) < R0 && Math.abs(A[o + 14] - this.v[1]) < R0 && Math.hypot(A[o + 12] - this.v[0], A[o + 14] - this.v[1]) < R0)) continue; for (let j = 0, q = n * 16; j < 16; j++) B[q + j] = A[o + j]; if (C) { D[n * 3] = C[i * 3]; D[n * 3 + 1] = C[i * 3 + 1]; D[n * 3 + 2] = C[i * 3 + 2]; } n++; } im.count = n; qis(n, im.instanceMatrix, C && im.instanceColor); } }
};
