// Gaz: har mashinaning baki, tugash, metan shoxobchalari va quyish
const Gaz = {
  UZ: 12000, HAJM: 12, NARX: 1500, KELTIR: 6000, // to'la bak metrda, m³, so'm/m³, yo'lga keltirib berish
  H: null, L: {}, bek: [], tk: 0, og: 0, band: false, sq: 0,
  init(H) {
    this.H = H; try { this.L = JSON.parse(H.store.get('gaz', '{}')) || {}; } catch { } this.op = new Xodim(Traffic.pn + 5, 4);
    for (const p of H.pois) if (p.kind === 'azs') this.bek.push({ p, x: p.x, z: p.z }); // shoxobcha binosi shaharning o'zida bor
  },
  nom(id) { return id === 'byd' ? 'Zaryad' : 'Gaz'; },
  get l() { const v = this.L[this.H.car().id]; return typeof v === 'number' && v >= 0 ? Math.min(1, v) : this.L[this.H.car().id] = .55 + Math.random() * .3; }, set l(v) { this.L[this.H.car().id] = clamp(v, 0, 1); },
  saqla() { const o = {}; for (const k in this.L) o[k] = +this.L[k].toFixed(4); this.H.store.set('gaz', JSON.stringify(o)); },
  // haydalganda kamayadi: tez va keskin haydash ko'proq yeydi
  yur(ds, sp, gaz) { if (this.H.poyga() || this.band) return; const a = this.l; if (a <= 0) return; const b = a - ds / this.UZ * (1 + clamp((sp - 20) / 30, 0, .6) + (gaz ? .15 : -.1)); this.l = Math.max(0, b); this.sq += ds; if (this.sq > 60) { this.sq = 0; this.saqla(); } const n = this.nom(this.H.car().id); if (a > .15 && b <= .15) { Ovoz.say('gaz1'); this.H.toast(n + ' tugayapti. Metanga boring', 2.6); this.ayt = 1; } else if (a > .05 && b <= .05) this.H.toast(n + ' juda oz qoldi!', 2.2); if (b <= 0) this.tugadi(); },
  get bosh() { return !this.H.poyga() && this.l <= 0; },
  eng(A = this.H.A()) { let b = null, bd = 1e9; for (const q of this.bek) { const d = Math.hypot(q.x - A.x, q.z - A.z); if (d < bd) { bd = d; b = q; } } return b; },
  async tugadi(tez) {
    const H = this.H, n = this.nom(H.car().id), k = ++this.tk; this.saqla(); if (!tez) { Ovoz.say('gaz2', true); H.toast(n + ' tugadi', 2); await new Promise(r => setTimeout(r, 1500)); } if (k !== this.tk || !this.bosh || H.foot() || Savol.ochiq) return; const nar = Math.min(H.money(), this.KELTIR);
    const r = await Savol.ber(n + ' tugadi', 'Mashina yurmaydi. Yetkazib beruvchi biroz ' + n.toLowerCase() + ' keltirib berishi mumkin, metangacha yetadi.', [nar ? `Keltirib bering, ${H.som(nar)} so‘m` : 'Keltirib bering', 'Hozir emas'], 'gaz'); if (r === 0) { H.pay(-nar); this.band = true; H.toast('Usta yo‘lda…', 2.4); setTimeout(() => { this.band = false; this.l = Math.max(this.l, .18); this.saqla(); H.cash(); H.toast(n + ' quyildi. Endi metanga boring', 2.6); }, 2600); }
  },
  // shoxobcha yonidami
  yaqin() { const H = this.H, P = H.P; if (H.foot() || P.sp > 1.2 || this.band) return null; for (const q of this.bek) if (Math.hypot(q.x - P.x, q.z - P.z) < 13 || Math.hypot(q.p.cx - P.x, q.p.cz - P.z) < 13) return q; return null; },
  async quy() {
    const H = this.H, q = this.yaqin(), n = this.nom(H.car().id); if (!q || Savol.ochiq) return; if (this.l > .97) return H.toast('Bak to‘la', 1.4); const m3 = (1 - this.l) * this.HAJM, tola = Math.ceil(m3 * this.NARX / 100) * 100, bor = H.money(), O = []; if (bor >= tola) O.push([tola, 1, `To‘la, ${H.som(tola)} so‘m`]); for (const v of [10000, 5000]) if (v < tola && bor >= v && O.length < 2) O.push([v, 0, H.som(v) + ' so‘mlik']); if (!O.length && bor > 0) O.push([Math.min(bor, tola), 0, `Bor pulimga, ${H.som(Math.min(bor, tola))} so‘m`]);
    if (!O.length) return H.toast('Hamyonda pul yo‘q. Taksi qilib ishlab oling', 2.4); Ovoz.say('gaz3', true); const r = await Savol.ber(q.p.name, `Assalomu alaykum! To‘ldirib beraymi? 1 m³ ${H.som(this.NARX)} so‘m, bakda ${Math.round(this.l * 100)}% bor.`, [...O.map(o => o[2]), 'Kerak emas'], 'gaz'); if (r < 0 || r >= O.length || this.yaqin() !== q) return;
    const [pul, hp] = O[r], a = this.l, b = hp ? 1 : Math.min(1, a + pul / this.NARX / this.HAJM); H.pay(-pul); this.band = true; this.qt = { a, b, t: 0, T: 2 + (b - a) * 3.5, q, n }; H.toast('Quyilyapti…', this.qt.T);
  },
  step(dt, A) {
    const H = this.H, t = this.qt; if (Savol.ochiq && Savol.c === 'gaz' && !this.bosh && (H.P.sp > 3 || H.foot())) Savol.yop(); if (t) { const e = Math.floor(t.t * 4); t.t += dt; if (Math.floor(t.t * 4) !== e) H.tone(150 + 60 * t.t / t.T, .2, .035, 'sawtooth'); this.l = lerp(t.a, t.b, clamp(t.t / t.T, 0, 1)); if (t.t >= t.T) { this.qt = null; this.band = false; this.saqla(); H.cash(); Ovoz.say('gaz4', true); H.toast(`${t.n} quyildi: ${Math.round(this.l * 100)}%`, 2.2); Vazifa.add('gaz'); } }
    // shoxobcha xodimi yo'l chetida mijoz kutadi
    if ((this.ck = (this.ck || 0) - dt) <= 0) { this.ck = .7; const on = this.bek.find(q => Math.hypot(q.x - A.x, q.z - A.z) < 90) || null; if (on !== this.opQ) { this.opQ = on; if (on) { const h = this.opH = Math.atan2(on.x - on.p.px, on.z - on.p.pz); this.op.qoy(on.p.px, on.p.pz, h); } else this.op.ket(); } }
    if (this.opQ) { const P = H.P, o = this.op, yq = !H.foot() && Math.hypot(P.x - o.x, P.z - o.z) < 9; if (yq) o.qara(P.x, P.z, dt); else o.h += angDiff(this.opH, o.h) * Math.min(1, dt * 3); o.chiz(dt, H.yer); }
  }
};
