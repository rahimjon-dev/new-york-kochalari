// Haqiqiy joylarga moslash: tomlar rangi, Madaniyat markazi tomi, Ko'prikboshi shoxobchasi va katta bozor hovlisi.
// O'lcham va o'rinlar Esri World Imagery sun'iy yo'ldosh suratidan o'qilgan
const Joy = {
  // Blender binolari: tomi suratdagi rangga o'tadi. Bu uchtasi alohida: masjid gumbazlari, bozor (qizil va kulrang qism), Madaniyat markazi
  ALOH: new Set([1353, 2189, 2852]),
  // bino yuzi tommi: rang qaytaradi, false bo'lsa yuz chizilmaydi, null bo'lsa o'z rangi qoladi
  yuz(i, c, ny, y0, y1, rc) {
    if (i === 2189) return ny > .3 && y0 > 6 && c.r > c.g * 1.6 ? this.bz || (this.bz = col(0xc1606a)) : null;
    if (i === 2852) return ny > .9 && y0 > 9 && y0 < 11 && c.r < c.b * 1.25 || y0 > 11.2 ? false : null;
    return ny > .3 && y0 > 2.3 && rc ? rc : null;
  },
  // shu yerda boshqa inshoot quriladigan taxminiy binolar
  YOQ: [2176, 1259, 1260, 1261, 6990, 6991],
  // daraxt o'smaydigan joylar: [x, z, yarim en, yarim bo'y]
  JOY: [[-1552, -318, 44, 36], [-873.5, -629.5, 12, 16], [-845, -623, 11, 15], [-803, -612, 27, 34], [-1019, -671, 12, 46], [875, 207, 9, 8], [-839, -460, 5, 6], [-1738, -354, 9, 5]], band(x, z) { return this.JOY.some(q => Math.abs(x - q[0]) < q[2] && Math.abs(z - q[1]) < q[3]); },
  rang(i) { return this.ALOH.has(i) || i >= QV.B.length ? null : Land.tom(i); },
  // o - city.js dagi chizish vositalari
  qur(o) { for (const d of this.DOKON) this.dokon(o, ...d); this.markaz(o); this.shoxobcha(o); this.bozor(o); this.masjid(o); },
  // suratlari bor haqiqiy do'konlar: yo'lga qaragan devor A-B, markaz ulushi, eni, chuqurligi, balandligi, turi (yozuv qatori)
  DOKON: [[[852.3, 197.5], [897.7, 203.9], .5, 15, 2.2, 3.7, 0], [[-895.6, -461.1], [-759.9, -447.3], .42, 9, 1.35, 5.2, 1], [[-1748.9, -351.3], [-1734, -343.4], .5, 14.5, 5.8, 4.2, 2]],
  YOZ: [['DORIXONA', '#2b2d31', '#c3262b'], ['XO‘JALIK MOLLARI', '#2a8fb0', '#ffffff'], ['QUVASOY GO‘SHT MARKAZI', '#2c2e33', '#d22a2e']],
  yozuv(g, H) { this.YOZ.forEach(([t, f, c], k) => { const Y = H - (k + 1) * 80; g.fillStyle = f; g.fillRect(0, Y, 1024, 80); if (k === 1) { ['#e2453a', '#e8c53c', '#3a8f4a', '#3567b8', '#e2453a', '#f0f0ea', '#3a8f4a'].forEach((q, i) => { g.fillStyle = q; for (const X of [18 + i * 21, 1006 - i * 21]) g.fillRect(X - 9, Y + 74 - 22 - (i * 17) % 34, 18, 22 + (i * 17) % 34); }); g.fillStyle = '#d0302c'; g.beginPath(); g.ellipse(512, Y + 40, 345, 36, 0, 0, 7); g.fill(); } g.fillStyle = c; let s = 60; do g.font = `900 ${s--}px Overpass,Arial`; while (g.measureText(t).width > (k === 1 ? 600 : 930)); g.fillText(t, 512, Y + 44); }); },
  dokon(o, A, C, f, W, D, H, t) {
    const l = Math.hypot(C[0] - A[0], C[1] - A[1]), u = [(C[0] - A[0]) / l, (C[1] - A[1]) / l], m = [lerp(A[0], C[0], f), lerp(A[1], C[1], f)]; let n = [-u[1], u[0]]; o.use(...m); const B = o.B(), q = Net.proj(m[0], m[1]), r = q && Net.pos(q.e, 1, q.s, 0); if (r && (r[0] - m[0]) * n[0] + (r[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]];
    const P = (a, d, y) => [m[0] + u[0] * a + n[0] * d, y, m[1] + u[1] * a + n[1] * d], box = (a, d, w, e, y0, y1, k, b = 'plain') => o.block(B[b], o.obb(P(a, d)[0], P(a, d)[2], w, e, u), y0, y1, k), dk = col(t === 1 ? 0xe9cf9a : 0x2f3136), rom = col(t === 1 ? 0x5b3a2e : 0x1b1c1f), sh = col(0x24323c), sg = (a0, a1, d, y0, y1) => { const s = (P(1, 0)[0] - P(0, 0)[0]) * n[1] - (P(1, 0)[2] - P(0, 0)[2]) * n[0] < 0 ? -1 : 1, p = s > 0 ? [a0, a1] : [a1, a0]; B.sign.quad(P(p[0], d, y0), P(p[1], d, y0), P(p[1], d, y1), P(p[0], d, y1), col(0xffffff), [0, t * 80 / 2048, 1, (t + 1) * 80 / 2048]); };
    box(0, D / 2, W / 2, D / 2, -.1, H, dk); o.solid(o.obb(P(0, D / 2)[0], P(0, D / 2)[2], W / 2, D / 2, u)); box(0, D + .05, W / 2 + .05, .1, H - 1.15, H + .1, t === 1 ? rom : dk);
    const pan = t === 1 ? 3 : 5, pw = (W - 1) / pan; for (let i = 0; i < pan; i++) { const a = -W / 2 + .5 + pw * (i + .5), es = i === pan >> 1; box(a, D + .02, pw / 2 - .06, .05, es ? .32 : .62, H - 1.25, rom); box(a, D + .05, pw / 2 - .16, .05, es ? .36 : .72, H - 1.35, sh, 'det'); if (es) for (const s of [-.09, .09]) box(a + s, D + .12, .025, .03, .9, 1.9, col(0xc9ccd0), 'det'); if (t === 2 && !es) for (let k = -1; k < 2; k++) box(a + k * .7, D + .11, .2, .02, 1.5, 2.3, col(k ? 0xb4423a : 0xc96a5c), 'det'); }
    sg(-W * (t === 1 ? .49 : .36), W * (t === 1 ? .49 : .36), D + .17, H - 1.05, H - .05);
    const zk = col(t === 1 ? 0xa8764e : 0x9a968e); for (let k = 0; k < 3; k++) box(0, D + .2 + (2 - k) * .32 / 2 + .16, t === 0 ? 2.2 : W / 2, .2 + (2 - k) * .17, -.05, .1 + k * .1, zk);
    if (t === 0) for (const s of [-1, 1]) { for (const d of [.5, .8, 1.05]) box(s * 4.8, D + .7, 2.3, .025, d, d + .05, col(0xc4c8cc), 'det'); box(s * 4.8, D + .35, 2.4, .35, -.05, .32, zk); for (const a of [2.5, 7.1]) box(s * a, D + .7, .03, .03, .1, 1.1, col(0xc4c8cc), 'det'); }
    if (t === 2) box(0, D + .05, .7, .08, H + .1, H + .8, col(0xc4262b));
  },
  q4(B, a, b, c, d, k) { B.quad(a, b, c, d, k); B.quad(b, a, d, c, k); },
  // ikki nishabli yoki to'rt nishabli tom: L yarim uzunlik, W yarim en, r tizma qisqarishi
  tom(B, x, z, L, W, u, y, h, k, r = 0) { const P = (a, b, t) => [x + u[0] * a - u[1] * b, t, z + u[1] * a + u[0] * b], A = P(-L, -W, y), C = P(L, -W, y), D = P(L, W, y), E = P(-L, W, y), M = P(-L + r, 0, y + h), N = P(L - r, 0, y + h); this.q4(B, A, C, N, M, k); this.q4(B, D, E, M, N, k); this.q4(B, C, D, N, N, k); this.q4(B, E, A, M, M, k); },
  // Madaniyat markazi: qizil tunuka tomli to'rt qanot, o'rtasi ochiq bog'li hovli
  markaz(o) {
    const q = [[-226.7, 157.2], [-180.8, 98.7], [-246.9, 46.8], [-292.8, 105.3]], c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; o.use(...c); const B = o.B(), at = (i, k, y) => [c[0] + (q[i][0] - c[0]) * k, y, c[1] + (q[i][1] - c[1]) * k], R = col(0xbf5f66), R2 = col(0xb05058), wl = col(0xe3d3b0), Y = 10.7;
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, k = i % 2 ? R : R2; this.q4(B.plain, at(i, 1.025, Y), at(j, 1.025, Y), at(j, .71, Y + 4.2), at(i, .71, Y + 4.2), k); this.q4(B.plain, at(i, .71, Y + 4.2), at(j, .71, Y + 4.2), at(j, .4, Y), at(i, .4, Y), i % 2 ? R2 : R); this.q4(B.plain, at(i, .42, 0), at(j, .42, 0), at(j, .42, Y), at(i, .42, Y), wl); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (let n = 0; n < 8; n++) { const a = (n + .5) / 8, x = lerp(at(i, .72, 0)[0], at(j, .72, 0)[0], a), z = lerp(at(i, .72, 0)[2], at(j, .72, 0)[2], a); if (n % 3 === 1) o.block(B.det, o.obb(x, z, .5, .5, [.8, .6]), Y + 3, Y + 5.2, col(0xcfc6b8)); } }
  },
  // Ko'prikboshi yoqilg'i shoxobchasi: uzun ayvon, ko'k tomli binolar, asfalt maydon
  shoxobcha(o) {
    const u = [.834, .552], g = col(0xe7e9ea), bl = col(0x2c4fa8); o.use(-1563, -314); const B = o.B(), po = [[-1599, -316], [-1583, -352], [-1540, -361], [-1500, -343], [-1512, -292], [-1523, -277], [-1545, -283], [-1585, -303]]; o.poly(B.road, -.035, col(0xffffff), 12, po);
    const A = (a, b) => [-1563 + u[0] * a - u[1] * b, -314 + u[1] * a + u[0] * b]; o.block(B.plain, o.obb(-1563, -314, 22.5, 5.2, u), 5.3, 6.1, g, col(0x8b9a90)); o.block(B.plain, o.obb(-1563, -314, 22.6, 5.3, u), 5.5, 5.85, bl);
    for (let a = -20; a <= 20; a += 8) { const p = A(a, 0); B.plain.cyl(p[0], -.1, p[1], .22, .22, 5.5, g, 10); Hash.circle(p[0], p[1], .3); if (a < 20) { const k = A(a + 4, 0); o.block(B.glow, o.obb(...k, 1.3, .22, u), 5.24, 5.3, col(0xfff3d6)); o.block(B.plain, o.obb(...k, 1.6, .55, u), -.05, .16, col(0xcfccc4)); o.block(B.plain, o.obb(...k, .5, .32, u), .16, 1.95, a % 16 ? col(0xf2f3f3) : bl); o.block(B.det, o.obb(...k, .34, .34, u), 1.25, 1.7, col(0x14202c)); o.solid(o.obb(...k, .7, .5, u)); } }
    for (const [x, z, L, W, H, k, v] of [[-1563.7, -342.5, 9.5, 7, 4.2, bl, [.35, .94]], [-1541.5, -331, 7, 4.6, 3.6, bl, [.35, .94]], [-1595, -322, 5.6, 2.3, 3, bl, [.35, .94]], [-1524.5, -311, 21, 4.6, 3.8, col(0xd9cbb9), [.5, -.866]]]) { const p = o.obb(x, z, L, W, v), wl = col(0xf0ece2); o.block(B.plain, p, -.12, H, wl); o.solid(p); this.tom(B.plain, x, z, L + .4, W + .4, v, H, W * .36, k, W * .5); for (const s of [-1, 1]) for (let a = -L + 1.8; a < L - 1; a += 3.2) o.block(B.det, o.obb(x + v[0] * a - v[1] * s * (W + .01), z + v[1] * a + v[0] * s * (W + .01), .75, .04, v), .9, 2.3, col(0x2c3c4a)); }
  },
  // katta bozor: oq zal, ikki ko'k-yashil ayvon va konteyner qatorlari
  bozor(o) {
    o.use(-873.5, -629.5); let B = o.B(); { const v = [-.06, .998], p = o.obb(-873.5, -629.5, 14.2, 9.6, v); o.block(B.plain, p, -.12, 5.2, col(0xe4dccb)); o.solid(p); this.tom(B.plain, -873.5, -629.5, 14.6, 10, v, 5.2, 2.2, col(0xcfc4b0)); for (const s of [-1, 1]) for (let a = -11; a < 12; a += 4.4) o.block(B.det, o.obb(-873.5 + v[0] * a - v[1] * s * 9.62, -629.5 + v[1] * a + v[0] * s * 9.62, 1.3, .05, v), 2.6, 4, col(0x33485a)); }
    const te = col(0x3d6f73), st = col(0xc9ced1); for (const x of [-850, -840.5]) { const z = -623, v = [-.04, .999]; o.use(x, z); B = o.B(); this.tom(B.plain, x, z, 12.6, 4.1, v, 3.4, 1.1, te); for (let a = -12; a <= 12; a += 4) for (const s of [-1, 1]) { const X = x + v[0] * a - v[1] * s * 3.7, Z = z + v[1] * a + v[0] * s * 3.7; B.det.cbox(X, -.1, Z, .12, 3.5, .12, st); } for (const s of [-1, 1]) { const p = o.obb(x + s * 1.5, z, 11, .6, v); o.block(B.plain, p, -.05, .85, col(0x9a7a58), col(0xd8d2c4)); o.solid(p); } for (let a = -10; a < 11; a += 1.1) for (const s of [-1, 1]) o.block(B.det, o.obb(x + s * 1.5, z + a, .42, .42, v), .85, 1.02 + (Math.abs(a * 7 | 0) % 3) * .07, [col(0xc8402c), col(0xd98a24), col(0x5f8f34), col(0xd6b53a), col(0x7a3a62)][Math.abs(Math.round(a * 3 + s)) % 5]); }
    // konteynerlar: 6 x 2,4 m, oldi ochiq yoki yopiq
    const KR = [0xe9eaea, 0xdfe3e4, 0xf1f0ec, 0x4f86a6, 0xcfd6d8, 0x6f9fb4, 0xe9e4d6, 0x9fb4b0].map(col); let n = 0; for (const [x0, z0, k] of [[-826, -638, 8], [-813.5, -641, 9], [-801, -638, 9], [-789, -630, 7]]) for (let i = 0; i < k; i++) { const x = x0 + i * .55, z = z0 + i * 6.5, v = [.084, .996], kc = KR[(n * 5 + i) % 8]; n++; if ([-2.4, 0, 2.4].some(d => Hash.near(x, z + d, 2.4, []).some(h => h.k === 'g' && (gdist(h, x, z + d)[0] < 1.5 || h.p.length > 2 && pip(h.p, x, z + d))))) continue; o.use(x, z); B = o.B(); const p = o.obb(x, z, 2.95, 1.2, v); o.block(B.plain, p, -.05, 2.55, kc, col(0xd9dcdc)); o.solid(p); const s = i % 2 ? 1 : -1, f = o.obb(x + s * 1.21, z, 2.4, .03, v); o.block(B.det, f, .25, 2.2, (i + n) % 3 ? col(0x2b3036) : col(0x8b9499)); if ((i + n) % 3) { const a = [x + s * 1.2, z - 2.7], b = [x + s * 1.2 + .45, z + 2.7]; this.q4(B.plain, [a[0], 2.5, a[1]], [b[0], 2.5, b[1]], [b[0] + s * 1.3, 2.15, b[1]], [a[0] + s * 1.3, 2.15, a[1]], [col(0x2f7f8a), col(0xb8443a), col(0x3567a8)][n % 3]); o.block(B.det, o.obb(x + s * 1.75, z, 2.2, .4, v), -.05, .75, col(0xb9a584)); } }
  },
  // masjid yonidagi ko'k-yashil tomli katta zal
  masjid(o) { const v = [-.085, .996], x = -1019, z = -671, L = 44, W = 7.6, k = col(0x47727c); o.use(x, z); const B = o.B().plain, p = o.obb(x, z, L, W, v); o.block(B, p, -.12, 6.4, col(0xe9e1cf)); o.solid(p); this.tom(B, x, z, L + .5, W + .6, v, 6.4, 2.6, k); for (const s of [-1, 1]) for (let a = -L + 3; a < L - 2; a += 4.6) { const q = [x + v[0] * a - v[1] * s * (W + .02), z + v[1] * a + v[0] * s * (W + .02)]; o.block(o.B().det, o.obb(...q, 1.1, .05, v), 1, 4.6, col(0x31505e)); } }
};
