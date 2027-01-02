// Shahar xizmatlari: savol oynasi, xizmat mashinalari, tez yordam (103) va yo'l-patrul xizmati (YPX)
const Savol = {
  ochiq: false, _h: null,
  // kim, matn, javoblar; tanlangan javob raqami qaytadi, oyna yopilsa -1
  ber(kim, matn, javob, c = '') {
    this.yop(); this.c = c; const $ = i => document.getElementById(i), b = $('svb'); $('savol').className = c; $('svk').textContent = kim; $('svt').textContent = matn; b.textContent = ''; this.ochiq = true; $('savol').hidden = false; document.body.classList.add('suhbat');
    return new Promise(r => { this._h = r; javob.forEach((t, i) => { const e = document.createElement('button'), k = document.createElement('kbd'); k.textContent = i + 1; e.append(t, ' ', k); e.onclick = () => this.tanla(i); b.append(e); }); });
  },
  tanla(i) { const h = this._h, n = document.getElementById('svb').children.length; if (!h || i >= n) return; this._h = null; this.berk(); h(i); },
  berk() { this.ochiq = false; document.getElementById('savol').hidden = true; document.body.classList.remove('suhbat'); },
  yop() { const h = this._h; this._h = null; if (this.ochiq) this.berk(); if (h) h(-1); }
};

// Yo'l bo'ylab yuradigan xizmat mashinasi: pts siniq chizig'i ustida s masofada
class Xmash {
  constructor(t) { const d = DIM[t]; Object.assign(this, { xz: 1, t, L: d[0], W: d[1], c: col(0xf6f7f8), ez: [0, 0, .3, 0], ox: 0, oz: 0, oh: 0, v: 0, sp: 0, x: 9999, z: 9999, h: 0, y: 0, pc: 0, rl: 0, sir: false, brk: false, pts: [], cum: [], s: 0, oxir: 0, of: .5, to: .5, blk: 0, vmax: 16 }); }
  yol(pts) { this.pts = []; this.cum = []; this.s = 0; for (const p of pts) this.qosh(p[0], p[1]); this.oxir = this.uz; return this; }
  get uz() { return this.cum.length ? this.cum[this.cum.length - 1] : 0; }
  qosh(x, z) { const n = this.pts.length, a = this.pts[n - 1], d = a ? Math.hypot(x - a[0], z - a[1]) : 0; if (a && d < .6) return; this.pts.push([x, z]); this.cum.push(n ? this.cum[n - 1] + d : 0); }
  at(s) { const c = this.cum, P = this.pts; s = clamp(s, 0, this.uz); let lo = 1, hi = c.length - 1; if (hi < 1) return P[0] || [this.x, this.z]; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < s) lo = m + 1; else hi = m; } const a = P[lo - 1], b = P[lo], t = (s - c[lo - 1]) / (c[lo] - c[lo - 1] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  joyla(x, z, h) { this.x = x; this.z = z; this.h = h; this.sp = 0; this.pts = []; this.cum = []; this.oxir = 0; }
  step(dt, ob) {
    if (this.pts.length < 2) { this.sp = 0; this.brk = true; return; }
    const hl = this.L, hw = this.W, f = [Math.sin(this.h), Math.cos(this.h)], left = this.oxir - this.s; let want = Math.min(this.vmax, Math.sqrt(Math.max(0, left) * 11));
    { const a = this.at(this.s + 4 + this.sp * .5), b = this.at(this.s + 9 + this.sp * .9); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1) { const k = Math.abs(angDiff(Math.atan2(b[0] - a[0], b[1] - a[1]), this.h)); if (k > .18) want = Math.min(want, lerp(this.vmax, 6.5, clamp((k - .18) / .8, 0, 1))); } }
    let bor = false; for (const o of ob) { if (o === this || o.x > 9000) continue; const dx = o.x - this.x, dz = o.z - this.z, a = dx * f[0] + dz * f[1]; if (a < 0 || a > 30) continue; const l = dz * f[0] - dx * f[1], d = DIM[o.t], L = d ? d[0] : o.L, W = d ? d[1] : o.W, s = Math.abs(Math.sin((o.h || 0) + (o.oh || 0) - this.h)), h2 = lerp(L, W, s), w2 = lerp(W, L, s); if (Math.abs(l - (this.to - this.of) * clamp(a / 10, 0, 1)) >= hw + w2 + .1) continue; const g = a - hl - h2 - 1.4; if (g < 14) bor = true; if (!(this.ot > 0)) want = Math.min(want, Math.max(0, g) * .95); }
    // oldi to'silsa, yo'lning narigi tomonidan aylanib o'tadi; u ham bo'lmasa, sekin o'tib ketadi
    if (this.ot > 0) this.ot -= dt; this.blk = bor ? this.blk + dt : Math.max(0, this.blk - dt * 2); const S = this.sir; if (this.blk > (S ? .25 : .5) && this.to > -1) this.to = -2.2; else if (this.blk > (S ? 1.3 : 2.4) && !(this.ot > 0)) { this.ot = 3; this.blk = 0; } else if (!bor && this.to < 0 && this.blk <= 0) this.to = .5; if (left < 14) this.to = Math.max(this.to, this.chet || .5);
    const dv = clamp(want - this.sp, -12 * dt, 5.5 * dt); this.sp = Math.max(0, this.sp + dv); this.brk = dv < -2 * dt || this.sp < .4; this.pc += (clamp(dv / Math.max(dt, .001) * -.0045, -.02, .045) - this.pc) * Math.min(1, dt * 6); this.s = Math.min(this.oxir, this.s + this.sp * dt); this.of += clamp(this.to - this.of, -1, 1) * Math.min(1, dt * (.25 + this.sp * .16));
    const w = 2.6, a = this.at(this.s - w), b = this.at(this.s + w), m = this.at(this.s), q = Math.hypot(b[0] - a[0], b[1] - a[1]); if (q > .3) this.h += angDiff(Math.atan2(b[0] - a[0], b[1] - a[1]), this.h) * Math.min(1, dt * 9); const x = (a[0] + b[0] + 2 * m[0]) / 4, z = (a[1] + b[1] + 2 * m[1]) / 4; this.x = x - Math.cos(this.h) * this.of; this.z = z + Math.sin(this.h) * this.of;
  }
  // mashina yonidagi nuqta: u o'ngga (+) yoki chapga, w oldinga
  yon(u, w) { return [this.x - Math.cos(this.h) * u + Math.sin(this.h) * w, this.z + Math.sin(this.h) * u + Math.cos(this.h) * w]; }
}

// Xizmat xodimi (shifokor yoki inspektor): k — Piyoda ro'yxatidagi o'rni, id — ko'rinishi
class Xodim {
  constructor(k, id) { this.k = k; this.id = id; this.on = false; this.x = this.z = 0; this.h = 0; this.v = 0; this.ph = Math.random(); }
  qoy(x, z, h) { this.x = x; this.z = z; this.h = h; this.v = 0; this.on = true; }
  ket() { this.on = false; Piyoda.hide(this.k); }
  // (x, z) ga yuradi, c mashinasining ichidan emas, burchagidan aylanib o'tadi; yetsa true
  bor(x, z, dt, v, c) {
    let tx = x, tz = z; if (c) { const s = Math.sin(c.h), k = Math.cos(c.h), lo = (a, b) => [(a - c.x) * k - (b - c.z) * s, (a - c.x) * s + (b - c.z) * k], W = c.W + .42, L = c.L + .42, p = lo(this.x, this.z), q = lo(x, z), kes = (a, b) => { for (let i = 1; i < 12; i++) { const t = i / 12, u = lerp(a[0], b[0], t), w = lerp(a[1], b[1], t); if (Math.abs(u) < W - .1 && Math.abs(w) < L - .1) return true; } return false; }; if (kes(p, q)) { let bd = 1e9, B = null; for (const a of [1, -1]) for (const b of [1, -1]) { const g = [a * W, b * L], d = Math.hypot(g[0] - p[0], g[1] - p[1]) + Math.hypot(g[0] - q[0], g[1] - q[1]) + (kes(p, g) ? 30 : 0); if (Math.hypot(g[0] - p[0], g[1] - p[1]) > .3 && d < bd) { bd = d; B = g; } } if (B) { tx = c.x + B[0] * k + B[1] * s; tz = c.z - B[0] * s + B[1] * k; } } }
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz), D = Math.hypot(x - this.x, z - this.z); if (D < .25) { this.v = 0; return true; } this.v += clamp(Math.min(v, D * 2.5 + .6) - this.v, -9 * dt, 6 * dt); const q = Math.min(d, this.v * dt); if (d > .01) { this.x += dx / d * q; this.z += dz / d * q; this.h += angDiff(Math.atan2(dx, dz), this.h) * Math.min(1, dt * 9); } return false;
  }
  qara(x, z, dt) { this.v = 0; this.h += angDiff(Math.atan2(x - this.x, z - this.z), this.h) * Math.min(1, dt * 7); }
  chiz(dt, y) { if (!this.on) return; if (this.yot && Piyoda.on) { Piyoda.set(this.k, TR(this.x, y(this.x, this.z) + .14, this.z, this.h).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2)), this.id, 0, 0, 'saf'); return; } if (Piyoda.on) { const C = Piyoda.clip[Piyoda.ayol(this.id) ? 1 : 0], v = this.v; this.ph += v > .15 ? v * dt / (v > 2.6 ? C.run.s : C.walk.s) : dt / C.idle.d; } Piyoda.set(this.k, TR(this.x, y(this.x, this.z), this.z, this.h), Piyoda.V[this.id] ? this.id : this.id === 17 ? 11 : 3, this.v < .15 ? 0 : this.v, this.ph, this.v < .15 ? this.pz : 0); }
}

const Xizmat = {
  H: null, tez: null, ypx: null, post: [], iz: [], izN: 0, tezT: 0, ypxT: 25, tekT: 40, sirT: 0, sirN: 0, tk: 0, olib: null,
  init(H, scene) {
    this.H = H; const n = Traffic.pn; this.A1 = new Xodim(n + 1, 16); this.A2 = new Xodim(n + 2, 17); this.P1 = new Xodim(n + 3, 18); this.P2 = new Xodim(n + 4, 18); this.mt = new Xmash('tez'); this.my = new Xmash('dan'); this.mp = new Xmash('dan'); Traffic.xiz = [];
    // tez yordam yozuvlari va qizil xoch
    const s = SPEC.damas, g = this.bel = new T.Group(), yoz = (w, h, f) => canvasTex(w, h, f, { aniso: 8 }), xoch = (x, a, b, r) => { x.fillStyle = '#d4141c'; x.fillRect(a - r, b - r / 3, r * 2, r * 2 / 3); x.fillRect(a - r / 3, b - r, r * 2 / 3, r * 2); };
    for (const m of sideDecal(s, -1.5, .25, .66, 1.02, yoz(768, 158, (x, w, h) => { x.fillStyle = '#d4141c'; x.fillRect(0, 118, w, 30); x.font = '900 82px Overpass,Arial'; x.textBaseline = 'middle'; x.fillText('103', 20, 58); x.fillStyle = '#123f9c'; x.font = '900 62px Overpass,Arial'; x.fillText('TEZ YORDAM', 200, 60); xoch(x, 690, 56, 46); }))) g.add(m);
    for (const [q, z] of [[1, s.L / 2 + .06], [-1, -s.L / 2 - .075]]) { const m = new T.Mesh(new T.PlaneGeometry(.95, .2), new T.MeshLambertMaterial({ transparent: true, map: yoz(512, 108, (x, w, h) => { x.fillStyle = '#d4141c'; x.font = '900 84px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('103', w / 2 + 50, 58); xoch(x, 130, 54, 44); }) })); m.position.set(0, q > 0 ? .86 : 1.0, z); m.rotation.y = q > 0 ? 0 : Math.PI; g.add(m); }
    g.traverse(o => o.layers.set(1)); g.visible = false; scene.add(g);
    // YPX postlari: to'rt hudud markazlari yonidagi katta ko'chalar
    for (const m of MINTAQA) for (const [x, z] of m.nuq || [[m.x + 60, m.z]]) { const q = Net.proj(x, z, 700, e => e.c < 3 && e.len > 70 && !e.ow); if (!q || this.post.some(p => Math.hypot(p.x - x, p.z - z) < 500)) continue; const e = q.e, d = this.post.length % 2 ? 1 : -1, s = clamp(q.s, e.t0 + 22, e.len - e.t1 - 22), o = Net.pos(e, d, d > 0 ? s : e.len - s, e.w / 2 - 1.05); this.post.push({ e, d, s: d > 0 ? s : e.len - s, x: o[0], z: o[1], h: o[2], t: 6 }); } City.parked = City.parked.filter(p => !this.post.some(o => Math.hypot(p.x - o.x, p.z - o.z) < 12));
  },
  get band() { return !!this.olib || this.qul; }, qul: false, // qul: suhbat paytida o'yinchi joyida turadi
  // nishonga olib keladigan yo'l: 90-170 m naridan, ko'zdan chetroqdan
  kelish(m, x, z, R = [85, 175]) {
    const t = this.H.spotAt(x, z); let b = null; const E = [...Net.near(x, z, R[1])].filter(e => e.len > 20 && e.c < 4); for (let k = 0; k < 16 && E.length; k++) { const e = E[Math.floor(Math.random() * E.length)], s = lerp(4, e.len - 4, Math.random()), p = Net.at(e, s), D = Math.hypot(p[0] - x, p[1] - z); if (D < R[0] || D > R[1]) continue; const q = Net.at(e, Math.min(e.len, s + 3)), h = Math.atan2(q[0] - p[0], q[1] - p[1]); let w = Net.route({ x: p[0], z: p[1], h }, t), l = 0; for (let i = 1; i < w.length; i++) l += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); l += Cull.see(p[0], p[1], 170) ? 120 : 0; if (!b || l < b.l) b = { l, w, p }; if (b.l < 190 && k > 5) break; }
    if (!b) return false; const w = b.w; m.yol(w); const a = m.at(3); m.x = b.p[0]; m.z = b.p[1]; m.h = Math.atan2(a[0] - b.p[0], a[1] - b.p[1]); m.sp = 9; m.of = m.to = .5; m.blk = m.ot = 0; m.ez[0] = m.ez[1] = 0; m.oxir = Math.max(1, m.uz - m.L - 5); return true;
  },
  mos(m, on) { const L = Traffic.xiz, i = L.indexOf(m); if (on && i < 0) L.push(m); if (!on && i >= 0) { L.splice(i, 1); m.x = m.z = 9999; } },
  tozala() { Savol.yop(); this.tez = this.ypx = this.olib = null; this.qul = false; this.tk++; for (const p of [this.A1, this.A2, this.P1, this.P2]) p.ket(); for (const m of [this.mt, this.my, this.mp]) { m.sir = false; this.mos(m, false); } this.postOn = null; this.bel.visible = false; document.getElementById('parda').classList.remove('on'); },

  // ---- Hodisalar ----
  // kuchli urilish: tez yordam; o'rtacha urilishda boshqa mashinaga tegilgan bo'lsa YPX keladi
  zarba(imp, c) { if (imp >= 13) this.tezChaqir(); else if (imp >= 8 && c && !this.ypx && !this.tez && this.ypxT <= 0) this.ypxKel(); },
  // qoida buzildi; true qaytsa jarimani inspektor yozadi
  buzdi(key, txt, cam) {
    const H = this.H; if (this.ypx) { if (this.ypx.st !== 'quv' || cam) return false; if (!this.ypx.L.some(q => q[0] === key) && this.ypx.L.length < 4) this.ypx.L.push([key, txt]); return true; }
    if (cam || H.foot() || this.tez || this.ypxT > 0) return false; const P = H.P, D = this.postOn ? Math.hypot(this.mp.x - P.x, this.mp.z - P.z) : 1e9, d = Traffic.cars.find(c => c.t === 'dan' && Math.hypot(c.x - P.x, c.z - P.z) < 80); if (D > 120 && !d && Math.random() > .4) return false; return this.quvla([[key, txt]], D < 120, d);
  },
  quvla(L, post, d) {
    const P = this.H.P, m = this.my, I = this.iz; if (I.length < 12) return false; let k = Math.max(0, I.length - 50); // 75 m orqadan
    if (post || d) { const o = post ? this.mp : d; let bd = 1e9, b = -1; I.forEach((q, i) => { const r = Math.hypot(q[0] - o.x, q[1] - o.z); if (r < bd) { bd = r; b = i; } }); if (bd < 14) { k = b; m.yol([[o.x, o.z], ...I.slice(Math.min(b + 3, I.length - 2))]); m.x = o.x; m.z = o.z; m.h = o.h; m.of = m.to = 0; } else { post = d = null; } }
    if (!post && !d) { if (Cull.see(...I[k], 200)) k = Math.max(0, k - 20); m.yol(I.slice(k)); const a = m.at(3); m.x = I[k][0]; m.z = I[k][1]; m.h = Math.atan2(a[0] - m.x, a[1] - m.z); m.of = m.to = 0; }
    if (post) { this.mos(this.mp, false); this.P2.ket(); this.postOn = null; this.postT = 45; } if (d) { d.x = d.z = 9999; d.e = null; } m.sp = Math.min(14, P.sp); m.blk = m.ot = 0; m.ez[0] = m.ez[1] = 0; m.sir = true; this.mos(m, true); this.ypx = { st: 'quv', m, L, T: 0, uz: 0, ay: 0, tek: 0 }; this.H.toast('YPX: o‘ng tomonga to‘xtang!', 2.4); this.ayt('ypx1', 1); return true;
  },
  ayt(id, v) { Ovoz.say(id, true); if (v && this.ypx) this.ypx.ay = 7; },
  tezChaqir() { if (this.tez || this.tezT > 0 || this.H.poyga() || !this.H.oyin()) return false; const A = this.H.A(); if (this.ypx) { if (this.ypx.st === 'quv' && Rules.on) for (const q of this.ypx.L) this.H.phone().yoz(q[0], q[1]); this.ypxTugat(); } if (!this.kelish(this.mt, A.x, A.z)) return false; const m = this.mt; m.sir = true; m.vmax = 17; this.mos(m, true); this.tez = { st: 'kel', m, T: 0 }; setTimeout(() => this.tez && this.H.toast('Tez yordam yo‘lda: 103', 2.6), 1200); return true; },
  ypxKel() { const A = this.H.A(); if (this.H.poyga() || !this.H.oyin() || !this.kelish(this.my, A.x, A.z)) return; const m = this.my; m.sir = true; m.vmax = 16; this.mos(m, true); this.ypx = { st: 'kel', m, L: [], T: 0 }; },
  ypxTugat() { const y = this.ypx; if (!y) return; this.tk++; if (this.qul) { Savol.yop(); this.qul = false; } this.P1.ket(); y.m.sir = false; this.ypx = null; this.ypxT = 40; this.mos(y.m, false); },
  ketar(m) { const q = Net.proj(m.x, m.z), t = this.H.spotAt(m.x + Math.sin(m.h) * 260, m.z + Math.cos(m.h) * 260); m.yol(Net.route({ x: m.x, z: m.z, h: m.h }, t)); m.vmax = 12; m.sir = false; m.to = Math.min(2, q ? q.e.lan[0] : 1); m.blk = m.ot = 0; },

  // ---- Suhbatlar ----
  // gap: matn va javoblar { kalit: yozuv }. Tanlangan javob kaliti qaytadi; suhbat uzilsa, bo'sh satr
  gap(kim, c, ok) { return async (id, t, j) => { const K = Object.keys(j); Ovoz.say(id, true); const r = await Savol.ber(kim, t, Object.values(j), c); return ok() && r >= 0 ? K[r] : ''; }; },
  async tezSuhbat() {
    const H = this.H, k = ++this.tk, S = this.gap('Shifokor', 'tez', () => this.tk === k && this.tez), SH = 'Baribir shifoxonaga boray'; this.qul = true;
    const tugat = (shif, t) => { this.qul = false; this.tez.st = shif ? 'min' : 'qayt'; this.tez.T = 0; if (t) H.toast(t, 2.2); };
    const rad = async () => { if (await S('t_tilxat', 'Mayli, majburlay olmayman. Yomon bo‘lsangiz, 103 ga qo‘ng‘iroq qiling.', { ha: 'Xo‘p, rahmat' })) tugat(false, 'Yordamni rad etdingiz'); };
    const taklif = async (id, t) => { let r = await S(id, t, { ha: 'Mayli, ketdik', yoq: 'Bormayman' }); if (r === 'yoq') r = await S('t_xavf', 'Bu xavfli, yomonlashib qolishingiz mumkin. Rostdan ham bormaysizmi?', { ha: 'Mayli, ketdik', yoq: 'Ha, bormayman' }); if (r === 'ha') tugat(true); else if (r) await rad(); };
    const yordam = async (id, t) => { const r = await S(id, t, { ha: 'Rahmat, doktor', shif: SH }); if (r) tugat(r === 'shif', r === 'ha' ? 'Ehtiyot bo‘ling!' : ''); };
    let r = await S('tez1', 'Assalomu alaykum! Yaxshimisiz? Tuzukmisiz?', { ha: 'Ha, tuzukman', yoq: 'Yo‘q, yomonman', esl: 'Hech narsa eslolmayman', ket: 'Kerak emas, keting' }); if (!r) return;
    if (r === 'ket') { r = await S('t_kerak', 'Bir daqiqa, avariya kuchli edi. Tekshirib qo‘yay, maylimi?', { ha: 'Mayli, qarang', yoq: 'Yo‘q, ketavering' }); if (!r) return; if (r === 'yoq') return rad(); }
    const yomon = r === 'yoq';
    if (r !== 'esl') {
      r = await S('tez2', 'Boshingiz aylanmayaptimi? Qayeringiz og‘riyapti?', { yoq: 'Hech qayerim og‘rimayapti', qol: 'Qo‘lim og‘riyapti', bosh: 'Boshim aylanyapti' }); if (!r) return;
      if (r === 'yoq' && !yomon) return yordam('t_sog', 'Hammasi joyida ekan. Shifoxonaga borish shart emas.');
      if (r === 'qol') { r = await S('t_qol', 'Qo‘lingizni qimirlatib ko‘ring. Qimirlayaptimi?', { ha: 'Ha, qimirlayapti', yoq: 'Yo‘q, qattiq og‘riyapti' }); if (!r) return; return r === 'ha' ? yordam('t_bog', 'Suyak butun ekan. Qo‘lingizni bog‘lab qo‘ydim.') : taklif('t_sin', 'Qo‘lingiz singan bo‘lishi mumkin. Shifoxonaga boramiz.'); }
    }
    const K = Soat.KUN, b = Soat.hoz().getUTCDay(), L = [b, (b + 2) % 7, (b + 5) % 7].sort((x, y) => (x * 5 + b) % 7 - (y * 5 + b) % 7); r = await S('tez3', 'Bugun haftaning qaysi kuni? Eslaysizmi?', Object.fromEntries([...L.map(i => ['k' + i, K[i]]), ['bil', 'Bilmayman']])); if (!r) return;
    if (r !== 'k' + b) return r === 'bil' ? taklif('tez4', `Bugun ${K[b].toLowerCase()}. Xavotir olmang, hozir shifoxonaga olib boramiz.`) : taklif('t_adash', `Yo‘q, adashdingiz, bugun ${K[b].toLowerCase()}. Boshingiz qattiq urilgan, shifoxonaga boramiz.`);
    return yomon ? taklif('tez4', 'To‘g‘ri, xotirangiz joyida. Lekin ahvolingiz yaxshi emas, shifoxonaga olib boramiz.') : yordam('t_togri', 'To‘g‘ri, xotirangiz joyida. Dori berdim, biroz dam oling.');
  },
  async ypxSuhbat(y) {
    const H = this.H, F = H.phone(), k = ++this.tk, ok = () => this.tk === k && this.ypx === y, S = this.gap('YPX inspektori', 'ypx', ok), som = v => H.som(v) + ' so‘m', jami = L => L.reduce((a, f) => a + F.narx(f), 0), HA = { ha: 'Tushunarli' }; this.qul = true; let r, yangi = [];
    const yoz = (key, txt) => y.L.push([key, txt]), sabab = () => y.L.map(q => q[1]).join('. ');
    const xayr = (t, ov) => { if (ov) Ovoz.say('ypx4', true); H.toast(t, 2.4); this.qul = false; y.st = 'qayt'; y.T = 0; };
    // mashina jarima maydoniga: bayonnoma yoziladi, o'yinchi mashinasini YPX maskanidan oladi. Pul o'zi yechilmaydi
    const maydon = async () => { if (Rules.on) { if (!yangi.length) for (const q of y.L) F.yoz(q[0], q[1]); F.yoz('maydon', 'Evakuator va jarima maydoni'); Vazifa.nol('tj'); } H.parda('Mashinangiz jarima maydoniga olib ketildi', 1); await new Promise(q => setTimeout(q, 2400)); if (!ok()) return; const A = H.A(), D = p => { const d = Math.hypot(p.x - A.x, p.z - A.z); return d < 150 ? 1e6 + d : d; }, p = this.post.reduce((a, b) => D(b) < D(a) ? b : a, this.post[0]), s = H.spotAt(p ? p.x : A.x, p ? p.z : A.z); s.name = 'YPX maskani'; H.maydon(s); this.ypxT = 60; this.tekT = 200; H.toast(Rules.on ? 'Mashinangizni oldingiz. Jarimalar telefoningizda' : 'Mashinangizni oldingiz', 3); };
    // pul masalasi: natija 'toladi', 'keyin', 'pulyoq', 'kech', 'maydon'; suhbat uzilsa bo'sh
    const hisob = async (L, r, kech) => {
      for (; ;) {
        if (r === 'kech') { if (kech && !this.ogoh && jami(L) <= 5000) { this.ogoh = 1; L.forEach(f => F.bekor(f)); return await S('y_kech', 'Mayli, bu safar ogohlantiraman. Ikkinchi marta jarima yozaman.', { ha: 'Rahmat, serjant' }) && 'kech'; } r = await S('y_qoida', `Kechirasiz, qoida hamma uchun bir xil. To‘lov: ${som(jami(L))}.`, { tola: 'Mayli, to‘layman', pul: 'Pulim yo‘q', yoq: 'To‘lamayman' }); }
        if (r === 'pul') { const m = H.money(); if (m < jami(L)) return await S('y_pulyoq', `Mayli, tushundim${m ? ', hamyonda atigi ' + som(m) + ' bor ekan' : ''}. Pul topganda telefondan to‘laysiz.`, { ha: 'Xo‘p, rahmat' }) && 'pulyoq'; r = await S('y_aldama', `Aldamang, hamyoningizda ${som(m)} bor ekan. To‘laysizmi?`, { tola: 'Uzr, to‘layman', keyin: 'Keyin to‘layman', yoq: 'To‘lamayman' }); }
        if (r === 'yoq') r = await S('y_nega', 'Nega to‘lamaysiz? Jarima baribir bo‘yningizda qoladi.', { tola: 'Mayli, to‘layman', keyin: 'Keyin to‘layman', hech: 'Umuman to‘lamayman' });
        if (r === 'hech') { r = await S('y_maydon', 'Unda mashinani jarima maydoniga olib boramiz.', { tola: 'To‘xtang, to‘layman', ha: 'Olib boravering' }); if (r === 'ha') return 'maydon'; }
        if (r === 'keyin') return await S('y_keyin', 'Yaxshi, keyin to‘laysiz. Lekin cho‘zmang, chegirma tugab qoladi.', { ha: 'Xo‘p bo‘ladi' }) && 'keyin';
        if (r === 'tola') { let n = 0, s = 0; for (const f of L) { const v = F.narx(f); if (H.money() < v || !F.tola(f)) continue; n++; s += v; } if (n) H.cash(); if (n === L.length) return await S('y_toladi', `Rahmat, ${som(s)} qabul qilindi. Endi qoidaga rioya qiling.`, { ha: 'Xo‘p bo‘ladi' }) && 'toladi'; return await S('y_yetmadi', `Pulingiz yetmadi${n ? `: ${som(s)} to‘landi` : ''}. Qolgan ${som(jami(L.filter(f => !f.paid)))}ni keyin telefondan to‘laysiz.`, { ha: 'Xo‘p, rahmat' }) && 'pulyoq'; }
        if (!r) return '';
      }
    };
    if (y.av) {
      r = await S('ypx5', 'Nima bo‘ldi, aka? Hech kimga zarar yetmadimi?', { sog: 'Yo‘q, hamma sog‘', ayb: 'Ayb menda, uzr', yoq: 'Men aybdor emasman', tez: 'Tez yordam kerak' }); if (!r) return; if (r === 'tez') { this.qul = false; this.ypxTugat(); this.tezT = 0; return void this.tezChaqir(); } yoz('avar', 'Oraliq masofani saqlamay, avariya qildingiz');
      if (r === 'ayb' && !await S('y_ayb', 'Tan olganingiz yaxshi. Lekin bayonnoma yozishim kerak.', HA)) return; if (r === 'yoq' && !await S('y_kam', 'Kamerani ko‘rdik, oraliq masofani siz saqlamagansiz.', HA)) return;
    } else {
      r = await S('ypx2', 'Assalomu alaykum! Yo‘l-patrul xizmati, serjant Karimov. Hujjatlaringizni ko‘rsating.', { mana: 'Mana, marhamat', nima: 'Nima bo‘ldi, serjant?', uyda: 'Hujjatlarim uyda', yoq: 'Ko‘rsatmayman' });
      if (r === 'nima') r = y.L.length ? await S('y_sabab', `${sabab()}. Shuning uchun to‘xtatdim. Hujjatlaringizni bering.`, { mana: 'Mana, marhamat', uyda: 'Hujjatlarim uyda', yoq: 'Ko‘rsatmayman' }) : await S('y_tek', 'Oddiy tekshiruv. Hujjatlaringizni ko‘rsating.', { mana: 'Mana, marhamat', uyda: 'Hujjatlarim uyda', yoq: 'Ko‘rsatmayman' });
      if (r === 'yoq') r = await S('y_ogoh', 'Bu qonun talabi. Oxirgi marta so‘rayapman, hujjatlaringizni bering.', { mana: 'Mayli, mana', uyda: 'Hujjatlarim uyda', yoq: 'Baribir bermayman' });
      if (r === 'yoq') { r = await S('y_maydon', 'Unda mashinani jarima maydoniga olib boramiz.', { mana: 'To‘xtang, mana hujjat', ha: 'Olib boravering' }); if (r === 'ha') { yoz('qoch', 'YPX talabiga bo‘ysunmadingiz'); return maydon(); } }
      if (!r) return; if (r === 'uyda') { if (Rules.on) { yoz('hujjat', 'Hujjatsiz haydadingiz'); if (!await S('y_uyda', 'Hujjatsiz haydash mumkin emas. Buni ham bayonnomaga yozaman.', HA)) return; } else if (!await S('y_kech', 'Mayli, bu safar ogohlantiraman. Ikkinchi marta jarima yozaman.', HA)) return; }
      if (!H.nomer() && Rules.on) yoz('nomer', 'Mashinada davlat raqami yo‘q');
    }
    let N = ''; if (Rules.on && y.L.length) { yangi = y.L.map(q => F.yoz(q[0], q[1])); const s = yangi.reduce((a, f) => a + f.sum, 0); r = await S('ypx3', `${sabab()}. Bayonnoma yozdim, jarima ${som(s)}. Hozir to‘lasangiz, yarmi: ${som(jami(yangi))}.`, { tola: 'Hozir to‘layman', pul: 'Pulim yo‘q', yoq: 'To‘lamayman', kech: 'Kechiring, serjant' }); N = r && await hisob(yangi, r, 1); if (!N) return; if (N === 'maydon') return maydon(); if (N !== 'kech') Vazifa.nol('tj'); }
    // eski jarimalar: puli yo'q yoki keyin to'layman degan odamdan qayta so'ralmaydi
    const eski = F.due().filter(f => !yangi.includes(f)); if (eski.length && N !== 'pulyoq' && N !== 'keyin') { r = await S('y_qarz', `Sizda ${eski.length} ta to‘lanmagan ${N ? 'eski ' : ''}jarima bor, jami ${som(jami(eski))}. Hozir to‘laysizmi?`, { tola: 'Hozir to‘layman', keyin: 'Keyin to‘layman', pul: 'Pulim yo‘q', yoq: 'To‘lamayman' }); N = r && await hisob(eski, r); if (!N) return; if (N === 'maydon') return maydon(); } else if (!N && !await S('y_joyida', 'Hujjatlaringiz joyida, rahmat.', { ha: 'Rahmat, serjant' })) return;
    const q = F.due(); if (q.length) xayr(`To‘lanmagan jarima: ${som(jami(q))}. Telefondan to‘lang`); else xayr('Oq yo‘l! Ehtiyot bo‘lib haydang', 1);
  },

  // ---- Har kadr ----
  step(dt, time) {
    const H = this.H, P = H.P, A = H.A(), y = (x, z) => H.yer(x, z), L = Traffic.xiz; if (H.poyga()) { if (L.length || this.tez || this.ypx) this.tozala(); return; }
    if (this.tezT > 0) this.tezT -= dt; if (this.ypxT > 0) this.ypxT -= dt; if (this.tekT > 0) this.tekT -= dt;
    // o'yinchi mashinasining izi: YPX shu bo'ylab quvadi
    if (!H.foot()) { const I = this.iz, a = I[I.length - 1]; if (!a || Math.hypot(a[0] - P.x, a[1] - P.z) > 40) { I.length = 0; I.push([P.x, P.z]); } else if (Math.hypot(a[0] - P.x, a[1] - P.z) > 1.5) { I.push([P.x, P.z]); if (I.length > 220) I.shift(); if (this.ypx && this.ypx.st === 'quv') this.ypx.m.qosh(P.x, P.z); } }
    const ob = Traffic.cars.concat(H.toq(), L); for (const m of L) if (m !== this.mp) m.step(dt, m === this.my && this.ypx && this.ypx.st === 'quv' ? Traffic.cars : ob);
    // sirena yoqilgan mashinaga yo'l berish
    for (const m of L) if (m.sir && m.sp > 2) for (const c of Traffic.cars) { if (!c.e || c.mode || c.wreck > 0 || c.ovt) continue; const dx = c.x - m.x, dz = c.z - m.z, d = Math.hypot(dx, dz); if (d < 48 && dx * Math.sin(m.h) + dz * Math.cos(m.h) > -6) { const t = c.e.w / 2 - DIM[c.t][1] - .2; if (t > c.of - .2) { c.rem = Math.max(c.rem, 2); c.ot = Math.max(c.ot, t); } } }
    this.tezStep(dt, A, y); this.ypxStep(dt, A, P); this.postStep(dt, A, time); for (const p of [this.A1, this.A2, this.P1, this.P2]) p.chiz(dt, y);
    { const m = this.mt, b = this.bel; b.visible = L.includes(m) && m.x < 9000; if (b.visible) { b.position.set(m.x, 0, m.z); b.rotation.set(m.pc, m.h, 0, 'YXZ'); } }
    // sirena ovozi, masofaga qarab
    this.sirT -= dt; if (this.sirT <= 0) { this.sirT = .46; let d = 1e9, tz = 0; for (const m of L) if (m.sir) { const q = Math.hypot(m.x - A.x, m.z - A.z); if (q < d) { d = q; tz = m === this.mt; } } if (d < 190 && H.oyin()) { this.sirN ^= 1; const v = Math.min(.1, 1.1 / (d + 6)); H.tone(this.sirN ? (tz ? 940 : 760) : (tz ? 700 : 540), .44, v, 'triangle'); } }
  },
  tezStep(dt, A, y) {
    const t = this.tez, H = this.H; if (!t) return; const m = t.m, P = H.P, foot = H.foot(), c = foot ? null : { x: P.x, z: P.z, h: P.h, W: H.olch()[1], L: H.olch()[0] }; t.T += dt;
    // shifokor turadigan joy: haydovchi eshigi yoki odamning oldi
    const joy = q => foot ? [A.x + Math.sin(A.h + q * .5) * 1.15, A.z + Math.cos(A.h + q * .5) * 1.15] : H.eshik(q > 0 ? 1 : 1, q > 0 ? 0 : 1.1);
    if (t.st === 'kel') { const D = Math.hypot(m.x - A.x, m.z - A.z); if (D < 10.5 && m.oxir > m.s + 1) m.oxir = Math.min(m.oxir, m.s + Math.max(0, D - 8.5) + m.sp * m.sp / 16); if (t.T > 3 && D > 30 && (t.qt = (t.qt || 0) + dt) > 6 && m.oxir - m.s < 3) { t.qt = 0; if (D > 260 || (t.n = (t.n || 0) + 1) > 2) return this.tezKet(); this.davom(m, A); }
      if (t.T > 45) { if (!this.kelish(m, A.x, A.z, [30, 70])) return this.tezKet(); t.T = 5; if ((t.q2 = (t.q2 || 0) + 1) > 2) return this.tezKet(); } if (m.sp < .3 && D < 24 && t.T > 1) { t.st = 'chiq'; t.T = 0; m.sir = false; for (const [p, u] of [[this.A1, 1], [this.A2, -1]]) { const a = m.yon(u * (m.W + .5), .4); p.qoy(a[0], a[1], m.h); } H.shovqin(); } }
    else if (t.st === 'chiq' || t.st === 'savol') { const a = joy(1), b = joy(-1), k = this.A2.bor(a[0], a[1], dt, 4.6, c), l = this.A1.bor(b[0], b[1], dt, 4.4, c), qx = foot ? A.x : P.x + Math.sin(P.h) * .2, qz = foot ? A.z : P.z + Math.cos(P.h) * .2; if (k) this.A2.qara(qx, qz, dt); if (l) this.A1.qara(qx, qz, dt); if (t.st === 'chiq') { if (k && A.sp < 1 && !H.yiq()) { t.st = 'savol'; this.tezSuhbat(); } else if (t.T > 40 || Math.hypot(m.x - A.x, m.z - A.z) > 60) { t.st = 'qayt'; t.T = 0; H.toast('Tez yordam qaytib ketdi', 2); } } }
    else if (t.st === 'qayt') { const a = m.yon(m.W + .5, .4), b = m.yon(-m.W - .5, .4), k = this.A1.bor(a[0], a[1], dt, 1.7, c), l = this.A2.bor(b[0], b[1], dt, 1.7, c); if (k) this.A1.ket(); if (l) this.A2.ket(); if (k && l || t.T > 14) { this.A1.ket(); this.A2.ket(); this.ketar(m); t.st = 'ketdi'; t.T = 0; } }
    else if (t.st === 'ketdi') { if (Math.hypot(m.x - A.x, m.z - A.z) > 150 || t.T > 25) this.tezKet(); }
    else if (t.st === 'min') { if (!t.par) { t.par = 1; H.parda('', 1); } if (t.T > .7) { const s = H.kasal(m); this.A1.ket(); this.A2.ket(); this.olib = m; H.olibKet(true); m.yol(Net.route({ x: m.x, z: m.z, h: m.h }, s)); m.sir = true; m.vmax = 17; m.to = .4; t.shif = s; t.st = 'yol'; t.T = 0; H.parda('', 0); } }
    else if (t.st === 'yol') { if (t.T > 7 || m.oxir - m.s < 12) { t.st = 'yet'; t.T = 0; H.parda(t.shif.name + '\nShifokorlar sizni ko‘ryapti…', 1); m.sir = false; } }
    else if (t.st === 'yet') { if (t.T > 2.6) { this.olib = null; H.olibKet(false, t.shif); this.tezKet(); this.tezT = 60; H.parda('', 0); Ovoz.say('tez5', true); H.toast('Tuzalib ketdingiz! Mashinangiz shu yerda', 3); } }
  },
  davom(m, A) { const t = this.H.spotAt(A.x, A.z), a = [m.x, m.z]; m.yol(Net.route({ x: a[0], z: a[1], h: m.h }, t)); m.oxir = Math.max(1, m.uz - m.L - 5); },
  tezKet() { this.tez = null; this.tezT = Math.max(this.tezT, 45); this.mt.sir = false; this.mos(this.mt, false); this.A1.ket(); this.A2.ket(); },
  ypxStep(dt, A, P) {
    const y = this.ypx, H = this.H; if (!y) return; const m = y.m, foot = H.foot(), D = Math.hypot(m.x - A.x, m.z - A.z), o = H.olch(), c = foot ? null : { x: P.x, z: P.z, h: P.h, W: o[1], L: o[0] }; y.T += dt;
    if (y.st === 'quv') { y.ay -= dt; m.vmax = Math.min(46, Math.max(11, P.sp + (D > 30 ? 9 : D > 16 ? 3 : 0))); const orq = m.uz - m.s + Math.hypot(m.pts[m.pts.length - 1][0] - P.x, m.pts[m.pts.length - 1][1] - P.z); m.oxir = Math.max(m.s, m.uz - (o[0] + m.L + 2.6) + Math.min(1.5, orq)); if (y.ay <= 0 && P.sp > 3) { y.ay = 8; if (D < 60) { H.toast('YPX: o‘ng tomonga to‘xtang!', 2); Ovoz.say('ypx1', true); } }
      y.uz = D > 170 ? y.uz + dt : 0; if (y.uz > 3 || y.T > 80) { if (Rules.on) { for (const q of y.L) H.phone().yoz(q[0], q[1]); H.phone().fine('qoch', 'YPX talabiga bo‘ysunmay ketdingiz'); } this.ypxTugat(); return; } if (A.sp < .9 && m.sp < .6 && D < 19) this.chiq(y); }
    else if (y.st === 'kel') { if (D < 11 && m.oxir > m.s + 1) m.oxir = Math.min(m.oxir, m.s + Math.max(0, D - 9) + m.sp * m.sp / 16); if (m.sp < .3 && D < 26 && y.T > 1) { if (A.sp < 1) { y.av = 1; this.chiq(y); } } if (y.T > 40 || D > 260) return this.ypxTugat(); if (m.sp < .3 && y.T > 8 && D > 26) { if (y.qd) return this.ypxTugat(); y.qd = 1; this.davom(m, A); } }
    else if (y.st === 'chiq') { const a = foot ? [A.x + Math.sin(A.h) * 1.2, A.z + Math.cos(A.h) * 1.2] : H.eshik(1, 0), k = this.P1.bor(a[0], a[1], dt, y.av ? 2.4 : 1.8, c); if (k) this.P1.qara(foot ? A.x : P.x, foot ? A.z : P.z, dt); if (D > 32 || A.sp > 4) { this.P1.ket(); if (y.av || y.tek2) return this.ypxTugat(); y.L.push(['qoch', 'YPX talabiga bo‘ysunmay ketdingiz']); y.tek2 = 1; m.yol([[m.x, m.z], ...this.iz.slice(-Math.min(this.iz.length, Math.max(3, Math.round(D / 1.5))))]); m.sir = true; y.st = 'quv'; y.T = 0; y.uz = 0; y.ay = 0; return; } if (k && A.sp < .6 && !H.yiq()) { y.st = 'savol'; this.ypxSuhbat(y); } if (y.T > 30) this.ypxTugat(); }
    else if (y.st === 'savol') this.P1.qara(foot ? A.x : P.x, foot ? A.z : P.z, dt);
    else if (y.st === 'qayt') { const a = m.yon(-m.W - .45, .35); if (this.P1.bor(a[0], a[1], dt, 1.7, c) || y.T > 14) { this.P1.ket(); this.ketar(m); y.st = 'ketdi'; y.T = 0; } }
    else if (y.st === 'ketdi') { if (D > 150 || y.T > 25) this.ypxTugat(); }
  },
  chiq(y) { const a = y.m.yon(-y.m.W - .45, .35); y.st = 'chiq'; y.T = 0; this.P1.qoy(a[0], a[1], y.m.h); this.H.shovqin(); },
  // post: chetda turgan YPX mashinasi, inspektor ba'zi mashinalarni to'xtatib tekshiradi
  postStep(dt, A) {
    const H = this.H, m = this.mp, k = this.P2; if (this.postT > 0) this.postT -= dt; let p = this.postOn; if (p && Math.hypot(p.x - A.x, p.z - A.z) > 190) { this.mos(m, false); k.ket(); p = this.postOn = null; } if (!p && !(this.postT > 0)) { p = this.post.find(q => Math.hypot(q.x - A.x, q.z - A.z) < 165) || null; if (p) { if (Math.hypot(p.x - A.x, p.z - A.z) < 12) return; this.postOn = p; m.joyla(p.x, p.z, p.h); m.ez[0] = m.ez[1] = 0; this.mos(m, true); const a = m.yon(1.7, 5.2); k.qoy(a[0], a[1], p.h + 2.6); p.car = null; p.t = 5; } } if (!p) return;
    const a = m.yon(1.7, 5.2), c = p.car; p.t -= dt; if (!c) { if (k.bor(a[0], a[1], dt, 1.6)) k.h += angDiff(p.h + Math.PI - .5, k.h) * Math.min(1, dt * 4); if (p.t <= 0) { p.t = 1; const q = Traffic.cars.find(c => c.e === p.e && c.d === p.d && !c.mode && c.t !== 'dan' && c.t !== 'bus' && c.v > 2 && !(c.rem > 0) && !(c.wreck > 0) && p.s - (c.t0 + c.s) > 14 && p.s - (c.t0 + c.s) < 46); if (q) { p.car = q; p.T = 0; q.rem = 30; q.ot = q.e.w / 2 - DIM[q.t][1] - .25; } } }
    else { p.T += dt; const d = Math.hypot(c.x - m.x, c.z - m.z), h = c.h, x = c.x + Math.cos(h) * (DIM[c.t][1] + .5) + Math.sin(h) * .2, z = c.z - Math.sin(h) * (DIM[c.t][1] + .5) + Math.cos(h) * .2; if (c.v > .5 && p.T < 12) { k.qara(c.x, c.z, dt); } else if (!p.kd) { if (k.bor(x, z, dt, 1.7, { x: c.x, z: c.z, h, W: DIM[c.t][1], L: DIM[c.t][0] })) { k.qara(c.x, c.z, dt); p.kd = 1; p.T2 = 6; } } else { k.qara(c.x, c.z, dt); if ((p.T2 -= dt) <= 0) p.T = 99; } if (p.T > 34 || d > 70 || c.wreck > 0) { if (c.rem > .5) c.rem = .5; p.car = null; p.kd = 0; p.t = 14 + Math.random() * 16; } }
    // o'tib ketayotgan o'yinchini ham ba'zan tekshirishga to'xtatadi
    const P = H.P; if (!H.foot() && !this.ypx && !this.tez && this.tekT <= 0 && this.ypxT <= 0 && P.sp > 4 && P.sp < 17) { const dx = P.x - m.x, dz = P.z - m.z; if (Math.hypot(dx, dz) < 16) { this.tekT = 200; if (Math.random() < .45 && !H.reysda()) this.quvla([], true); } }
  }
};
