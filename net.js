// Yo'llar tarmog'i: Quvasoyning haqiqiy ko'chalari, eng yaqin yo'l, eng qisqa yo'l
const dec = (a, i = 0) => { const o = []; let x = 0, z = 0; for (; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; o.push([x / 10, z / 10]); } return o; };
// markaz tarmog'iga (QV) butun hudud yo'llari (HD) qo'shiladi: eski tugun va yo'l raqamlari o'zgarmaydi
const N0 = QV.N.length, E0 = QV.E.length; for (const c of HD.cut) { const e = QV.E[c[0]]; QV.E[c[0]] = [e[0], c[1], e[2], e[3], e[4], ...c.slice(2)]; } QV.names = HD.names;
{ const B = new Set(HD.yB), F = new Set(HD.yF), F3 = new Set(HD.yF3), Y = new Set(HD.yT); QV.yB = B; QV.F = QV.F.filter((_, i) => !F.has(i)); QV.F3 = QV.F3.filter((_, i) => !F3.has(i)); const t = []; for (let i = 0; i < QV.tree.length; i += 4) if (!Y.has(i / 4)) t.push(QV.tree[i], QV.tree[i + 1], QV.tree[i + 2], QV.tree[i + 3]); QV.tree = t; }
const BOUND = { x0: HD.b[0] + 6, x1: HD.b[1] - 6, z0: HD.b[2] + 6, z1: HD.b[3] - 6 };
const LANES = [[1.9, 5.2], [2.7], [2.3], [1.65], [1.35]], VCL = [15, 13, 12, 8, 6];
const Net = {
  N: QV.N.concat(HD.N).map(([x, z]) => ({ x: x / 10, z: z / 10, e: [], r: 0, sig: false })), E: [], H: new Map(), S: 40,
  init() {
    QV.E.concat(HD.E).forEach((d, i) => { const pts = dec(d, 5), cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); const e = { i, a: d[0], b: d[1], c: d[2], name: QV.names[d[3]], br: d[4] & 1, ow: (d[4] & 2) > 0, kb: i < E0 || (d[4] & 4) > 0, pts, cum, len: cum[cum.length - 1], w: d[4] & 2 ? 7.6 : QV.W[d[2]], lan: d[4] & 2 ? [-1.75, 1.75] : LANES[d[2]], g: [0, 0] }; this.E.push(e); this.N[e.a].e.push(e); if (e.b !== e.a) this.N[e.b].e.push(e); });
    for (const e of this.E) for (let k = 1; k < e.pts.length; k++) { const a = e.pts[k - 1], b = e.pts[k], S = this.S, n = Math.max(1, Math.ceil((e.cum[k] - e.cum[k - 1]) / 15)); let last = null; for (let q = 0; q <= n; q++) { const key = Math.floor(lerp(a[0], b[0], q / n) / S) * 4096 + Math.floor(lerp(a[1], b[1], q / n) / S); if (key === last) continue; last = key; const l = this.H.get(key); l ? l.push([e, k]) : this.H.set(key, [[e, k]]); } }
    // chorrahalar: o'lcham va svetoforlar
    this.N.forEach((n, i) => { n.i = i; if (n.e.length > 1) n.r = Math.max(...n.e.map(e => e.w / 2)) + 1.6; const M = n.e.filter(e => e.c < 3); n.maj = M.length; });
    for (const n of this.N) if (n.i < N0 && (n.maj > 2 || n.e.length > 2 && QV.svet.some(q => Math.hypot(q[0] - n.x, q[1] - n.z) < 14)) && !this.N.some(m => m.sig && Math.hypot(m.x - n.x, m.z - n.z) < 90)) { n.sig = true; const ref = this.dir(n.e.slice().sort((a, b) => a.c - b.c)[0], n); for (const e of n.e) { const d = this.dir(e, n), s = Math.abs(ref[0] * d[1] - ref[1] * d[0]) > .7 ? 1 : 0; if (e.a === n.i) e.g[0] = s; if (e.b === n.i) e.g[1] = s; } }
    for (const e of this.E) { const m = e.len * .42; e.t0 = Math.min(m, this.N[e.a].r); e.t1 = Math.min(m, this.N[e.b].r); }
  },
  // ruxsat etilgan tezlik (km/soat): katta ko'cha 60, ichki ko'cha 40, hovli 20, maktab va bog'cha yonida 30
  limits() { const S = QV.poi.concat(HD.poi).filter(p => p[3] === 'school' || p[3] === 'kindergarten').map(p => [p[1] / 10, p[2] / 10]); for (const e of this.E) { const m = this.at(e, e.len / 2); e.sch = e.c < 4 && S.some(p => Math.hypot(p[0] - m[0], p[1] - m[1]) < 150); e.lim = e.sch ? 30 : [60, 60, 60, 40, 20][e.c]; } },
  // tugundan chiqish yo'nalishi
  dir(e, n) { const s = Math.min(12, e.len / 2), p = this.at(e, e.a === n.i ? s : e.len - s), l = Math.hypot(p[0] - n.x, p[1] - n.z) || 1; return [(p[0] - n.x) / l, (p[1] - n.z) / l]; },
  at(e, s) { s = clamp(s, 0, e.len); const c = e.cum; let lo = 1, hi = c.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < s) lo = m + 1; else hi = m; } const a = e.pts[lo - 1], b = e.pts[lo], t = (s - c[lo - 1]) / (c[lo] - c[lo - 1] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; },
  // d=1: a->b, d=-1: b->a; off — o'ng tomonga siljish; s yo'l boshidan (d yo'nalishida)
  pos(e, d, s, off) { const q = d > 0 ? s : e.len - s, a = this.at(e, q - 1.6), b = this.at(e, q + 1.6), p = this.at(e, q); let x = (b[0] - a[0]) * d, z = (b[1] - a[1]) * d; const l = Math.hypot(x, z) || 1; x /= l; z /= l; return [p[0] - z * off, p[1] + x * off, Math.atan2(x, z)]; },
  near(x, z, R, fn) { const S = this.S, out = new Set(); for (let a = Math.floor((x - R) / S); a <= Math.floor((x + R) / S); a++) for (let b = Math.floor((z - R) / S); b <= Math.floor((z + R) / S); b++) { const l = this.H.get(a * 4096 + b); if (l) for (const q of l) fn ? fn(q[0], q[1]) : out.add(q[0]); } return out; },
  // eng yaqin yo'l: {e, s, d}
  proj(x, z, max = 1e9, ok) { let best = null; for (const R of [30, 110, 400, 1500, 5000]) { this.near(x, z, R, (e, k) => { if (ok && !ok(e)) return; const a = e.pts[k - 1], b = e.pts[k], ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1), dx = x - a[0] - ux * t, dz = z - a[1] - uz * t, d = Math.hypot(dx, dz); if (!best || d < best.d) best = { e, s: e.cum[k - 1] + t * (e.cum[k] - e.cum[k - 1]), d }; }); if ((best && best.d < R) || R > max) return best; } return best; },
  go(e, n) { return this.cost(e) + (e.ow && e.a !== n ? 600 : 0); }, // n tugundan e bo'ylab chiqish; bir tomonlama yo'lga teskari kirish qimmat
  cost(e) { return e.len * [.8, .9, 1, 1.25, 1.5][e.c]; },
  // manzildan barcha tugunlargacha masofa (Deykstra)
  tree(t) { const D = new Float64Array(this.N.length).fill(1e12), h = [], push = (d, n) => { if (d >= D[n]) return; D[n] = d; h.push([d, n]); let i = h.length - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }, pop = () => { const r = h[0], l = h.pop(); if (h.length) { h[0] = l; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; } } return r; };
    const k = this.cost(t.e) / t.e.len; push(t.s * k, t.e.a); push((t.e.len - t.s) * k + (t.e.ow ? 600 : 0), t.e.b); while (h.length) { const [d, n] = pop(); if (d > D[n]) continue; for (const e of this.N[n].e) { const o = e.a === n ? e.b : e.a; push(d + this.go(e, o), o); } } return D; },
  // yo'lning bir qismi nuqtalari
  part(e, s0, s1) { const o = [this.at(e, s0)]; if (s1 > s0) { for (let k = 0; k < e.pts.length; k++) if (e.cum[k] > s0 + .5 && e.cum[k] < s1 - .5) o.push(e.pts[k]); } else for (let k = e.pts.length - 1; k >= 0; k--) if (e.cum[k] < s0 - .5 && e.cum[k] > s1 + .5) o.push(e.pts[k]); o.push(this.at(e, s1)); return o; },
  route(P, t) { // t: {x, z, pr, D}
    const q = this.proj(P.x, P.z), e = q.e, T = t.pr, f = [Math.sin(P.h), Math.cos(P.h)], a = this.at(e, q.s - 2), b = this.at(e, q.s + 2), al = (b[0] - a[0]) * f[0] + (b[1] - a[1]) * f[1] >= 0 ? 1 : -1, k = this.cost(e) / e.len, pt = [[P.x, P.z]], turns = []; let dirn; const add = l => { for (const p of l) { const r = pt[pt.length - 1]; if (Math.hypot(p[0] - r[0], p[1] - r[1]) > 1) pt.push(p); } }, plen = () => { let s = 0; for (let i = 1; i < pt.length; i++) s += Math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]); return s; };
    if (e === T.e) { dirn = T.s > q.s ? 1 : -1; add(this.part(e, q.s, T.s)); if (Math.abs(T.s - q.s) < 14 || e.ow) dirn = al; }
    else { const ca = q.s * k + t.D[e.a] + (al < 0 ? 0 : 40) + (e.ow ? 600 : 0), cb = (e.len - q.s) * k + t.D[e.b] + (al > 0 ? 0 : 40); let n; if (ca < cb) { dirn = -1; n = e.a; add(this.part(e, q.s, 0)); } else { dirn = 1; n = e.b; add(this.part(e, q.s, e.len)); }
      let pe = e; for (let g = 0; g < 400; g++) { let be = null, bd = 1e12, fin = false; for (const x of this.N[n].e) { if (x === T.e) { const c = (x.a === n ? T.s : x.len - T.s) * this.cost(x) / x.len + (x.ow && x.a !== n ? 600 : 0); if (c < bd) { bd = c; be = x; fin = true; } } const o = x.a === n ? x.b : x.a, c = this.go(x, n) + t.D[o]; if (c < bd - 1e-6 && !(x === T.e)) { bd = c; be = x; fin = false; } } if (!be) break;
        if (this.N[n].e.length > 2) { const i = this.dir(pe, this.N[n]), o = this.dir(be, this.N[n]), dt = -(i[0] * o[0] + i[1] * o[1]), cr = -i[0] * o[1] + i[1] * o[0]; if (dt < .72) turns.push({ d: plen(), k: cr > 0 ? 'right' : 'left', n: be.name, i: n }); }
        if (fin) { add(this.part(be, be.a === n ? 0 : be.len, T.s)); break; } add(be.a === n ? be.pts : be.pts.slice().reverse()); pe = be; n = be.a === n ? be.b : be.a; } }
    add([[t.x, t.z]]); pt.turns = turns; pt.back = dirn !== al && plen() > 16; return pt; }
};
Net.lw = c => [13, 9, 8, 6, 4][c];
Net.init(); Net.limits();
