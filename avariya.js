// Avariya tizimi: uzilib ketadigan qismlar (bamper, kapot, oyna), darz ketgan shisha, singan chiroq, kuzov prujinasi, sochilgan bo'laklar. Va sekin kadr.
const Sekin = {
  on: false, auto: 0, e: 1, k: 1, avto: true,
  bos() { if (this.on) { this.on = false; return true; } if (this.e < .15) return false; this.on = true; return true; },
  urildi(s) { if (this.avto && !this.on && this.auto <= 0 && !(this.cd > 0)) { this.auto = s; this.cd = 9; } },
  // haqiqiy vaqt kiradi, o'yin vaqti tezligi (0..1) chiqadi
  step(dt) { let w = 1; if (this.cd > 0) this.cd -= dt; if (this.on) { this.e -= dt / 5.5; w = .25; if (this.e <= 0) { this.e = 0; this.on = false; } } else this.e = Math.min(1, this.e + dt / 16); if (this.auto > 0) { this.auto -= dt; w = Math.min(w, .17); } this.k += (w - this.k) * (1 - Math.exp(-dt * (w < this.k ? 16 : 5))); if (w === 1 && this.k > .985) this.k = 1; return this.k; }
};

// yerga urilib dumalaydigan qattiq jismlar: uzilgan qism, bo'lak, ag'darilgan anjom
const Jism = {
  L: [], root: null, yer: () => 0, max: 26,
  add(o, x, y, z, v, w, hx, hy, hz, l = 45) { if (this.L.length >= this.max) this.del(0); o.position.set(x, y, z); this.root.add(o); const b = { o, v: new T.Vector3(...v), w: new T.Vector3(...w), h: [hx, hy, hz], r: Math.hypot(hx, hz), I: (hx * hx + hy * hy + hz * hz) * .4 + .002, l, t: 0, sl: 0 }; this.L.push(b); return b; },
  del(i) { const b = this.L[i]; this.root.remove(b.o); b.o.traverse(m => { if (m.isMesh) { if (m.userData.gy) m.geometry.dispose(); if (m.userData.my) m.material.dispose(); } }); this.L.splice(i, 1); },
  toza() { while (this.L.length) this.del(0); },
  step(dt, P, hl) {
    const q = this._q || (this._q = new T.Quaternion()), c = this._c || (this._c = new T.Vector3()), u = this._u || (this._u = new T.Vector3()), k = this._k || (this._k = new T.Vector3());
    for (let i = this.L.length - 1; i >= 0; i--) {
      const b = this.L[i], p = b.o.position; b.t += dt; if (b.t > b.l || Math.hypot(p.x - P.x, p.z - P.z) > 170) { this.del(i); continue; }
      // ustidan o'tgan mashina turtib yuboradi
      const dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); if (b.t > .8 && P.sp > 2 && d < hl + b.r * .6) { const s = Math.sin(P.h), e = Math.cos(P.h), f = dx * s + dz * e, r = dx * e - dz * s; if (Math.abs(f) < hl + .2 && Math.abs(r) < 1) { b.sl = 0; b.v.set(P.vx * .8 + e * Math.sign(r) * 1.5, 1 + Math.random() * P.sp * .09, P.vz * .8 - s * Math.sign(r) * 1.5); b.w.set(Math.random() * 9 - 4.5, Math.random() * 9 - 4.5, Math.random() * 9 - 4.5); } }
      if (b.sl > .5) continue; const y0 = this.yer(p.x, p.z), n = Math.max(1, Math.ceil(dt / .017)), g = dt / n;
      for (let s = 0; s < n; s++) {
        b.v.y -= 9.8 * g; p.addScaledVector(b.v, g); const w = b.w.length(); if (w > .001) { q.setFromAxisAngle(c.copy(b.w).multiplyScalar(1 / w), w * g); b.o.quaternion.premultiply(q).normalize(); } let dp = 0;
        for (let e = 0; e < 8; e++) { c.set(e & 1 ? b.h[0] : -b.h[0], e & 2 ? b.h[1] : -b.h[1], e & 4 ? b.h[2] : -b.h[2]).applyQuaternion(b.o.quaternion); const y = p.y + c.y - y0; if (y >= 0) continue; if (-y > dp) dp = -y; u.crossVectors(b.w, c).add(b.v); if (u.y >= 0) continue;
          k.set(-c.z, 0, c.x); const j = -(1 + (u.y < -1 ? .34 : 0)) * u.y / (1 + k.lengthSq() / b.I); b.v.y += j; b.w.addScaledVector(k, j / b.I); const vt = Math.hypot(u.x, u.z); if (vt > .01) { const f = Math.min(.55 * j, vt * .35) / vt, fx = -u.x * f, fz = -u.z * f; b.v.x += fx; b.v.z += fz; k.set(c.y * fz, c.z * fx - c.x * fz, -c.y * fx); b.w.addScaledVector(k, 1 / b.I); } }
        if (dp) { p.y += dp * .8; b.w.multiplyScalar(Math.exp(-g * 5)); b.tg = 1; } const wl = b.w.length(); if (wl > 22) b.w.multiplyScalar(22 / wl);
      }
      b.sl = b.tg && b.v.lengthSq() < .06 && b.w.lengthSq() < .25 ? b.sl + dt : 0; b.tg = 0;
      if (b.metal && P && b.v.lengthSq() > 9 && p.y - y0 < .35 && Math.random() < .5) Zarra.uchqun(p.x, y0 + .05, p.z, b.v.x * .6, b.v.z * .6, 2, 1.5, y0);
    }
  }
};

const Avariya = {
  // qism chegaralari (mashina o'lchamida): bamper old/orqa, kapot, ko'zgu. uYoq: qaysi qism o'z joyida emas
  U: { uKb: { value: new T.Vector4(9, 0, -9, 0) }, uKh: { value: new T.Vector4(0, 9, 9, 9) }, uKm: { value: new T.Vector4(9, 9, 0, 0) }, uYoq: { value: new T.Vector4() }, uKo: { value: new T.Vector2() }, uCh: { value: new T.Vector4() }, uY1: { value: new T.Vector4() }, uY2: { value: new T.Vector4() } },
  GL: `varying vec3 vOb;uniform vec4 uKb,uKh,uKm,uYoq,uCh,uY1,uY2;uniform vec2 uKo;uniform float uQs;
int qism(vec3 p){if(p.z>uKb.x&&p.y<uKb.y)return 1;if(p.z<uKb.z&&p.y<uKb.w)return 2;if(abs(p.x)<uKh.x&&p.z>uKh.y&&p.z<uKh.z&&p.y>uKh.w)return 3;if(abs(p.x)>uKm.x&&p.y>uKm.y&&p.z>uKm.z&&p.z<uKm.w)return p.x>0.?4:5;return 0;}
`,
  KES: `{int qk=qism(vOb);if(uQs<.5){if((qk==1&&uYoq.x>.5)||(qk==2&&uYoq.y>.5)||(qk==3&&uYoq.z>.5)||(qk==4&&uKo.x>.5)||(qk==5&&uKo.y>.5))discard;}else if(abs(float(qk)-uQs)>.5)discard;}`,
  // darz: urilgan nuqtadan tarqalgan chiziqlar va halqalar
  DARZ: `float darz(vec3 p,vec4 k){if(k.w<=0.)return 0.;vec2 d=p.xy-k.xy;float r=length(d),a=atan(d.y,d.x),s=0.;for(int i=0;i<2;i++){float n=i==0?11.:23.,j=floor((a+3.1416)/6.2832*n),h=fract(sin(j*12.9+n)*4375.5),c=(j+.25+h*.5)/n*6.2832-3.1416+sin(r*9.+h*6.)*.05;s+=smoothstep(.0045,.0005,abs(sin(a-c))*r)*step(r,k.w*(.35+h*.75))*(i==0?1.:.7);}
float q=fract(sin(floor((a+3.14)*3.5)*7.7)*437.5);s+=smoothstep(.006,.001,abs(r-.07-q*.03))+smoothstep(.006,.001,abs(r-.17-q*.07))*step(.4,q)*step(.25,k.w);return min(1.,s+smoothstep(.05,.01,r)*.8);}
`,
  qosh(s, m) { const P = m.userData.qs || (m.userData.qs = { value: 0 }); Object.assign(s.uniforms, this.U); s.uniforms.uQs = P; s.vertexShader = 'varying vec3 vOb;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;'); let f = this.GL; if (m.userData.darz) f += this.DARZ; s.fragmentShader = f + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (m.userData.butun ? '' : this.KES));
    if (m.userData.darz) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{float z=vOb.z>0.?darz(vOb,uY1):darz(vOb,uY2);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.8,.86,.88),z*.75);gl_FragColor.a=max(gl_FragColor.a,z*.8);}');
    if (m.userData.chiroq) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{float o=vOb.z>0.?(vOb.x>0.?uCh.x:uCh.y):(vOb.x>0.?uCh.z:uCh.w);diffuseColor.rgb*=1.-.93*o;}'); },
  car: null, q: null, ich: null, osma: {}, S: { y: 0, vy: 0, r: 0, vr: 0, p: 0, vp: 0 }, bp: null,
  // yangi mashina: chegaralarni hisoblash, ichki qismlarni yig'ish
  ol(car, parts, q) {
    this.car = car; this.pt = parts; this.q = q; this.osma = {}; Object.assign(this.S, { y: 0, vy: 0, r: 0, vr: 0, p: 0, vp: 0 }); const s = car.s, L2 = s.L / 2, U = this.U; let zo = s.zA + .25, yl = s.lamp[0] - .08;
    { const g = parts.glass.attributes.position; let m = -9; for (let i = 0; i < g.count; i++) if (Math.abs(g.getX(i)) < .3 && g.getZ(i) > m && g.getY(i) > .7) m = g.getZ(i); if (m > 0) zo = m; } if (parts.lens) { const g = parts.lens.attributes.position; let m = 9; for (let i = 0; i < g.count; i++) m = Math.min(m, g.getY(i)); yl = m; }
    const h0 = zo + .09, h1 = L2 - .27; U.uKb.value.set(Math.min(s.wf + s.r + .09, L2 - .16), Math.min(.68, yl - .015), Math.max(s.wr - s.r - .09, -L2 + .16), .62); if (h1 - h0 > .42) U.uKh.value.set(s.W / 2 - .15, h0, h1, s.lamp[0] - .02); else U.uKh.value.set(0, 9, 9, 9); U.uKm.value.set(s.W / 2 - .012, .82, .2, 1.25);
    this.kapot = h1 - h0 > .42; const top = Math.max(s.lamp[1] + .06, .8); this.ky = Model.ray ? this.tepa(parts.paint, 0, h0 + .03) || top : top;
    // ichki qismlar: kuchaytirgich balka, radiator, motor bo'limi
    const b = new Bag(), c = new Bag(), D = col(0x15171a), M = col(0x5c6166), R = col(0x24282c), w = s.W, zf = U.uKb.value.x, zr = U.uKb.value.z, yb = U.uKb.value.y; b.cbox(0, .24, (zf + L2 - .32) / 2, w * .84, yb - .2, Math.max(.05, L2 - .32 - zf), D); b.cbox(0, .27, L2 - .31, w * .6, .3, .05, R); for (let i = 0; i < 9; i++) b.cbox(0, .29 + i * .03, L2 - .282, w * .56, .006, .012, M); b.cbox(0, .41, L2 - .2, w * .78, .1, .05, M); for (const k of [-1, 1]) b.cbox(k * w * .3, .4, L2 - .29, .08, .12, .16, M);
    b.cbox(0, .26, (zr - L2 + .3) / 2, w * .84, .36, Math.max(.05, zr + L2 - .3), D); b.cbox(0, .4, -L2 + .2, w * .78, .1, .05, M); for (const k of [-1, 1]) b.cbox(k * w * .3, .4, -L2 + .28, .08, .1, .14, M);
    if (this.kapot) { const y = s.lamp[0] - .08, z = (h0 + h1) / 2, l = h1 - h0; c.cbox(0, y - .1, z, w * .8, .06, l + .12, D); c.cbox(.05, y - .04, z - .04, .46, .16, l * .55, M); c.cbox(.05, y + .12, z - .04, .4, .05, l * .46, col(0x2b2f33)); for (let i = 0; i < 4; i++) c.cyl(.05 - .15 + i * .1, y + .16, z - .04, .014, .014, .03, col(0xb5381f), 7); c.cbox(-w * .3, y - .04, z - l * .22, .22, .17, .17, col(0x1c1f22)); c.cbox(-w * .3, y + .13, z - l * .22, .2, .02, .15, col(0xc9a227)); c.cyl(w * .28, y - .04, z + l * .16, .09, .09, .15, col(0xd9dcd6), 12); c.cyl(w * .28, y + .11, z + l * .16, .035, .035, .025, col(0x1d4f9e), 10); c.cbox(w * .24, y - .03, z - l * .25, .24, .14, .2, col(0x202326)); c.bar([.1, y + .1, z + l * .3], [-.3, y + .08, z + l * .36], .05, .05, D); c.cbox(0, y - .04, h1 - .01, w * .7, .1, .05, R); }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .35 }), g = this.ich = new T.Group(); car.std.push(m); this.i1 = new T.Mesh(b.build(), m); g.add(this.i1); if (this.kapot) { this.i2 = new T.Mesh(c.build(), m); g.add(this.i2); } else this.i2 = null; g.traverse(o => o.layers.set(1)); car.body.add(g); this.korsat(true);
  },
  // (x, z) nuqtada kuzovning eng yuqori joyi
  tepa(g, x, z) { const P = g.attributes.position.array, I = g.index && g.index.array; if (!I) return 0; let b = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, c = I[i + 1] * 3, d = I[i + 2] * 3, x0 = P[a] - x, z0 = P[a + 2] - z, x1 = P[c] - x, z1 = P[c + 2] - z, x2 = P[d] - x, z2 = P[d + 2] - z, u = x1 * z2 - x2 * z1, v = x2 * z0 - x0 * z2, w = x0 * z1 - x1 * z0; if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue; const S = u + v + w; if (S) b = Math.max(b, (u * P[a + 1] + v * P[c + 1] + w * P[d + 1]) / S); } return b; },
  hol() { return [0, 0, 0, 0, 0, 0, 0, 0, 0]; }, // old bamper, orqa bamper, kapot (1 osilgan, 2 tushgan), ko'zgular, chiroqlar (bit), old va orqa oyna darzi, qiyshiq g'ildirak
  tuzat(a) { const h = this.hol(); return Array.isArray(a) ? h.map((_, i) => isFinite(a[i]) ? +a[i] : 0) : h; },
  // k-qismni alohida mesh qilib ajratish: chegarasi shaderda tekis kesiladi, uchburchaklar faqat keraklisi olinadi
  ajrat(k) {
    const kesh = this.pt.kq || (this.pt.kq = {}), g = new T.Group(), U = this.U, B = U.uKb.value, H = U.uKh.value, K = U.uKm.value, in1 = k === 1 ? (x, y, z) => z > B.x - .03 && y < B.y + .03 : k === 2 ? (x, y, z) => z < B.z + .03 && y < B.w + .03 : k === 3 ? (x, y, z) => Math.abs(x) < H.x + .03 && z > H.y - .03 && z < H.z + .03 && y > H.w - .03 : (x, y, z) => (k === 4 ? x : -x) > K.x - .03 && y > K.y - .03 && z > K.z && z < K.w; let n = 0; const S = this.car.std, paint = this.car.paint;
    for (const [nm, src] of [['paint', paint], ['trim', S[1]], ['chrome', S[2]]]) { let e = kesh[nm + k]; if (!e) { const q = this.pt[nm], I = q && q.index && q.index.array; if (!I) continue; const P = q.attributes.position.array, o = []; for (let i = 0; i < I.length; i += 3) { let t = false; for (let j = 0; j < 3; j++) { const a = I[i + j] * 3; if (in1(P[a], P[a + 1], P[a + 2])) t = true; } if (t) o.push(I[i], I[i + 1], I[i + 2]); } e = kesh[nm + k] = new T.BufferGeometry(); for (const a in q.attributes) e.setAttribute(a, q.attributes[a]); e.setIndex(o); } if (!e.index.count) continue; n += e.index.count;
      const m = new T.MeshPhysicalMaterial({ vertexColors: true, color: src.color, metalness: src.metalness, roughness: src.roughness, clearcoat: src.clearcoat || 0, clearcoatRoughness: .05, envMap: src.envMap, envMapIntensity: src.envMapIntensity, side: T.DoubleSide }); m.userData.qs = { value: k }; Dent.inject(m); const x = new T.Mesh(e, m); x.userData.my = 1; x.layers.set(1); x.castShadow = true; g.add(x); }
    return n > 24 ? g : null;
  },
  quti(k) { const s = this.car.s, B = this.U.uKb.value, H = this.U.uKh.value; return k === 1 ? [0, (B.y + .22) / 2, s.L / 2 - .12, s.W / 2 * .9, .16, .13] : k === 2 ? [0, .42, -s.L / 2 + .12, s.W / 2 * .9, .16, .13] : k === 3 ? [0, this.ky, (H.y + H.z) / 2, H.x, .05, (H.z - H.y) / 2] : [(k === 4 ? 1 : -1) * (s.W / 2 + .06), .95, .72, .1, .07, .08]; },
  // holatni mashinaga qo'llash
  korsat(first) {
    const q = this.q, U = this.U, c = this.car; if (!c) return; const k4 = [q[0], q[1], q[2]]; U.uYoq.value.set(k4[0] ? 1 : 0, k4[1] ? 1 : 0, this.kapot && k4[2] ? 1 : 0, 0); U.uKo.value.set(q[3] ? 1 : 0, q[4] ? 1 : 0); U.uCh.value.set(q[5] & 1 ? 1 : 0, q[5] & 2 ? 1 : 0, q[5] & 4 ? 1 : 0, q[5] & 8 ? 1 : 0);
    const gl = c.s, y = gl.H * .78; U.uY1.value.set(q[6] ? Math.sign(q[6]) * gl.W * .2 : 0, y, 0, Math.abs(q[6])); U.uY2.value.set(q[7] ? Math.sign(q[7]) * gl.W * .18 : 0, y, 0, Math.abs(q[7])); this.i1.visible = !!(q[0] || q[1]); if (this.i2) this.i2.visible = !!q[2]; if (c.plates) { c.plates.forEach((p, i) => p.visible = !(q[i] && p.position.y < (i ? U.uKb.value.w : U.uKb.value.y))); }
    if (c.wheels[0]) { c.wheels.forEach(w => w.eg = 0); if (q[8]) c.wheels[q[8] > 0 ? 1 : 0].eg = Math.abs(q[8]); }
    for (const k of [1, 2, 3]) { const on = q[k - 1] === 1 && (k < 3 || this.kapot); if (on && !this.osma[k]) this.os(k); else if (!on && this.osma[k]) { c.body.remove(this.osma[k].g); delete this.osma[k]; } }
  },
  // osilib turgan qism: bamper bir chetidan, kapot orqa oshiq-moshig'idan
  os(k) { const m = this.ajrat(k); if (!m) return; const b = this.quti(k), g = new T.Group(), y = this.yon || 1, pv = k === 3 ? [0, this.ky, this.U.uKh.value.y] : [y * b[3] * .95, b[1] + .08, b[2]]; g.position.set(...pv); m.position.set(-pv[0], -pv[1], -pv[2]); g.add(m); m.traverse(o => { if (o.isMesh) { o.castShadow = false; this.car.std.push(o.material); } }); this.car.body.add(g); this.osma[k] = { g, k, y, a: 0, va: 0 }; },
  // uzilib ketish
  uz(k, P, v) { const m = this.ajrat(k); if (!m) return; const b = this.quti(k), G = this.car.body, g = new T.Group(); m.position.set(-b[0], -b[1], -b[2]); g.add(m); G.updateMatrixWorld(true); const p = new T.Vector3(b[0], b[1], b[2]).applyMatrix4(G.matrixWorld); g.quaternion.setFromRotationMatrix(G.matrixWorld); const s = Math.hypot(P.vx, P.vz), r = Math.random, q = Jism.add(g, p.x, p.y + .05, p.z, [P.vx * .75 + (r() - .5) * 3 + v[0], (k === 3 ? 4.5 : 1.6) + r() * 2 + s * .05, P.vz * .75 + (r() - .5) * 3 + v[1]], [r() * 8 - 4, r() * 6 - 3, r() * 8 - 4], b[3], b[4], b[5], 60); q.metal = k < 4; },
  // zarba: imp kuch, (lx, lz) urilgan nuqta mashina o'lchamida; true qaytsa tovush va kamera kuchliroq
  urdi(imp, lx, lz, P, n) {
    const q = this.q, s = this.car.s, fz = lz / (s.L / 2), fx = lx / (s.W / 2), yon = lx < 0 ? -1 : 1, B = this.S; this.yon = -yon; B.vr += clamp(-fx * imp * .16, -2.6, 2.6) * (Math.abs(fz) < .7 ? 1.5 : .7); B.vp += clamp(fz * imp * .1, -1.8, 1.8); if (imp > 6) B.vy += Math.min(3.1, imp * .13);
    const y0 = P.y, sh = Math.sin(P.h), ch = Math.cos(P.h), X = P.x + ch * lx + sh * lz, Z = P.z - sh * lx + ch * lz; Zarra.uchqun(X, y0 + .5, Z, P.vx * .5, P.vz * .5, Math.min(46, Math.round(imp * 3.2)), 2 + imp * .22, y0); if (imp > 5) for (let i = 0; i < 7; i++) Zarra.chang(X, y0 + .3, Z, P.vx * .2, P.vz * .2, [.55, .52, .48], y0, .8); if (imp < 5) return;
    const glass = (n, c) => Zarra.shisha(X, y0 + .75, Z, P.vx * .55, P.vz * .55, n, y0, c), tush = k => { this.uz(k, P, [n ? n[0] * 1.5 : 0, n ? n[1] * 1.5 : 0]); };
    if (Math.abs(fx) > .3 && Math.abs(fz) > .6) { const b = fz > 0 ? yon > 0 ? 1 : 2 : yon > 0 ? 4 : 8; if (!(q[5] & b)) { q[5] |= b; glass(22, fz > 0 ? [.8, .88, .9] : [.75, .12, .08]); } }
    for (const [i, ok] of [[0, fz > .62], [1, fz < -.62]]) if (ok && imp > 6.5 && q[i] < 2) { const st = q[i] === 1 || imp > 12 ? 2 : 1; if (st === 2) { const o = this.osma[i + 1]; if (o) { this.car.body.remove(o.g); delete this.osma[i + 1]; } tush(i + 1); } q[i] = st; }
    if (fz > .55 && imp > 9.5 && this.kapot && q[2] < 2) { const st = q[2] === 1 && imp > 12 || imp > 21 ? 2 : 1; if (st === 2) { const o = this.osma[3]; if (o) { this.car.body.remove(o.g); delete this.osma[3]; } tush(3); } q[2] = st; }
    if (Math.abs(fx) > .55 && fz > -.2 && imp > 5.5) { const i = yon > 0 ? 3 : 4; if (!q[i]) { q[i] = 1; tush(i + 1); glass(8); } }
    if (imp > 11) { const i = fz < -.4 ? 7 : 6; if (Math.abs(q[i]) < .9) { q[i] = yon * Math.min(1.1, Math.abs(q[i]) + imp * .028); glass(Math.min(40, imp * 2)); } }
    if (imp > 15 && fz > .3 && !q[8]) q[8] = yon * .09; if (imp > 8) this.bolak(X, y0 + .5, Z, P.vx, P.vz, Math.min(5, Math.round(imp / 4)), this.car.paint.color); this.korsat();
  },
  // kichik bo'laklar: plastmassa, panel parchasi, g'ildirak qopqog'i
  GE: null,
  bolak(x, y, z, vx, vz, n, c) {
    if (!this.GE) { const mk = f => { const b = new Bag(); f(b); return b.build(); }, W = col(0xffffff), K = col(0x1b1d20); this.GE = [[mk(b => { b.cbox(0, -.02, 0, .34, .04, .16, W); b.cbox(.12, .02, 0, .08, .05, .16, W); }), 1, .17, .03, .08], [mk(b => { b.cbox(0, -.015, 0, .22, .03, .09, K); b.cbox(-.06, .015, .02, .05, .04, .05, K); }), 0, .11, .02, .05], [mk(b => { b.cyl(0, -.015, 0, .17, .16, .03, col(0xa9adb1), 18); for (let i = 0; i < 6; i++) b.cbox(Math.cos(i * 1.047) * .09, .015, Math.sin(i * 1.047) * .09, .05, .012, .05, col(0x6d7175)); }), 0, .12, .018, .12], [mk(b => { b.cbox(0, -.05, 0, .62, .1, .05, W); b.cbox(0, -.04, .03, .5, .05, .02, K); }), 1, .31, .05, .04]]; }
    for (let i = 0; i < n; i++) { const e = this.GE[Math.floor(Math.random() * (n > 3 && i === 0 ? 4 : 3))], r = Math.random, m = new T.Mesh(e[0], new T.MeshLambertMaterial({ vertexColors: true, color: e[1] && c ? c : 0xffffff })); m.userData.my = 1; m.castShadow = true; const q = Jism.add(m, x + (r() - .5) * .5, y, z + (r() - .5) * .5, [vx * (.3 + r() * .6) + (r() - .5) * 5, 1.5 + r() * 3.2, vz * (.3 + r() * .6) + (r() - .5) * 5], [r() * 16 - 8, r() * 16 - 8, r() * 16 - 8], e[2], e[3], e[4], 30); q.metal = e[1]; }
  },
  tozala() { this.q.fill(0); Object.assign(this.S, { y: 0, vy: 0, r: 0, vr: 0, p: 0, vp: 0 }); this.korsat(); },
  // har kadr: kuzov prujinasi, osilgan qismlar tebranishi
  step(dt, P, time) {
    const B = this.S, n = Math.max(1, Math.ceil(dt / .012)), g = dt / n; for (let i = 0; i < n; i++) { B.vr += (-B.r * 70 - B.vr * 5.5) * g; B.r += B.vr * g; B.vp += (-B.p * 90 - B.vp * 7) * g; B.p += B.vp * g; if (B.y > 0 || B.vy > 0) { B.vy -= 9.8 * g; B.y += B.vy * g; if (B.y < 0) { B.y = 0; if (B.vy < -1.4) { B.vp -= B.vy * .22; B.vy *= -.25; } else B.vy = 0; } } } B.r = clamp(B.r, -.42, .42); B.p = clamp(B.p, -.2, .2);
    const sp = P.sp; for (const k in this.osma) { const o = this.osma[k]; if (o.k === 3) { const wt = .1 + Math.min(.62, Math.max(0, P.vf) * .016) + Math.sin(time * 13) * .035 * Math.min(1, sp / 9) + B.vy * .05 + Math.sin(time * 5.3) * .05 * Math.min(1, sp / 14); o.va += ((wt - o.a) * 60 - o.va * 6) * dt; o.a = clamp(o.a + o.va * dt, .04, 1.15); o.g.rotation.x = -o.a; } else { const wt = .17 + Math.sin(time * 21) * .012 * Math.min(1, sp / 6) + B.y * .3; o.va += ((wt - o.a) * 80 - o.va * 5) * dt; o.a = clamp(o.a + o.va * dt, 0, .5); o.g.rotation.z = o.y * o.a; o.g.rotation.y = o.y * (o.k === 1 ? 1 : -1) * .07;
      if (sp > 4 && Math.random() < dt * 34) { const b = this.quti(o.k), x = -o.y * b[3] * .9, z = b[2], s = Math.sin(P.h), c = Math.cos(P.h); Zarra.uchqun(P.x + c * x + s * z, P.y + .06, P.z - s * x + c * z, P.vx * .35, P.vz * .35, 2, 1.8, P.y); } } }
  },
  // ---- Trafik mashinalari: old yoki orqa qismi eziladi (har nusxada alohida), aylanib ketadi ----
  trafik(m, gil) { const old = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : ''; m.onBeforeCompile = (s, r) => { if (old) old.call(m, s, r); s.vertexShader = 'attribute vec4 ez;\n' + (gil ? 'attribute vec2 gl;\n' : '') + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (gil ? 'mat2 gR=mat2(cos(ez.w),sin(ez.w),-sin(ez.w),cos(ez.w));if(gl.x>0.)objectNormal.yz=gR*objectNormal.yz;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
${gil ? 'if(gl.x>0.)transformed.yz=gR*(transformed.yz-gl)+gl;' : ''}
if(ez.x+ez.y>0.){float n=.62+.5*sin(position.x*6.+ez.z*9.)*sin(position.y*10.+ez.z*5.),f=smoothstep(.7,2.,position.z),o=smoothstep(.7,2.,-position.z);transformed.z+=(ez.y*o-ez.x*f)*n;transformed.y+=(ez.x*f+ez.y*o)*.22*sin(position.z*9.+position.x*4.);transformed.x*=1.-.12*(ez.x*f+ez.y*o)*n;}`); }; m.customProgramCacheKey = () => key + (gil ? 'ez5g' : 'ez4'); m.needsUpdate = true; },
  // c - trafik yoki turgan mashina; v - nisbiy tezlik, (nx, nz) undan o'yinchiga, (q) c ustidagi nuqta (+ old)
  mashina(c, v, nx, nz, q, m) {
    const L = DIM[c.t][0], h = c.h + (c.oh || 0), d = clamp((v - 3) * .022, 0, .2); c.ez = c.ez || [0, 0, Math.random(), 0]; const i = Math.abs(nx * Math.sin(h) + nz * Math.cos(h)) > .5 || Math.abs(q) > L * .6 ? q >= 0 ? 0 : 1 : -1; if (i >= 0) c.ez[i] = Math.min(.42, c.ez[i] + d);
    if ('stun' in c) { const e = (1 - m) * v; c.kx = (c.kx || 0) - nx * e * .9; c.kz = (c.kz || 0) - nz * e * .9; c.ks = (c.ks || 0) + clamp((Math.cos(h) * q * nx - Math.sin(h) * q * nz) * v * .07, -3, 3); c.vr = (c.vr || 0) + clamp((nx * Math.cos(h) - nz * Math.sin(h)) * v * -.14, -2.2, 2.2); if (v > 10) { c.wreck = 14 + Math.random() * 8; c.tut = 1; } }
    if (v > 6 && c.t !== 'bus') { const x = c.x + Math.sin(h) * q + nx * .7, z = c.z + Math.cos(h) * q + nz * .7; this.bolak(x, .6, z, -nx * v * .3, -nz * v * .3, v > 11 ? 4 : 2, c.c); Zarra.shisha(x, .8, z, -nx * v * .25, -nz * v * .25, v > 11 ? 26 : 12, 0); }
  }
};
