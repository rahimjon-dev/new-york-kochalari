// Mashina radiosi: uchta o'yin ichidagi stansiya (kuylar shu yerda yaratiladi) va o'yinchining o'z qo'shiqlari
const ILOVA = []; // telefonga qo'shiladigan ilovalar
const Radio = {
  H: null, st: 0, ov: .6, L: [], i: 0, tas: false, a: null, g: null, f: null, t: 0, q: 0, url: null, // st: 0 o'chiq, 1-3 stansiya, 4 o'z musiqasi
  ST: ['O‘chiq', 'Kuvasay FM', 'Vodiy FM', 'Drayv FM', 'Mening musiqam'],
  // har stansiya: tezlik, kuy (yarim tonlarda), bas, doira usuli; kuylar o'zimizniki
  K: [null,
    { v: 118, n: 6, mel: [0, null, 4, 5, 4, 1, 0, null, 1, 4, null, 5, 7, 8, 7, 5, 4, 5, 4, 1, 0, -2, 0, null, 7, null, 8, 10, 8, 7, 8, null, 7, 5, 4, null, 5, 7, 5, 4, 1, 4, 1, 0, null, 0, null, null], bas: [0, 0, -4, -2, 5, 5, 1, 0], dum: 'x..x..', tak: '..x.xx', oh: 'sawtooth', lad: 220, lp: 2100 },
    { v: 74, n: 4, mel: [12, null, null, 10, 7, null, 8, null, 7, null, 5, null, 3, null, null, null, 5, null, 7, null, 10, null, 8, 7, 5, null, null, 3, 0, null, null, null], bas: [0, -4, 3, -2], dum: 'x...x...', tak: '..x...x.', oh: 'triangle', lad: 196, lp: 1500, ak: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]] },
    { v: 126, n: 4, mel: [0, 0, 12, null, 10, null, 7, 0, 0, 3, null, 5, null, 7, 5, 3, 0, 0, 12, null, 15, null, 14, 10, null, 7, 10, null, 5, 3, 0, null], bas: [0, 0, -4, -4, 3, 3, -2, -2], dum: 'x...x...', tak: '..x...x.', oh: 'square', lad: 164.8, lp: 1700 }],
  init(H) {
    this.H = H; this.ov = clamp(+H.store.get('radov', .6) || 0, 0, 1); this.st = clamp(Math.round(+H.store.get('radio', 0) || 0), 0, 4); this.tas = H.store.get('radtas', '0') === '1';
    this.ochDB().then(() => this.ol('readonly', s => s.getAll())).then(r => { this.L = (r || []).concat(this.L.filter(q => !q.id)); if (this.ui) this.ui(); }).catch(() => { }); setInterval(() => this.chal(), 90);
  },
  // qo'shiqlar shu brauzerda saqlanadi (IndexedDB), hech qayerga yuborilmaydi
  ochDB() { return this.db ? Promise.resolve(this.db) : new Promise((r, x) => { const q = indexedDB.open('kuvasay-life', 1); q.onupgradeneeded = () => q.result.createObjectStore('musiqa', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => r(this.db = q.result); q.onerror = () => x(q.error); }); },
  ol(m, f) { return this.ochDB().then(db => new Promise((r, x) => { const t = db.transaction('musiqa', m), q = f(t.objectStore('musiqa')); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => x(t.error); })); },
  async qosh(files) {
    const F = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name)); if (!F.length) return this.H.toast('Qo‘shiq fayli tanlanmadi', 1.8); const n0 = this.L.length; let xot = false;
    for (const f of F.slice(0, 60)) { const o = { nom: f.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').slice(0, 80), fayl: f }; try { o.id = await this.ol('readwrite', s => s.add({ nom: o.nom, fayl: f })); } catch { xot = true; } this.L.push(o); }
    this.H.toast(xot ? 'Qo‘shildi, lekin xotira yetmadi: o‘yin yopilsa o‘chadi' : F.length + ' ta qo‘shiq qo‘shildi', 2.4); this.i = n0; this.yoq(4);
  },
  ochir(k) { const o = this.L[k]; if (!o) return; this.L.splice(k, 1); if (o.id) this.ol('readwrite', s => s.delete(o.id)).catch(() => { }); if (k < this.i) this.i--; else if (k === this.i && this.st === 4) { this.i %= Math.max(1, this.L.length); this.L.length ? this.yoq(4) : this.yoq(0); } },
  nomi() { const o = this.L[this.i]; return this.st === 4 ? (o ? o.nom : 'Qo‘shiq qo‘shilmagan') : this.ST[this.st]; },
  keyingi() { let s = (this.st + 1) % 5; if (s === 4 && !this.L.length) s = 0; this.yoq(s); this.H.toast(s ? 'Radio: ' + this.nomi() : 'Radio o‘chdi', 1.6); },
  otkaz(d) { if (!this.L.length) return; const n = this.L.length; this.i = this.tas && n > 2 && d > 0 ? (this.i + 1 + Math.floor(Math.random() * (n - 1))) % n : (this.i + d + n) % n; this.yoq(4); },
  tovush(v) { this.ov = clamp(v, 0, 1); this.H.store.set('radov', this.ov.toFixed(2)); },
  yoq(s) { this.st = s; this.H.store.set('radio', s); this.q = 0; this.t = 0; this.toxta(); if (s === 4) this.ijro(); Boshqar.ui(); if (this.ui) this.ui(); },
  toxta() { if (this.a) { this.a.pause(); } },
  graf() { const o = this.H.ovoz(); if (!o) return null; if (!this.g) { const A = o.AC; this.g = A.createGain(); this.g.gain.value = 0; this.f = A.createBiquadFilter(); this.f.type = 'lowpass'; this.f.frequency.value = 9000; this.g.connect(this.f); this.f.connect(o.m); } return o; },
  ijro() {
    const o = this.L[this.i], G = this.graf(); if (!o || !G) return; if (!this.a) { this.a = new Audio(); this.a.addEventListener('ended', () => this.otkaz(1)); this.a.addEventListener('error', () => { if (this.st === 4 && this.a.src) { this.H.toast('Bu fayl ochilmadi: ' + this.nomi(), 2); if (this.L.length > 1 && (this.xt = (this.xt || 0) + 1) < this.L.length) this.otkaz(1); } }); this.a.addEventListener('playing', () => this.xt = 0); G.AC.createMediaElementSource(this.a).connect(this.g); }
    if (this.url) URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(o.fayl); this.a.src = this.url; const p = this.a.play(); if (p) p.catch(() => { });
  },
  // har 90 ms: ovoz balandligi, o'yin to'xtasa musiqa ham to'xtaydi, kuy notalari oldindan yoziladi
  chal() {
    const H = this.H, o = H.ovoz(), on = this.st > 0 && o && o.AC.state === 'running' && H.oyin(); if (this.a && this.st === 4) { if (!on && !this.a.paused) this.a.pause(); else if (on && this.a.paused && this.a.src && !this.a.ended && !this.a.error) { const p = this.a.play(); if (p) p.catch(() => { }); } } else if (on && this.st === 4 && this.L.length) this.ijro();
    if (!o || !this.graf()) return; const n = o.AC.currentTime, d = H.foot() ? Math.hypot(H.P.x - H.A().x, H.P.z - H.A().z) : 0, uz = H.foot() ? .5 / (1 + (d / 5) ** 2) : 1; this.g.gain.setTargetAtTime(on ? this.ov * 1.3 * uz : 0, n, .08); this.f.frequency.setTargetAtTime(H.foot() ? 900 : 9500, n, .1);
    if (!on || this.st > 3) { this.t = 0; return; } const K = this.K[this.st], s = 60 / K.v / (K.n === 6 ? 3 : 2); if (this.t < n) this.t = n + .06; while (this.t < n + .35) { this.nota(K, this.q++, this.t, s); this.t += s; }
  },
  nota(K, q, t, s) {
    const A = this.H.ovoz().AC, hz = v => K.lad * 2 ** (v / 12), ov = (f, d, v, ty, lp) => { const o = A.createOscillator(), g = A.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); let x = o; if (lp) { const b = A.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(lp, t); b.frequency.exponentialRampToValueAtTime(lp * .3, t + d); o.connect(b); x = b; } x.connect(g); g.connect(this.g); o.start(t); o.stop(t + d + .02); return o; };
    const L = K.n === 6 ? 6 : 8, b = q % L, tk = Math.floor(q / L), B = K.bas[tk % K.bas.length], m = K.mel[q % K.mel.length], dam = Math.floor(tk / 8) % 4 === 3; // dam: kuy tinadi, usul qoladi
    if (K.dum[b] === 'x') { const o = ov(120, .2, .5, 'sine'); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(52, t + .13); } // doira: dum
    if (K.tak[b] === 'x') { ov(820 + Math.random() * 60, .05, .1, 'triangle'); this.shov(t, .05, .16, 2600); } if (this.st !== 2 || b % 2 === 0) this.shov(t, .025, .05, 7000); // tak va zil
    if (b % (L === 6 ? 3 : 2) === 0) ov(hz(B - 24), s * 1.7, .24, 'triangle'); if (K.ak && b === 0) for (const a of K.ak[tk % K.ak.length]) ov(hz(a), s * 7.5, .05, 'triangle', 1200);
    if (m !== null && !dam) { ov(hz(m), s * (K.n === 6 ? 1.5 : 2.2), .12, K.oh, K.lp); if (this.st === 1) ov(hz(m) * 2.003, s * .9, .035, 'triangle'); } // dutorga o'xshash tor
  },
  shov(t, d, v, hp) { const o = this.H.ovoz(), A = o.AC, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = o.nb; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(this.g); s.start(t, Math.random() * .8); s.stop(t + d + .02); }
};
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
ILOVA.push({
  k: 'radio', nom: 'Radio', c: '#7a3fc4', f: '#fff', ic: 'M4 9h16v11H4zM7 9l9-5M15.500 17a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400M7 13h4M7 16h4',
  view: u => `<div class="card"><b>${Radio.st ? esc(Radio.nomi()) : 'Radio o‘chiq'}</b><span>${Radio.st === 4 && Radio.L.length ? Radio.i + 1 + ' / ' + Radio.L.length : 'Mashinada 5 tugmasi ham almashtiradi'}</span></div>` + (Radio.st === 4 && Radio.L.length ? `<div class="uch">${u.x('otk:-1', 'Oldingi')}${u.x('tas', 'Aralash', Radio.tas)}${u.x('otk:1', 'Keyingi')}</div>` : '') + `<label class="ovq">Ovozi<input type="range" id="radov" min="0" max="100" value="${Math.round(Radio.ov * 100)}"></label>` + Radio.ST.slice(0, 4).map((n, i) => u.x('st:' + i, n, Radio.st === i)).join('') + '<h3>Mening musiqam</h3><label class="fayl btn main">Qo‘shiq qo‘shish<input type="file" id="radf" accept="audio/*,.mp3,.m4a,.ogg,.wav,.flac,.aac" multiple></label>' + Radio.L.map((o, i) => `<div class="qosh">${u.x('qo:' + i, esc(o.nom), Radio.st === 4 && Radio.i === i)}${u.x('och:' + i, '×')}</div>`).join('') + '<small>Telefon yoki kompyuteringizdagi qo‘shiqlarni tanlang. Ular faqat shu qurilmada saqlanadi, hech kimga yuborilmaydi.</small>',
  bos(v) { const [a, b] = v.split(':'); if (a === 'st') Radio.yoq(+b); else if (a === 'otk') Radio.otkaz(+b); else if (a === 'tas') { Radio.tas = !Radio.tas; Radio.H.store.set('radtas', Radio.tas ? '1' : '0'); } else if (a === 'qo') { Radio.i = +b; Radio.yoq(4); } else if (a === 'och') Radio.ochir(+b); },
  ozgar(e) { if (e.id === 'radf') Radio.qosh(e.files); else if (e.id === 'radov') Radio.tovush(e.value / 100); }
});
