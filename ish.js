// Ishlar: taksidan boshqa hamma ish shu yerdan boshlanadi (pitak, to'y, militsiya, tez yordam, harbiy xizmat, avtobus, samolyot)
// Yangi joylar: nomi, x, z (detsimetr), turi
const YANGI = [['Katta bozor pitaki', -7720, -5060, 'pitak'], ['Kichkina bozor pitaki', 10300, 1500, 'pitak'], ['Stansiya pitaki', -13850, -10050, 'pitak'], ['Pakana pitaki', -90500, -47500, 'pitak'], ['Farg‘ona pitaki', -115500, -76200, 'pitak'], ['Muyon pitaki', -24980, -37720, 'pitak'], ['Bobur pitaki', -34300, -12500, 'pitak']];
const Ish = {
  H: null, on: null, R: [], J: [], K: [], sl: [], // on: bajarilayotgan ish, R: ishlar ro'yxati, J: joyga bog'liq tugmalar, K: band odam o'rinlari
  init(H, scene) { this.H = H; this.scene = scene; for (const r of this.R) if (r.init) r.init(H, scene); },
  // odam: k — Piyoda ro'yxatidagi bo'sh o'rin, id — ko'rinishi (bo'sh bo'lsa tasodifiy)
  kishi(id) { let k = Traffic.pn + 12; while (this.K.includes(k)) k++; this.K.push(k); return new Xodim(k, id === undefined ? Math.floor(Math.random() * 16) : id); },
  ozod(p) { p.ket(); this.K = this.K.filter(k => k !== p.k); },
  mumkin() { const H = this.H; if (H.poyga()) return 'Avval poygani tugating'; if (H.reysda()) return 'Avval yo‘lovchini yetkazing'; if (Xizmat.band || Xizmat.ypx) return 'Hozir bo‘lmaydi'; return ''; },
  boshla(k, a) {
    const r = this.R.find(q => q.k === k), x = this.mumkin() || this.on && !this.on.yengil && 'Avval «' + this.on.nom + '» ishini tugating' || r.talab && r.talab(a); if (x) { this.H.toast(x, 2.4); return false; }
    if (this.on) this.tugat(); this.H.taksisiz(); const o = r.boshla(a); if (!o || o === 'yol') return o === 'yol'; o.nom = o.nom || r.nom; o.k = k; this.on = o; return true;
  },
  tugat(t) { const o = this.on; if (!o) return; this.on = null; if (o.yop) o.yop(); this.H.nishYoq(); if (t) this.H.toast(t, 2.6); },
  haq(v, t) { const H = this.H; H.pay(v); H.cash(); H.toast((t ? t + ' ' : '') + '+' + H.som(v) + ' so‘m', 3); Vazifa.add('reys', 0); },
  step(dt, t) { for (const r of this.R) if (r.doim) r.doim(dt, t); if (this.on) this.on.step(dt, t); },
  get nish() { return this.on ? this.on.nish || null : null; },
  // odam mashinaga o'tiradi: o'ziga yaqin eshikdan; w orqa (-.7) yoki old (.1) o'rindiq. O'tirib bo'lsa true
  otir(o, w, dt, v = 2.2) { const H = this.H, a = H.eshik(1, w), b = H.eshik(-1, w), d = q => Math.hypot(q[0] - o.x, q[1] - o.z), e = d(a) < d(b) ? a : b; o.ot = (o.ot || 0) + dt; if (!o.bor(e[0], e[1], dt, v, this.tosiq()) && o.ot < 4 + 9 * (d(e) > 3)) return false; o.ot = 0; H.shovqin(); return true; },
  get tana() { const o = this.on; return !!(o && (o.yash || o.tana && Piyoda.V[o.tana])); }, get qul() { return !!(this.on && this.on.qul); },
  // xizmat mashinasi: ish tugagach, o'yinchining o'z mashinasi qaytadi
  xm: null, sir: false, sT: 0, sN: 0,
  xmash(id) { const H = this.H, old = H.car().id; this.xm = old; H.setCar(id); H.P.vx = H.P.vz = H.P.sp = 0; return () => { this.xm = null; this.sir = false; H.setCar(old); H.camCut(); }; },
  // formadagi o'yinchi: piyoda paytida qahramon o'rniga chiziladi
  forma(m, dt) { const H = this.H, W = H.W; if (H.foot() && this.tana) { Object.assign(m, { x: W.x, z: W.z, h: W.h, v: Math.abs(W.sp), on: true }); m.chiz(dt, () => W.y); } else Piyoda.hide(m.k); },
  // xizmatdagi sirena: ovoz, oldindagi mashinalar yo'l beradi, YPX to'xtatmaydi
  sirena(dt, tz) {
    const H = this.H, P = H.P; Xizmat.ypxT = Math.max(Xizmat.ypxT, 6); Xizmat.tekT = Math.max(Xizmat.tekT, 6); Rules.mute = true; if (!this.sir) return; if (!H.foot() && P.sp > 2) for (const c of Traffic.cars) { if (!c.e || c.mode || c.wreck > 0 || c.ovt) continue; const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz); if (d < 52 && dx * Math.sin(P.h) + dz * Math.cos(P.h) > -6) { const t = c.e.w / 2 - DIM[c.t][1] - .2; if (t > c.of - .2) { c.rem = Math.max(c.rem, 2); c.ot = Math.max(c.ot, t); } } }
    this.sT -= dt; if (this.sT <= 0 && H.oyin()) { this.sT = .46; this.sN ^= 1; H.tone(this.sN ? (tz ? 940 : 760) : (tz ? 700 : 540), .44, H.foot() ? .025 : .055, 'triangle'); }
  },
  // harakatdagi nishon: belgi har kadr yuradi, yo'l esa vaqti-vaqti bilan qayta chiziladi
  jonli(m, nom, dt) { const o = this.on; let n = o.nish; this.jT = (this.jT || 0) - dt; if (!n || !n.jonli || n.name !== nom || this.jT <= 0) { this.jT = 2.5; n = o.nish = this.H.spotAt(m.x, m.z); n.jonli = 1; n.name = nom; } n.x = m.x; n.z = m.z; },
  sirT: () => [Ish.sir ? 'Sirenani o‘chirish' : 'Sirenani yoqish', () => { Ish.sir = !Ish.sir; }, 1],
  // shahar ichidagi tasodifiy yo'l cheti: a dan r0..r1 masofada, ko'cha toifasi c dan kichik
  nuqta(a, r0, r1, c = 4) { const H = this.H; for (let k = 0; k < 80; k++) { const q = Math.random() * 6.283, r = lerp(r0, r1, Math.random()), s = H.spotAt(a.x + Math.cos(q) * r, a.z + Math.sin(q) * r), d = Math.hypot(s.x - a.x, s.z - a.z); if (d < r0 * .8 || d > r1 * 1.1 || s.pr.e.c >= c || s.pr.e.len < 30) continue; const p = this.qator(s, 0); if (H.bosh(p[0], p[1], .8)) return s; } return null; },
  unvon(L, n) { let u = L[0][1]; for (const q of L) if (n >= q[0]) u = q[1]; return u; },
  // joy tugmasi: yaqindagi joyga qarab (bank, ustaxona, pitak ...)
  amal() { const o = this.on && this.on.amal && this.on.amal(); if (o) return o; if (this.on && !this.on.yengil) return null; const H = this.H, A = H.A(); let b = null, bd = 1e9; for (const j of this.J) { const d = Math.hypot(j.x - A.x, j.z - A.z); if (d < j.r && d < bd && (!j.ok || j.ok())) { bd = d; b = j; } } return b && [b.nom, b.f]; },
  joy(x, z, r, nom, f, ok) { this.J.push({ x, z, r, nom, f, ok }); },
  // yo'l chetidagi qator: spot yonida k-odamning o'rni
  qator(s, k, o = 0) { const e = s.pr.e, a = Net.pos(e, 1, s.pr.s, 1), b = Net.pos(e, 1, s.pr.s, -1), q = Math.hypot(a[0] - s.px, a[1] - s.pz) < Math.hypot(b[0] - s.px, b[1] - s.pz) ? 1 : -1; const p = Net.pos(e, 1, clamp(s.pr.s + k, 1, e.len - 1), q * (e.w / 2 + 1.5 + o)); return [p[0], p[1], Math.atan2(s.x - s.px, s.z - s.pz)]; },
  tosiq() { const P = this.H.P, o = this.H.olch(); return { x: P.x, z: P.z, h: P.h, L: o[0], W: o[1] }; },
  tun(f) { return f * (1 + .25 * (this.H.tun() > .5)); }
};
ILOVA.push({
  k: 'ish', nom: 'Ishlar', c: '#00694b', f: '#fff', o: 1, ic: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16M12 12v2.500',
  view: u => (Ish.on ? `<div class="card"><b>${Ish.on.nom}</b><span>${esc((Ish.on.hud() || {}).matn || '')}</span></div>` + u.x('tugat', 'Ishni tugatish') : '<small>Ishni tanlang, pul to‘plang va o‘z biznesingizni oching.</small>') + Ish.R.filter(r => r.izoh && (!Ish.on || Ish.on.k !== r.k)).map(r => `<div class="card"><b>${r.nom}</b><span>${r.izoh}</span>${u.x('b:' + r.k, 'Boshlash')}</div>`).join(''),
  bos(v) { const [a, k] = v.split(':'); if (a === 'tugat') { Ish.tugat('Ish tugatildi'); return; } if (a === 'b') return Ish.boshla(k); }
});
