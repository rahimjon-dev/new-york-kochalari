// Blender'da yasalgan binolar (tools/bino.py -> bino/bino.bin): shahar qurilayotganda umumiy bo'laklarga qo'shiladi
const Bino = {
  m: null, win: [],
  load() { return this.w || (this.w = fetch('bino/bino.bin?6').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => this.parse(b)).catch(e => console.warn('bino', e))); },
  parse(buf) {
    const n = new Uint32Array(buf, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), m = new Map(), at = 4 + n; this.pal = h.pal.map(col);
    for (const b of h.b) { if (b.i === 972) continue; let o = at + b.o; b.P = b.n.map(q => { const r = { n: q, p: buf.slice(o, o + q * 24), n8: new Int8Array(buf, o + q * 24, q * 12), k: new Uint8Array(buf, o + q * 36, q * 5) }; r.p = new Int16Array(r.p); o += q * 41; return r; }); m.set(b.i, b); }
    this.m = m;
  },
  // shahar atrofidagi maktab va do'konlar alohida faylda: faqat yaqinlashganda yuklanadi
  // ?2: hudud.js dagi HD.sm tartibi o'zgarsa, raqamni oshirish kerak (brauzer eski faylni bir kun saqlaydi)
  load2() { return this.w2 || (this.w2 = olib('bino/hudud.bin?5').then(buf => { const n = new Uint32Array(buf, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), m = new Map(), P = h.pal.map(col); for (const b of h.b) { b.buf = buf; b.at = 4 + n + b.o; b.pal = P; m.set(b.i, b); } this.m2 = m; for (const [k, t] of Bolak.T) if (t.c.s.length) Bolak.dirty.add(k); }).catch(e => { console.warn('bino2', e); this.m2 = new Map(); })); },
  qism(b) { let o = b.at; return b.n.map(q => { const r = { n: q, p: new Int16Array(b.buf.slice(o, o + q * 24)), n8: new Int8Array(b.buf, o + q * 24, q * 12), k: new Uint8Array(b.buf, o + q * 36, q * 5) }; o += q * 41; return r; }); },
  // muhim binolarning kirish yo'li ochiq tursin: eshik oldidagi daraxtlar qo'yilmaydi
  clear() {
    if (!this.m || this.ok) return; this.ok = 1; const H = new Map(), cell = (x, z) => Math.floor(x / 50) + ',' + Math.floor(z / 50), add = (k, q) => H.has(k) ? H.get(k).push(q) : H.set(k, [q]);
    for (const b of this.m.values()) for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) add(cell(b.z[0] + a * 50, b.z[1] + c * 50), b.z);
    for (const b of this.m.values()) for (const q of b.q || []) for (let a = -3; a < 4; a++) for (let c = -3; c < 4; c++) add(cell(q[0] + a * 50, q[1] + c * 50), q); // stadion, bog' darvozasi kabi joylar
    const hit = (x, z, w) => (H.get(cell(x, z)) || []).some(q => { const dx = x - q[0], dz = z - q[1], o = dx * q[2] + dz * q[3]; return o > -.6 && o < q[w + 1] && Math.abs(dx * q[3] - dz * q[2]) < q[w]; }), t = QV.tree, r = [];
    for (let i = 0; i < t.length; i += 4) if (!hit(t[i] / 10, t[i + 1] / 10, 4) && !Joy.band(t[i] / 10, t[i + 1] / 10)) r.push(t[i], t[i + 1], t[i + 2], t[i + 3]); QV.tree = r;
    // do'kon oldini to'sgan taxminiy hovli devorlari 1 metrdan tekshirilib, kesib olinadi
    const cut = L => { const R = []; for (const d of L) { let x = d[0], z = d[1], run = [[x, z]]; const end = () => { if (run.length > 1) R.push(run.flatMap((p, i) => i ? [p[0] - run[i - 1][0], p[1] - run[i - 1][1]] : p)); };
      for (let i = 2; i < d.length; i += 2) { const n = Math.max(1, Math.round(Math.hypot(d[i], d[i + 1]) / 10)), at = k => [Math.round(x + d[i] * k / n), Math.round(z + d[i + 1] * k / n)]; for (let k = 0; k < n; k++) { const m = at(k + .5); if (hit(m[0] / 10, m[1] / 10, 6)) { if (k && run.length) run.push(at(k)); end(); run = []; } else if (!run.length) run = [at(k)]; } if (run.length) run.push(at(n)); x += d[i]; z += d[i + 1]; } end(); } return R; };
    QV.F = cut(QV.F); if (QV.F3) QV.F3 = cut(QV.F3).filter(q => q.length === 4);
  },
  // B - shahar bo'lagi (Bag lar), fac - deraza rasmi bor fasad
  put(i, B, M = this.m) {
    const b = M && M.get(i); if (!b) return false; const [cx, cz] = b.c, L = b.buf ? this.qism(b) : b.P, pal = b.pal || this.pal;
    const rc = M === this.m ? Joy.rang(i) : null, T1 = M === this.m;
    L.forEach((q, part) => { const g = [B.plain, B.det, B.glow][part];
      for (let f = 0; f < q.n; f++) { let c = pal[q.k[f * 5 + 4]]; const o = f * 12; if (T1 && !part && q.n8[o + 1] > 30 || i === 2852 && T1) { const y = [1, 4, 7, 10].map(v => q.p[o + v] / 200), r = Joy.yuz(i, c, q.n8[o + 1] / 127, Math.min(...y), Math.max(...y), rc); if (r === false) continue; if (r) c = r; } const tri = q.p[o + 6] === q.p[o + 9] && q.p[o + 7] === q.p[o + 10] && q.p[o + 8] === q.p[o + 11];
        for (const v of tri ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const a = o + v * 3, s = q.k[f * 5 + v] / 255; g.p.push(q.p[a] / 200 + cx, q.p[a + 1] / 200, q.p[a + 2] / 200 + cz); g.n.push(q.n8[a] / 127, q.n8[a + 1] / 127, q.n8[a + 2] / 127); g.u.push(0, 0); g.c.push(c.r * s, c.g * s, c.b * s); } } L[part] = null; });
    const W = col(0xffffff), S = [[3, 15, 13, 34, 30], [3, 15, 13, 34, 30], [2, 17, 15, 30, 30], [3, 15, 13, 34, 30]];
    b.w.forEach(([x, y, z, ux, uz, w, h, st], j) => { const [t, a, c, d, e] = S[st], C = (i * 7 + j * 5) % 8, R = (i * 3 + j * 3 + (j >> 3)) % 8, U = [(C * 64 + a) / 512, 1 - (R * 64 + c + e) / 512, (C * 64 + a + d) / 512, 1 - (R * 64 + c) / 512];
      B.fac[t].quad([x - ux * w / 2, y, z - uz * w / 2], [x + ux * w / 2, y, z + uz * w / 2], [x + ux * w / 2, y + h, z + uz * w / 2], [x - ux * w / 2, y + h, z - uz * w / 2], W, U); if (st < 3) Kit.add(st === 2 ? 1 : 0, x, y, z, ux, uz, w, h, W); });
    for (const e of b.s) if (e.length > 11) { const q = e.slice(12); B.shop.quad(e.slice(0, 3), e.slice(3, 6), e.slice(6, 9), e.slice(9, 12), W, q); }
    for (const [x, y, z, ux, uz, w, h, u0, v0, u1, v1] of b.s.filter(e => e.length < 12)) B.shop.quad([x - ux * w / 2, y, z - uz * w / 2], [x + ux * w / 2, y, z + uz * w / 2], [x + ux * w / 2, y + h, z + uz * w / 2], [x - ux * w / 2, y + h, z - uz * w / 2], W, [u0, v0, u1, v1]);
    if (!b.buf) b.w = b.s = null; return true;
  }
};
// Yaqindagi derazalar: hajmli rom, tokcha va oyna. Faqat kamera atrofida chiziladi, shuning uchun yengil
const Kit = {
  L: [], C: new Map(), G: 40, at: null,
  add(t, x, y, z, ux, uz, w, h, k) { const g = Math.floor(x / this.G) + ',' + Math.floor(z / this.G); let c = this.C.get(g); if (!c) this.C.set(g, c = []); const o = [t, x, y, z, ux, uz, w, h, k]; c.push(o); if (this.rec) this.rec.push([g, o]); },
  cut(R) { const G = new Set(R.map(q => q[0])), O = new Set(R.map(q => q[1])); for (const g of G) { const c = this.C.get(g); if (c) { const l = c.filter(o => !O.has(o)); l.length ? this.C.set(g, l) : this.C.delete(g); } } this.at = null; },
  reset() { this.C.clear(); this.at = null; },
  geo(t) { // 1 x 1 o'lchamli andaza: chetdagi qalinlik shaderda o'lchamga qarab saqlanadi
    const b = new Bag(), W = col(0xffffff), D = col(0xc9c9c4), bx = (x0, x1, y0, y1, d, k = W, o = 0) => { b.quad([x0, y0, d], [x1, y0, d], [x1, y1, d], [x0, y1, d], k); b.quad([x0, y1, d], [x1, y1, d], [x1, y1, o], [x0, y1, o], k); b.quad([x0, y0, o], [x1, y0, o], [x1, y0, d], [x0, y0, d], D); b.quad([x0, y0, o], [x0, y0, d], [x0, y1, d], [x0, y1, o], k); b.quad([x1, y0, d], [x1, y0, o], [x1, y1, o], [x1, y1, d], k); };
    return { b, bx, W, D };
  },
  build(scene, glass) {
    const mk = t => { const { b, bx } = this.geo(t), f = .035; // rom: chap, o'ng, past, yuqori, o'rta, fortochka
      bx(-.5, -.5 + f * 1.2, 0, 1, .06); bx(.5 - f * 1.2, .5, 0, 1, .06); bx(-.5, .5, 0, f * 1.4, .06); bx(-.5, .5, 1 - f * 1.4, 1, .06); bx(-f * .7, f * .7, 0, 1, .05); bx(-.5, .5, .7, .7 + f, .045);
      if (t === 2) { bx(-.57, .57, -.06, 0, .14); bx(-.56, .56, 1, 1.09, .1); bx(-.56, -.5, 0, 1, .05); bx(.5, .56, 0, 1, .05); }
      if (t === 0 || t === 3) bx(-.54, .54, -.045, 0, .12);
      return b.build(); };
    this.M = new T.MeshLambertMaterial({ vertexColors: true }); this.L = [0, 1, 2, 3].map(t => { const g = mk(t), m = new T.InstancedMesh(g, this.M, 900); m.setColorAt(0, col(0xffffff)); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); return m; });
    const q = new Bag(); q.quad([-.48, .02, .02], [.48, .02, .02], [.48, .98, .02], [-.48, .98, .02], col(0xffffff)); const gm = this.gm = new T.MeshPhongMaterial({ color: 0x9fb4c4, shininess: 120, specular: 0x889099, transparent: true, opacity: .2, depthWrite: false, reflectivity: .9, combine: T.AddOperation, polygonOffset: true, polygonOffsetFactor: -1 }); this.gl = new T.InstancedMesh(q.build(), gm, 1600); this.gl.count = 0; this.gl.frustumCulled = false; this.gl.matrixAutoUpdate = false; scene.add(this.gl);
  },
  update(P, far) {
    if (!this.L.length || this.at && Math.hypot(P.x - this.at.x, P.z - this.at.z) < 9 && this.at.f === far) return; this.at = { x: P.x, z: P.z, f: far }; const R = Math.min(85, far * .75), G = this.G, n = [0, 0, 0, 0], m = this._m || (this._m = new T.Matrix4()); let q = 0; const A = [];
    for (let a = Math.floor((P.x - R) / G); a <= Math.floor((P.x + R) / G); a++) for (let b = Math.floor((P.z - R) / G); b <= Math.floor((P.z + R) / G); b++) for (const w of this.C.get(a + ',' + b) || []) { const dx = P.x - w[1], dz = P.z - w[3], d = Math.hypot(dx, dz); if (d < R && dx * -w[5] + dz * w[4] > -.5) A.push([d, w]); }
    A.sort((a, b) => a[0] - b[0]); for (const [, w] of A) { const [t, x, y, z, ux, uz, wd, h, k] = w, I = this.L[t]; if (n[t] >= 900) continue; m.set(ux * wd, 0, -uz, x, 0, h, 0, y, uz * wd, 0, ux, z, 0, 0, 0, 1); I.setMatrixAt(n[t], m); I.setColorAt(n[t]++, k); if (q < 1600) this.gl.setMatrixAt(q++, m); }
    this.L.forEach((I, t) => { I.count = n[t]; I.visible = n[t] > 0; qis(n[t], I.instanceMatrix, I.instanceColor); }); this.gl.count = q; this.gl.visible = q > 0; qis(q, this.gl.instanceMatrix);
  }
};
