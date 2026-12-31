// Trafik va piyodalar
const PAINTS = [0xf5f5f3, 0xf2f2f0, 0xf4f4f1, 0xf2f2f0, 0xe2e3e5, 0x1a1b1e, 0x24262a, 0x7d8388, 0xa9adb2, 0x1f3d68, 0x7a1418, 0x3a4a3c, 0x5b4632];
const Traffic = { cars: [], peds: [], near: [], rivals: [], off: false, im: {}, stuckT: 0 };
const DIM = { bus: [5.6, 1.28], truck: [3.5, 1.17] }, CARS = ['cobalt', 'gentra', 'nexia', 'spark', 'matiz', 'malibu', 'tracker', 'damas', 'jiguli', 'granta', 'nexia1', 'nexia3']; for (const k in SPEC) DIM[k] = [SPEC[k].L / 2, SPEC[k].W / 2]; DIM.taxi = DIM.dan = DIM.gentra; DIM.taxi1 = DIM.nexia1; DIM.taxim = DIM.matiz;

Traffic.build = function (scene, mats) {
  const parts = { taxi: carParts(SPEC.gentra, { wheels: 1, taxi: 1 }), taxi1: carParts(SPEC.nexia1, { wheels: 1, taxi: 1 }), taxim: carParts(SPEC.matiz, { wheels: 1, taxi: 1 }), dan: carParts(SPEC.gentra, { wheels: 1, dan: 1 }), bus: busParts(), truck: truckParts() }; for (const k of CARS) parts[k] = LITE[k] = carParts(SPEC[k], { wheels: 1 }); LITE.taxi = parts.taxi; LITE.taxi1 = parts.taxi1;
  const paint = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x444444, shininess: 70, envMap: mats.env, reflectivity: .16, combine: T.MixOperation }); this.paint = paint; Snow.patch(paint, .8, true);
  for (const t in parts) { const n = 70, p = parts[t], mk = (g, m, s) => { const x = new T.InstancedMesh(g, m, n); x.frustumCulled = false; x.castShadow = !!s; if (m === paint) x.setColorAt(0, col(0xffffff)); x.count = 0; scene.add(x); return x; }; const im = { p: mk(p.paint, paint, 1), t: mk(p.trim, mats.trimI), g: mk(p.glass, mats.glassI), l: mk(p.glow, mats.glowI) }; this.im[t] = im; }
  const bg = new T.PlaneGeometry(8, 16); bg.rotateX(-Math.PI / 2); bg.rotateY(Math.PI); bg.translate(0, .06, 9.6);
  this.beam = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ map: City.tx.beam, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 }), 60); this.beamP = this.beam.material.clone(); this.beam.frustumCulled = false; this.beam.layers.set(1); scene.add(this.beam);
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); this.blobM = new T.MeshBasicMaterial({ map: City.tx.soft, color: 0, transparent: true, opacity: .9, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }); this.blobG = sg; this.blob = new T.InstancedMesh(sg, this.blobM.clone(), 200); this.blob.frustumCulled = false; this.blob.layers.set(1); scene.add(this.blob);
  const kinds = ['cobalt', 'taxi', 'damas', 'nexia3', 'nexia', 'spark', 'taxi1', 'matiz', 'malibu', 'dan', 'gentra', 'truck', 'jiguli', 'granta', 'nexia1', 'tracker', 'bus', 'taxim', 'cobalt', 'taxi', 'gentra', 'damas', 'nexia3', 'spark'];
  for (let k = 0; k < 40; k++) { const t = kinds[k % kinds.length]; this.cars.push({ t, c: t === 'taxi' ? col(k % 2 ? 0xffb400 : 0xf4f4f1) : t === 'taxi1' ? col(0xffb400) : col(t === 'bus' || t === 'truck' || t === 'taxim' || t === 'dan' ? 0xf4f5f6 : pick(PAINTS)), ox: 0, oz: 0, oh: 0, stun: 0, stuck: 0, ghost: 0, v: 0, x: 9999, z: 9999 }); }
  for (const k in Model.M) if (this.im[k]) Model.swap(k).catch(() => { });
  // piyodalar
  const tor = new Bag(), skin = new Bag(), leg = new Bag(), W = col(0xffffff);
  tor.geo(new T.CylinderGeometry(.2, .25, .66, 8), W, TR(0, 1.13, 0)); for (const q of [-1, 1]) tor.bar([q * .24, 1.42, 0], [q * .31, .92, .05], .11, .12, W); tor.geo(new T.SphereGeometry(.2, 8, 5), W, TR(0, 1.44, 0));
  skin.geo(new T.SphereGeometry(.145, 10, 8), W, TR(0, 1.68, .01)); skin.geo(new T.SphereGeometry(.16, 9, 6, 0, 7, 0, 1.75), col(0x2c1d15), TR(0, 1.71, -.025)); for (const q of [-1, 1]) skin.geo(new T.SphereGeometry(.06, 6, 4), W, TR(q * .31, .88, .06));
  leg.cbox(0, -.82, 0, .15, .82, .17, W); leg.cbox(0, -.84, .05, .16, .09, .29, col(0x222222));
  const n = this.pn = 96, mk = (g, c) => { const x = new T.InstancedMesh(g, mats.plainC, c); x.frustumCulled = false; x.castShadow = true; x.setColorAt(0, W); scene.add(x); return x; }; this.pt = mk(tor.build(), n); this.ps = mk(skin.build(), n); this.pl = mk(leg.build(), n * 2);
  const CL = [0xb3261e, 0x1d3b6e, 0x232323, 0xd8d2c4, 0x5a6b45, 0xd9912b, 0x6d3f6b, 0x4c7ea6, 0xc9b18b, 0xe8e8e8].map(col), SK = [0xf0c7a4, 0xdba67c, 0xa9704a, 0x6e452c, 0xf3d3b8].map(col), LG = [0x25324a, 0x1c1c1e, 0x6b6250, 0x3f4f6b].map(col);
  for (let k = 0; k < n; k++) { this.peds.push({ x: 9999, z: 9999, q: 1, s: 0, d: rnd() < .5 ? 1 : -1, v: rr(1.1, 1.8), in: rr(2, 4), px: 0, pz: 0, ph: rnd() * 6, cy: rnd(), id: k % 16, jump: 0, sc: rr(.94, 1.04) }); this.pt.setColorAt(k, pick(CL)); this.ps.setColorAt(k, pick(SK)); const l = pick(LG); this.pl.setColorAt(k * 2, l); this.pl.setColorAt(k * 2 + 1, l); }
};

// e yo'lida d yo'nalishda (1: a->b, -1: b->a) yurish; oxiridagi tugunda keyingi yo'l oldindan tanlanadi
Traffic.start = function (c, e, d) {
  c.e = e; c.d = d; c.t0 = d > 0 ? e.t0 : e.t1; c.len = Math.max(1, e.len - e.t0 - e.t1); c.n = Net.N[d > 0 ? e.b : e.a]; c.ax = e.g[d > 0 ? 1 : 0]; c.mode = 0; c.s = 0;
  const L = e.lan, big = c.t === 'bus' || c.t === 'truck'; c.lane = L.length > 1 ? big || Math.random() < .5 ? L[1] : L[0] : L[0];
  const i = Net.dir(e, c.n); let sum = 0; const opt = []; for (const o of c.n.e) { if (o === e || (o.ow && o.a !== c.n.i)) continue; const q = Net.dir(o, c.n), st = -(i[0] * q[0] + i[1] * q[1]); let w = [8, 6, 5, big ? .05 : 1, .1][o.c] * (st > .7 ? 3 : st < -.5 ? .15 : 1); opt.push([o, w, st]); sum += w; }
  let r = Math.random() * sum, k = null; for (const q of opt) { r -= q[1]; if (r <= 0) { k = q; break; } } k = k || opt[0]; if (k) { c.ne = k[0]; c.nd = k[0].a === c.n.i ? 1 : -1; c.st = k[2]; } else { c.ne = e; c.nd = -d; c.st = -1; } c.end = !k && e.ow; // boshi berk ko'cha: qaytadi
};
Traffic.spawn = function (c, P, any) {
  const L = [...Net.near(P.x, P.z, 240)]; if (!L.length) return false; const W = L.map(e => e.len * [5, 4, 3, c.t === 'bus' || c.t === 'truck' ? .01 : .55, .05][e.c]), S = W.reduce((a, b) => a + b, 0);
  for (let k = 0; k < 14; k++) {
    let r = Math.random() * S, i = 0; while (i < L.length - 1 && (r -= W[i]) > 0) i++; const e = L[i]; if (e.len < 24) continue; this.start(c, e, e.ow || Math.random() < .5 ? 1 : -1); c.s = Math.random() * c.len * .8; const [x, z, h] = Net.pos(e, c.d, c.t0 + c.s, c.lane), D = Math.hypot(x - P.x, z - P.z); if (D > 250 || D < (any ? 22 : 140)) continue; if (!any && D < 200 && Cull.see(x, z, 260)) continue;
    if (this.cars.some(o => o !== c && Math.hypot(o.x - x, o.z - z) < 13)) continue; c.x = x; c.z = z; c.h = h; c.v = 6; c.ox = c.oz = c.oh = c.stun = c.stuck = 0; return true;
  } return false;
};
// ob: to'siqlar (o'yinchi mashinasi, piyoda)
Traffic.update = function (dt, time, P, ob) {
  const L = this.cars; if (this.off) { for (const c of L) { c.e = null; c.x = c.z = 9999; } return; } // poyga: ko'cha yopiq
  for (const c of L) {
    const D = Math.hypot(c.x - P.x, c.z - P.z); if (!c.e || D > 265) { if (!this.spawn(c, P)) { if (!c.e) continue; c.x = c.z = 9999; continue; } }
    const k = Math.exp(-dt * (c.stun > 0 ? .15 : 1.1)); c.ox *= k; c.oz *= k; c.oh *= k; if (c.stun > 0) { c.stun -= dt; c.v = 0; continue; }
    let want = c.mode ? (c.st > .75 ? 11 : 5.5) : Math.min(VCL[c.e.c], c.e.lim / 3.6) * (c.t === 'bus' || c.t === 'truck' ? .8 : 1), red = false; const f = [Math.sin(c.h), Math.cos(c.h)], hl = DIM[c.t][0];
    if (!c.mode) {
      const left = c.len - c.s, g = left - 1.6 - hl, n = c.n; if (n.sig && g > -1.5 && g < 28 && c.len > 14 && City.lightState(n.i, 0, c.ax, time) > 0) { want = Math.min(want, Math.max(0, g) * .75); red = g < 3; }
      if (c.st < .75 && left < 16) want = Math.min(want, 5.5); if (left < 10 && c.ne.c > 2) want = Math.min(want, 6);
      // svetoforsiz chorrahada navbat
      if (!n.sig && n.e.length > 2 && left < 14 && left > -1) { const o = n.lk; if (o && o !== c && o.mode && o.at === n && !(o.st > .75 && c.st > .75 && Math.abs(Math.sin(o.h - c.h)) < .4)) want = Math.min(want, Math.max(0, g) * .8); }
      const q = Net.pos(c.e, c.d, c.t0 + Math.min(c.len, c.s + 9), c.lane), bend = Math.abs(angDiff(q[2], c.h)); if (bend > .25) want = Math.min(want, lerp(10, 5, clamp((bend - .25) / .9, 0, 1)));
    }
    if (c.ghost > 0) c.ghost -= dt; else {
      const chk = (x, z, h2, w2) => { const dx = x - c.x, dz = z - c.z, a = dx * f[0] + dz * f[1]; if (a < 0 || a > 24) return; if (Math.abs(dx * f[1] - dz * f[0]) < DIM[c.t][1] + w2 - .12) want = Math.min(want, Math.max(0, a - hl - h2 - 1.6) * .9); };
      for (const o of L) if (o !== c) { const s = Math.abs(Math.sin(o.h - c.h)), d = DIM[o.t]; chk(o.x, o.z, lerp(d[0], d[1], s), lerp(d[1], d[0], s)); } for (const o of ob) { const s = Math.abs(Math.sin(o.h - c.h)); chk(o.x, o.z, lerp(o.L, o.W, s), lerp(o.W, o.L, s)); }
    }
    c.v += clamp(want - c.v, -11 * dt, 4.5 * dt); if (c.v < .3 && !red) { c.stuck += dt; if (c.stuck > 4) { c.ghost = 2.5; c.stuck = 0; } } else c.stuck = 0;
    c.s += c.v * dt; let x, z, h = c.h;
    if (c.end && c.s >= c.len) { c.x = c.z = 9999; continue; }
    if (!c.mode && c.s >= c.len) { // chorrahaga kirish
      const a = Net.pos(c.e, c.d, c.t0 + c.len, c.lane), over = c.s - c.len, st = c.st, n = c.n; n.lk = c; c.at = n; this.start(c, c.ne, c.nd); const b = Net.pos(c.e, c.d, c.t0, c.lane), A = [Math.sin(a[2]), Math.cos(a[2])], B = [Math.sin(b[2]), Math.cos(b[2])], dx = b[0] - a[0], dz = b[1] - a[1], den = A[0] * B[1] - A[1] * B[0], l = Math.hypot(dx, dz) || 1;
      let t = Math.abs(den) > .25 ? (dx * B[1] - dz * B[0]) / den : l / 2; if (A[0] * B[0] + A[1] * B[1] < -.75) t = 7; t = clamp(t, 0, l * 1.2 + 7); c.a = a; c.b = b; c.m = [a[0] + A[0] * t, a[1] + A[1] * t]; c.st = st; c.cl = Math.max(.5, (Math.hypot(c.m[0] - a[0], c.m[1] - a[1]) + Math.hypot(c.m[0] - b[0], c.m[1] - b[1])) * .55 + l * .45); c.mode = 1; c.s = over;
    }
    if (c.mode) { const t = Math.min(1, c.s / c.cl), u = 1 - t; x = u * u * c.a[0] + 2 * u * t * c.m[0] + t * t * c.b[0]; z = u * u * c.a[1] + 2 * u * t * c.m[1] + t * t * c.b[1]; const dx = u * (c.m[0] - c.a[0]) + t * (c.b[0] - c.m[0]), dz = u * (c.m[1] - c.a[1]) + t * (c.b[1] - c.m[1]); if (Math.hypot(dx, dz) > .02) h = Math.atan2(dx, dz); if (t >= 1) { const o = c.n.e.find(q => q === c.ne); c.mode = 0; c.s = 0; if (o && o !== c.e) { const i = Net.dir(c.e, c.n), q = Net.dir(o, c.n); c.st = -(i[0] * q[0] + i[1] * q[1]); } else c.st = -1; } }
    else [x, z, h] = Net.pos(c.e, c.d, c.t0 + c.s, c.lane);
    c.h += angDiff(h, c.h) * Math.min(1, dt * 7); c.x = x + c.ox; c.z = z + c.oz;
  }
};
Traffic.refreshNear = function (P) { this.near = City.parked.filter(p => Math.abs(p.x - P.x) < 150 && Math.abs(p.z - P.z) < 150); };
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(1, 1, 1);
Traffic.draw = function () {
  for (const t in this.im) this.im[t].n = 0; let b = 0;
  const put = (c, h, y) => { const I = this.im[c.t]; if (I.n >= 70 || !Cull.see(c.x, c.z, 230)) return false; _m.compose(_v.set(c.x, y, c.z), _q.setFromEuler(_e.set(0, h, 0)), _s); I.p.setMatrixAt(I.n, _m); I.t.setMatrixAt(I.n, _m); I.g.setMatrixAt(I.n, _m); I.l.setMatrixAt(I.n, _m); I.p.setColorAt(I.n, c.c); I.n++; return true; };
  for (const c of this.cars) { if (put(c, c.h + c.oh, 0) && b < 60) this.beam.setMatrixAt(b++, _m); } for (const c of this.rivals) if (put(c, c.h + c.oh, 0) && b < 60) this.beam.setMatrixAt(b++, _m); for (const c of this.near) put(c, c.h, c.y || 0);
  let n = 0; for (const l of [this.rivals, this.cars, this.near]) for (const c of l) if (n < 200) { const d = DIM[c.t]; _m.compose(_v.set(c.x, .045 + (c.y || 0), c.z), _q.setFromEuler(_e.set(0, c.h + (c.oh || 0), 0)), _s2.set(d[1] * 3.9, 1, d[0] * 3)); this.blob.setMatrixAt(n++, _m); } this.blob.count = n; this.blob.instanceMatrix.needsUpdate = true;
  this.beam.count = b; this.beam.instanceMatrix.needsUpdate = true;
  for (const t in this.im) { const I = this.im[t]; for (const k of ['p', 't', 'g', 'l']) { I[k].count = I.n; I[k].instanceMatrix.needsUpdate = true; } I.p.instanceColor.needsUpdate = true; }
};
Traffic.updatePeds = function (dt, time, P, sp, R = 4.4) {
  if (!this.pe || time > this.pT) { this.pT = time + 2; this.pe = [...Net.near(P.x, P.z, 130)].filter(e => e.len > 14).flatMap(e => Array(Math.max(1, Math.round(e.len / 40 * [3, 3, 3, 1, 1][e.c]))).fill(e)); }
  for (let k = 0; k < this.pn; k++) {
    const p = this.peds[k], tur = k % 8 < 2, bosh = k % 8 === 1 ? this.peds[k - 1] : null; // tur: turib gaplashayotgan juftlik
    if (bosh && Piyoda.on) { if (bosh.x > 9000 || bosh.jump > 0 || (bosh.px * bosh.px + bosh.pz * bosh.pz) > .3) { p.x = 9999; this.setPed(k, 0, -50, 0, 0, 0, .001); continue; } p.x = bosh.x + Math.sin(bosh.h) * .95; p.z = bosh.z + Math.cos(bosh.h) * .95; p.y = bosh.y; p.cy += dt / 12; this.pv = 0; this.pc = p.cy; this.setPed(k, p.x, p.y, p.z, bosh.h + Math.PI, 0, p.sc); continue; }
    if (!p.e || Math.abs(p.x - P.x) > 140 || Math.abs(p.z - P.z) > 140) { p.e = null; const E = this.pe; if (!E.length) { this.setPed(k, 0, -50, 0, 0, 0, .001); continue; } const e = E[Math.floor(Math.random() * E.length)], s = Math.random() * e.len, q = Net.at(e, s); if (Math.abs(q[0] - P.x) > 135 || Math.abs(q[1] - P.z) > 135) { p.x = 9999; this.setPed(k, 0, -50, 0, 0, 0, .001); continue; } p.e = e; p.s = s; p.q = Math.random() < .5 ? 1 : -1; p.px = p.pz = 0; }
    if (!tur || !Piyoda.on) p.s += p.d * p.v * dt; if (p.s > p.e.len - p.e.t1 - 1.5) p.d = -1; else if (p.s < p.e.t0 + 1.5) p.d = 1; const mj = p.e.c < 3, [x, z, h0] = Net.pos(p.e, 1, p.s, p.q * (p.e.w / 2 + (mj ? .9 + p.in * .4 : .2 + p.in * .14)));
    // mashinadan qochish
    const dx = x + p.px - P.x, dz = z + p.pz - P.z, D = Math.hypot(dx, dz); if (D < R && (sp > 1.2 || R < 2)) { const g = (R - D) * (R < 2 ? .3 : 1.05) / (D || 1); p.px += dx * g; p.pz += dz * g; if (p.jump <= 0 && R > 2) p.jump = .5; } else { const e = Math.exp(-dt * .9); p.px *= e; p.pz *= e; }
    if (p.jump > 0) p.jump -= dt; p.x = x + p.px; p.z = z + p.pz; const H0 = h0 + (p.d < 0 ? Math.PI : 0) + (tur ? .6 : 0); p.h = p.h === undefined || p.jump > 0 ? H0 : p.h + angDiff(H0, p.h) * Math.min(1, dt * 5); const H = p.h, j = Piyoda.on ? 0 : p.jump > 0 ? Math.sin((.5 - p.jump) / .5 * Math.PI) * .6 : 0, sw = Math.sin(time * p.v * 5 + p.ph), y = (mj ? .15 : 0) + j + (Piyoda.on ? 0 : Math.abs(sw) * .03); p.y = y; if (Piyoda.on) { const C = Piyoda.clip[p.id >= Piyoda.AYOL ? 1 : 0], v = tur ? 0 : p.jump > 0 ? 3 : p.v; p.cy += v ? v * dt / ((v > 2.6 ? C.run.s : C.walk.s) * p.sc) : dt / C.idle.d; this.pv = v; this.pc = p.cy; }
    if (Math.hypot(p.x - Cull.v[0], p.z - Cull.v[1]) < 3.4) this.setPed(k, 0, -50, 0, 0, 0, .001); else this.setPed(k, p.x, y, p.z, H, sw * .55, p.sc); // kamera oldini to'smasin
  }
  for (const m of [this.pt, this.ps, this.pl]) m.instanceMatrix.needsUpdate = true;
};
const _m2 = new T.Matrix4(), _s2 = new T.Vector3();
Traffic.setPed = function (k, x, y, z, h, sw, s) {
  if (Piyoda.on) { if (this.pt.visible) this.pt.visible = this.ps.visible = this.pl.visible = false; if (s < .01) return Piyoda.hide(k); if (k === this.pn) { this.pv = sw ? 1.6 : 0; this.pc = performance.now() / (sw ? 1050 : 12000); s = 1; } return Piyoda.set(k, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, h, 0)), _s2.set(s, s, s)), k === this.pn ? this.pid || 0 : this.peds[k].id, this.pv, this.pc); }
  _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, h, 0)), _s2.set(s, s, s)); this.pt.setMatrixAt(k, _m); this.ps.setMatrixAt(k, _m);
  for (const q of [0, 1]) { _m2.makeRotationX(q ? sw : -sw).setPosition(q ? .1 : -.1, .85, 0).premultiply(_m); this.pl.setMatrixAt(k * 2 + q, _m2); }
};
