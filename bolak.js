// Butun hudud (18 x 13 km) 300 metrlik bo'laklarga bo'lingan: o'yinchi yaqinlashganda quriladi, uzoqlashganda olib tashlanadi
const Bolak = {
  S: 300, ok: false, I: new Map(), T: new Map(), dirty: new Set(), at: null, busy: true,
  load() { return this.w || (this.w = olib('hudud.bin').then(b => this.parse(b)).catch(e => console.warn('hudud', e))); },
  key(x, z) { return Math.floor(x / this.S) + ',' + Math.floor(z / this.S); },
  cell(x, z) { const S = this.S, i = Math.floor(x / S), j = Math.floor(z / S), k = i + ',' + j; let c = this.I.get(k); if (!c) this.I.set(k, c = { k, i, j, u: [], t: [], f: [], d: [], p: [], e: [], r: [], l: [], x: [], s: [], a: [], v: [], n: [], w: null }); return c; },
  parse(buf) {
    const n = new Uint32Array(buf, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), Y = { i4: Int32Array, u2: Uint16Array, i2: Int16Array, u1: Uint8Array }, A = this.A = {}; for (const k in h.a) { const [o, c, t] = h.a[k]; A[k] = new Y[t](buf, 4 + n + o, c); }
    for (const k in h.cel) { const [i, j] = k.split(',').map(Number); this.cell((i + .5) * 300, (j + .5) * 300).w = h.cel[k]; }
    const yoq = new Set(HD.yoq), zona = (x, z) => HD.zn.some(q => { const a = x - q[0], b = z - q[1], o = a * q[2] + b * q[3]; return Math.abs(a) < 30 && Math.abs(b) < 30 && o > -.6 && o < q[5] && Math.abs(a * q[3] - b * q[2]) < q[4]; }); // do'kon qilib yasalgan uylar o'rni va uning oldi
    for (let i = 0; i < A.up.length; i += 2) if (!yoq.has(i / 2)) this.cell(A.up[i] / 10, A.up[i + 1] / 10).u.push(i / 2);
    for (let i = 0; i < A.tp.length; i += 2) if (!zona(A.tp[i] * .3 - 3900, A.tp[i + 1] * .3 - 2600)) this.cell(A.tp[i] * .3 - 3900, A.tp[i + 1] * .3 - 2600).t.push(i / 2);
    // uzun chiziqlar 60 metrdan oshmaydigan qismlarga, qismlar esa bo'laklarga ajratiladi
    const kes = (p, fn) => { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], m = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 60)); for (let k = 1; k <= m; k++) o.push([lerp(a[0], c[0], k / m), lerp(a[1], c[1], k / m)]); } let run = [o[0]], ck = null; for (let i = 1; i < o.length; i++) { const k = this.cell((o[i][0] + o[i - 1][0]) / 2, (o[i][1] + o[i - 1][1]) / 2); if (ck && k !== ck) { fn(ck, run); run = [o[i - 1]]; } ck = k; run.push(o[i]); } if (ck) fn(ck, run); };
    const flat = (F, fn, w) => { for (let i = 0; i < F.length;) { const v = w ? F[i++] : 0, q = F[i++], p = []; let x = 0, z = 0; for (let k = 0; k < q; k++) { x += F[i++]; z += F[i++]; p.push([x / 10, z / 10]); } fn(p, v); } };
    const ochiq = (p, fn) => { if (!HD.zn.some(q => p.some((v, i) => { const u = p[i - 1] || v, l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, t = clamp(((q[0] - u[0]) * (v[0] - u[0]) + (q[1] - u[1]) * (v[1] - u[1])) / l / l, 0, 1); return Math.hypot(lerp(u[0], v[0], t) - q[0], lerp(u[1], v[1], t) - q[1]) < 16; }))) return fn(p); let run = [p[0]]; const end = () => { if (run.length > 1) fn(run); run = []; }; for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i], n = Math.max(1, Math.round(Math.hypot(v[0] - u[0], v[1] - u[1]))), at = k => [lerp(u[0], v[0], k / n), lerp(u[1], v[1], k / n)]; for (let k = 0; k < n; k++) if (zona(...at(k + .5))) { if (k && run.length) run.push(at(k)); end(); } else if (!run.length) run = [at(k)]; if (run.length) run.push(v); } end(); };
    flat(A.fr, p => ochiq(p, p => kes(p, (c, r) => c.f.push(r)))); flat(A.dv, p => ochiq(p, p => kes(p, (c, r) => c.d.push(r)))); flat(A.f2, (p, v) => kes(p, (c, r) => { for (let i = 1; i < r.length; i++) c.x.push([v, r[i - 1], r[i]]); }), 1);
    for (let i = 0; i < A.po.length;) { const q = A.po[i++]; let pr = null; for (let k = 0; k < q; k++, i += 3) { const o = [A.po[i] / 10, A.po[i + 1] / 10, A.po[i + 2] / 100, null]; o[3] = pr; this.cell(o[0], o[1]).p.push(o); pr = o; } }
    this.car = []; for (let i = 0; i < A.ca.length; i += 3) this.car.push([A.ca[i] / 10, A.ca[i + 1] / 10, A.ca[i + 2] / 100]);
    for (const e of Net.E) if (e.i >= E0) { const l = new Set(); for (let s = 0; s <= e.len; s += 12) { const p = Net.at(e, s); l.add(this.cell(p[0], p[1])); } for (const c of l) c.e.push(e); }
    const res = (p, st) => { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], m = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1]) / st)); for (let k = 1; k <= m; k++) o.push([lerp(a[0], c[0], k / m), lerp(a[1], c[1], k / m)]); } return o; };
    for (const d of HD.river) { const p = res(dec(d, 1), 9), N = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); let v = 0; for (let i = 1; i < p.length; i++) { this.cell((p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2).r.push([p, N, i, d[0], v]); v += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); } }
    for (const d of HD.rail) { const p = res(dec(d), 24); for (let i = 1; i < p.length; i++) this.cell((p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2).l.push([p[i - 1], p[i]]); }
    for (const [k, l] of [[0, HD.ind], [1, HD.sch], [2, HD.cem], [3, HD.pond]]) for (const d of l) { const p = dec(d); this.cell(p[0][0], p[0][1]).a.push([k, p]); }
    HD.sm.forEach((d, i) => { const p = dec(d, 1); let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } x /= p.length; z /= p.length; this.cell(x, z).s.push([i, d[0], p, x, z]); });
    // qishloqqa kirish joylari: qurilgan ko'cha dala yo'liga ulangan tugun
    const used = []; for (const m of Net.N) { if (m.i < N0 || m.e.length < 2) continue; const a = m.e.find(e => e.kb && e.c < 4), b = m.e.find(e => !e.kb && e.c < 4); if (!a || !b) continue; let q = null, qd = 1300; for (const v of HD.vil) { if (!v[3]) continue; const d = Math.hypot(v[1] / 10 - m.x, v[2] / 10 - m.z); if (d < qd) { qd = d; q = v; } } if (!q || used.some(u => Math.hypot(u[0] - m.x, u[1] - m.z) < (u[2] === q ? 420 : 60))) continue; used.push([m.x, m.z, q]); this.cell(m.x, m.z).v.push([b, m, HD.vil.indexOf(q)]); }
    this.ok = true; if (this.keldi) this.keldi();
  },
  // R radiusdagi bo'laklar; bir chaqiriqda eng yaqin bittasi quriladi, o'yinchi turgan joy esa darhol
  run(P, R) {
    if (!this.ok || !City.tile) return; const S = this.S, box = c => Math.hypot(Math.max(c.i * S - P.x, 0, P.x - c.i * S - S), Math.max(c.j * S - P.z, 0, P.z - c.j * S - S));
    if (!this.at || Math.hypot(P.x - this.at[0], P.z - this.at[1]) > 40 || this.at[2] !== R || this.dirty.size) { this.at = [P.x, P.z, R]; this.busy = true; for (const [k, t] of this.T) if (this.dirty.has(k) || box(t.c) > R + 420) { City.untile(t); this.T.delete(k); } this.dirty.clear(); }
    if (!this.busy) return; for (let n = 0; n < 9; n++) { let b = null, bd = R; for (let i = Math.floor((P.x - R) / S); i <= Math.floor((P.x + R) / S); i++) for (let j = Math.floor((P.z - R) / S); j <= Math.floor((P.z + R) / S); j++) { const k = i + ',' + j; if (this.T.has(k)) continue; const c = this.I.get(k); if (!c) continue; const d = box(c); if (d < bd) { bd = d; b = c; } } if (!b) { this.busy = false; return; } if (n && bd > 70) return; this.T.set(b.k, City.tile(b)); }
  }
};
