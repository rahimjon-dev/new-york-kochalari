// Tyuning: motor, shina, oyna, neon, spoyler, osma va disk rangi. Har mashinaga alohida saqlanadi
const Tyun = {
  H: null, B: {}, yaqin: null, q: [], BOS: ['yo‘q', '1-bosqich', '2-bosqich', '3-bosqich'],
  QIS: { m: ['Motor', [0, 60000, 140000, 280000]], s: ['Shina', [0, 40000, 90000, 170000]], t: ['Osma', [0, 30000, 60000]], o: ['Oyna tonirovka', [0, 25000, 45000]], p: ['Spoyler', [0, 50000]] },
  NEON: [[0, 'yo‘q'], [0x20a0ff, 'Ko‘k'], [0xff2858, 'Qizil'], [0x28e070, 'Yashil'], [0xa040ff, 'Binafsha'], [0xffb020, 'Oltin']], DISK: [[0, 'Zavod'], [0x2a2c30, 'Qora'], [0xf0b832, 'Oltin'], [0xd02028, 'Qizil'], [0x3070d0, 'Ko‘k']],
  ol(id) { const o = this.B[id] || {}; return { m: o.m | 0, s: o.s | 0, t: o.t | 0, o: o.o | 0, p: o.p | 0, n: o.n | 0, d: o.d | 0 }; },
  init(H) { this.H = H; for (const p of H.pois) if (p.kind === 'avto' && !/maktab/.test(p.name)) Ish.joy(p.x, p.z, 13, 'Tyuning ustaxonasi', () => H.phone().show('tyun'), () => !H.foot() && H.P.sp < 1.5); },
  oqi(store) { try { const o = JSON.parse(store.get('tyun', '{}')); this.B = o && typeof o === 'object' ? o : {}; } catch { } this.store = store; },
  // kuch ko'paytmalari: tezlik, tezlanish, yopishish
  kuch(id) { const o = this.ol(id); this.v = 1 + o.m * .07; this.a = 1 + o.m * .13; this.g = 1 + o.s * .09 + o.t * .03; },
  kiy(car, c) {
    this.kuch(c.id); for (const m of this.q) { m.material.map && m.material.map !== this.nt && m.material.map.dispose(); m.material.dispose(); if (!m.umum) m.geometry.dispose(); } this.q = []; const o = this.ol(c.id), s = car.s; car.body.position.y = -.032 * o.t; this.neon = null;
    car.body.traverse(x => { if (x.material && x.material.userData && x.material.userData.butun) x.material.opacity = [.7, .86, .96][o.o] || .7; }); if (o.d) { const k = new T.Color(this.DISK[o.d][0]).multiplyScalar(1.5); car.wheels.forEach(w => w.w.traverse(x => { if (x.material) x.material.color.copy(k); })); }
    if (o.p) { const f = Toy.sirt(c.spec), z = -s.L / 2 + .24, y = f(0, z), b = new Bag(), k = col(0x15161a), w = s.W * .4, tom = y > s.H * .8; for (const q of [-1, 1]) if (!tom) b.bar([q * w * .72, f(q * w * .72, z + .05) - .01, z + .06], [q * w * .72, y + .2, z - .02], .03, .1, k); b.bar([-w, y + (tom ? .05 : .22), z - .03], [w, y + (tom ? .05 : .22), z - .03], .26, .03, k); for (const q of [-1, 1]) b.cbox(q * w, y + (tom ? .0 : .15), z - .03, .025, .14, .3, k); const m = new T.Mesh(b.build(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .2, envMapIntensity: 1 })); m.castShadow = true; car.body.add(m); this.q.push(m); }
    if (o.n) { this.nt = this.nt || canvasTex(128, 256, (x, w, h) => { const d = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.max(0, Math.abs(i / (w - 1) * 2 - 1) - .5) / .5, v = Math.max(0, Math.abs(j / (h - 1) * 2 - 1) - .68) / .32, r = Math.max(0, 1 - Math.hypot(u, v)), k = (j * w + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255 * r * r; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); }); const g = new T.PlaneGeometry(s.W + 1.5, s.L + 1.3); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: this.nt, color: this.NEON[o.n][0], transparent: true, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })); m.position.y = .05; m.renderOrder = 1; car.g.add(m); this.q.push(m); this.neon = m; m.userData.k = new T.Color(this.NEON[o.n][0]); }
    this.q.forEach(m => m.layers.enable(1));
  },
  kech(n) { if (this.neon) this.neon.material.color.copy(this.neon.userData.k).multiplyScalar(.35 + n * .9); },
  usta() { const H = this.H, A = H.A(); return H.pois.filter(p => p.kind === 'avto' && !/maktab/.test(p.name)).reduce((a, b) => Math.hypot(b.x - A.x, b.z - A.z) < Math.hypot(a.x - A.x, a.z - A.z) ? b : a); },
  bormi() { const u = this.usta(), P = this.H.P; return Math.hypot(u.x - P.x, u.z - P.z) < 16; },
  qoy(k, v, nar) { const H = this.H, id = H.car().id; if (H.money() < nar) return H.toast('Pul yetmaydi: ' + H.som(nar) + ' so‘m kerak', 2); H.pay(-nar); this.B[id] = Object.assign(this.ol(id), { [k]: v }); this.store.set('tyun', JSON.stringify(this.B)); H.kiyin(); if (nar) { H.cash(); H.shovqin(); } H.toast(nar ? 'Tayyor! Mashina yangilandi' : 'O‘zgartirildi', 1.6); }
};
ILOVA.push({
  k: 'tyun', nom: 'Tyuning', c: '#d8481c', f: '#fff', ic: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200',
  view(u) {
    const H = Tyun.H, c = H.car(), o = Tyun.ol(c.id), b = Tyun.bormi(); let h = `<div class="card"><b>${c.name}</b><span>Tezlik ${Math.round(c.vmax * (1 + o.m * .07) * 3.6)} km/soat, pulingiz ${u.som(H.money())}</span></div>`; if (!b) return h + '<small>Tyuning avtoustaxonada qilinadi. Yaqinidagi ustaxonaga boring.</small>' + u.xm('yol', 'Ustaxonaga yo‘l: ' + Tyun.usta().name);
    for (const k in Tyun.QIS) { const [n, L] = Tyun.QIS[k], i = o[k], e = i + 1 < L.length; h += `<div class="card"><b>${n}</b><span>${L.length > 2 ? Tyun.BOS[i] : i ? 'bor' : 'yo‘q'}</span>${e ? u.x(k + ':' + (i + 1) + ':' + L[i + 1], (L.length > 2 ? Tyun.BOS[i + 1] : 'O‘rnatish') + ', ' + u.som(L[i + 1]) + '') : u.x(k + ':0:0', 'Yechib olish')}</div>`; }
    for (const [k, n, L, p] of [['n', 'Neon chiroq', Tyun.NEON, 35000], ['d', 'Disk rangi', Tyun.DISK, 20000]]) h += `<small>${n}, ${u.som(p)}</small><div class="rang">` + L.map(([x, t], i) => `<button data-a="x" data-v="${k}:${i}:${i ? p : 0}" aria-pressed="${o[k] === i}" aria-label="${t}"><i style="background:${i ? '#' + x.toString(16).padStart(6, '0') : 'none'}"></i>${t}</button>`).join('') + '</div>'; return h;
  },
  bos(v) { const H = Tyun.H; if (v === 'yol') { H.way(Tyun.usta()); return true; } const [k, i, p] = v.split(':'); if (!Tyun.bormi() || Tyun.ol(H.car().id)[k] === +i) return; Tyun.qoy(k, +i, +p); }
});
