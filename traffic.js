// Trafik va piyodalar
const PAINTS = [0xf5f5f3, 0xf2f2f0, 0xf4f4f1, 0xf2f2f0, 0xe2e3e5, 0x1a1b1e, 0x24262a, 0x7d8388, 0xa9adb2, 0x1f3d68, 0x7a1418, 0x3a4a3c, 0x5b4632];
const Traffic = { cars: [], peds: [], near: [], rivals: [], xiz: [], off: false, im: {}, stuckT: 0 };
const DIM = { bus: [5.6, 1.28], truck: [3.5, 1.17] }, CARS = ['cobalt', 'gentra', 'nexia', 'spark', 'matiz', 'malibu', 'tracker', 'damas', 'jiguli', 'granta', 'nexia1', 'nexia3']; for (const k in SPEC) DIM[k] = [SPEC[k].L / 2, SPEC[k].W / 2]; DIM.taxi = DIM.dan = DIM.gentra; DIM.taxi1 = DIM.nexia1; DIM.taxim = DIM.matiz; DIM.tez = DIM.damas;

Traffic.build = function (scene, mats) {
  const parts = { taxi: carParts(SPEC.gentra, { wheels: 1, taxi: 1 }), taxi1: carParts(SPEC.nexia1, { wheels: 1, taxi: 1 }), taxim: carParts(SPEC.matiz, { wheels: 1, taxi: 1 }), dan: carParts(SPEC.gentra, { wheels: 1, dan: 1 }), tez: carParts(SPEC.damas, { wheels: 1 }), bus: busParts(), truck: truckParts() }; for (const k of CARS) parts[k] = LITE[k] = carParts(SPEC[k], { wheels: 1 }); LITE.taxi = parts.taxi; LITE.taxi1 = parts.taxi1; Glow.LP = { taxi: SPEC.gentra.lp, dan: SPEC.gentra.lp, taxi1: SPEC.nexia1.lp, taxim: SPEC.matiz.lp, tez: SPEC.damas.lp }; for (const k in SPEC) Glow.LP[k] = SPEC[k].lp;
  const paint = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x444444, shininess: 70, envMap: mats.env, reflectivity: .16, combine: T.MixOperation }); this.paint = paint; Snow.patch(paint, .8, true); this.lak(paint); this.EM = ['p', 't', 'g', 'l'];
  for (const t in parts) { const n = 70, p = parts[t], mk = (g, m, s) => { const x = new T.InstancedMesh(g, m, n); x.frustumCulled = false; x.castShadow = !!s; if (m === paint) x.setColorAt(0, col(0xffffff)); x.count = 0; scene.add(x); return x; }; const ez = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); ez.setUsage(T.DynamicDrawUsage); const im = { p: mk(new T.BufferGeometry(), paint, 1), t: mk(new T.BufferGeometry(), mats.trimI), g: mk(new T.BufferGeometry(), mats.glassI), l: mk(new T.BufferGeometry(), mats.glowI), ez }; this.im[t] = im; this.geo(t, p); } if (!mats.trimI.ezl) for (const m of [paint, mats.trimI, mats.glassI, mats.glowI]) { m.ezl = 1; Avariya.trafik(m, m === mats.trimI); }
  const bg = new T.PlaneGeometry(8, 16); bg.rotateX(-Math.PI / 2); bg.rotateY(Math.PI); bg.translate(0, .06, 9.6);
  this.beam = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ map: City.tx.beam, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 }), 60); this.beam.material.color.set(0xffdfae); this.beamP = this.beam.material.clone(); this.beam.frustumCulled = false; this.beam.layers.set(1); scene.add(this.beam);
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); this.blobM = new T.MeshBasicMaterial({ map: City.tx.soft, color: 0, transparent: true, opacity: .9, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }); this.blobG = sg; this.blob = new T.InstancedMesh(sg, this.blobM.clone(), 200); this.blob.frustumCulled = false; this.blob.layers.set(1); scene.add(this.blob);
  const kinds = ['cobalt', 'taxi', 'damas', 'nexia3', 'nexia', 'spark', 'taxi1', 'matiz', 'malibu', 'dan', 'gentra', 'truck', 'jiguli', 'granta', 'nexia1', 'tracker', 'bus', 'taxim', 'cobalt', 'taxi', 'gentra', 'damas', 'nexia3', 'spark'];
  for (let k = 0; k < 40; k++) { const t = kinds[k % kinds.length]; this.cars.push({ t, c: t === 'taxi' ? col(k % 2 ? 0xffb400 : 0xf4f4f1) : t === 'taxi1' ? col(0xffb400) : col(t === 'bus' || t === 'truck' || t === 'taxim' || t === 'dan' ? 0xf4f5f6 : pick(PAINTS)), ox: 0, oz: 0, oh: 0, kx: 0, kz: 0, ks: 0, stun: 0, stuck: 0, ghost: 0, v: 0, x: 9999, z: 9999, of: 0, ot: 0, rem: 0, rt: rr(8, 40), stl: 0, wreck: 0, sg: 0, rl: 0, vr: 0, pc: 0, ez: [0, 0, rnd(), 0] }); }
  for (const k in Model.M) if (this.im[k]) Model.swap(k).catch(() => { });
  // piyodalar
  const tor = new Bag(), skin = new Bag(), leg = new Bag(), W = col(0xffffff);
  tor.geo(new T.CylinderGeometry(.2, .25, .66, 8), W, TR(0, 1.13, 0)); for (const q of [-1, 1]) tor.bar([q * .24, 1.42, 0], [q * .31, .92, .05], .11, .12, W); tor.geo(new T.SphereGeometry(.2, 8, 5), W, TR(0, 1.44, 0));
  skin.geo(new T.SphereGeometry(.145, 10, 8), W, TR(0, 1.68, .01)); skin.geo(new T.SphereGeometry(.16, 9, 6, 0, 7, 0, 1.75), col(0x2c1d15), TR(0, 1.71, -.025)); for (const q of [-1, 1]) skin.geo(new T.SphereGeometry(.06, 6, 4), W, TR(q * .31, .88, .06));
  leg.cbox(0, -.82, 0, .15, .82, .17, W); leg.cbox(0, -.84, .05, .16, .09, .29, col(0x222222));
  const n = this.pn = matchMedia('(pointer:coarse)').matches ? 88 : 152, mk = (g, c) => { const x = new T.InstancedMesh(g, mats.plainC, c); x.frustumCulled = false; x.castShadow = true; x.setColorAt(0, W); scene.add(x); return x; }; this.pt = mk(tor.build(), n); this.ps = mk(skin.build(), n); this.pl = mk(leg.build(), n * 2);
  const CL = [0xb3261e, 0x1d3b6e, 0x232323, 0xd8d2c4, 0x5a6b45, 0xd9912b, 0x6d3f6b, 0x4c7ea6, 0xc9b18b, 0xe8e8e8].map(col), SK = [0xf0c7a4, 0xdba67c, 0xa9704a, 0x6e452c, 0xf3d3b8].map(col), LG = [0x25324a, 0x1c1c1e, 0x6b6250, 0x3f4f6b].map(col);
  for (let k = 0; k < n; k++) { this.peds.push({ x: 9999, z: 9999, q: 1, s: 0, d: rnd() < .5 ? 1 : -1, v: rr(1.1, 1.8), in: rr(2, 4), px: 0, pz: 0, ph: rnd() * 6, cy: rnd(), id: (k * 7 + (k >> 3)) % 16, jump: 0, sc: rr(.94, 1.04) }); this.pt.setColorAt(k, pick(CL)); this.ps.setColorAt(k, pick(SK)); const l = pick(LG); this.pl.setColorAt(k * 2, l); this.pl.setColorAt(k * 2 + 1, l); }
};

// geometriya nusxasi: nuqtalar umumiy, ezilish (ez) har mashina uchun alohida
Traffic.geo = function (t, g) { const I = this.im[t]; if (!I) return; I.wh = g.trim.wh; for (const [k, n] of [['p', 'paint'], ['t', 'trim'], ['g', 'glass'], ['l', 'glow']]) { const q = new T.BufferGeometry(), o = g[n]; for (const a in o.attributes) q.setAttribute(a, o.attributes[a]); if (o.index) q.setIndex(o.index); q.setAttribute('ez', I.ez); I[k].geometry = q; } };
// trafik bo'yog'i ustidagi tiniq lak: qiya qaraganda osmonni kuchliroq qaytaradi
Traffic.lak = function (m) { const old = m.onBeforeCompile, key = m.customProgramCacheKey.call(m); m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <envmap_fragment>', T.ShaderChunk.envmap_fragment.replace(/specularStrength \* reflectivity/g, 'clamp(reflectivity*.55+.8*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),4.),0.,.9)')); }; m.customProgramCacheKey = () => key + 'lak'; };

// e yo'lida d yo'nalishda (1: a->b, -1: b->a) yurish; oxiridagi tugunda keyingi yo'l oldindan tanlanadi
Traffic.start = function (c, e, d) {
  c.e = e; c.d = d; c.t0 = d > 0 ? e.t0 : e.t1; c.len = Math.max(1, e.len - e.t0 - e.t1); c.n = Net.N[d > 0 ? e.b : e.a]; c.ax = e.g[d > 0 ? 1 : 0]; c.mode = 0; c.s = 0; c.ovt = 0;
  const L = e.lan, big = c.t === 'bus' || c.t === 'truck'; c.lane = L.length > 1 ? big || Math.random() < .5 ? L[1] : L[0] : L[0]; c.of = c.ot = c.lane;
  const i = Net.dir(e, c.n); let sum = 0; const opt = []; for (const o of c.n.e) { if (o === e || (o.ow && o.a !== c.n.i)) continue; const q = Net.dir(o, c.n), st = -(i[0] * q[0] + i[1] * q[1]); let w = [8, 6, 5, big ? .05 : 1, .1][o.c] * (st > .7 ? 3 : st < -.5 ? .15 : 1); opt.push([o, w, st, q[0] * i[1] - q[1] * i[0]]); sum += w; }
  let r = Math.random() * sum, k = null; for (const q of opt) { r -= q[1]; if (r <= 0) { k = q; break; } } k = k || opt[0]; if (k) { c.ne = k[0]; c.nd = k[0].a === c.n.i ? 1 : -1; c.st = k[2]; c.tn = k[2] > .75 ? 0 : k[3] > 0 ? 1 : -1; } else { c.ne = e; c.nd = -d; c.st = -1; c.tn = -1; } c.end = !k && e.ow; // boshi berk ko'cha: qaytadi
};
Traffic.spawn = function (c, P, any) {
  const L = [...Net.near(P.x, P.z, 240)]; if (!L.length) return false; const W = L.map(e => e.len * [5, 4, 3, c.t === 'bus' || c.t === 'truck' ? .01 : .55, .05][e.c]), S = W.reduce((a, b) => a + b, 0);
  for (let k = 0; k < 14; k++) {
    let r = Math.random() * S, i = 0; while (i < L.length - 1 && (r -= W[i]) > 0) i++; const e = L[i]; if (e.len < 24) continue; this.start(c, e, e.ow || Math.random() < .5 ? 1 : -1); c.s = Math.random() * c.len * .8; const [x, z, h] = Net.pos(e, c.d, c.t0 + c.s, c.lane), D = Math.hypot(x - P.x, z - P.z); if (D > 250 || D < (any ? 22 : 140)) continue; if (!any && D < 200 && Cull.see(x, z, 260)) continue;
    if (this.cars.some(o => o !== c && Math.hypot(o.x - x, o.z - z) < 13)) continue; c.x = x; c.z = z; c.h = h; c.v = 6; c.ox = c.oz = c.oh = c.kx = c.kz = c.ks = c.stun = c.stuck = c.wreck = c.rem = c.stl = c.rl = c.vr = c.pc = 0; c.tut = 0; c.ez[0] = c.ez[1] = 0; c.rt = 10 + Math.random() * 45; return true;
  } return false;
};
// yo'l o'qidan `of` metr o'ngda, burchaklari yumshatilgan nuqta
Traffic.at = function (c, s) { const w = Math.min(3.2, s, c.len - s), b = c.t0 + s; if (w < .3) return Net.pos(c.e, c.d, b, c.of); const p = Net.pos(c.e, c.d, b - w, c.of), q = Net.pos(c.e, c.d, b + w, c.of); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[0] - p[0], q[1] - p[1])]; };
Traffic.yol = []; // yo'lni kesib o'tayotgan piyodalar
Traffic._d = (x, z) => { const l = Traffic._l || (Traffic._l = []); for (const b of Hash.near(x, z, 2, l)) if (b.k === 'g' ? b.p.length > 2 && (pip(b.p, x, z) || gdist(b, x, z)[0] < .9) : !b.s && b.k !== 'b' && Math.hypot(b.x - x, b.z - z) < .9 + (b.r || .1)) return true; return false; };
// ob: to'siqlar (o'yinchi mashinasi, piyoda)
Traffic.update = function (dt, time, P, ob) {
  const L = this.cars; if (this.off) { for (const c of L) { c.e = null; c.x = c.z = 9999; } return; } // poyga: ko'cha yopiq
  for (const o of ob) { const v = Math.hypot(o.x - (o.px || 0), o.z - (o.pz || 0)) / Math.max(dt, .001); o.px = o.x; o.pz = o.z; o.v = v; o.stl = v < .5 ? (o.stl || 0) + dt : 0; }
  for (const c of L) {
    const D = Math.hypot(c.x - P.x, c.z - P.z); if (!c.e || D > 265) { if (!this.spawn(c, P)) { if (!c.e) continue; c.x = c.z = 9999; continue; } }
    // zarbadan sirpanish va aylanish
    const kv = Math.hypot(c.kx, c.kz); if (kv > .05 || Math.abs(c.ks) > .02) {
      let X = c.kx * dt, Z = c.kz * dt; if (kv > .8 && this._d(c.x + c.kx / kv * 1.8 + X, c.z + c.kz / kv * 1.8 + Z)) { c.kx *= -.3; c.kz *= -.3; c.vr += .8; X = Z = 0; } c.ox += X; c.oz += Z; c.x += X; c.z += Z; c.oh += c.ks * dt; const g = Math.max(0, kv - 7.2 * dt) / (kv || 1); c.kx *= g; c.kz *= g; c.ks *= Math.exp(-dt * 2.1); if (kv > 1) c.stun = Math.max(c.stun, .8);
      if (kv > 2.5) for (const o of L) if (o !== c && !(o.kt2 > time) && Math.hypot(o.x - c.x, o.z - c.z) < 3) { const dx = o.x - c.x, dz = o.z - c.z, d = Math.hypot(dx, dz) || 1, v = (c.kx * dx + c.kz * dz) / d; if (v < 2) continue; o.kt2 = c.kt2 = time + .5; o.kx += dx / d * v * .6; o.kz += dz / d * v * .6; c.kx -= dx / d * v * .6; c.kz -= dz / d * v * .6; o.stun = 1.5; o.ks += Math.random() - .5; const h = o.h + o.oh, q = dx * Math.sin(h) + dz * Math.cos(h); o.ez[q > 0 ? 1 : 0] = Math.min(.3, o.ez[q > 0 ? 1 : 0] + v * .02); Zarra.uchqun(c.x + dx / 2, .6, c.z + dz / 2, c.kx * .4, c.kz * .4, 14, 3, 0); Zarra.shisha(c.x + dx / 2, .8, c.z + dz / 2, 0, 0, 12, 0); }
    }
    c.vr += (-c.rl * 60 - c.vr * 6) * dt; c.rl += c.vr * dt;
    if (c.wreck > 0) { c.wreck -= dt; c.v = 0; c.stl = 99; c.sg = 2; c.brk = false; if (c.stun > 0) c.stun -= dt; if (c.wreck <= 0) { if (D > 60 && !Cull.see(c.x, c.z, 200)) { c.x = c.z = 9999; c.e = null; } else if ((c.wn = (c.wn || 0) + 1) < 5) c.wreck = 5; else { c.wn = 0; c.tut = 0; } } continue; }
    const k = Math.exp(-dt * (c.stun > 0 || kv > .5 ? 0 : 1.1)); c.ox *= k; c.oz *= k; c.oh *= k; if (c.stun > 0) { c.stun -= dt; c.v = 0; c.stl += dt; c.sg = 2; continue; }
    const big = c.t === 'bus' || c.t === 'truck', [hl, hw] = DIM[c.t], left = c.len - c.s, two = c.e.lan.length > 1; let want = c.mode ? (c.st > .75 ? 11 : 5.5) : Math.min(VCL[c.e.c], c.e.lim / 3.6) * (big ? .8 : 1), red = false, sg = 0; const f = [Math.sin(c.h), Math.cos(c.h)];
    if (!c.mode) {
      const n = c.n, g = left - (n.sig ? Math.max(1.6, c.e.st[c.d > 0 ? 1 : 0] - (c.d > 0 ? c.e.t1 : c.e.t0) + .8) : 1.6) - hl; if (n.sig && g > -1.5 && g < 28 && c.len > 14 && City.lightState(n.i, 0, c.ax, time) > 0) { want = Math.min(want, Math.max(0, g) * .75); red = g < 3; }
      { const z = Belgi.oldda(c.e, c.d, c.t0 + c.s, time); if (z && z[1] > 0 && z[0] - hl > -1.5 && z[0] - hl < 30) { want = Math.min(want, Math.max(0, z[0] - hl) * .75); red = red || z[0] - hl < 3; } }
      if (c.st < .75 && left < 16) want = Math.min(want, 5.5); if (left < 10 && c.ne.c > 2) want = Math.min(want, 6); if (left < 34) sg = c.tn;
      // svetoforsiz chorrahada navbat
      if (!n.sig && n.e.length > 2 && left < 14 && left > -1) { const o = n.lk; if (o && o !== c && o.mode && o.at === n && !(o.st > .75 && c.st > .75 && Math.abs(Math.sin(o.h - c.h)) < .4)) want = Math.min(want, Math.max(0, g) * .8); }
      const q = Net.pos(c.e, c.d, c.t0 + Math.min(c.len, c.s + 9), c.of), bend = Math.abs(angDiff(q[2], c.h)); if (bend > .25) want = Math.min(want, lerp(10, 5, clamp((bend - .25) / .9, 0, 1)));
    } else sg = c.tj || 0;
    // oldindagi to'siqlar: u oldinga, l o'ngga masofa; qator almashtirayotganda yo'lak ham suriladi
    let blk = null, bg = 99; const sh = c.ot - c.of, all = this._all || (this._all = []); all.length = 0; for (const o of L) if (o !== c && o.e) { const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 2600) continue; const s = Math.abs(Math.sin(o.h + o.oh - c.h)), d = DIM[o.t]; all.push([o, dx * f[0] + dz * f[1], dz * f[0] - dx * f[1], lerp(d[0], d[1], s), lerp(d[1], d[0], s), Math.cos(o.h - c.h)]); } for (const o of ob) { const dx = o.x - c.x, dz = o.z - c.z, s = Math.abs(Math.sin(o.h - c.h)); all.push([o, dx * f[0] + dz * f[1], dz * f[0] - dx * f[1], lerp(o.L, o.W, s), lerp(o.W, o.L, s), Math.cos(o.h - c.h)]); }
    if (c.ghost > 0) c.ghost -= dt; else for (const q of all) { const [o, a, l, h2, w2] = q; if (a < 0 || a > 26) continue; if (Math.abs(l - sh * clamp(a / 9, 0, 1)) >= hw + w2 - .12) continue; const g = a - hl - h2 - 1.6; want = Math.min(want, Math.max(0, g) * .9); if (g < bg) { bg = g; blk = q; } }
    for (const o of this.yol) { const dx = o.x - c.x, dz = o.z - c.z, a = dx * f[0] + dz * f[1], l = dz * f[0] - dx * f[1]; if (a > 0 && a < 22 && Math.abs(l) < hw + 1.5) { want = Math.min(want, Math.max(0, a - hl - 2.4) * .8); red = red || a < hl + 5; } }
    c.tos = blk ? blk[0] : null;
    if (!c.mode) {
      const free = (t, a0, a1, opp) => !all.some(([o, a, l, h2, w2, cs]) => a + h2 > a0 && a - h2 < (cs < -.3 && opp ? a1 * 2.2 : a1) && Math.abs(l - (t - c.of)) < hw + w2 + .25 && o !== (blk && blk[0]));
      if (c.ovt) { if (c.s > c.ovt && free(c.lane, -4, 8)) { c.ovt = 0; c.ot = c.lane; } else { want = Math.min(want, 7.5); sg = c.s > c.ovt - 6 ? 1 : -1; } }
      else if (c.rem > 0) { c.rem -= dt; sg = 1; want = Math.min(want, Math.abs(c.ot - c.of) > .25 ? 4 : 0); if (c.rem <= 0) { if (free(c.lane, -16, 9)) c.ot = c.lane; else c.rem = 1; } }
      else if (blk && bg < 20 && left > bg + 16) { const o = blk[0], stop = o.wreck > 0 || o.rem > 0 && o.v < .6 || (o.stl || 0) > 4 && !o.red;
        // turib qolgan mashinani aylanib o'tish: qarshi tomon bo'sh bo'lsa chapdan, joy yetsa o'ngdan
        if (stop && c.e.c < 4 && !((c.tk = (c.tk || 0) - dt) > 0)) { c.tk = .4; const m = c.e.w / 2, W = hw + blk[4] + .5, lt = c.of + blk[2] - W, rt = c.of + blk[2] + W; let t = null; if (lt > -(c.e.ow ? m : m * .9) + hw && free(lt, -3, blk[1] + blk[3] + 16, lt < 1)) t = lt; else if (rt < m - hw + .5 && free(rt, -3, blk[1] + 10)) t = rt; if (t !== null) { c.ot = t; c.ovt = c.s + blk[1] + blk[3] + hl + 3.5; } }
        // ikki qatorli yo'lda sekin mashinadan o'tib ketish
        else if (two && !big && o.v !== undefined && o.v < VCL[c.e.c] * .7 && blk[5] > .6 && left > 45 && !(c.lt > time)) { const q = c.e.lan.find(v => v !== c.lane); if (free(q, -11, 15)) { c.lane = c.ot = q; c.lt = time + 5; } }
      } else if (two && c.tn && left < 70 && left > 25 && !(c.lt > time)) { const q = c.e.lan[c.tn > 0 ? 1 : 0]; if (q !== c.lane && free(q, -10, 12)) { c.lane = c.ot = q; c.lt = time + 6; } }
      // taksi, Damas va avtobus yo'l chetida yo'lovchi uchun to'xtaydi
      if ((c.t.startsWith('taxi') || c.t === 'damas' || c.t === 'bus') && !c.ovt && c.rem <= 0 && c.e.c < 4 && (c.rt -= dt) < 0 && left > 40 && c.s > 12 && !blk) { c.rt = 30 + Math.random() * 50; const t = c.e.w / 2 - hw - .25; if (t > c.lane && free(t, -2, 26)) { c.rem = 7 + Math.random() * 6; c.ot = t; } }
      if (Math.abs(c.ot - c.of) > .4 && !sg) sg = c.ot > c.of ? 1 : -1;
    }
    const dv = clamp(want - c.v, -11 * dt, 4.5 * dt); c.v += dv; c.brk = dv < -2.2 * dt || c.v < .5; c.sg = sg; c.red = red; c.pc += (clamp(dv / Math.max(dt, .001) * -.0045, -.02, .045) - c.pc) * Math.min(1, dt * 6);
    if (c.v < .3) { c.stl += dt; if (!red && !(c.rem > 0)) { c.stuck += dt; if (c.stuck > 7) { c.ghost = 2.5; c.stuck = 0; } } } else c.stuck = c.stl = 0;
    const vl = clamp((c.ot - c.of) * 1.3, -1, 1) * Math.min(1.9, c.v * .26); c.of += vl * dt;
    c.s += c.v * dt; let x, z, h = c.h;
    if (c.end && c.s >= c.len) { c.x = c.z = 9999; continue; }
    if (!c.mode && c.s >= c.len) { // chorrahaga kirish
      const a = Net.pos(c.e, c.d, c.t0 + c.len, c.of), over = c.s - c.len, st = c.st, n = c.n, tj = c.tn; n.lk = c; c.at = n; this.start(c, c.ne, c.nd); c.tj = tj; if (c.e.lan.length > 1 && tj) c.lane = c.of = c.ot = c.e.lan[tj > 0 ? 1 : 0]; const b = Net.pos(c.e, c.d, c.t0, c.of), A = [Math.sin(a[2]), Math.cos(a[2])], B = [Math.sin(b[2]), Math.cos(b[2])], dx = b[0] - a[0], dz = b[1] - a[1], den = A[0] * B[1] - A[1] * B[0], l = Math.hypot(dx, dz) || 1;
      let t = Math.abs(den) > .25 ? (dx * B[1] - dz * B[0]) / den : l / 2; if (A[0] * B[0] + A[1] * B[1] < -.75) t = 7; t = clamp(t, 0, l * 1.2 + 7); c.a = a; c.b = b; c.m = [a[0] + A[0] * t, a[1] + A[1] * t]; c.st = st; c.cl = Math.max(.5, (Math.hypot(c.m[0] - a[0], c.m[1] - a[1]) + Math.hypot(c.m[0] - b[0], c.m[1] - b[1])) * .55 + l * .45); c.mode = 1; c.s = over;
    }
    if (c.mode) { const t = Math.min(1, c.s / c.cl), u = 1 - t; x = u * u * c.a[0] + 2 * u * t * c.m[0] + t * t * c.b[0]; z = u * u * c.a[1] + 2 * u * t * c.m[1] + t * t * c.b[1]; const dx = u * (c.m[0] - c.a[0]) + t * (c.b[0] - c.m[0]), dz = u * (c.m[1] - c.a[1]) + t * (c.b[1] - c.m[1]); if (Math.hypot(dx, dz) > .02) h = Math.atan2(dx, dz); if (t >= 1) { const o = c.n.e.find(q => q === c.ne); c.mode = 0; c.s = 0; if (o && o !== c.e) { const i = Net.dir(c.e, c.n), q = Net.dir(o, c.n); c.st = -(i[0] * q[0] + i[1] * q[1]); } else c.st = -1; } }
    else { [x, z, h] = this.at(c, c.s); if (Math.abs(vl) > .02) h -= Math.atan2(vl, Math.max(2, c.v)); }
    const h0 = c.h; c.h += angDiff(h, c.h) * Math.min(1, dt * 8); c.vr += clamp(angDiff(c.h, h0) / Math.max(dt, .001) * c.v * .09, -3, 3) * dt; c.x = x + c.ox; c.z = z + c.oz;
  }
};
Traffic.refreshNear = function (P) { this.near = City.parked.filter(p => Math.abs(p.x - P.x) < 150 && Math.abs(p.z - P.z) < 150); };
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _v = new T.Vector3(), _s = new T.Vector3(1, 1, 1);
Traffic.draw = function () {
  for (const t in this.im) this.im[t].n = 0; let b = 0; for (const l of [this.cars, this.rivals, this.xiz]) for (const c of l) Iz.yur(c, this.im[c.t].wh);
  const put = (c, h, y) => { const I = this.im[c.t]; if (I.n >= 70 || !Cull.see(c.x, c.z, 230)) return false; _m.compose(_v.set(c.x, y, c.z), _q.setFromEuler(_e.set(c.pc || 0, h, c.rl || 0)), _s); const z = c.ez, E = I.ez.array, o = I.n * 4; if (z) { E[o] = z[0]; E[o + 1] = z[1]; E[o + 2] = z[2]; } else E[o] = E[o + 1] = 0; E[o + 3] = c.iz ? c.iz.a : 0; I.p.setMatrixAt(I.n, _m); I.t.setMatrixAt(I.n, _m); I.g.setMatrixAt(I.n, _m); I.l.setMatrixAt(I.n, _m); I.p.setColorAt(I.n, c.c); I.n++; return true; };
  for (const c of this.cars) { if (put(c, c.h + c.oh, 0) && b < 60) this.beam.setMatrixAt(b++, _m); } for (const c of this.rivals) if (put(c, c.h + c.oh, 0) && b < 60) this.beam.setMatrixAt(b++, _m); for (const c of this.xiz) if (put(c, c.h, 0) && b < 60) this.beam.setMatrixAt(b++, _m); for (const c of this.near) put(c, c.h, c.y || 0);
  let n = 0; for (const l of [this.rivals, this.xiz, this.cars, this.near]) for (const c of l) if (n < 200) { const d = DIM[c.t]; _m.compose(_v.set(c.x, .045 + (c.y || 0), c.z), _q.setFromEuler(_e.set(0, c.h + (c.oh || 0), 0)), _s2.set(d[1] * 3.9, 1, d[0] * 3)); this.blob.setMatrixAt(n++, _m); } this.blob.count = n; qis(n, this.blob.instanceMatrix);
  this.beam.count = b; qis(b, this.beam.instanceMatrix);
  for (const t in this.im) { const I = this.im[t]; for (const k of ['p', 't', 'g', 'l']) { I[k].count = I.n; qis(I.n, I[k].instanceMatrix); } qis(I.n, I.p.instanceColor, I.ez); }
};
const _m2 = new T.Matrix4(), _s2 = new T.Vector3();
Traffic.setPed = function (k, x, y, z, h, sw, s) {
  if (Piyoda.on) { if (this.pt.visible) this.pt.visible = this.ps.visible = this.pl.visible = false; if (s < .01) return Piyoda.hide(k); if (k === this.pn) { this.pv = sw ? 1.6 : 0; this.pc = performance.now() / (sw ? 1050 : 12000); s = 1; } return Piyoda.set(k, _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, h, 0)), _s2.set(s, s, s)), k === this.pn ? this.pid || 0 : this.peds[k].id, this.pv, this.pc); }
  _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, h, 0)), _s2.set(s, s, s)); this.pt.setMatrixAt(k, _m); this.ps.setMatrixAt(k, _m);
  for (const q of [0, 1]) { _m2.makeRotationX(q ? sw : -sw).setPosition(q ? .1 : -.1, .85, 0).premultiply(_m); this.pl.setMatrixAt(k * 2 + q, _m2); }
};
