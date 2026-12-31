// Qahramon: realistik odam modeli (Microsoft Rocketbox, MIT), yuz, soch va kiyim sozlamalari, yurish harakatlari
const Odam = {
  U: 'odam/', YUZ: { m: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10'], f: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8'] }, KIYIM: { m: ['mk1', 'mk2', 'mk3', 'mk4', 'mk5', 'mk6', 'mk7', 'mk8', 'mk9', 'mk10'], f: ['fk1', 'fk2', 'fk3', 'fk4', 'fk5', 'fk6', 'fk7', 'fk8', 'fk9'] },
  SL: ['Qosh balandligi', 'Qosh qiyaligi', 'Ko‘z kattaligi', 'Ko‘zlar orasi', 'Ko‘z qiyaligi', 'Burun kengligi', 'Burun uzunligi', 'Burun uchi', 'Yonoq suyagi', 'To‘lalik', 'Jag‘ kengligi', 'Iyak', 'Lab qalinligi', 'Og‘iz kengligi'],
  TERI: ['#e3b99b', '#dba985', '#cf9770', '#c0855d', '#ad724b', '#96603d', '#7b4b2f', '#5f3823', '#472a1b'], SOCH: ['#0f0c0b', '#2a1a12', '#4a2e1c', '#6d4526', '#8f6236', '#b98b4e', '#7a2f1c', '#8d8a86', '#d9d6d0'], KOZ: ['#5a3416', '#2e1a0e', '#6f7a3a', '#3f7d58', '#3f74a8', '#7c8a94'],
  RANG: ['#f2f3ee', '#c7cacf', '#8a8f96', '#4b5058', '#1b1d20', '#13213d', '#23468a', '#3f83c9', '#8fc0ea', '#12787a', '#1c6b3a', '#6b9a43', '#525a3a', '#b7a987', '#8a6842', '#472d20', '#efc12c', '#e0731c', '#b71f27', '#6b1524', '#d97a9d', '#6a3f93'],
  def: () => ({ g: 'm', yuz: 0, yosh: 28, teri: -1, s: Array(14).fill(0), sh: 0, sr: -1, kz: -1, sq: 0, bk: 0, kiy: 0, u: -1, i: -1, p: -1, o: -1 }),
  // saqlangan qiymatlarni tekshirish
  fix(c) { const d = this.def(); if (!c || typeof c !== 'object') return d; const N = (v, a, b, q) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : q, o = { ...d, g: c.g === 'f' ? 'f' : 'm' }, I = (k, a, b) => { o[k] = Math.round(N(c[k], a, b, d[k])); }; I('yuz', 0, this.YUZ[o.g].length - 1); I('kiy', 0, this.KIYIM[o.g].length - 1); I('yosh', 18, 80); I('teri', -1, 8); I('sr', -1, 8); I('kz', -1, 5); I('sh', 0, 4); I('sq', 0, 4); I('bk', 0, 3); for (const k of 'uipo') I(k, -1, this.RANG.length - 1); o.s = d.s.map((_, i) => N(c.s && c.s[i], -1, 1, 0)); return o; },
  rnd(g) { const R = n => Math.floor(Math.random() * n), m = (g || (R(2) ? 'm' : 'f')) === 'm', c = this.def(), x = p => Math.random() < p; c.g = m ? 'm' : 'f'; c.yuz = R(this.YUZ[c.g].length); c.kiy = R(this.KIYIM[c.g].length); c.yosh = 18 + R(R(4) ? 25 : 60); c.s = c.s.map(() => +((Math.random() + Math.random() - 1) * .7).toFixed(2)); if (x(.4)) c.teri = R(5); if (x(.3)) c.sr = R(7); if (m && x(.4)) c.sh = R(5); if (m && x(.4)) c.sq = 1 + R(4); if (x(.25)) c.bk = m ? 1 + R(2) : 3; if (x(.4)) c.u = R(this.RANG.length); if (x(.3)) c.p = R(8); return c; },

  // ---- Yuklash ----
  _m: new Map(), once(k, f) { let p = this._m.get(k); if (!p) { p = f(); this._m.set(k, p); p.catch(() => this._m.delete(k)); } return p; },
  bin(n) {
    return this.once(n, async () => {
      const r = await fetch(this.U + n + '.bin'); if (!r.ok) throw Error(n); const b = await r.arrayBuffer(), l = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), o = 4 + l, G = {};
      for (const k in H.m) {
        const m = H.m[k], n = m.n, g = new T.BufferGeometry(), p = new Float32Array(n * 3), q = new Int16Array(b, o + m.p, n * 3), nr = new Float32Array(n * 3), N = new Int8Array(b, o + m.N, n * 3), uv = new Float32Array(n * 2), u = new Int16Array(b, o + m.u, n * 2), w = new Float32Array(n * 4), W = new Uint8Array(b, o + m.w, n * 4);
        for (let i = 0; i < n * 3; i++) { p[i] = q[i] / 15000; nr[i] = N[i] / 127; } for (let i = 0; i < n * 2; i++) uv[i] = u[i] / 16000; for (let i = 0; i < n * 4; i++) w[i] = W[i] / 255;
        g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, o + m.b, n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, o + m.i, m.c), 1)); G[k] = g;
      }
      const A = v => { const s = v.s.reduce((a, c) => a * c), C = { '<i2': Int16Array, '<f4': Float32Array }[v.t]; return new C(b, o + v.o, s); }; for (const k in H) if (H[k] && H[k].t && H[k].s) H[k] = A(H[k]); H.G = G; return H;
    });
  },
  img(f) { return this.once(f, () => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(Error(f)); i.src = this.U + f; })); },
  px(i, S) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, S, S); return g.getImageData(0, 0, S, S); },
  pxc(f, S) { return this.once('px' + S + f, async () => this.px(await this.img(f), S).data); },
  tex(im, lin) { const t = new T.Texture(im); if (!lin) t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.flipY = false; t.needsUpdate = true; return t; },
  async rig(g) {
    return this.once('rig' + g, async () => {
      const H = await this.bin(g === 'f' ? 'ayol' : 'erkak'), n = H.bones.length, R = { H, n, ix: {}, rq: H.rq, rp: H.rp, par: H.par, inv: [], clip: {} }; H.bones.forEach((b, i) => R.ix[b] = i);
      const W = [], one = new T.Vector3(1, 1, 1); for (let i = 0; i < n; i++) { const m = new T.Matrix4().compose(new T.Vector3().fromArray(H.rp, i * 3), new T.Quaternion().fromArray(H.rq, i * 4), one); W.push(H.par[i] < 0 ? m : W[H.par[i]].clone().multiply(m)); R.inv.push(W[i].clone().invert()); }
      R.head = new T.Vector3().setFromMatrixPosition(W[R.ix.Head]);
      for (const k in H.anim) { const q = H['q_' + k], a = new Float32Array(q.length); for (let i = 0; i < a.length; i++) a[i] = q[i] / 32767; R.clip[k] = { ...H.anim[k], q: a, p: H['p_' + k], off: 0 }; }
      // qadam fazasi: chap oyoq eng oldinga chiqqan kadr 0 bo'ladi
      const z = (c, f, b) => { let i = R.ix[b], v = new T.Vector3(), Q = new T.Quaternion(), P = new T.Vector3(); while (i >= 0) { Q.fromArray(c.q, (f * n + i) * 4); v.applyQuaternion(Q); if (H.par[i] >= 0) v.add(P.fromArray(H.rp, i * 3)); i = H.par[i]; } return v.z; };
      for (const k of ['walk', 'run']) { const c = R.clip[k]; let b = -9; for (let f = 0; f < c.n; f++) { const d = z(c, f, 'L Foot') - z(c, f, 'R Foot'); if (d > b) { b = d; c.off = f / c.n; } } } return R;
    });
  },

  // ---- Teksturalar ----
  hex: h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], ss: (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); },
  skin(c, H) { return c.teri >= 0 ? this.hex(this.TERI[c.teri]) : H.skin; },
  hairCol(c, H) { const o = c.sr >= 0 ? this.hex(this.SOCH[c.sr]) : H.hair, k = this.ss(42, 74, c.yosh) * .88; return { c: o.map(v => v + (176 - v) * k), on: c.sr >= 0 || k > .01 }; },
  async headTex(c, H, id, S) {
    const D = this.SOCHLAR[c.g === 'm' ? c.sh : 0], don = c.g === 'm' && D.d && D.d !== id ? D.d : null, bald = false, im = this.px(await this.img(id + 'h.jpg'), S), a = im.data, m = await this.pxc(id + 'm.jpg', S), x = await this.pxc('qosh.jpg', S), dh = don && (await this.pxc(don + 'h.jpg', S)), dm = don && (await this.pxc(don + 'm.jpg', S)), DH = don && (await this.bin(don)), bh = bald && (await this.pxc('m10h.jpg', S)), BH = bald && (await this.bin('m10'));
    const sk = this.skin(c, H), rt = sk.map((v, i) => v / H.skin[i]), hc = this.hairCol(c, H), hl = Math.max(18, .3 * H.hair[0] + .59 * H.hair[1] + .11 * H.hair[2]), dl = don ? Math.max(18, .3 * DH.hair[0] + .59 * DH.hair[1] + .11 * DH.hair[2]) : 1, ag = this.ss(30, 76, c.yosh) * (c.g === 'f' ? 1 : 1.35), tr = c.teri >= 0, eye = c.kz >= 0 ? this.hex(this.KOZ[c.kz]) : null, sq = c.g === 'm' ? c.sq : 0, bc = hc.c.map(v => v * .8 + 4), own = id === 'm6' || id === 'm7', lh = Math.min(1, Math.max(0, (.3 * hc.c[0] + .59 * hc.c[1] + .11 * hc.c[2] - 30) / 90)), lz = L => L + ((.42 + .5 * L) - L) * lh;
    for (let y = 0, i = 0; y < S; y++) {
      const v = y / S; for (let X = 0; X < S; X++, i += 4) {
        let r = a[i], g = a[i + 1], b = a[i + 2]; const u = X / S; let h = m[i] / 255, s = m[i + 1] / 255; if (v > .55 && u > .36) s = 1 - h;
        if (v < .58) {
          const face = u > .3 && u < .7 && v > .13; if (bald && !face && h > .02) { const k = Math.min(1, h * 1.6); r += (bh[i] * rt[0] * H.skin[0] / BH.skin[0] - r) * k; g += (bh[i + 1] * rt[1] * H.skin[1] / BH.skin[1] - g) * k; b += (bh[i + 2] * rt[2] * H.skin[2] / BH.skin[2] - b) * k; s *= 1 - k; h *= 1 - k; }
          if (ag > .01 && s > .1) { const k = 1 + (x[i] / 128 - 1) * ag; r *= k; g *= k; b *= k * (1 - .02 * ag); }
          if (tr) { r *= 1 + (rt[0] - 1) * s; g *= 1 + (rt[1] - 1) * s; b *= 1 + (rt[2] - 1) * s; }
          if (don) { const q = dm[i] / 255; if (q > .02 && !(u > .3 && u < .7 && v > .2)) { const L = lz(Math.min(1.7, (.3 * dh[i] + .59 * dh[i + 1] + .11 * dh[i + 2]) / dl)); r += (hc.c[0] * L - r) * q; g += (hc.c[1] * L - g) * q; b += (hc.c[2] * L - b) * q; h = Math.max(0, h - q); } }
          if (hc.on && h > .02) { const L = lz(Math.min(1.7, (.3 * r + .59 * g + .11 * b) / hl)); r += (hc.c[0] * L - r) * h; g += (hc.c[1] * L - g) * h; b += (hc.c[2] * L - b) * h; }
          if (sq && !own) { let q = x[i + 1] / 255; if (q > .02) { const mu = v < .405 && u > .4 && u < .6; q *= sq === 1 ? .34 : sq === 2 ? (mu ? .92 : 0) : sq === 3 ? (mu ? .9 : u > .425 && u < .575 ? .92 : .1) : .94; const n = .72 + .56 * ((X * 12.9898 + y * 78.233 + Math.sin(X * .7 + y * 1.9) * 43.7) % 1 + 1) % 1 * .5; r += (bc[0] * n - r) * q; g += (bc[1] * n - g) * q; b += (bc[2] * n - b) * q; } }
        } else if (tr && s > .02 && v > .6 - (u > .36 ? .1 : 0) && u > .36) { r *= 1 + (rt[0] - 1) * s; g *= 1 + (rt[1] - 1) * s; b *= 1 + (rt[2] - 1) * s; }
        else if (eye) { const d = Math.hypot(u - .2625, v - .9305); if (d < .021) { const L = (.3 * r + .59 * g + .11 * b), k = this.ss(.0205, .0165, d) * this.ss(18, 40, L) * this.ss(215, 190, L); r += (eye[0] * L / 62 - r) * k; g += (eye[1] * L / 62 - g) * k; b += (eye[2] * L / 62 - b) * k; } }
        a[i] = r; a[i + 1] = g; a[i + 2] = b;
      }
    } return im;
  },
  async bodyTex(c, H, FH, id, S) {
    const im = this.px(await this.img(id + 'b.jpg'), S), a = im.data, i0 = await this.img(id + 'm.png'), k = document.createElement('canvas'); k.width = k.height = S; const g = k.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(i0, 0, 0, S, S); const m = g.getImageData(0, 0, S, S).data, sk = this.skin(c, FH), C = [null, c.u, c.i, c.p, 0, c.o].map((v, j) => { const M = H.mean[j]; if (!M) return null; if (j === 4) return { s: 1, r: sk.map((q, n) => q * .95 / M[n]) }; if (v < 0) return null; const t = this.hex(this.RANG[v]), L = .3 * M[0] + .59 * M[1] + .11 * M[2]; return { t, L: Math.max(12, L), p: L < 60 ? .72 : 1 }; });
    for (let i = 0; i < a.length; i += 4) { const q = C[Math.round(m[i] / 50)]; if (!q) continue; if (q.s) { a[i] *= q.r[0]; a[i + 1] *= q.r[1]; a[i + 2] *= q.r[2]; } else { const L = Math.min(1.9, Math.pow((.3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2] + 1) / q.L, q.p)); a[i] = q.t[0] * L + 5; a[i + 1] = q.t[1] * L + 5; a[i + 2] = q.t[2] * L + 5; } } return im;
  },
  async hairTex(c, H, id, S, scarf) { const im = this.px(await this.img(id + 'o.webp'), S); if (scarf) return im; const h = this.hairCol(c, H), a = im.data; if (!h.on && id === this.YUZ[c.g][c.yuz]) return im; const lh = Math.min(1, Math.max(0, (.3 * h.c[0] + .59 * h.c[1] + .11 * h.c[2] - 30) / 90)), lz = L => L + ((.42 + .5 * L) - L) * lh, D = await this.bin(id), l = Math.max(18, .3 * D.hair[0] + .59 * D.hair[1] + .11 * D.hair[2]); for (let i = 0; i < a.length; i += 4) { const L = lz(Math.min(1.8, (.3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2]) / l)); a[i] = h.c[0] * L; a[i + 1] = h.c[1] * L; a[i + 2] = h.c[2] * L; } return im; },
  // qora do'ppi, oq qalampir naqsh
  doppi() {
    return this._d || (this._d = (() => {
      const t = canvasTex(1024, 512, g => {
        g.fillStyle = '#111215'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#ffffff09'; for (let i = 0; i < 1024; i += 4) g.fillRect(i, 0, 1, 512); g.strokeStyle = g.fillStyle = '#eceae2'; g.lineWidth = 5; g.lineCap = 'round';
        const Q = k => { g.beginPath(); g.moveTo(2 * k, 40 * k); g.bezierCurveTo(-30 * k, 40 * k, -34 * k, 2 * k, -12 * k, -18 * k); g.bezierCurveTo(2 * k, -32 * k, 22 * k, -30 * k, 24 * k, -48 * k); g.bezierCurveTo(44 * k, -20 * k, 20 * k, -4 * k, 24 * k, 12 * k); g.bezierCurveTo(28 * k, 30 * k, 18 * k, 40 * k, 2 * k, 40 * k); };
        const q = (x, y, s, r, w) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s * (w || 1), s); g.lineWidth = 6; Q(1); g.stroke(); g.translate(1, 6); Q(.5); g.fill(); g.restore(); };
        // yon taraf: pastki yarim, tepa: yuqori chap to'rtdan bir
        for (let i = 0; i < 32; i++) { const x = i * 32 + 16; g.lineWidth = 3.5; g.beginPath(); g.ellipse(x, 500, 12, 26, 0, Math.PI, 0); g.stroke(); g.beginPath(); g.ellipse(x, 500, 5, 13, 0, Math.PI, 0); g.stroke(); } g.fillRect(0, 502, 1024, 5); g.fillRect(0, 458, 1024, 3); for (let i = 0; i < 4; i++) q(i * 256 + 128, 372, 1.5, 0, .5);
        for (let i = 0; i < 4; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 2 + Math.PI / 4); q(0, -64, 1.1, 0); g.restore(); } g.lineWidth = 3; g.beginPath(); g.moveTo(22, 22); g.lineTo(234, 234); g.moveTo(234, 22); g.lineTo(22, 234); g.stroke();
      }); t.flipY = false; return t;
    })());
  },

  // ---- Yuz shakli ----
  EY: { m: [1.686, .094], f: [1.612, .029] },
  morph(g, c, rigid) {
    const B = g.userData.p0 || (g.userData.p0 = g.attributes.position.array.slice()), P = g.attributes.position, A = P.array, [ey, ez] = this.EY[c.g], s = c.s.map(v => v * 1.3), og = this.ss(38, 78, c.yosh), my = c.g === 'f' ? -.067 : -.073, W = (x, y, z, a, b, d, r) => Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - d) ** 2) / (r * r));
    for (let i = 0; i < A.length; i += 3) {
      const X = B[i], q = X < 0 ? -1 : 1, x = Math.abs(X), y = B[i + 1] - ey, z = B[i + 2] - ez; let dx = 0, dy = 0, dz = 0, w; if (y > .09 || y < -.2 || z < -.12) { A[i] = X; A[i + 1] = B[i + 1]; A[i + 2] = B[i + 2]; continue; }
      if (rigid) { dx = s[3] * .0035; const k = s[2] * .06; A[i] = X + q * (dx + (x - .032) * k); A[i + 1] = B[i + 1] + y * k; A[i + 2] = B[i + 2] + s[2] * .0006; continue; }
      w = W(x, y, z, .036, .019, .02, .019); dy += w * s[0] * .006; dy += w * s[1] * .006 * Math.max(-1.4, Math.min(1.4, (x - .036) / .017));
      w = W(x, y, z, .032, 0, .014, .019); dy += w * s[2] * y * .34; dx += w * s[2] * (x - .032) * .16; dx += w * s[3] * .0035; dy += w * s[4] * .004 * Math.max(-1.3, Math.min(1.3, (x - .032) / .014));
      w = W(x, y, z, .008, -.036, .038, .019); dx += w * s[5] * x * .5; w = W(x, y, z, 0, -.034, .045, .02); dy -= w * s[6] * .0075; w = W(x, y, z, 0, -.03, .05, .013); dz += w * s[7] * .0075; dy += w * s[7] * .002;
      w = W(x, y, z, .055, -.026, .004, .022); dx += w * s[8] * .006; dz += w * s[8] * .003; w = W(x, y, z, .05, -.066, .002, .034); dx += w * s[9] * .0095; dz += w * s[9] * .002; w = W(x, y, z, .015, -.115, -.005, .032); dy -= w * s[9] * .006;
      w = W(x, y, z, .054, -.08, -.02, .027); dx += w * s[10] * .0095; w = W(x, y, z, 0, -.105, .028, .024); dz += w * s[11] * .0075; dy -= w * s[11] * .0065;
      w = Math.exp(-((x / .032) ** 2) - (((y - my) / .013) ** 2) - (((z - .036) / .03) ** 2)); dy += w * s[12] * (y - my) * .55; dz += w * s[12] * .0022; w = Math.exp(-((x / .042) ** 2) - (((y - my) / .015) ** 2) - (((z - .03) / .035) ** 2)); dx += w * s[13] * x * .3;
      if (og > 0) { w = W(x, y, z, .042, -.078, .012, .024) * og; dy -= w * .006; dx += w * .002; w = W(x, y, z, .034, .012, .016, .016) * og; dy -= w * .0022; }
      A[i] = X + q * dx; A[i + 1] = B[i + 1] + dy; A[i + 2] = B[i + 2] + dz;
    } P.needsUpdate = true;
  },

  // ---- Model ----
  SOCHLAR: [{ n: 'O‘ziniki' }, { n: 'Kalta', off: 1 }, { n: 'Tik', d: 'm1' }, { n: 'Taralgan', d: 'm5' }, { n: 'Qalin', d: 'm3' }], SOQOL: ['Yo‘q', 'Olingan', 'Mo‘ylov', 'Iyak soqol', 'To‘liq soqol'], BOSH: ['Yo‘q', 'Do‘ppi', 'Kepka', 'Ro‘mol'],
  model() {
    const M = (o = {}) => new T.MeshPhongMaterial({ skinning: true, specular: 0x1c1c1c, shininess: 14, ...o }), hair = () => M({ side: T.DoubleSide, alphaTest: .32, specular: 0x14110e, shininess: 20 });
    return { g: new T.Group(), mt: { h: M({ specular: 0x17120f, shininess: 16 }), b: M({ specular: 0x121212, shininess: 9 }), e: M({ specular: 0x999999, shininess: 90 }), o: hair(), l: hair(), k: M({ side: T.DoubleSide, specular: 0x101010, shininess: 6 }), kf: hair() }, ms: {}, ph: 0, a: 0, r: 0, j: 0, d: 0, it: Math.random() * 5, tk: 0 };
  },
  put(m, k, geo, mat) { let s = m.ms[k]; if (!geo) { if (s) s.visible = false; return; } if (!s) { s = m.ms[k] = new T.SkinnedMesh(geo, mat); s.frustumCulled = false; s.castShadow = true; s.receiveShadow = k === 'b' || k === 'c'; m.g.add(s); } s.geometry = geo; s.visible = true; if (s.skeleton !== m.sk) { s.bind(m.sk, new T.Matrix4()); } return s; },
  setTex(m, key, im, lin) { const M = m.mt[key], t = M[lin ? 'normalMap' : 'map']; if (t) t.dispose(); M[lin ? 'normalMap' : 'map'] = this.tex(im, lin); if (!t) M.needsUpdate = true; },
  // cfg ni modelga qo'llash; faqat o'zgargan qism qayta hisoblanadi
  async apply(m, c0, low) {
    const tk = ++m.tk, c = JSON.parse(JSON.stringify(c0)), old = () => tk !== m.tk, fid = this.YUZ[c.g][c.yuz], kid = this.KIYIM[c.g][c.kiy], HS = low ? 1024 : 1536, BS = low ? 768 : 1024; if (c.g === 'f' && c.yuz === 7) c.bk = 3; if (fid === 'm6' && c.bk !== 2) c.bk = 1; if (c.g === 'f' && kid === 'fk7') c.bk = 3; if (c.g === 'm' && c.bk === 3) c.bk = 0;
    const ho = c.g === 'm' ? this.SOCHLAR[c.sh] : this.SOCHLAR[0], oid = ho.off || fid === 'm6' ? null : ho.d || fid, [rig, F, K, OD, HT] = await Promise.all([this.rig(c.g), this.bin(fid), this.bin(kid), oid ? this.bin(oid) : null, c.bk ? this.bin(['', 'm6', 'kep', 'f8'][c.bk]) : null]);
    const kh = JSON.stringify([fid, c.teri, c.sr, c.kz, c.sh, c.sq, c.yosh, HS]), kb = JSON.stringify([kid, fid, c.teri, c.u, c.i, c.p, c.o, BS]), ko = JSON.stringify([oid, fid, c.sr, c.yosh]);
    const J = []; if (m.kh !== kh) J.push(this.headTex(c, F, fid, HS)); else J.push(null); if (m.kb !== kb) J.push(this.bodyTex(c, K, F, kid, BS)); else J.push(null); const hasO = oid && OD.G.o; J.push(hasO && m.ko !== ko ? this.hairTex(c, F, oid, 768) : null); J.push(m.fid !== fid ? this.img(fid + 'n.jpg').catch(() => null) : null, m.kid !== kid ? this.img(kid + 'n.jpg').catch(() => null) : null, F.G.l && m.lid !== fid ? this.hairTex({ ...c, sr: -1, yosh: 20 }, F, fid, 768) : null, c.bk === 3 ? this.img('f8h.jpg') : null, c.bk === 3 ? this.hairTex(c, F, 'f8', 512, true) : null);
    const [th, tb, to, nh, nb, tl, sc, sf] = await Promise.all(J); if (old()) return false;
    // skelet
    if (m.rig !== rig) { m.rig = rig; if (m.root) m.g.remove(m.root); const B = m.B = rig.H.bones.map((n, i) => { const b = new T.Bone(); b.position.fromArray(rig.rp, i * 3); b.quaternion.fromArray(rig.rq, i * 4); return b; }); B.forEach((b, i) => rig.par[i] < 0 ? (m.root = b) : B[rig.par[i]].add(b)); m.g.add(m.root); m.sk = new T.Skeleton(B, rig.inv); }
    if (th) { this.setTex(m, 'h', th); m.mt.e.map = m.mt.h.map; m.mt.e.needsUpdate = true; m.kh = kh; } if (tb) { this.setTex(m, 'b', tb); m.kb = kb; } if (to) { this.setTex(m, 'o', to); m.ko = ko; } if (nh) { this.setTex(m, 'h', nh, 1); m.fid = fid; } if (nb) { this.setTex(m, 'b', nb, 1); m.kid = kid; } if (tl) { this.setTex(m, 'l', tl); m.lid = fid; }
    const own = g => { const q = g.clone(); return q; }; if (m.gf !== fid) { m.gf = fid; for (const k in m.gh || {}) m.gh[k].dispose(); m.gh = {}; for (const k of ['h', 'e', 'l']) if (F.G[k]) m.gh[k] = own(F.G[k]); }
    const sl = JSON.stringify([fid, c.s, c.yosh, c.bk]); if (m.sl !== sl) { m.sl = sl; for (const k in m.gh) this.morph(m.gh[k], c, k === 'e'); if (c.bk) this.tuck(m.gh.h, c, fid); if (!m.gh.h.userData.ix) m.gh.h.userData.ix = m.gh.h.index; m.gh.h.setIndex(c.bk === 3 && fid !== 'f8' ? this.face(m.gh.h) : m.gh.h.userData.ix); }
    this.put(m, 'h', m.gh.h, m.mt.h); this.put(m, 'e', m.gh.e, m.mt.e); this.put(m, 'l', m.gh.l, m.mt.l); this.put(m, 'b', K.G.b, m.mt.b); this.put(m, 'c', c.bk === 3 ? null : K.G.c, m.mt.h); this.put(m, 'o', c.bk ? (c.g === 'f' && c.bk < 3 ? this.trim(OD, oid, c) : null) : hasO ? OD.G.o : null, m.mt.o);
    // bosh kiyim
    if (c.bk) { const id = ['', 'm6', 'kep', 'f8'][c.bk]; this.put(m, 'k', this.hatGeo(HT, id, c, rig), m.mt.k); const k = m.mt.k, had = !!k.map; k.map = c.bk === 1 ? this.doppi() : c.bk === 3 ? (this._sc || (this._sc = this.tex(sc))) : null; k.color.set(c.bk === 2 ? 0x1c2740 : 0xffffff); if (c.bk === 2) k.color.convertSRGBToLinear(); if (had !== !!k.map) k.needsUpdate = true; if (c.bk === 3) { m.mt.kf.map = this._sf || (this._sf = this.tex(sf)); m.mt.kf.needsUpdate = true; } this.put(m, 'kf', c.bk === 3 ? HT.G.o : null, m.mt.kf); } else { this.put(m, 'k', null); this.put(m, 'kf', null); }
    m.cfg = c; m.ready = true; return true;
  },
  face(g) { if (g.userData.fx) return g.userData.fx; const P = g.userData.p0, I = g.userData.ix.array, o = [], [ey, ez] = this.EY.f, k = i => { const x = Math.abs(P[i * 3]), y = P[i * 3 + 1] - ey, z = P[i * 3 + 2] - ez; return y < .062 && y > -.2 && z > -.085 && x < .07 && !(y > .03 && z < -.02); }; for (let i = 0; i < I.length; i += 3) if (k(I[i]) && k(I[i + 1]) && k(I[i + 2])) o.push(I[i], I[i + 1], I[i + 2]); return g.userData.fx = new T.BufferAttribute(new Uint16Array(o), 1); },
  // shapka ostidagi sochni ichkariga olish
  tuck(g, c, fid) { const A = g.attributes.position.array, [ey, ez] = this.EY[c.g], cx = ez - .085, cy = ey + .02; for (let i = 0; i < A.length; i += 3) { const y = A[i + 1] - ey, z = A[i + 2] - ez; const m4 = fid === 'm4' ? this.ss(-.03, -.08, z) : 0; let k = c.bk === 3 ? Math.max(this.ss(.03, .045, y), this.ss(-.045, -.075, z) * this.ss(-.2, -.12, y), this.ss(.062, .074, Math.abs(A[i])) * this.ss(-.02, -.045, z)) * .2 : this.ss(c.bk === 2 ? .03 : .045, c.bk === 2 ? .045 : .065, y - z * .1 + m4 * .05) * (.1 + m4 * .13); if (c.bk === 3 && y < -.085) k = 0; if (k > 0) { A[i] *= 1 - k; A[i + 2] += (cx - A[i + 2]) * k; A[i + 1] += (cy - A[i + 1]) * k * (y > .05 ? 1 : .2); } } g.attributes.position.needsUpdate = true; },
  // ayollar sochi: do'ppi yoki kepka ustidan chiqib turgan tutamlar olinadi
  trim(D, id, c) { return D.G['ot' + c.bk] || (D.G['ot' + c.bk] = (() => { const g = D.G.o, q = g.clone(), P = g.attributes.position.array, I = g.index.array, o = [], ey = this.EY.f[0]; for (let i = 0; i < I.length; i += 3) if (Math.max(P[I[i] * 3 + 1], P[I[i + 1] * 3 + 1], P[I[i + 2] * 3 + 1]) < ey + .045) o.push(I[i], I[i + 1], I[i + 2]); q.setIndex(o); return q; })()); },
  hatGeo(HT, id, c, rig) {
    const key = id + c.g; HT.H = HT.H || {}; if (HT.H[key]) return HT.H[key]; const g = HT.G.k.clone(), P = g.attributes.position.array, U = g.attributes.uv.array, src = id === 'f8' ? 'f' : 'm', [y0, z0] = this.EY[src], [y1, z1] = this.EY[c.g], f = c.g === 'f' && src === 'm', S = f ? 1.045 : 1.02, head = rig.ix.Head;
    if (id === 'm6') { // do'ppi: to'rt qirrali, balandroq; naqsh uchun yangi yoyilma
      let zc = 0, zm = -9, zn = 9, hi = 0; for (let i = 0; i < P.length; i += 3) { zc += P[i + 2]; zm = Math.max(zm, P[i + 2]); zn = Math.min(zn, P[i + 2]); } zc /= P.length / 3; let yf = 9, yb = 9; for (let i = 0; i < P.length; i += 3) { if (P[i + 2] > zm - .025) yf = Math.min(yf, P[i + 1]); if (P[i + 2] < zn + .025) yb = Math.min(yb, P[i + 1]); } const rim = z => yb + (yf - yb) * (z - zn) / (zm - zn); for (let i = 0; i < P.length; i += 3) hi = Math.max(hi, P[i + 1] - rim(P[i + 2])); const q = g.toNonIndexed(), p = q.attributes.position.array, u = q.attributes.uv.array, n = q.attributes.normal.array; let R = 0; for (let i = 0; i < p.length; i += 3) R = Math.max(R, Math.hypot(p[i], p[i + 2] - zc));
      for (let t = 0; t < p.length; t += 9) { const top = (n[t + 1] + n[t + 4] + n[t + 7]) / 3 > .72, a = []; for (let j = 0; j < 3; j++) { const i = t + j * 3, x = p[i], z = p[i + 2] - zc; if (top) { u[i / 3 * 2] = (.5 + x / R * .5) * .25; u[i / 3 * 2 + 1] = (.5 + z / R * .5) * .5; } else { let k = (Math.atan2(x, z) + Math.PI / 4) / (Math.PI * 2); if (j && k - a[0] > .5) k--; if (j && k - a[0] < -.5) k++; a[j] = k; u[i / 3 * 2] = k; u[i / 3 * 2 + 1] = 1 - .47 * Math.min(1, Math.max(0, (p[i + 1] - rim(p[i + 2])) / hi * 1.12)); } } }
      for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2] - zc, h = Math.max(0, (p[i + 1] - rim(p[i + 2])) / hi), an = Math.atan2(x, z), sq = 1 + .05 * h * Math.cos(4 * (an - Math.PI / 4)) - .03 * h; p[i] = x * sq; p[i + 2] = zc + z * sq; p[i + 1] += .006 * this.ss(.5, 1, h) - .002 - (rim(p[i + 2] - 0) - (yf + yb) / 2) * .45; } g.copy(q); this.doppi().wrapS = T.RepeatWrapping;
    }
    const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { p[i] *= S; p[i + 1] = (p[i + 1] - y0) * (f ? 1 : 1) + y1 + (f ? .004 : id === 'f8' ? 0 : .002); p[i + 2] = (p[i + 2] - z0 + .085) * S - .085 + z1; }
    if (id !== 'f8') { const b = g.attributes.skinIndex.array, w = g.attributes.skinWeight.array; g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b.length), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(w.length), 4)); for (let i = 0; i < b.length; i += 4) { g.attributes.skinIndex.array[i] = head; g.attributes.skinWeight.array[i] = 1; } } return HT.H[key] = g;
  },

  // ---- Haydovchi: rulda o'tirish ----
  ik(U, L, E, D, pole) { // ikki bo'g'imli qo'l yoki oyoq
    const p = b => new T.Vector3().setFromMatrixPosition(b.matrixWorld), turn = (b, a, c) => { const q = new T.Quaternion().setFromUnitVectors(a.normalize(), c.normalize()), w = b.getWorldQuaternion(new T.Quaternion()).premultiply(q), P = b.parent.getWorldQuaternion(new T.Quaternion()).invert(); b.quaternion.copy(P.multiply(w)); b.updateWorldMatrix(false, true); };
    const A = p(U), l1 = p(L).distanceTo(A), l2 = p(E).distanceTo(p(L)), v = D.clone().sub(A), d = clamp(v.length(), .05, (l1 + l2) * .995), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = v.clone().normalize(), o = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), K = A.clone().addScaledVector(n, x).addScaledVector(o, h); turn(U, p(L).sub(A), K.sub(A)); turn(L, p(E).sub(p(L)), D.clone().sub(p(L)));
  },
  sit(m, par, s) {
    const g = m.g, B = m.B, I = m.rig.ix, n = m.rig.n, c = m.rig.clip.sit; par.add(g); g.position.set(0, 0, 0); g.rotation.set(-.1, 0, 0); g.scale.setScalar(s.k || .92); for (let i = 0; i < n; i++) B[i].quaternion.fromArray(c.q, i * 4).normalize(); m.root.position.fromArray(c.p); par.updateWorldMatrix(true, false); g.updateMatrixWorld(true);
    const W = v => par.localToWorld(v), h = par.worldToLocal(new T.Vector3().setFromMatrixPosition(B[I.Head].matrixWorld)); g.position.set(s.x - h.x, s.y - h.y, s.z - h.z); g.updateMatrixWorld(true); const q = par.getWorldQuaternion(new T.Quaternion()), D = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(q);
    for (const [a, e] of [['L', 1], ['R', -1]]) { this.ik(B[I[a + ' UpperArm']], B[I[a + ' Forearm']], B[I[a + ' Hand']], W(new T.Vector3(s.x + e * .165, s.wy + .03, s.wz - .07)), D(e * .7, -1, -.2)); const hip = par.worldToLocal(new T.Vector3().setFromMatrixPosition(B[I[a + ' Thigh']].matrixWorld)); this.ik(B[I[a + ' Thigh']], B[I[a + ' Calf']], B[I[a + ' Foot']], W(new T.Vector3(s.x + e * .12, .33, hip.z + .74)), D(e * .15, 1, .1)); }
  },
  stand(m, par) { const g = m.g; par.add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); },

  // ---- Harakat ----
  pose(m, dt, v, air, down, t) {
    if (!m.B) return; const k = 1 - Math.exp(-dt * 9), E = (n, to, q = k) => m[n] += (to - m[n]) * q; E('a', clamp(v / .9, 0, 1)); E('r', clamp((v - 2) / 1.5, 0, 1)); E('j', air ? 1 : 0, 1 - Math.exp(-dt * 12)); E('d', down ? 1 : 0, 1 - Math.exp(-dt * (down ? 9 : 5)));
    const C = m.rig.clip, n = m.rig.n, st = lerp(C.walk.s, C.run.s * clamp(v / 3.2, 1, 1.35), m.r); if (!air) m.ph = (m.ph + v / st * dt) % 1024; m.it += dt;
    const S = (c, f) => { f = ((f % 1) + 1) % 1 * c.n; const i = Math.floor(f) % c.n; return [c, i, (i + 1) % c.n, f - Math.floor(f)]; }, L = [[S(C.idle, m.it / C.idle.d), 1 - m.a], [S(C.walk, m.ph + C.walk.off), m.a * (1 - m.r)], [S(C.run, (m.j > .5 ? .12 : m.ph) + C.run.off), m.a * m.r]].filter(q => q[1] > .002); if (m.j > .02) { L.forEach(q => q[1] *= 1 - m.j * .8); L.push([S(C.run, .1 + C.run.off), m.j * .8]); }
    const Q = m._q || (m._q = new Float32Array(n * 4)); Q.fill(0); let px = 0, py = 0, pz = 0, W = 0;
    for (const [[c, a, b, f], w] of L) { W += w; const A = a * n * 4, B = b * n * 4, q = c.q; for (let i = 0; i < n; i++) { const o = i * 4, x = q[A + o], y = q[A + o + 1], z = q[A + o + 2], u = q[A + o + 3], sg = x * q[B + o] + y * q[B + o + 1] + z * q[B + o + 2] + u * q[B + o + 3] < 0 ? -1 : 1, g = f * sg, h = 1 - f, X = x * h + q[B + o] * g, Y = y * h + q[B + o + 1] * g, Z = z * h + q[B + o + 2] * g, U = u * h + q[B + o + 3] * g, s = (Q[o] * X + Q[o + 1] * Y + Q[o + 2] * Z + Q[o + 3] * U < 0 ? -1 : 1) * w; Q[o] += X * s; Q[o + 1] += Y * s; Q[o + 2] += Z * s; Q[o + 3] += U * s; } const P = c.p; px += w * lerp(P[a * 3], P[b * 3], f); py += w * lerp(P[a * 3 + 1], P[b * 3 + 1], f); pz += w * lerp(P[a * 3 + 2], P[b * 3 + 2], f); }
    for (let i = 0; i < n; i++) m.B[i].quaternion.set(Q[i * 4], Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3]).normalize(); m.root.position.set(px / W, py / W, pz / W); m.g.rotation.x = -m.d * 1.5; m.g.position.y = m.d * .14;
  }
};
