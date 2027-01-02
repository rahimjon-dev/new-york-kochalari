// Mashina tugmalari: burilish chirog'i, avariya chirog'i, faralar, signal. Boshqa mashinalar signali ham shu yerda
const Boshqar = {
  H: null, sg: 0, far: null, h0: 0, bur: 0, q: false, sig: null, ut: 8, bs: 0, // sg: 1 o'ng, -1 chap, 2 avariya; far: null avtomatik, true yoniq, false o'chiq
  // mashinalarning signal ohangi: katta mashinada past, kichkinasida ingichka
  OH: { bus: [233, 311], truck: [185, 233], damas: [466, 587], matiz: [494, 622], spark: [466, 587], jiguli: [392, 494], nexia1: [415, 523], malibu: [349, 440], captiva: [330, 415], tracker: [370, 466], byd: [370, 466], sport: [392, 523] },
  init(H) {
    this.H = H; const $ = i => document.getElementById(i), B = $('bosh');
    B.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; b.blur(); if (b.dataset.b !== 'sig') this.bos(b.dataset.b); });
    const s = B.querySelector('[data-b=sig]'), off = () => { this.chal(false); s.classList.remove('dn'); }; s.addEventListener('pointerdown', e => { e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch { } this.chal(true); s.classList.add('dn'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) s.addEventListener(n, off);
    this.el = Object.fromEntries([...B.querySelectorAll('[data-b]')].map(b => [b.dataset.b, b])); this.ui();
  },
  tugma: { Digit1: 'chap', Digit2: 'ong', Digit3: 'avr', Digit4: 'far', Digit5: 'radio' },
  bos(k) {
    const H = this.H; if (!H.oyin()) return; if (k === 'radio') { Radio.keyingi(); return this.ui(); }
    const v = { chap: -1, ong: 1, avr: 2 }[k]; if (v) { this.sg = this.sg === v ? 0 : v; this.h0 = H.P.h; this.bur = 0; H.tone(this.sg ? 1250 : 820, .03, .06, 'square'); }
    else if (k === 'far') { this.far = !this.yoniq(); H.tone(this.far ? 1100 : 760, .03, .06, 'square'); H.toast('Faralar ' + (this.far ? 'yoqildi' : 'o‘chirildi'), 1); }
    this.ui();
  },
  yoniq() { return this.far === null ? this.H.tun() > 0 : this.far; }, // faralar hozir yonyaptimi
  ui() { const E = this.el; if (!E) return; E.chap.classList.toggle('on', this.sg === -1 || this.sg === 2); E.ong.classList.toggle('on', this.sg === 1 || this.sg === 2); E.avr.classList.toggle('on', this.sg === 2); E.far.classList.toggle('yon', this.yoniq()); E.radio.classList.toggle('yon', Radio.st > 0); },
  // signal bosib turilguncha chaladi
  chal(on) {
    const H = this.H, a = H.ovoz(); if (!on) { if (this.sig) { const { o, g } = this.sig, n = a.AC.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .02); o.forEach(q => q.stop(n + .15)); this.sig = null; } return; }
    if (this.sig || !a || !H.oyin() || H.foot()) return; const AC = a.AC, n = AC.currentTime, g = AC.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.17, n + .02); g.connect(a.m);
    const o = (this.OH[H.car().spec] || [415, 523]).map(f => { const q = AC.createOscillator(); q.type = 'sawtooth'; q.frequency.value = f; q.connect(g); q.start(n); return q; }); this.sig = { o, g }; this.javob();
  },
  // signal chalinganda yaqindagi haydovchilar ba'zan javob beradi
  javob() { const P = this.H.P, L = Traffic.cars.filter(c => Math.hypot(c.x - P.x, c.z - P.z) < 45); if (L.length && Math.random() < .45) { const c = L[Math.floor(Math.random() * L.length)]; setTimeout(() => this.bip(c, 1 + (Math.random() < .5)), 500 + Math.random() * 500); } },
  // boshqa mashina signali: uzoqdan past, chap yoki o'ngdan eshitiladi
  bip(c, n = 1, t = .22, k = 1) {
    const H = this.H, a = H.ovoz(), A = H.A(); if (!a || !H.oyin()) return; const AC = a.AC, dx = c.x - A.x, dz = c.z - A.z, d = Math.hypot(dx, dz); if (d > 90) return; const v = .13 * k / (1 + (d / 12) ** 1.6), now = AC.currentTime, g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3600 - Math.min(2600, d * 34); g.connect(f); let out = f;
    if (AC.createStereoPanner) { const p = AC.createStereoPanner(), h = H.qarash(); p.pan.value = clamp((dz * Math.sin(h) - dx * Math.cos(h)) / Math.max(6, d), -.85, .85); f.connect(p); out = p; } out.connect(a.m); const T = t * n + .1 * (n - 1); g.gain.value = 0;
    for (let i = 0; i < n; i++) { const s = now + i * (t + .1); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.setValueAtTime(v, s + t); g.gain.linearRampToValueAtTime(0, s + t + .03); } for (const q of this.OH[c.t] || [415, 523]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.connect(g); o.start(now); o.stop(now + T + .1); }
  },
  step(dt, time) {
    const H = this.H, P = H.P; P.sg = this.sg;
    // burilib bo'lgach chiroq o'zi o'chadi
    if (this.sg === 1 || this.sg === -1) { const d = angDiff(P.h, this.h0) * -this.sg; this.bur = Math.max(this.bur, d); if (this.bur > .75 && Math.abs(P.steer) < .12) { this.sg = 0; this.ui(); } else if (d < -.3) this.h0 = P.h; }
    const b = this.sg && Glow.U.t.value % .8 < .42; if (b !== this.q) { this.q = b; document.getElementById('bosh').classList.toggle('chaq', !!b); if (this.sg && !H.foot()) H.tone(b ? 1900 : 1500, .012, .05, 'square'); } if (this.sig && H.foot()) this.chal(false);
    // yo'li to'silgan haydovchi signal chaladi, ba'zan yo'lovchini chaqiradi
    this.bs -= dt; if (this.bs > 0) return; this.bs = .25; const A = H.A(); let n = 0;
    for (const c of Traffic.cars) { if (c.x > 9000 || (c.sgt || 0) > time) continue; const d = Math.hypot(c.x - A.x, c.z - A.z); if (d > 70) continue; n++; const o = c.tos; if (o && o.pl && c.v < 1 && c.stl > 1.6 && !c.red && c.stun <= 0) { c.sgt = time + 2.4 + Math.random() * 4; this.bip(c, c.stl > 6 ? 1 : 2, c.stl > 6 ? .7 : .16, 1.2); } else if (o && c.v < 1 && c.stl > 7 && !c.red && Math.random() < .05) { c.sgt = time + 9 + Math.random() * 9; this.bip(c, 1, .3); } }
    if (n && (this.ut -= .25) <= 0) { this.ut = 11 + Math.random() * 22; const L = Traffic.cars.filter(c => c.v > 3 && Math.hypot(c.x - A.x, c.z - A.z) < 60); if (L.length) { const c = L[Math.floor(Math.random() * L.length)]; this.bip(c, c.t.startsWith('taxi') || c.t === 'damas' ? 2 : 1, .13); } }
  }
};
