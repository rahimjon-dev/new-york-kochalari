// Pitak: shaharlar va qishloqlararo yo'lovchi tashish. Odamlar turadi, shofyorlar yo'nalishni aytib chaqiradi
const Pitak = {
  L: [], odam: [], yon: null, sh: 4, UZOQ: [['Toshkent', 320, 90000], ['Qo‘qon', 110, 38000]], // uzoq shahar: km, bir kishining yo'l haqi
  OV: { 'Farg‘ona pitaki': 'pt_fargona', 'Pakana pitaki': 'pt_pakana', 'Bobur pitaki': 'pt_bobur', 'Stansiya pitaki': 'pt_bobur' },
  orin(id) { return { damas: 6, captiva: 6, sport: 1, bus: 18 }[id] || 4; }, nomi: p => p.name.replace(' pitaki', ''),
  init(H, scene) {
    this.H = H; this.L = H.pois.filter(p => p.kind === 'pitak'); const M = City.mats;
    for (const p of this.L) {
      Ish.joy(p.x, p.z, 15, 'Yo‘lovchi chaqirish', () => this.tanla(p), () => !H.foot() && H.P.sp < 2);
      // ko'rsatkich taxtasi va soyabon
      const g = new T.Group(), b = new Bag(), k = col(0x5a6470), t = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#123f9c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#ffc21a'; x.font = '900 104px Overpass,Arial'; x.textAlign = 'center'; x.fillText('PITAK', w / 2, 120); x.fillStyle = '#fff'; x.font = '800 42px Overpass,Arial'; x.fillText(this.nomi(p), w / 2, 200); }, { aniso: 8 });
      b.cbox(-.95, 0, 0, .07, 3, .07, k); b.cbox(.95, 0, 0, .07, 3, .07, k); const m = new T.Mesh(b.build(), M.plain); m.castShadow = true; g.add(m); for (const q of [0, Math.PI]) { const s = new T.Mesh(new T.PlaneGeometry(2.1, 1.05), new T.MeshLambertMaterial({ map: t })); s.position.set(0, 2.45, q ? -.045 : .045); s.rotation.y = q; g.add(s); }
      const a = Ish.qator(p, 6.5, .6), e = Net.pos(p.pr.e, 1, p.pr.s, 0)[2]; g.position.set(a[0], .1, a[1]); g.rotation.y = e; g.traverse(o => o.layers.enable(1)); scene.add(g); Hash.circle(a[0], a[1], .25);
    }
  },
  narx(a, b) { const d = b.uz ? 0 : this.H.masofa(a, b); return b.uz ? b.pul : Math.round((3000 + d * 1.6) / 500) * 500; },
  async tanla(p) {
    const H = this.H, id = H.car().id, L = this.L.filter(q => q !== p).map(q => [q, this.H.masofa(p, q)]).sort((a, b) => a[1] - b[1]).map(q => q[0]), yaq = L.slice(0, 2), uz = L.find(q => q.name.startsWith('Farg')) || L[L.length - 1], R = yaq.includes(uz) ? yaq : [...yaq, uz]; const u = this.UZOQ[Math.random() < .6 ? 0 : 1]; R.push({ uz: 1, name: u[0], km: u[1], pul: u[2] });
    const i = await Savol.ber('Pitak, ' + this.nomi(p), `Qayerga ketamiz? Mashinangizda ${this.orin(id)} o‘rin bor.`, R.map(q => `${this.nomi(q)}, ${H.som(this.narx(p, q))}`), 'pitak'); if (i < 0) return; Ish.boshla('pitak', { p, q: R[i] });
  },
  // pitakdagi odamlar: faqat o'yinchiga yaqin pitakda turadi
  doim(dt, t) {
    const H = this.H, A = H.A(); let b = null, bd = 110; for (const p of this.L) { const d = Math.hypot(p.x - A.x, p.z - A.z); if (d < bd) { bd = d; b = p; } }
    if (b !== this.yon) { this.odam.forEach(o => Ish.ozod(o)); this.odam = []; this.yon = b; if (b) for (let i = 0; i < 7; i++) this.odam.push(this.yangi(b, i)); }
    if (!b) return; for (const o of this.odam) { if (o.st === 'tur') { if (Math.hypot(o.x - o.jx, o.z - o.jz) > .3) o.bor(o.jx, o.jz, dt, 1.4); else if (bd < 24) o.qara(A.x, A.z, dt); else o.qara(o.jx + Math.sin(o.jh), o.jz + Math.cos(o.jh), dt); } o.chiz(dt, H.yer); }
    if (bd < 32 && H.oyin() && !Savol.ochiq && !(this.ov > t)) { this.ov = t + 9 + Math.random() * 9; const L = Object.keys(this.OV).filter(k => k !== b.name), o = Ish.on && Ish.on.k === 'pitak' && Ish.on.q; Ovoz.say(o && o.uz ? 'pt_toshkent' : o && this.OV[o.name] || (Math.random() < .25 ? 'pt_toshkent' : this.OV[L[Math.floor(Math.random() * L.length)]])); }
  },
  yangi(p, i, uzoq) { const o = Ish.kishi(i === 0 ? 4 : undefined), a = Ish.qator(p, (i - 3) * 1.15 + Math.random() * .5, (i % 2) * 1.1); Object.assign(o, { st: 'tur', jx: a[0], jz: a[1], jh: a[2], i }); const q = uzoq ? Ish.qator(p, (Math.random() < .5 ? -1 : 1) * 16, .8) : a; o.qoy(q[0], q[1], a[2]); return o; },
  boshla({ p, q }) {
    const H = this.H, N = this.orin(H.car().id), nar = this.narx(p, q), S = { st: 'yig', n: 0, p, q, T: 1.5, hit: 0, yur: null }; const nish = q.uz ? this.chet() : q; Traffic.pid = undefined; H.toast(`${this.nomi(q)}: ${N} ta yo‘lovchi yig‘ing`, 2.4);
    const ket = () => { S.st = 'yol'; S.nish = nish; S.T0 = H.masofa(p, nish) / 9 + 60; H.toast('Manzil: ' + (q.uz ? 'Farg‘ona yo‘li orqali ' + q.name : q.name), 2.6); Ovoz.say('pt_ket', true); if (S.yur) S.yur.st = 'tur'; S.yur = null; };
    const tola = () => { const s = S.n * nar, c = Math.max(0, Math.round(S.n * nar * (.12 - S.hit * .05) / 500) * 500); Vazifa.add('reys', S.n); Ovoz.say('pt_rahmat', true); Ish.tugat(); Ish.haq(s + c, `${S.n} yo‘lovchi` + (c ? ', choychaqasi bilan:' : ':')); };
    return {
      q, nish: null, rang: 0x22d07a,
      hud: () => S.st === 'yig' ? { nom: 'Pitak: ' + this.nomi(q), matn: `${S.n}/${N} yo‘lovchi o‘tirdi, har biri ${H.som(nar)} so‘m`, bar: S.n / N } : { nom: this.nomi(q) + (q.uz ? ' yo‘nalishi' : ''), matn: `${S.n} yo‘lovchi, ${H.som(S.n * nar)} so‘m`, bar: 1 },
      amal: () => S.st === 'yig' && S.n > 0 && !S.yur ? [`Yo‘lga chiqish (${S.n})`, ket] : null, urildi: () => { S.hit++; H.toast(['Sekinroq haydang!', 'Ehtiyot bo‘ling, bolalar bor!'][S.hit % 2], 1.3); },
      step: dt => {
        const P = H.P; if (S.st === 'yig') {
          if (H.foot()) return; const d = Math.hypot(P.x - p.x, P.z - p.z); if (d > 22) { if (S.n) return ket(); return Ish.tugat('Pitakdan ketdingiz'); } if (P.sp > 1) return;
          const y = S.yur; if (!y) { S.T -= dt; if (S.T > 0) return; const o = Pitak.odam.find(o => o.st === 'tur' && o.i > 0) || null; if (!o) return; if (Math.random() < .3) Ovoz.say('pt_joy'); o.st = 'bor'; S.yur = o; } else { if (Ish.otir(y, S.n ? -.7 : .1, dt, 2.3)) { const k = Pitak.odam.indexOf(y), i = y.i; Ish.ozod(y); if (k >= 0) Pitak.odam[k] = Pitak.yangi(p, i, 1); S.yur = null; S.n++; S.T = .5 + Math.random() * 1.6; if (S.n >= N) ket(); } } return;
        }
        const o = Ish.on; o.nish = S.nish; const d = Math.hypot(P.x - S.nish.x, P.z - S.nish.z); if (!H.foot() && d < 11 && P.sp < 2.5 && !S.qora) {
          if (!q.uz) return tola(); S.qora = 1; H.parda(`${q.name} yo‘lida… ${q.km} km`, true); Xizmat.qul = true; setTimeout(() => { Xizmat.qul = false; H.parda('', false); if (Ish.on !== o) return; H.toast(q.name + 'ga borib keldingiz', 2); tola(); }, 3200);
        }
      },
      yop: () => { if (S.yur) S.yur.st = 'tur'; }
    };
  },
  // shahardan chiqish yo'li: Farg'ona tomondagi chekka
  chet() { return this.ch || (this.ch = Object.assign(this.H.spotAt(-12600, -7300), { name: 'Farg‘ona katta yo‘li' })); }
};
Ish.R.push({ k: 'pitak', nom: 'Pitak: shaharlararo', init: (H, s) => Pitak.init(H, s), doim: (dt, t) => Pitak.doim(dt, t), izoh: 'Eng yaqin pitakka boring, odam to‘lsa Pakana, Farg‘ona yoki Toshkentga olib boring.', boshla: a => a ? Pitak.boshla(a) : (() => { const H = Pitak.H, A = H.A(), p = Pitak.L.slice().sort((a, b) => Math.hypot(a.x - A.x, a.z - A.z) - Math.hypot(b.x - A.x, b.z - A.z))[0]; H.way(p); return 'yol'; })() });
