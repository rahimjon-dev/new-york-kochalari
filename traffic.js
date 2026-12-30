// Trafik va piyodalar
const DV = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 0 shimol, 1 sharq, 2 janub, 3 g'arb
const PAINTS = [0xf2f2f0, 0xe2e3e5, 0x1a1b1e, 0x24262a, 0x7d8388, 0xa9adb2, 0x1f3d68, 0x7a1418, 0x3a4a3c, 0x5b4632];
const Traffic = { cars: [], peds: [], near: [], im: {}, stuckT: 0 };
const DIM = { sedan: [2.45, .93], taxi: [2.45, .93], suv: [2.48, 1], bus: [5.6, 1.28], truck: [3.5, 1.17] };

Traffic.build = function (scene, mats) {
  const parts = { sedan: carParts(SPEC.sedan, { wheels: 1 }), taxi: carParts(SPEC.sedan, { wheels: 1, taxi: 1 }), suv: carParts(SPEC.suv, { wheels: 1 }), bus: busParts(), truck: truckParts() };
  const paint = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x444444, shininess: 70, envMap: mats.env, reflectivity: .16, combine: T.MixOperation }); this.paint = paint; Snow.patch(paint, .8, true);
  for (const t in parts) { const n = 130, p = parts[t], mk = (g, m, s) => { const x = new T.InstancedMesh(g, m, n); x.frustumCulled = false; x.castShadow = !!s; if (m === paint) x.setColorAt(0, col(0xffffff)); x.count = 0; scene.add(x); return x; }; const im = { p: mk(p.paint, paint, 1), t: mk(p.trim, mats.trimI), g: mk(p.glass, mats.glassI), l: mk(p.glow, mats.glowI) }; this.im[t] = im; }
  const bg = new T.PlaneGeometry(8, 16); bg.rotateX(-Math.PI / 2); bg.rotateY(Math.PI); bg.translate(0, .06, 9.6);
  this.beam = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ map: City.tx.beam, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 }), 60); this.beamP = this.beam.material.clone(); this.beam.frustumCulled = false; this.beam.layers.set(1); scene.add(this.beam);
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); this.blobM = new T.MeshBasicMaterial({ map: City.tx.soft, color: 0, transparent: true, opacity: .9, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }); this.blobG = sg; this.blob = new T.InstancedMesh(sg, this.blobM.clone(), 200); this.blob.frustumCulled = false; this.blob.layers.set(1); scene.add(this.blob);
  const kinds = ['taxi', 'taxi', 'taxi', 'sedan', 'suv', 'sedan', 'suv', 'truck', 'bus'];
  for (let k = 0; k < 40; k++) { const t = kinds[k % kinds.length]; this.cars.push({ t, c: t === 'taxi' ? col(0xffb400) : col(t === 'bus' || t === 'truck' ? 0xf4f5f6 : pick(PAINTS)), ox: 0, oz: 0, oh: 0, stun: 0, stuck: 0, ghost: 0, v: 0, x: 9999, z: 9999 }); }
  // piyodalar
  const tor = new Bag(), skin = new Bag(), leg = new Bag(), W = col(0xffffff);
  tor.geo(new T.CylinderGeometry(.2, .25, .66, 8), W, TR(0, 1.13, 0)); for (const q of [-1, 1]) tor.bar([q * .24, 1.42, 0], [q * .31, .92, .05], .11, .12, W); tor.geo(new T.SphereGeometry(.2, 8, 5), W, TR(0, 1.44, 0));
  skin.geo(new T.SphereGeometry(.145, 10, 8), W, TR(0, 1.68, .01)); skin.geo(new T.SphereGeometry(.16, 9, 6, 0, 7, 0, 1.75), col(0x2c1d15), TR(0, 1.71, -.025)); for (const q of [-1, 1]) skin.geo(new T.SphereGeometry(.06, 6, 4), W, TR(q * .31, .88, .06));
  leg.cbox(0, -.82, 0, .15, .82, .17, W); leg.cbox(0, -.84, .05, .16, .09, .29, col(0x222222));
  const n = this.pn = 96, mk = (g, c) => { const x = new T.InstancedMesh(g, mats.plainC, c); x.frustumCulled = false; x.castShadow = true; x.setColorAt(0, W); scene.add(x); return x; }; this.pt = mk(tor.build(), n); this.ps = mk(skin.build(), n); this.pl = mk(leg.build(), n * 2);
  const CL = [0xb3261e, 0x1d3b6e, 0x232323, 0xd8d2c4, 0x5a6b45, 0xd9912b, 0x6d3f6b, 0x4c7ea6, 0xc9b18b, 0xe8e8e8].map(col), SK = [0xf0c7a4, 0xdba67c, 0xa9704a, 0x6e452c, 0xf3d3b8].map(col), LG = [0x25324a, 0x1c1c1e, 0x6b6250, 0x3f4f6b].map(col);
  for (let k = 0; k < n; k++) { this.peds.push({ x: 9999, z: 9999, bi: 0, bj: 0, s: 0, d: rnd() < .5 ? 1 : -1, v: rr(1.1, 1.8), in: rr(2, 4), px: 0, pz: 0, ph: rnd() * 6, jump: 0, sc: rr(.9, 1.08) }); this.pt.setColorAt(k, pick(CL)); this.ps.setColorAt(k, pick(SK)); const l = pick(LG); this.pl.setColorAt(k * 2, l); this.pl.setColorAt(k * 2 + 1, l); }
};

const nodeOK = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ;
Traffic.start = function (c, i, j, d) { // (i,j) tugunidan d yo'nalishida segment
  c.i = i; c.j = j; c.d = d; const ni = i + DV[d][0], nj = j + DV[d][1], opt = [];
  for (const [t, w] of [[0, 6], [1, 2], [3, 2]]) { const nd = (d + t) % 4; if (nodeOK(ni + DV[nd][0], nj + DV[nd][1])) for (let k = 0; k < w; k++) opt.push(t); }
  c.turn = opt[Math.floor(Math.random() * opt.length)] || 0; c.nd = (d + c.turn) % 4; const ns = d % 2 === 0;
  c.lane = ns ? (c.t === 'bus' || c.t === 'truck' ? 6.3 : c.turn === 1 ? 6.3 : c.turn === 3 ? 2.5 : Math.random() < .5 ? 2.5 : 6.3) : 2.35;
  c.len = ns ? 72 - SH * 2 : 100 - AH * 2; c.h0 = ns ? SH : AH; c.mode = 0; c.s = 0;
};
Traffic.segPos = function (i, j, d, lane, s) { const f = DV[d], r = DV[(d + 1) % 4], h = d % 2 === 0 ? SH : AH; return [AX(i) + f[0] * (h + s) + r[0] * lane, SZ(j) + f[1] * (h + s) + r[1] * lane]; };
Traffic.spawn = function (c, P, any) {
  for (let k = 0; k < 14; k++) {
    const i = Math.floor(Math.random() * NI), j = Math.floor(Math.random() * NJ), d = Math.floor(Math.random() * 4); if (!nodeOK(i + DV[d][0], j + DV[d][1])) continue;
    this.start(c, i, j, d); c.s = Math.random() * c.len * .7; const [x, z] = this.segPos(i, j, d, c.lane, c.s), D = Math.hypot(x - P.x, z - P.z); if (D > 250 || D < (any ? 22 : 150)) continue;
    if (this.cars.some(o => o !== c && Math.hypot(o.x - x, o.z - z) < 13)) continue; c.x = x; c.z = z; c.h = Math.atan2(DV[d][0], DV[d][1]); c.v = 6; c.ox = c.oz = c.oh = c.stun = c.stuck = 0; return true;
  } return false;
};
Traffic.update = function (dt, time, P) {
  const L = this.cars;
  for (const c of L) {
    const D = Math.hypot(c.x - P.x, c.z - P.z); if (D > 265) { if (!this.spawn(c, P)) continue; }
    const k = Math.exp(-dt * (c.stun > 0 ? .15 : 1.1)); c.ox *= k; c.oz *= k; c.oh *= k; if (c.stun > 0) { c.stun -= dt; c.v = 0; continue; }
    let want = c.mode ? 6 : c.t === 'bus' ? 9 : 11.5, red = false; const f = [Math.sin(c.h), Math.cos(c.h)], hl = DIM[c.t][0];
    if (!c.mode) { const ni = c.i + DV[c.d][0], nj = c.j + DV[c.d][1], stop = c.len - 5.4 - hl, g = stop - c.s; if (g > -1.5 && g < 26 && City.lightState(ni, nj, c.d % 2, time) > 0) { want = Math.min(want, Math.max(0, g) * .75); red = g < 3; } if (c.turn && c.len - c.s < 14) want = Math.min(want, 6.5); }
    if (c.ghost > 0) c.ghost -= dt; else {
      const chk = (x, z, h2) => { const dx = x - c.x, dz = z - c.z, a = dx * f[0] + dz * f[1]; if (a < 0 || a > 24) return; if (Math.abs(dx * f[1] - dz * f[0]) < 1.75) want = Math.min(want, Math.max(0, a - hl - h2 - 1.6) * .9); };
      for (const o of L) if (o !== c) chk(o.x, o.z, DIM[o.t][0]); chk(P.x, P.z, 2.4);
    }
    c.v += clamp(want - c.v, -11 * dt, 4.5 * dt); if (c.v < .3 && !red) { c.stuck += dt; if (c.stuck > 5) { c.ghost = 2.5; c.stuck = 0; } } else c.stuck = 0;
    c.s += c.v * dt; let x, z, h = c.h;
    if (!c.mode && c.s >= c.len) { // chorrahaga kirish
      const a = this.segPos(c.i, c.j, c.d, c.lane, c.len), ni = c.i + DV[c.d][0], nj = c.j + DV[c.d][1], od = c.d, over = c.s - c.len, tn = c.turn; this.start(c, ni, nj, c.nd);
      const b = this.segPos(ni, nj, c.d, c.lane, 0); c.a = a; c.b = b; c.m = tn === 0 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : od % 2 === 0 ? [a[0], b[1]] : [b[0], a[1]];
      c.mode = 1; c.s = over; c.cl = tn === 0 ? Math.hypot(b[0] - a[0], b[1] - a[1]) : (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])) * .81;
    }
    if (c.mode) { const t = Math.min(1, c.s / c.cl), u = 1 - t; x = u * u * c.a[0] + 2 * u * t * c.m[0] + t * t * c.b[0]; z = u * u * c.a[1] + 2 * u * t * c.m[1] + t * t * c.b[1]; const dx = u * (c.m[0] - c.a[0]) + t * (c.b[0] - c.m[0]), dz = u * (c.m[1] - c.a[1]) + t * (c.b[1] - c.m[1]); if (dx || dz) h = Math.atan2(dx, dz); if (t >= 1) { c.mode = 0; c.s = 0; } }
    else { [x, z] = this.segPos(c.i, c.j, c.d, c.lane, c.s); h = Math.atan2(DV[c.d][0], DV[c.d][1]); }
    c.h += angDiff(h, c.h) * Math.min(1, dt * 7); c.x = x + c.ox; c.z = z + c.oz;
  }
};
Traffic.refreshNear = function (P) { this.near = City.parked.filter(p => Math.abs(p.x - P.x) < 150 && Math.abs(p.z - P.z) < 150); };
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(1, 1, 1);
Traffic.draw = function () {
  for (const t in this.im) this.im[t].n = 0; let b = 0;
  const put = (c, h, y) => { const I = this.im[c.t]; if (I.n >= 130 || !Cull.see(c.x, c.z, 230)) return false; _m.compose(_v.set(c.x, y, c.z), _q.setFromEuler(_e.set(0, h, 0)), _s); I.p.setMatrixAt(I.n, _m); I.t.setMatrixAt(I.n, _m); I.g.setMatrixAt(I.n, _m); I.l.setMatrixAt(I.n, _m); I.p.setColorAt(I.n, c.c); I.n++; return true; };
  for (const c of this.cars) { if (put(c, c.h + c.oh, 0) && b < 60) this.beam.setMatrixAt(b++, _m); } for (const c of this.near) put(c, c.h, c.y || 0);
  let n = 0; for (const l of [this.cars, this.near]) for (const c of l) if (n < 200) { const d = DIM[c.t]; _m.compose(_v.set(c.x, .045 + (c.y || 0), c.z), _q.setFromEuler(_e.set(0, c.h + (c.oh || 0), 0)), _s2.set(d[1] * 3.9, 1, d[0] * 3)); this.blob.setMatrixAt(n++, _m); } this.blob.count = n; this.blob.instanceMatrix.needsUpdate = true;
  this.beam.count = b; this.beam.instanceMatrix.needsUpdate = true;
  for (const t in this.im) { const I = this.im[t]; for (const k of ['p', 't', 'g', 'l']) { I[k].count = I.n; I[k].instanceMatrix.needsUpdate = true; } I.p.instanceColor.needsUpdate = true; }
};
Traffic.updatePeds = function (dt, time, P, sp) {
  for (let k = 0; k < this.pn; k++) {
    const p = this.peds[k];
    if (Math.abs(p.x - P.x) > 150 || Math.abs(p.z - P.z) > 150) { p.bi = clamp(Math.floor((P.x + 400) / 100) + Math.floor(Math.random() * 3) - 1, 0, 7); p.bj = clamp(Math.floor((P.z + 432) / 72) + Math.floor(Math.random() * 5) - 2, 0, 12); p.s = Math.random(); p.px = p.pz = 0; }
    const a = AX(p.bi) + AH + p.in, b = AX(p.bi + 1) - AH - p.in, c = SZ(p.bj) + SH + p.in, d = SZ(p.bj + 1) - SH - p.in, w = b - a, h = d - c, per = 2 * (w + h); p.s = (p.s + p.d * p.v * dt / per + 1) % 1; let q = p.s * per, x, z, dir;
    if (q < w) { x = a + q; z = c; dir = 1; } else if (q < w + h) { x = b; z = c + q - w; dir = 2; } else if (q < 2 * w + h) { x = b - (q - w - h); z = d; dir = 3; } else { x = a; z = d - (q - 2 * w - h); dir = 0; }
    // mashinadan qochish
    const dx = x + p.px - P.x, dz = z + p.pz - P.z, D = Math.hypot(dx, dz); if (D < 4.4 && sp > 1.2) { const g = (4.4 - D) * 1.05 / (D || 1); p.px += dx * g; p.pz += dz * g; if (p.jump <= 0) p.jump = .5; } else { const e = Math.exp(-dt * .9); p.px *= e; p.pz *= e; }
    if (p.jump > 0) p.jump -= dt; p.x = x + p.px; p.z = z + p.pz; const H = Math.atan2(DV[dir][0], DV[dir][1]) + (p.d < 0 ? Math.PI : 0), j = p.jump > 0 ? Math.sin((.5 - p.jump) / .5 * Math.PI) * .6 : 0, sw = Math.sin(time * p.v * 5 + p.ph), y = .15 + j + Math.abs(sw) * .03;
    this.setPed(k, p.x, y, p.z, H, sw * .55, p.sc);
  }
  for (const m of [this.pt, this.ps, this.pl]) m.instanceMatrix.needsUpdate = true;
};
const _m2 = new T.Matrix4(), _s2 = new T.Vector3();
Traffic.setPed = function (k, x, y, z, h, sw, s) {
  _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, h, 0)), _s2.set(s, s, s)); this.pt.setMatrixAt(k, _m); this.ps.setMatrixAt(k, _m);
  for (const q of [0, 1]) { _m2.makeRotationX(q ? sw : -sw).setPosition(q ? .1 : -.1, .85, 0).premultiply(_m); this.pl.setMatrixAt(k * 2 + q, _m2); }
};
