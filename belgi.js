// Yo'l jihozi: zebra, svetofor, belgi va kamera peshtoqlari HAQIQIY joyida.
// Joylar Esri World Imagery sun'iy yo'ldosh suratidan ko'z bilan o'qilgan; svetofor va zebra ko'rinishi ochiq mahalliy suratlarga qarab chizilgan (surat loyihaga qo'shilmagan)
const Belgi = {
  // [x, z, tur]: 0 sariq-oq, 1 oq, 2 qizil-oq
  ZEB: [[1533,635,0],[1115,468,0],[777,335,0],[328,159,0],[-337,-37,0],[-402,-72,0],[-415,-113,0],[-436,-181,0],[-519,-436,0],[-577,32,1],[-623,71,0],[-336,-43,0],[-1747,66,0],[-1507,-279,0],[-1443,-378,0],[-1388,-451,0],[-1329,-496,0],[-1177,-525,0],[-1089,-516,0],[-859,-493,0],[-563,-464,0],[1105,28,1],[1240,75,0],[1758,274,1],[2059,569,0],[2119,631,0],[-1388,-453,0],[-355,27,0],[-2163,-329,1],[-2172,-323,0],[-3517,-1189,0],[-4147,-1755,0],[-4535,-2140,1],[-6340,-3333,1],[-6374,-3350,1],[-6505,-3416,2],[-8283,-4306,1],[-8296,-4312,1],[-8745,-4540,1],[-9053,-4693,0],[-9958,-5212,0],[-10172,-5338,0],[-12037,-6602,2],[-11854,-6669,2],[-11323,-6873,1],[-12638,-6844,0],[-12460,-6668,0],[-12350,-6555,0],[-12340,-6564,0],[-12451,-6675,0],[-12627,-6851,0],[-6816,-5333,0],[-540,-478,0],[-1479,-234,0]],
  // chorraha svetoforlari: Ko'prikboshi, Afsona yoni, Skver, Chek, Farg'ona yo'lidagi burilish
  SVET: [[-1522, -256], [-530, -461], [798, 343], [-6359, -3343], [-4542, -2145]],
  // tugmali piyodalar svetofori: A. Azizov ko'chasi, elektr tarmoqlari yonida
  TUGMA: [[328, 159]],
  // yo'l ustidagi kamera peshtoqlari
  ARK: [[-1443, -211], [-1684, -332], [-1541, -655], [-853, -492]],
  // xabarlarda aytilgan kameralar: Skver, Mirzalar baliqxonasi oldi, Pakana, Polmon
  KAM: [[770, 332], [-2683, -927], [-8560, -4450], [4300, 1870]],
  init() {
    for (const e of Net.E) e.zeb = null;
    for (const [x, z, t] of this.ZEB) { const q = Net.proj(x, z, 30, e => e.c < 4 && e.len > 9); if (!q || q.d > 12) continue; const e = q.e; let s = clamp(q.s, 2.2, e.len - 2.2), sv = this.TUGMA.some(p => Math.hypot(p[0] - x, p[1] - z) < 5), n = -1;
      for (const [k, d] of [[e.a, s], [e.b, e.len - s]]) if (Net.N[k].sig && d < 42) { n = k; const m = Net.N[k].r + 1; if (d < m && e.len > m + 8) s = k === e.a ? m : e.len - m; } // svetoforli chorrahada to'xtash chizig'i zebradan oldin
      if (e.zeb && e.zeb.some(o => Math.abs(o.s - s) < 6)) continue; (e.zeb || (e.zeb = [])).push({ s, t, sv, n }); }
    for (const e of Net.E) { // to'xtash chizig'i: yo'l uchidan masofa (d = 1 b tomonda, d = -1 a tomonda)
      e.st = [e.t0 + 1, e.t1 + 1]; if (!e.zeb) continue; for (const z of e.zeb) if (z.n >= 0) { if (z.n === e.a) e.st[0] = Math.max(e.st[0], z.s + 3.4); if (z.n === e.b) e.st[1] = Math.max(e.st[1], e.len - z.s + 3.4); } }
  },
  // zebra svetofori mashinalarga: 0 yashil, 1 sariq, 2 qizil; -1 svetofor yo'q
  zRang(e, z, t) { return z.sv ? this.tugma(t) : z.n >= 0 ? City.lightState(z.n, 0, e.g[z.n === e.a ? 0 : 1], t) : -1; },
  tugma(t) { const q = t % 36; return q < 23 ? 0 : q < 25 ? 1 : 2; },
  // oldindagi tugmali zebra: d yo'nalishda s masofadan keyin; [masofa, rang]
  oldda(e, d, s, t) { if (!e.zeb) return null; for (const z of e.zeb) if (z.sv) { const g = (d > 0 ? z.s : e.len - z.s) - s - 3.4; if (g > -6) return [g, this.tugma(t)]; } return null; },
  // ---- chizish: o = {use, strip, tk, B, W (oq rang)} ----
  zebra(o, e) {
    if (e.zeb) for (const z of e.zeb) { const c = Net.pos(e, 1, z.s, 0); if (o.tk && !o.tk(c[0], c[1])) continue; o.use(c[0], c[1]); const B = o.B(), f = [Math.sin(c[2]), Math.cos(c[2])], k2 = [col(0xe2a91c), null, col(0xb8392c)][z.t], n = Math.floor((e.w - .6) / .86), o0 = -(n - 1) * .43;
      for (let i = 0; i < n; i++) { const a = o0 + i * .86, x = c[0] - f[1] * a, q = c[1] + f[0] * a; o.strip(B.mark, [x - f[0] * 1.9, q - f[1] * 1.9], [x + f[0] * 1.9, q + f[1] * 1.9], .46, .013, k2 && i % 2 ? k2 : o.W); }
      if (z.sv) for (const d of [1, -1]) this.toxta(o, e, d, (d > 0 ? z.s : e.len - z.s) - 3.3); }
    for (const [k, d] of [[e.a, -1], [e.b, 1]]) if (Net.N[k].sig && e.len > 20 && !(e.ow && d < 0)) this.toxta(o, e, d, e.len - e.st[d > 0 ? 1 : 0]);
  },
  toxta(o, e, d, s) { const l = e.ow ? -e.w / 2 + .3 : .15, r = e.w / 2 - .3, a = Net.pos(e, d, s, l), b = Net.pos(e, d, s, r); if (o.tk && !o.tk(a[0], a[1])) return; o.use(a[0], a[1]); o.strip(o.B().mark, a, b, .38, .013, o.W); },
  // chiziq shu joyda uziladimi
  uzuk(e, s) { return e.zeb ? e.zeb.some(z => Math.abs(z.s - s) < 2.5) : false; },
  // ---- svetofor: konsolli ustun, yo'l ustida yotiq chiroq, ustunda tik chiroq ----
  // har bir svetofor: [e, d, s (d bo'yicha), tugun yoki -1]
  royxat() { const L = []; for (const n of Net.N) if (n.sig) for (const e of n.e) { const d = e.b === n.i ? 1 : -1; if (e.len < 20 || (e.ow && d < 0)) continue; L.push([e, d, e.len - e.st[d > 0 ? 1 : 0] + .6, n.i]); } for (const e of Net.E) if (e.zeb) for (const z of e.zeb) if (z.sv) for (const d of [1, -1]) L.push([e, d, (d > 0 ? z.s : e.len - z.s) - 2.6, -1]); return L; },
  // chiroq nuqtalari: yotiq (qizil chapda) va tik
  chiroq([e, d, s, n]) { const w = e.w / 2, p = Net.pos(e, d, s, w + .9), f = [Math.sin(p[2]), Math.cos(p[2])], r = [-f[1], f[0]], ax = n < 0 ? 0 : e.a === n && d < 0 ? e.g[0] : e.g[1], A = Math.min(w - .6, 4.2), R = p[2] + Math.PI, o = [], h = (u, y, c) => o.push({ x: p[0] - r[0] * u - f[0] * .2, y, z: p[1] - r[1] * u - f[1] * .2, r: R, c, i: n, j: 0, ax });
    [A + .42, A, A - .42].forEach((u, c) => h(u, 5.65, c)); [3.7, 3.3, 2.9].forEach((y, c) => h(.02, y, c)); return { p, f, r, A, o }; },
  ustun(o, L) { const { p, f, r, A } = this.chiroq(L), B = o.B(), X = p[0], Z = p[1], g = col(0xb4babd), q = col(0x17191c), at = (u, v) => [X - r[0] * u - f[0] * v, Z - r[1] * u - f[1] * v]; o.use(X, Z); const P = o.B().plain; P.cyl(X, -.1, Z, .1, .075, 6.3, g, 9); P.bar([X, 5.72, Z], [X - r[0] * (A + .7), 5.72, Z - r[1] * (A + .7)], .07, .07, g); P.bar([X, 6.15, Z], [X - r[0] * (A - .5), 5.76, Z - r[1] * (A - .5)], .045, .045, g); Hash.circle(X, Z, .14);
    o.block(P, o.obb(...at(A, .08), .66, .1, r), 5.44, 5.86, q); o.block(P, o.obb(...at(0, .08), .2, .1, r), 2.68, 3.92, q); for (const u of [.42, 0, -.42]) o.block(P, o.obb(...at(A + u, .28), .17, .1, r), 5.81, 5.84, q); for (const y of [3.7, 3.3, 2.9]) o.block(P, o.obb(...at(0, .28), .17, .1, r), y + .16, y + .19, q);
    if (L[0].c < 2 && L[3] >= 0) o.sign(X - r[0] * 1.15, Z - r[1] * 1.15, p[2], 8, 6.05, .33); if (L[3] < 0) { o.sign(X, Z, p[2], 4, 4.5, .36); o.block(P, o.obb(...at(.0, -.12), .07, .06, r), 1, 1.3, col(0xe6b012)); } },
  // ---- yo'l belgilari ----
  belgilar(o, e) { if (e.zeb) for (const z of e.zeb) if (!z.sv) for (const d of e.ow ? [1] : [1, -1]) { const p = Net.pos(e, d, (d > 0 ? z.s : e.len - z.s) - 2.4, e.w / 2 + .95); if (o.okp(p[0], p[1])) { o.post(p[0], p[1], 2.9); o.sign(p[0], p[1], p[2], 4, 2.45, .36); } } },
  // ---- yo'l ustidagi kamera peshtog'i ----
  ark(o, x, z) { const q = Net.proj(x, z, 40, e => e.c < 3), c = Net.pos(q.e, 1, q.s, 0), f = [Math.sin(c[2]), Math.cos(c[2])], r = [-f[1], f[0]], H = Math.max(q.e.w / 2 + 1.3, q.e.ow ? 5.2 : 8), g = col(0xc9ced1), P = u => [c[0] + r[0] * u, c[1] + r[1] * u]; if (o.tk && !o.tk(c[0], c[1])) return; o.use(c[0], c[1]); const B = o.B().plain;
    for (const s of [-1, 1]) { const a = P(s * H); B.cyl(a[0], -.12, a[1], .16, .14, 6.5, g, 9); Hash.circle(a[0], a[1], .2); } for (const y of [5.75, 6.3]) { const a = P(-H), b = P(H); B.bar([a[0], y, a[1]], [b[0], y, b[1]], .1, .1, g); } const n = Math.round(H * 1.6); for (let i = 0; i < n; i++) { const a = P(-H + 2 * H * i / n), b = P(-H + 2 * H * (i + 1) / n); B.bar([a[0], i % 2 ? 5.75 : 6.3, a[1]], [b[0], i % 2 ? 6.3 : 5.75, b[1]], .05, .05, g); }
    for (let u = -H + 2.2; u < H - 1.5; u += 2.6) { const s = u < 0 ? 1 : -1, a = P(u); o.block(B, o.obb(a[0], a[1], .16, .3, r), 5.3, 5.62, col(0xf0f1f2)); o.block(B, o.obb(a[0] + f[0] * .33 * s, a[1] + f[1] * .33 * s, .12, .03, r), 5.35, 5.57, col(0x14161a)); } },
  // ---- yo'l ustidagi inshootlar: [tur, x, z, yarim uzunlik, yarim en, o'q yo'nalishi x, z] ----
  // 0 yo'l ustidan o'tgan ikki qavatli darvoza-bino (Lolazor yonida), 1 nazorat posti ayvoni (Polmon yo'li)
  UST: [[0, -11443, -5808.6, 15.2, 4.6, -.222, .975], [1, 4575.5, 1986.9, 21.5, 12, -.427, .904]],
  ust(o, [t, x, z, hl, hw, ux, uz]) { const u = [ux, uz], v = [-uz, ux], W = o.B().plain, at = (a, b) => [x + ux * a + v[0] * b, z + uz * a + v[1] * b], wl = col(0xe6dcc6), dk = col(0x2b3a48), tr = col(0xcfc2a6), on = (p, r) => { const q = Net.proj(p[0], p[1], 25); return q && q.d < q.e.w / 2 + r; }; o.use(x, z);
    if (!t) { const Y0 = 5.6, Y1 = 9.4; o.block(W, o.obb(x, z, hl, hw, u), Y0, Y1, wl, col(0xcfc8b8)); o.block(W, o.obb(x, z, hl + .25, hw + .25, u), Y0 - .35, Y0, tr); o.block(W, o.obb(x, z, hl + .3, hw + .3, u), Y1, Y1 + .55, tr, col(0xbdb6a6));
      for (const s of [-1, 1]) for (let a = -hl + 1.6; a < hl - 1; a += 2.3) { const p = at(a, s * (hw + .02)); o.block(W, o.obb(p[0], p[1], .78, .05, u), Y0 + .9, Y0 + 2.9, dk); }
      for (let a = -hl + .8; a <= hl; a += 1.4) for (const s of [-1, 1]) { const p = at(a, s * (hw - .7)); if (on(p, .5)) continue; W.cyl(p[0], -.15, p[1], .38, .34, Y0, wl, 12); Hash.circle(p[0], p[1], .4); }
      for (const a of [-hl + 2, hl - 2]) { const p = at(a, 0); if (!on(p, 2.2)) { const q = o.obb(p[0], p[1], 1.9, hw - 1.2, u); o.block(W, q, -.15, Y0, wl); o.solid(q); } } return; }
    const Y = 7.2, g = col(0xd9dde0); o.block(W, o.obb(x, z, hl, hw, u), Y, Y + .9, col(0xf4f5f4), col(0xe9ebea)); o.block(W, o.obb(x, z, hl + .06, hw + .06, u), Y + .25, Y + .55, col(0x1d5fae)); for (let k = -3; k < 5; k++) { const p = at(k * 4.4 - 2, k % 2 ? 1 : -1); o.block(W, o.obb(p[0], p[1], .8, 6, [ux * .95 - v[0] * .3, uz * .95 - v[1] * .3]), Y + .9, Y + 1.12, col(0x1d2c3a)); }
    for (let a = -hl + 1.5; a <= hl; a += 6.2) for (const b of [-hw + 1.6, hw - 1.6]) { const p = at(a, b); if (on(p, .35)) continue; W.cyl(p[0], -.15, p[1], .26, .22, Y + .15, g, 12); Hash.circle(p[0], p[1], .3); } },
  // ---- ajratuvchi yo'lak daraxtlari: qarama-qarshi bir tomonlama yo'llar orasi ----
  orta(E) { const o = []; for (const e of E) if (e.ow && e.c < 2 && e.len > 30) for (let s = 8; s < e.len - 7; s += 8.5) { const a = Net.pos(e, 1, s, 0), q = Net.proj(a[0], a[1], 24, b => b !== e && b.ow && b.c < 2 && Math.abs(Math.sin(Net.pos(b, 1, b.len / 2, 0)[2] - a[2])) < .35); if (!q || q.d < 8.8 || q.d > 22 || q.e.i < e.i) continue; const b = Net.at(q.e, q.s), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, r = Net.proj(x, z, 25); if (!r || r.d < r.e.w / 2 + .4 || Hash.near(x, z, 2.4, []).some(h => h.r && Math.hypot(h.x - x, h.z - z) < 2.4)) continue; o.push([Math.floor(s / 8.5) % 3 ? 3 : 2, x, z, .62 + ((e.i * 7 + Math.floor(s)) % 5) * .05, a[2], Math.min(2.4, r.d - r.e.w / 2 - .25)]); } return o; },
  // daraxt ostidagi bordyurli maysa
  gulzor(o, L) { const g = col(0x8fa36a), k = col(0xdad6cb); for (const [, x, z, , h, w] of L) { const u = [Math.sin(h), Math.cos(h)]; if (w < .35 || (o.tk && !o.tk(x, z))) continue; o.use(x, z); const B = o.B(); o.block(B.plain, o.obb(x, z, 4.26, w, u), -.1, .17, k); const q = o.obb(x, z, 4.26, w - .16, u), [a, b, c, d] = q.map(v => [v[0], .185, v[1]]); B.grass.quad(a, b, c, d, g); } }
};
