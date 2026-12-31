// Faoliyat: poyga, kunlik topshiriqlar, bosqichlar, kunlik sovg'a, nomer, ta'mirlash, GPS ovozi, haqiqiy ob-havo

// ---- GPS ovozi: oldindan yozilgan o'zbekcha iboralar, bo'lmasa brauzerning o'zbekcha ovozi ----
const Ovoz = {
  on: true, AC: null, out: null, buf: null, map: null, q: [], end: 0, src: null, st: '',
  load() { if (this.st || !window.GPSOVOZ || !this.AC) return; this.st = '...'; this.map = GPSOVOZ.k; fetch(GPSOVOZ.f).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((a, c) => this.AC.decodeAudioData(b, a, c))).then(b => { this.buf = b; this.st = 'ok'; const k = this.kut; this.kut = null; if (k && Date.now() - k[1] < 9e3) this.say(k[0], true); }).catch(() => { this.st = ''; this.n = (this.n || 0) + 1; if (this.n > 2) this.st = 'yo‘q'; }); },
  // ids: ketma-ket aytiladigan iboralar; now: oldingisini to'xtatib, darhol
  say(ids, now) {
    if (!this.on || !this.AC || this.AC.state !== 'running') return false; ids = [].concat(ids); if (window.__game) (this.log = this.log || []).push(ids.join('+'));
    const t = this.AC.currentTime; if (!this.buf) { this.load(); if (this.brauzer(ids)) return true; if (this.st === '...') { this.kut = [ids, Date.now()]; return true; } return false; } if (this.end > t && !now) return false; if (this.src) { try { this.src.forEach(s => s.stop()); } catch { } } let at = t + .02; this.src = [];
    for (const id of ids) { const k = this.map[id]; if (!k) continue; const s = this.AC.createBufferSource(); s.buffer = this.buf; s.connect(this.out); s.start(at, k[0], k[1]); at += k[1] + .04; this.src.push(s); } this.end = at; return true;
  },
  brauzer(ids) { if (!window.speechSynthesis || !window.GPSOVOZ) return false; const v = speechSynthesis.getVoices().find(v => /^uz/i.test(v.lang)); if (!v) return false; const u = new SpeechSynthesisUtterance(ids.map(i => GPSOVOZ.t[i] || '').join(' ')); u.voice = v; u.lang = v.lang; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }
};

// ---- Burilishlarni vaqtida aytish ----
const Gid = {
  key: '', last: 0, near: false, back: 0, bsay: 0, goal: '', gl: 0, str: 0, slip: 0, rad: 0,
  reset() { this.key = this.goal = ''; this.last = this.gl = 1e9; this.near = false; this.back = 0; this.bsay = 0; this.str = 0; },
  // path: yo'l, d: umumiy masofa, v: tezlik (m/s), id: manzil belgisi
  tick(dt, path, d, v, id) {
    if (!path || path.length < 2) return; if (this.goal !== id) { this.reset(); this.goal = id; this.wait = 2.6; } if (this.wait > 0) { this.wait -= dt; return; } this.bsay -= dt;
    if (path.back) { this.back += dt; if (this.back > 1.6 && this.bsay <= 0) { if (Ovoz.say('orqa')) this.bsay = 16; } return; } this.back = 0;
    const t = path.turns && path.turns[0], L = [500, 300, 200, 100], nr = Math.max(30, v * 3.4), far = (x, last) => L.find(b => x <= b * 1.06 && x > b * .84 && x > nr + 26 && last > b * 2.2);
    if (t) { const k = t.i + t.k; if (this.key !== k) { this.key = k; this.last = 1e9; this.near = false; this.str = 0; } const w = t.k === 'left' ? 'chap' : 'ong', s = t.n && Ovoz.map && Ovoz.map['k:' + t.n] ? ['k:' + t.n] : [];
      if (!this.near && t.d < nr) { if (Ovoz.say([w, ...s], true)) this.near = true; } else if (!this.near) { const b = far(t.d, this.last); if (b) { if (Ovoz.say([w + b])) this.last = b; } else if (t.d > 620 && !this.str) { if (Ovoz.say('togri')) this.str = 1; } } }
    else { this.key = ''; const b = far(d, this.gl); if (b && b < 400) { if (Ovoz.say('man' + b)) this.gl = b; } else if (d > 620 && !this.str) { if (Ovoz.say('togri')) this.str = 1; } }
  }
};

// ---- Davlat raqami ----
const Nomer = {
  all: {}, NARX: { oddiy: 15000, tanlov: 40000, zor: 120000 }, store: null,
  init(store) { this.store = store; try { this.all = JSON.parse(store.get('nomer', '{}')) || {}; } catch { } }, of(id) { const n = this.all[id]; return Array.isArray(n) && n.length === 2 ? n : null; },
  set(id, n) { this.all[id] = n; this.store.set('nomer', JSON.stringify(this.all)); }, HARF: 'ABCDEFGHJKLMNOPQRSTUVXYZ',
  random() { const h = () => this.HARF[Math.floor(Math.random() * this.HARF.length)]; let d; do d = String(Math.floor(Math.random() * 990) + 10).padStart(3, '0'); while (this.zor(d)); return [h() + ' ' + d, h() + h()]; },
  zor(d) { return /^(\d)\1\1$/.test(d) || /^00[1-9]$/.test(d) || d === '100' || d === '010'; },
  parse(s) { const m = /^([A-Z])(\d{3})([A-Z]{2})$/.exec(String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^40/, '')); return m && m[2] !== '000' ? [m[1] + ' ' + m[2], m[3]] : null; }, narx(n) { return this.zor(n[0].slice(2)) ? this.NARX.zor : this.NARX.tanlov; },
  // O'zbekiston raqami: 40 Farg'ona viloyati, o'ngda bayroq va UZ
  draw(x, w, h, n) { const k = h / 116; x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a1a1a'; x.lineWidth = 5 * k; x.strokeRect(4 * k, 4 * k, w - 8 * k, h - 8 * k); if (!n) return; x.fillStyle = '#1a1a1a'; x.fillRect(w * .2, 4 * k, 4 * k, h - 8 * k); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const f = (t, px, a, b, mw) => { x.font = `900 ${px * k}px Overpass,Arial`; x.fillText(t, a, b, mw); }; f('40', 66, w * .105, 84 * k, w * .16); f(n[0] + ' ' + n[1], 76, w * .535, 86 * k, w * .6); const y = 30 * k, q = 11 * k; [['#0099b5', 0], ['#ffffff', 1], ['#1eb53a', 2]].forEach(c => { x.fillStyle = c[0]; x.fillRect(w * .865, y + c[1] * q, w * .1, q); }); x.fillStyle = '#ce1126'; x.fillRect(w * .865, y + q - k, w * .1, 2 * k); x.fillRect(w * .865, y + 2 * q - k, w * .1, 2 * k); x.fillStyle = '#0a4fa3'; f('UZ', 28, w * .915, 92 * k, w * .1); }
};

// ---- Haqiqiy ob-havo: Open-Meteo ----
const Obhavo = {
  now: null, at: 0, NOM: c => c === 0 ? 'ochiq' : c < 3 ? 'qisman bulutli' : c === 3 ? 'bulutli' : c < 50 ? 'tuman' : Obhavo.tur(c) === 'snow' ? 'qor' : Obhavo.tur(c) === 'rain' ? 'yomg‘ir' : 'bulutli',
  tur: c => (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? 'rain' : 'dry',
  async ol() { if (this.now && Date.now() - this.at < 9e5) return this.now; const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=40.30&longitude=71.98&current=temperature_2m,weather_code&timezone=auto', { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined }), j = await r.json(), c = j.current; if (!c || typeof c.weather_code !== 'number') throw Error('javob'); this.at = Date.now(); return this.now = { t: Math.round(c.temperature_2m), k: c.weather_code, wx: this.tur(c.weather_code), nom: this.NOM(c.weather_code) }; }
};

// ---- Poyga ----
// yo'llar: Net.E dagi qirralar ketma-ketligi (raqam-1, minus: teskari yo'nalish)
const POYGA = [
  { id: 'sprint', name: 'Markaz sprinti', p: [76, 75, 299, 300, 324, 480, 322, 320, 318, 481, -351, -353, -357], loop: 0, pul: [25000, 14000, 8000, 3000], car: ['matiz', 'spark', 'nexia'], v: .77 },
  { id: 'markaz', name: 'Azizov halqasi', p: [52, 466, 84, 83, 77, 76, 75, 29, 28, 27, -459, 461, 41, 42, 44, 46, 49, 113], loop: 1, pul: [40000, 22000, 12000, 5000], car: ['nexia', 'cobalt', 'gentra'], v: .75 },
  { id: 'sharq', name: 'Sharqiy halqa', p: [205, 474, 117, 119, 118, -129, -130, 140, 142, 150, 149, 165, 167, 163], loop: 1, pul: [50000, 28000, 15000, 6000], car: ['gentra', 'tracker', 'cobalt'], v: .74 },
  { id: 'katta', name: 'Farg‘ona yo‘li halqasi', p: [-481, 319, 479, 315, 312, 311, 376, 271, 270, 377, 385, 231, 391, 394, 390, 389, 388, 482, 362, 360, 364, 355, 356, 357, 353, 351], loop: 1, pul: [70000, 40000, 20000, 8000], car: ['malibu', 'gentra', 'tracker'], v: .74 }
];
const Poyga = {
  t: null, st: '', pts: null, cum: null, vm: null, len: 0, s: 0, time: 0, n: 0, cp: [], ci: 0, L: [], best: {}, STEP: 3,
  get on() { return !!this.st; }, get lock() { return this.st === 'tayyor'; },
  // yo'l chizig'i: 3 m qadam, burchaklar silliqlangan, har nuqtada ruxsat etilgan eng katta tezlik
  build(t) {
    if (t.pts) return t; let raw = []; const add = i => { const e = Net.E[Math.abs(i) - 1], l = i > 0 ? e.pts : e.pts.slice().reverse(); for (const p of l) { const r = raw[raw.length - 1]; if (!r || Math.hypot(p[0] - r[0], p[1] - r[1]) > .5) raw.push(p); } }; t.p.forEach(add); if (t.loop) { add(t.p[0]); add(t.p[1]); }
    const cu = [0]; for (let i = 1; i < raw.length; i++) cu.push(cu[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const S = this.STEP, n = Math.floor(cu[cu.length - 1] / S); let P = [], k = 1; for (let i = 0; i <= n; i++) { const s = i * S; while (k < cu.length - 1 && cu[k] < s) k++; const f = (s - cu[k - 1]) / (cu[k] - cu[k - 1] || 1); P.push([lerp(raw[k - 1][0], raw[k][0], f), lerp(raw[k - 1][1], raw[k][1], f)]); }
    for (let r = 0; r < 5; r++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + 2 * p[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * p[1] + P[i + 1][1]) / 4] : p);
    const c = [0], h = [], vm = []; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 2)], b = P[Math.min(P.length - 1, i + 2)]; h.push(Math.atan2(b[0] - a[0], b[1] - a[1])); } for (let i = 0; i < P.length; i++) { const a = Math.max(0, i - 2), b = Math.min(P.length - 1, i + 2), q = Math.abs(angDiff(h[b], h[a])) / (c[b] - c[a] || 1); vm.push(Math.min(60, Math.sqrt(7.5 / Math.max(q, .0012)))); } for (let i = vm.length - 2; i >= 0; i--) vm[i] = Math.min(vm[i], Math.sqrt(vm[i + 1] ** 2 + 2 * 8 * (c[i + 1] - c[i])));
    const L0 = t.p.reduce((s, i) => s + Net.E[Math.abs(i) - 1].len, 0); t.s0 = 46; const all = c[c.length - 1]; t.s1 = t.loop ? Math.min(all - 60, t.s0 + L0) : all - 30; t.m = t.s1 - t.s0; t.cp = []; const k0 = Math.max(4, Math.round(t.m / 260)); for (let i = 1; i <= k0; i++) t.cp.push(t.s0 + t.m * i / k0); Object.assign(t, { pts: P, cum: c, hd: h, vm }); return t;
  },
  at(s, o = 0) { const t = this.t, c = t.cum; s = clamp(s, 0, c[c.length - 1] - .01); let i = Math.min(c.length - 2, Math.floor(s / this.STEP)); while (i > 0 && c[i] > s) i--; while (i < c.length - 2 && c[i + 1] < s) i++; const f = (s - c[i]) / (c[i + 1] - c[i] || 1), a = t.pts[i], b = t.pts[i + 1], h = t.hd[i] + angDiff(t.hd[i + 1], t.hd[i]) * f; return [lerp(a[0], b[0], f) - Math.cos(h) * o, lerp(a[1], b[1], f) + Math.sin(h) * o, h, lerp(t.vm[i], t.vm[i + 1], f)]; },
  // nuqtaning yo'l bo'yidagi o'rni, oldingi joy atrofidan qidiriladi
  proj(x, z, s) { const t = this.t; let b = s, bd = 1e9; for (let i = Math.max(0, Math.floor((s - 45) / this.STEP)); i < t.pts.length && t.cum[i] < s + 90; i++) { const d = Math.hypot(t.pts[i][0] - x, t.pts[i][1] - z); if (d < bd) { bd = d; b = t.cum[i]; } } return [b, bd]; },
  start(t, P, half) {
    this.t = this.build(t); this.st = 'tayyor'; this.time = 0; this.cd = 3.6; this.ci = 0; this.joy = 0; this.off = 0; const slot = k => [t.s0 - 5 - Math.floor(k / 2) * 9 - (k % 2) * 4, k % 2 ? 2.1 : -1.9], q = slot(3), a = this.at(q[0], q[1]); this.s = q[0]; Object.assign(P, { x: a[0], z: a[1], h: a[2], vx: 0, vz: 0, sp: 0, vf: 0, yaw: 0, steer: 0, y: 0 });
    const C = [0xc8101a, 0xf3f4f5, 0x0b3fae, 0xe8a200]; this.L = t.car.map((c, k) => { const g = GARAGE.find(o => o.id === c), q = slot(k), p = this.at(q[0], q[1]); return { t: c, name: ['Jamshid', 'Aziz', 'Shoxrux'][k], c: col(C[k]), g, s: q[0], o: q[1], w: q[1], v: 0, x: p[0], z: p[1], h: p[2], y: 0, ox: 0, oz: 0, oh: 0, stun: 0, k: t.v * [1.03, .97, .91][k], fin: 0, r: .12 + k * .13 }; });
  },
  stop() { this.st = ''; this.L = []; this.t = null; },
  get rank() { return 1 + this.L.filter(c => c.fin || (!this.fin && c.s > this.s)).length; },
  step(dt, P, ev) {
    if (!this.st) return; const t = this.t; if (this.st === 'tayyor') { const a = Math.ceil(this.cd); this.cd -= dt; const b = Math.ceil(this.cd); if (a !== b || a === 4) { if (b > 0 && b < 4 && this.sn !== b) { this.sn = b; ev('son', b); } } if (this.cd <= 0) { this.st = 'poyga'; this.sn = 0; ev('ket'); } }
    const go = this.st !== 'tayyor'; if (this.st === 'poyga') { this.time += dt; const q = this.proj(P.x, P.z, this.s); if (q[1] < 26) { this.s = q[0]; this.off = 0; } else this.off += dt;
      const g = t.cp[this.ci], a = this.at(g), ds = Math.hypot(P.x - a[0], P.z - a[1]); if ((this.s >= g && this.s < g + 60 && q[1] < 16) || ds < 9) { this.ci++; if (this.ci >= t.cp.length) { this.st = 'tamom'; this.joy = this.rank; ev('marra', this.joy); } else ev('nazorat', this.ci); } }
    for (const c of this.L) {
      const d = Math.exp(-dt * 2.2); c.ox *= d; c.oz *= d; c.oh *= d; if (c.stun > .45) c.stun = .45; if (c.stun > 0) { c.stun -= dt; c.v *= Math.exp(-dt * 1.5); }
      const a = this.at(c.s), gap = clamp((this.s - c.s) / 260, -1, 1), kq = c.k * (1 + gap * (gap > 0 ? .2 : .18)); let want = go ? Math.min(a[3] * (.86 + .1 * c.k), c.g.vmax * .74 * kq) : 0; if (go && this.time < c.r) want = 0; if (c.fin) want = Math.min(want, 9);
      // oldidagi mashinani aylanib o'tish
      const f = [Math.sin(c.h), Math.cos(c.h)]; for (const o of [P, ...this.L]) if (o !== c) { const dx = o.x - c.x, dz = o.z - c.z, u = dx * f[0] + dz * f[1], w = -dx * f[1] + dz * f[0]; if (u > 1 && u < 9 + c.v * .55 && Math.abs(w) < 1.9) { c.w = clamp(c.o + (w > 0 ? -2.4 : 2.4), -2.7, 2.7); if (u < 6 && Math.abs(w) < 1.5) want = Math.min(want, Math.max(0, (o.sp === undefined ? o.v : o.sp) - 1)); } }
      c.w += (Math.sign(c.o || 1) * 1.5 - c.w) * Math.min(1, dt * .25); c.o += clamp(c.w - c.o, -1.8 * dt, 1.8 * dt) * Math.min(1, c.v / 5); c.v += clamp(want - c.v, -10 * dt, c.g.acc * (1 - .6 * clamp(c.v / c.g.vmax, 0, 1)) * .62 * dt); c.s += c.v * dt; const e = t.cum[t.cum.length - 1] - 4; if (c.s > e) { c.s = e; c.v = 0; }
      if (!c.fin && c.s >= t.s1) { c.fin = this.L.filter(o => o.fin).length + 1; ev('raqib', c); } const p = this.at(c.s, c.o); c.x = p[0] + c.ox; c.z = p[1] + c.oz; c.h += angDiff(p[2], c.h) * Math.min(1, dt * 9);
    }
  },
  // o'yinchi oldidagi yo'l chizig'i
  path(P) { const o = [[P.x, P.z]], t = this.t; for (let s = this.s + 7; s < Math.min(this.s + 230, t.s1); s += 6) { const a = this.at(s); o.push([a[0], a[1]]); } o.turns = []; return o; },
  gate() { const t = this.t; return this.ci < t.cp.length ? this.at(t.cp[this.ci]) : null; }
};

// ---- Topshiriqlar: har kuni uchta, va birin-ketin ochiladigan bosqichlar ----
const KUNLIK = [ // [hisob, matn, miqdor]
  [['tj', 'Jarimasiz yuring', 4000], ['reys', 'Taksida yo‘lovchi tashing', 3], ['kocha', 'Turli ko‘chalardan o‘ting', 6]],
  [['tt', 'To‘qnashuvsiz yuring', 2500], ['poyga', 'Poygani oxirigacha yuring', 1], ['reys', 'Taksida yo‘lovchi tashing', 2]],
  [['km', 'Mashinada yuring', 6000], ['cho', 'Choychaqa yig‘ing', 12000], ['kocha', 'Turli ko‘chalardan o‘ting', 5]],
  [['tj', 'Jarimasiz yuring', 3000], ['podium', 'Poygada 1–2-o‘rinni oling', 1], ['piyoda', 'Piyoda yuring', 600]],
  [['reys', 'Taksida yo‘lovchi tashing', 4], ['tt', 'To‘qnashuvsiz yuring', 2000], ['km', 'Mashinada yuring', 5000]]
], KUNPUL = 20000;
const BOSQICH = [
  ['Rul ortida', 10000, [['km', 'Mashinada yuring', 1000]]],
  ['Shahar bilan tanishuv', 10000, [['kocha', 'Turli ko‘chalardan o‘ting', 3], ['piyoda', 'Piyoda yuring', 150]]],
  ['Birinchi mijoz', 15000, [['reys', 'Taksida yo‘lovchi tashing', 1], ['tt', 'To‘qnashuvsiz yuring', 1500]]],
  ['Hujjatlar joyida', 15000, [['nomer', 'Mashinaga nomer oling', 1], ['tj', 'Jarimasiz yuring', 2000]]],
  ['Birinchi poyga', 20000, [['poyga', 'Poygani oxirigacha yuring', 1]]],
  ['Ishonchli haydovchi', 25000, [['reys', 'Taksida yo‘lovchi tashing', 5], ['tj', 'Jarimasiz yuring', 4000]]],
  ['Poygachi', 30000, [['podium', 'Poygada 1–2-o‘rinni oling', 2]]],
  ['Usta qo‘li', 20000, [['tamir', 'Mashinani ta’mirlang', 1], ['tt', 'To‘qnashuvsiz yuring', 3000]]],
  ['Quvasoyni biladi', 35000, [['kocha', 'Turli ko‘chalardan o‘ting', 10], ['reys', 'Taksida yo‘lovchi tashing', 8]]],
  ['G‘olib', 50000, [['birinchi', 'Poygada 1-o‘rinni oling', 3]]],
  ['Quvasoy taksichisi', 80000, [['reys', 'Taksida yo‘lovchi tashing', 25], ['tj', 'Jarimasiz yuring', 10000]]]
];
const Vazifa = {
  d: null, b: 0, bp: {}, bk: [], ev: null, store: null, dirty: 0,
  kun: () => { const t = new Date(); return t.getFullYear() * 1e4 + (t.getMonth() + 1) * 100 + t.getDate(); }, son: () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5),
  init(store, ev) { this.store = store; this.ev = ev; let o = {}; try { o = JSON.parse(store.get('vazifa', '{}')) || {}; } catch { } this.b = clamp(Math.floor(+o.b || 0), 0, BOSQICH.length); this.bp = o.bp || {}; this.bk = Array.isArray(o.bk) ? o.bk : []; this.d = o.d && o.d.k ? o.d : null; this.yangi(); },
  yangi() { const k = this.kun(); if (!this.d || this.d.k !== k) this.d = { k, p: {}, ok: [], st: [], spin: 0 }; }, save() { this.dirty = 0; this.store.set('vazifa', JSON.stringify({ d: this.d, b: this.b, bp: this.bp, bk: this.bk })); },
  get bugun() { return KUNLIK[this.son() % KUNLIK.length]; }, get bosqich() { return BOSQICH[this.b] || null; },
  // hisobni oshirish: kunlik va bosqich uchun alohida
  add(id, v = 1) {
    this.yangi(); this.d.p[id] = (this.d.p[id] || 0) + v; const B = this.bosqich; if (B && B[2].some(t => t[0] === id)) this.bp[id] = (this.bp[id] || 0) + v; this.dirty = 1; this.tek();
  },
  nol(id) { if (!this.d.ok.includes(id) && this.d.p[id]) { this.d.p[id] = 0; this.dirty = 1; } const t = this.bosqich && this.bosqich[2].find(t => t[0] === id); if (t && (this.bp[id] || 0) < t[2]) this.bp[id] = 0; },
  kocha(n) { this.yangi(); if (!this.d.st.includes(n)) { this.d.st.push(n); this.d.p.kocha = this.d.st.length; this.dirty = 1; } const B = this.bosqich; if (B && B[2].some(t => t[0] === 'kocha') && !this.bk.includes(n)) { this.bk.push(n); this.bp.kocha = this.bk.length; this.dirty = 1; } this.tek(); },
  tek() {
    let s = 0; for (const t of this.bugun) if (!this.d.ok.includes(t[0]) && (this.d.p[t[0]] || 0) >= t[2]) { this.d.ok.push(t[0]); s = 1; this.ev('kun', t, KUNPUL); }
    const B = this.bosqich; if (B) { if (B[2].some(t => t[0] === 'nomer') && this.nomer && this.nomer()) this.bp.nomer = 1; if (B[2].every(t => (this.bp[t[0]] || 0) >= t[2])) { this.b++; this.bp = {}; this.bk = []; s = 1; this.ev('bosqich', B, B[1]); } } if (s) this.save();
  }
};

// ---- Panel ----
const Faol = G => {
  const $ = i => document.getElementById(i), el = $('faol'), som = v => G.som(v) + ' so‘m', km = v => v < 1000 ? Math.floor(v / 10) * 10 + ' m' : (v / 1000).toFixed(1).replace('.', ',') + ' km', MET = { tj: 1, tt: 1, km: 1, piyoda: 1 };
  const IC = { car: 'M5 11l2-5h10l2 5M4 16v-4h16v4zM6 16v2M18 16v2M7.500 14h.1M16.500 14h.1', taxi: 'M5 12l2-4h10l2 4M4 17v-4h16v4zM9 8V5h6v3M7 17v2M17 17v2M7.500 15h.1M16.500 15h.1', flag: 'M5 21V4h14v10H5M9.700 4v10M14.300 4v10M5 9h14', walk: 'M13 4.500h.1M12 9l-2 5 4 3v4M10 14l-2 6M12 9l4 3M12 9 8 11' };
  let open = false, view = '', sig = ''; const kes = v => Math.round(v);
  const bar = (t, p, ok) => { const v = Math.min(p, t[2]), m = MET[t[0]], pul = t[0] === 'cho', f = x => m ? km(x) : pul ? som(x) : kes(x); return `<div class="vz${ok ? ' ok' : ''}"><p><span>${t[1]}</span><b>${ok ? 'bajarildi' : f(v) + ' / ' + f(t[2])}</b></p><i><u style="width:${ok ? 100 : v / t[2] * 100}%"></u></i></div>`; };
  const V = {
    '': () => {
      const m = G.mode(), foot = G.foot(), a = Poyga.on ? 'poyga' : m === 'taxi' ? 'taksi' : foot ? 'piyoda' : 'mashina', B = Vazifa.bosqich, due = G.due(), dz = G.zarar(), n = Nomer.of(G.car().id), it = (k, t, i) => `<button data-a="f:${k}" aria-pressed="${a === k}"><svg viewBox="0 0 24 24"><path d="${IC[i]}"/></svg>${t}</button>`;
      return (Vazifa.d.spin ? '<p class="olindi">Bugungi sovg‘a olindi, ertaga yana keling</p>' : '<button data-a="spin" class="sar">Kunlik sovg‘a: omad g‘ildiragi</button>') + '<h3>Faoliyat</h3><div class="ft">' + it('mashina', 'Mashinada', 'car') + it('taksi', 'Taksi', 'taxi') + it('poyga', 'Poyga', 'flag') + it('piyoda', 'Piyoda', 'walk') + '</div>' + (a === 'taksi' ? '<button data-a="f:mashina" class="och">Taksini tugatish</button>' : a === 'poyga' ? '<button data-a="ptugat" class="och">Poygani tugatish</button>' : '')
        + `<div class="hd"><h3>Kunlik topshiriqlar</h3><span>har biri +${som(KUNPUL)}</span></div>` + Vazifa.bugun.map(t => bar(t, Vazifa.d.p[t[0]] || 0, Vazifa.d.ok.includes(t[0]))).join('') + (B ? `<div class="hd"><h3>${Vazifa.b + 1}-bosqich: ${B[0]}</h3><span>+${som(B[1])}</span></div>` + B[2].map(t => bar(t, Vazifa.bp[t[0]] || 0, (Vazifa.bp[t[0]] || 0) >= t[2])).join('') : '<div class="hd"><h3>Hamma bosqich tugadi. Zo‘r!</h3></div>')
        + `<div class="kr"><div><span>Hamyon</span><b>${som(G.money())}</b></div><div class="${due ? 'qz' : ''}"><span>To‘lanmagan jarima</span><b>${som(due)}</b>${due ? '<button data-a="jarima">To‘lash</button>' : ''}</div><div class="${dz > 40 ? 'qz' : ''}"><span>Mashina holati</span><b>${100 - Math.round(dz)}%</b>${dz >= 1 ? `<button data-a="tamir">Ta’mirlash: ${som(G.tnarx())}</button>` : ''}</div><div><span>Davlat raqami</span><b>${n ? '40 ' + n.join(' ') : 'yo‘q'}</b>${n ? '' : '<button data-a="nomer">Nomer olish</button>'}</div></div>`;
    },
    poyga: () => '<button data-a="orqa" class="och">Orqaga</button><h3>Poyga yo‘lini tanlang</h3><p class="iz">Uchta raqib. Poyga paytida ko‘cha yopiq, jarima yozilmaydi.</p>' + POYGA.map(t => { Poyga.build(t); const b = Poyga.best[t.id]; return `<div class="py"><b>${t.name}</b><span>${km(t.m)}, ${t.cp.length} nazorat${b ? ', rekord ' + vaqt(b) : ''}</span><span>1-o‘rin ${som(t.pul[0])}, 2-o‘rin ${som(t.pul[1])}</span><button data-a="p:${t.id}" class="sar">Boshlash</button></div>`; }).join('')
  }, vaqt = s => Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0').replace('.', ',');
  const draw = force => { const h = V[view](); if (h === sig && !force) return; sig = h; const b = $('fbody'), y = b.scrollTop; b.innerHTML = h; b.scrollTop = y; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const [a, v] = b.dataset.a.split(':'); b.blur(); if (a === 'f') { if (v === 'poyga') { if (!Poyga.on) view = 'poyga'; } else { G.faol(v); if (v !== 'mashina') return O.hide(); } } else if (a === 'orqa') view = ''; else if (a === 'p') { if (G.poyga(v)) O.hide(); return; } else if (a === 'spin') return Gildirak.open(); else G[a](); draw(true); });
  $('fx').onclick = () => O.hide();

  // omad g'ildiragi: kuniga bir marta, bepul
  const PZ = [5000, 20000, 10000, 40000, 5000, 15000, 100000, 10000], CL = ['#0e1f3d', '#ffc21a', '#00694b', '#e8501a', '#0e1f3d', '#ffc21a', '#c8102e', '#00694b'], Gildirak = {
    open() { const b = $('gild'), c = $('gildc'), x = c.getContext('2d'), R = c.width / 2, n = PZ.length; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 - Math.PI / 2 - Math.PI / n; x.fillStyle = CL[i]; x.beginPath(); x.moveTo(R, R); x.arc(R, R, R - 6, a, a + 6.2832 / n); x.fill(); x.save(); x.translate(R, R); x.rotate(a + Math.PI / n); x.fillStyle = CL[i] === '#ffc21a' ? '#14110d' : '#fff'; x.font = '900 34px Overpass,Arial'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(G.som(PZ[i]), R - 26, 3); x.restore(); } x.strokeStyle = '#fff'; x.lineWidth = 10; x.beginPath(); x.arc(R, R, R - 6, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(R, R, 34, 0, 7); x.fill(); c.style.transition = 'none'; c.style.transform = 'rotate(0deg)'; $('gildt').textContent = 'Kuniga bir marta, bepul'; $('gildb').textContent = 'Aylantirish'; $('gildb').disabled = false; this.st = 0; b.hidden = false; O.hide(); },
    bos() { if (this.st === 2) return this.yop(); if (this.st || Vazifa.d.spin) return; this.st = 1; Vazifa.yangi(); const W = [22, 14, 20, 6, 20, 14, 2, 18]; let r = Math.random() * W.reduce((a, b) => a + b), i = 0; while ((r -= W[i]) > 0) i++; Vazifa.d.spin = 1; Vazifa.save(); G.pay(PZ[i]); const c = $('gildc'), q = matchMedia('(prefers-reduced-motion:reduce)').matches; $('gildb').disabled = true; c.offsetWidth; c.style.transition = q ? 'none' : 'transform 3.6s cubic-bezier(.12,.7,.1,1)'; c.style.transform = `rotate(${360 * 5 - i * 360 / PZ.length + (Math.random() - .5) * 26}deg)`; setTimeout(() => { this.st = 2; $('gildt').textContent = '+' + som(PZ[i]) + ' hamyonga tushdi'; $('gildb').disabled = false; $('gildb').textContent = 'Olish'; G.cash(); }, q ? 50 : 3700); }, yop() { if (this.st === 1) return; $('gild').hidden = true; }
  }; $('gildb').onclick = () => Gildirak.bos(); $('gildx').onclick = () => Gildirak.yop();

  // nomer oynasi (garajda)
  let nom = null; const pv = () => { const c = $('nomc'); Nomer.draw(c.getContext('2d'), c.width, c.height, nom); }, nq = () => { const id = G.car().id, h = Nomer.of(id), p = Nomer.parse($('nomi').value); $('nomt').textContent = G.car().name + (h ? ', hozirgi raqam: 40 ' + h.join(' ') : ', nomer hali yo‘q'); $('nomo').textContent = 'Oddiy nomer: ' + som(Nomer.NARX.oddiy); $('nomb').textContent = p ? 'Shuni olish: ' + som(Nomer.narx(p)) : 'Tanlangan nomer'; $('nomb').disabled = !p; $('nomp').textContent = 'Hamyonda ' + som(G.money()); nom = p || h; pv(); };
  const ol = (n, v) => { $('nome').className = ''; if (G.money() < v) { $('nome').textContent = 'Hamyonda pul yetmaydi. Taksi yoki poygada ishlab toping.'; return; } for (const k in Nomer.all) if (Nomer.of(k) && Nomer.of(k).join(' ') === n.join(' ')) { $('nome').textContent = 'Bu nomer boshqa mashinangizda turibdi.'; return; } G.pay(-v); Nomer.set(G.car().id, n); $('nomi').value = ''; $('nome').textContent = 'Nomer taqildi: 40 ' + n.join(' '); $('nome').className = 'ha'; G.cash(); G.nomerOldi(); nq(); };
  $('nomi').oninput = () => { $('nome').textContent = ''; nq(); }; $('nomo').onclick = () => ol(Nomer.random(), Nomer.NARX.oddiy); $('nomf').onsubmit = e => { e.preventDefault(); const p = Nomer.parse($('nomi').value); if (p) ol(p, Nomer.narx(p)); }; $('nomx').onclick = () => { $('nom').hidden = true; };
  const O = { get open() { return open; }, vaqt, draw: () => open && draw(), nomer() { $('nome').textContent = ''; $('nomi').value = ''; $('nom').hidden = false; nq(); }, show(v = '') { view = v; open = true; el.hidden = false; document.body.classList.add('faol'); $('fbody').scrollTop = 0; draw(true); }, hide() { open = false; el.hidden = true; document.body.classList.remove('faol'); }, esc() { if (!$('nom').hidden) { $('nom').hidden = true; return true; } if (!$('gild').hidden) { Gildirak.yop(); return true; } if (open) { if (view) { view = ''; draw(true); } else O.hide(); return true; } return false; } };
  setInterval(() => { if (open) draw(); }, 700); return O;
};
