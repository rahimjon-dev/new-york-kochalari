// Ko'p nusxali modellar: Blender'da yasalgan uy, ombor, devor, darvoza (bino/uylar.bin) va daraxtlar.
// Bitta model xaritadagi har bir uyning haqiqiy bo'yi va eniga cho'ziladi; faqat yaqin va oldindagilari chiziladi.
const Nusxa = {
  m: null, K: {}, S: [], D: [], far: 800, last: null, G: 60,
  load() { return this.w || (this.w = olib('bino/uylar.bin').then(b => { this.parse(b); if (this.scene) this.init(this.scene); }).catch(e => console.warn('uylar', e))); },
  parse(buf) {
    const n = new Uint32Array(buf, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), m = this.m = {};
    for (const [nm, lod, o, nv, ni] of h) { const b = 4 + n + o, a = new Int16Array(buf, b, nv * 10), q = new Int8Array(buf, b, nv * 20), u = new Uint8Array(buf, b, nv * 20), g = new T.BufferGeometry(), P = new Float32Array(nv * 3), k = new Float32Array(nv), tt = new Int8Array(nv * 4), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4);
      for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) P[i * 3 + j] = a[i * 10 + j] / 500; k[i] = a[i * 10 + 3]; for (let j = 0; j < 4; j++) { tt[i * 4 + j] = q[i * 20 + 8 + j]; N[i * 4 + j] = q[i * 20 + 12 + j]; C[i * 4 + j] = u[i * 20 + 16 + j]; } }
      const A = (x, s, z) => new T.BufferAttribute(x, s, z); g.setAttribute('position', A(P, 3)); g.setAttribute('kd', A(k, 1)); g.setAttribute('tt', A(tt, 4, true)); g.setAttribute('normal', A(N, 4, true)); g.setAttribute('color', A(C, 4, true)); g.setIndex(A(new Uint16Array(buf.slice(b + nv * 20, b + nv * 20 + ni * 2)), 1)); (m[nm] = m[nm] || [])[lod] = g; }
  },
  U: { uWin: { value: 0 }, uGl: { value: new T.Color(.4, .5, .6) } },
  // bino o'lchamiga cho'zish: M ustunlari uzunligi = yarim bo'y, balandlik, yarim en
  vs(s, depth) {
    s.vertexShader = 'attribute vec4 tt;attribute float kd;\n#ifndef DP\nattribute vec4 rk;varying vec4 vK;varying vec4 vL;\n#endif\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 nS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
float hp=mod(floor(kd/8.),8.)-1.;vec3 qq=tt.xyz*nS+position+vec3(hp*nS.z,tt.w*nS.z,0.);vec3 transformed=qq/nS;`);
    if (depth) return; s.uniforms.uWin = this.U.uWin; s.uniforms.uGl = this.U.uGl; s.uniforms.uDt = Glow.U.t;
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 nS0=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec3 objectNormal=normal*nS0;')
      .replace('#include <color_vertex>', `float sl=mod(kd,8.);vec3 cc=pow(color.rgb,vec3(2.2));vec3 fc=rk.w<.55?vec3(.86):rk.w<.75?vec3(.05,.2,.36):rk.w<.9?vec3(.2,.075,.03):vec3(.04,.22,.12);
vColor.rgb=sl<.5?cc:sl<1.5?cc*instanceColor:sl<2.5?cc*rk.rgb:sl<3.5?cc:cc*fc;float gi=floor(kd/64.);float rn=fract(sin(gi*12.9898+rk.w*478.233)*43758.5453);vK=vec4(sl,rn,rk.w,0.);`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvL=vec4(abs(normal.x)>abs(normal.z)?qq.z:qq.x,qq.y,normal.y,-mvPosition.z);');
    s.fragmentShader = 'varying vec4 vK;varying vec4 vL;uniform float uWin;uniform vec3 uGl;\n' + Deraza.GL() + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if(vK.x>1.5&&vK.x<2.5&&vL.z>.3){float w=smoothstep(70.,12.,vL.w);float a=sin(vL.x*42.),b=smoothstep(.04,.0,abs(fract(vL.y*1.25)-.5)-.46);diffuseColor.rgb*=1.+w*(.13*a-.16*b);}
else if(vK.x>.5&&vK.x<1.5){float w=smoothstep(45.,8.,vL.w);float q=fract(sin(dot(floor(vL.xy*vec2(9.,11.)),vec2(12.9,78.2))+vK.z*9.)*43758.5);diffuseColor.rgb*=1.+w*(q-.5)*.1;}
else if(vK.x>2.5&&vK.x<3.5){diffuseColor.rgb=mix(diffuseColor.rgb,uGl,.16+.3*vK.y*(1.-uWin));}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vK.x>2.5&&vK.x<3.5)totalEmissiveRadiance+=uWin*1.1*dzYon(vK.y)*dzRang(vK.y)*(.84+.16*sin(vL.x*7.+vK.y*40.));');
  },
  init(scene) {
    this.scene = scene; this.K = {}; this.last = null; if (!this.m) return;
    const M = this.mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.FrontSide }); M.onBeforeCompile = s => { Snow.inject(s, 1); s.vertexShader = s.vertexShader.replace('sN=mat3(instanceMatrix)*sN', 'sN=mat3(instanceMatrix)*(normal/nS)'); this.vs(s); }; M.customProgramCacheKey = () => 'nusxa';
    this.dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); this.dep.onBeforeCompile = s => { s.vertexShader = '#define DP\n' + s.vertexShader; this.vs(s, 1); }; this.dep.customProgramCacheKey = () => 'nusxaD';
    // har tur: [yaqin, o'rta] radius va sig'im; uzoq nusxa umumiy
    const cap = { u: [130, 700], q: [40, 260], o: [90, 500], a: [40, 200], j: [40, 160], J: [30, 120], d: [220, 1500], g: [90, 700], s: [60, 260] }, R = { u: [48, 190], q: [60, 230], o: [36, 140], a: [70, 420], j: [60, 260], J: [60, 260], d: [34, 260], g: [44, 260], s: [40, 280] };
    for (const nm in this.m) { const c = cap[nm[0]], g = this.m[nm]; this.K[nm] = { R: R[nm[0]], im: [this.mk(g[0], c[0], 1), this.mk(g[1], c[1], nm[0] !== 's')], far: g[2] ? (nm[0] === 'u' ? (nm[1] === '1' ? 'F1' : 'F0') : nm[0] === 'a' ? 'Fa' : nm[0] === 'o' ? 'Fo' : 'Fq') : null }; }
    for (const [k, g, c] of [['F0', 'u04', 9000], ['F1', 'u14', 6000], ['Fa', 'a6', 900], ['Fo', 'o0', 3000], ['Fq', 'q4', 1600]]) this.K[k] = { im: [this.mk(this.m[g][2], c)] };
  },
  mk(g0, cap, sh) { const g = new T.BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); const im = new T.InstancedMesh(g, this.mat, cap), A = (a, s, n) => { const b = new T.InstancedBufferAttribute(a, s, n); b.setUsage(T.DynamicDrawUsage); return b; }; im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.instanceColor = A(new Float32Array(cap * 3), 3); im.rk = A(new Float32Array(cap * 4), 4); g.setAttribute('rk', im.rk); im.count = 0; im.n = 0; im.cap = cap; im.visible = false; im.frustumCulled = false; im.matrixAutoUpdate = false; im.customDepthMaterial = this.dep; im.castShadow = !!sh; im.receiveShadow = true; this.scene.add(im); return im; },
  // ro'yxat: [tur, x, z, burchak, yarim bo'y, balandlik, yarim en, devor rangi, tom rangi]
  set(L, C = this.G) {
    const n = L.length, s = { n, x: new Float32Array(n), z: new Float32Array(n), y: new Float32Array(n), c: new Float32Array(n), s: new Float32Array(n), d: new Float32Array(n * 3), w: new Float32Array(n * 3), r: new Float32Array(n * 4), k: new Uint8Array(n), nm: [], C: new Map() }, ix = new Map();
    const o = L.map((q, i) => [Math.floor(q[1] / C), Math.floor(q[2] / C), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]); s.b = this.chet(o);
    o.forEach(([a, b, i], j) => { const q = L[i], key = a * 4096 + b, c = s.C.get(key); if (c) c[1] = j + 1; else s.C.set(key, [j, j + 1, (a + .5) * C, (b + .5) * C]); if (!ix.has(q[0])) { ix.set(q[0], s.nm.length); s.nm.push(q[0]); } s.k[j] = ix.get(q[0]); s.x[j] = q[1]; s.z[j] = q[2]; s.y[j] = Land.h(q[1], q[2]); s.c[j] = Math.cos(q[3]); s.s[j] = Math.sin(q[3]); s.d.set([q[4], q[5], q[6]], j * 3); s.w.set([q[7].r, q[7].g, q[7].b], j * 3); s.r.set([q[8].r, q[8].g, q[8].b, rnd()], j * 4); });
    this.S.push(s); this.last = null; return s;
  },
  put(im, s, i) {
    if (im.n >= im.cap) return; const n = im.n++, A = im.instanceMatrix.array, o = n * 16, c = s.c[i], q = s.s[i], l = s.d[i * 3], h = s.d[i * 3 + 1], w = s.d[i * 3 + 2]; A[o] = c * l; A[o + 1] = 0; A[o + 2] = q * l; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = h; A[o + 6] = 0; A[o + 7] = 0; A[o + 8] = -q * w; A[o + 9] = 0; A[o + 10] = c * w; A[o + 11] = 0; A[o + 12] = s.x[i]; A[o + 13] = s.y[i]; A[o + 14] = s.z[i]; A[o + 15] = 1;
    const B = im.instanceColor.array, D = im.rk.array; B[n * 3] = s.w[i * 3]; B[n * 3 + 1] = s.w[i * 3 + 1]; B[n * 3 + 2] = s.w[i * 3 + 2]; D[n * 4] = s.r[i * 4]; D[n * 4 + 1] = s.r[i * 4 + 1]; D[n * 4 + 2] = s.r[i * 4 + 2]; D[n * 4 + 3] = s.r[i * 4 + 3];
  },
  // shu nuqta ustida daraxt bormi
  soya(x, z) { const G = this.G, k = Math.floor(x / G) * 4096 + Math.floor(z / G); for (const s of this.D) { const c = s.C.get(k); if (c) for (let i = c[0]; i < c[1]; i++) if (Math.hypot(s.x[i] - x, s.z[i] - z) < 2.8) return true; } return false; },
  // daraxtlar: t[i] - {hi: [meshlar], lo: [meshlar]}; ma'lumot: x, z, bo'y, kenglik, rang
  tree(i, hi, lo) { this.T = this.T || []; this.T[i] = { hi, lo }; },
  wood(L) { const C = this.G, n = L.length, s = { n, x: new Float32Array(n), z: new Float32Array(n), y: new Float32Array(n), c: new Float32Array(n), s: new Float32Array(n), h: new Float32Array(n), k: new Uint8Array(n), w: new Float32Array(n * 3), C: new Map() }; const o = L.map((q, i) => [Math.floor(q[1] / C), Math.floor(q[2] / C), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); s.b = this.chet(o);
    o.forEach(([a, b, i], j) => { const q = L[i], key = a * 4096 + b, c = s.C.get(key), r = rnd() * 6.28; if (c) c[1] = j + 1; else s.C.set(key, [j, j + 1, (a + .5) * C, (b + .5) * C]); s.k[j] = q[0]; s.x[j] = q[1]; s.z[j] = q[2]; s.y[j] = Land.h(q[1], q[2]); s.h[j] = q[3]; s.c[j] = Math.cos(r) * q[3] * q[4]; s.s[j] = Math.sin(r) * q[3] * q[4]; s.w.set([q[5].r, q[5].g, q[5].b], j * 3); }); this.D.push(s); this.last = null; return s; },
  chet(o) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of o) { if (q[0] < a) a = q[0]; if (q[0] > b) b = q[0]; if (q[1] < c) c = q[1]; if (q[1] > d) d = q[1]; } return [a, b, c, d]; },
  del(s) { this.S = this.S.filter(q => q !== s); this.D = this.D.filter(q => q !== s); this.last = null; },
  run(cam, k, far) {
    const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, X = e[12], Z = e[14], fx = -e[8] / l, fz = -e[10] / l, L = this.last; if (L && L[5] === k && L[4] === far && Math.abs(L[0] - X) < 1.2 && Math.abs(L[1] - Z) < 1.2 && L[2] * fx + L[3] * fz > .9995) return; this.last = [X, Z, fx, fz, far, k];
    const all = []; for (const n in this.K) for (const im of this.K[n].im) { im.n = 0; all.push(im); } const TT = this.T || []; for (const t of TT) if (t) for (const q of [t.hi, t.lo]) { q[0].n = 0; all.push(...q); }
    const cells = (s, R, fn) => { const G = this.G, r = R + G * .75, E = s.b, a1 = Math.min(E[1], Math.floor((X + R) / G)), b0 = Math.max(E[2], Math.floor((Z - R) / G)), b1 = Math.min(E[3], Math.floor((Z + R) / G)); for (let a = Math.max(E[0], Math.floor((X - R) / G)); a <= a1; a++) for (let b = b0; b <= b1; b++) { const c = s.C.get(a * 4096 + b); if (!c) continue; const dx = c[2] - X, dz = c[3] - Z, d = Math.hypot(dx, dz); if (d > r || (d > 90 && dx * fx + dz * fz < d * .42 - 45)) continue; fn(c[0], c[1]); } };
    const see = (dx, dz, d) => d < 44 || dx * fx + dz * fz > d * .42;
    if (this.m) for (const s of this.S) { const K = s.nm.map(n => this.K[n]); cells(s, s.R ? Math.min(far, s.R) : far, (a, b) => { for (let i = a; i < b; i++) { const dx = s.x[i] - X, dz = s.z[i] - Z, q = K[s.k[i]], d = Math.hypot(dx, dz) - Math.min(30, s.d[i * 3]) * .7; if (d > 44 && !see(dx, dz, d)) continue; if (d < q.R[0] * k) this.put(q.im[0].n < q.im[0].cap ? q.im[0] : q.im[1], s, i); else if (d < q.R[1] * k) this.put(q.im[1], s, i); else if (q.far && d < far) this.put(this.K[q.far].im[0], s, i); } }); }
    if (TT.length) for (const s of this.D) cells(s, 420 * k, (a, b) => { for (let i = a; i < b; i++) { const dx = s.x[i] - X, dz = s.z[i] - Z, d = Math.hypot(dx, dz), t = TT[s.k[i]]; if (!t || d > 420 * k || !see(dx, dz, d)) continue; const q = d < 62 * k && t.hi[0].n < t.hi[0].cap ? t.hi : t.lo, n = q[0].n; if (n >= q[0].cap) continue; q[0].n++; const A = q[0].instanceMatrix.array, o = n * 16, h = s.h[i]; A[o] = s.c[i]; A[o + 1] = 0; A[o + 2] = -s.s[i]; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = h; A[o + 6] = 0; A[o + 7] = 0; A[o + 8] = s.s[i]; A[o + 9] = 0; A[o + 10] = s.c[i]; A[o + 11] = 0; A[o + 12] = s.x[i]; A[o + 13] = s.y[i]; A[o + 14] = s.z[i]; A[o + 15] = 1; q[1].instanceColor.array.set(s.w.subarray(i * 3, i * 3 + 3), n * 3); } });
    for (const t of TT) if (t) for (const q of [t.hi, t.lo]) for (let j = 1; j < q.length; j++) q[j].n = q[0].n;
    for (const im of all) { im.count = im.n; im.visible = im.n > 0; if (!im.n) continue; const u = (a, s) => { a.updateRange.offset = 0; a.updateRange.count = im.n * s; a.needsUpdate = true; }; if (!im.shared) u(im.instanceMatrix, 16); if (im.instanceColor && !im.sharedC) u(im.instanceColor, 3); if (im.rk) u(im.rk, 4); }
  },
  // uy turini o'lchamiga qarab tanlash: t - 0 uy, 1 omborcha, 2 ikki qavatli, 3 sex, 4 idora
  HC: [0xf0e9da, 0xe9d9ba, 0xdfe7ea, 0xf4efe6, 0xe8c9a0, 0xd3dfe2, 0xf1e2c6, 0xe2ddd2, 0xd9c6a8, 0xeadfd0].map(col), BR: [0xc98f6a, 0xb9775a, 0xcf9d78, 0xc4825f, 0xd8b08c].map(col), RF: [0x8f918f, 0x9a9b97, 0xa3a19a, 0xa89f90, 0xb3a794, 0x9d9f9c, 0x8c857a, 0x7f4438, 0x84503f, 0x6f3f30, 0x6e4a38, 0x3c5c4a, 0x3a5674, 0x4a5a68].map(col), IN: [0xe2e4e4, 0xcfd6d8, 0xd9d2c2, 0xb9c6cc, 0xd6cdb9].map(col),
  uy(t, x, z, hl, hw, a, sd, rc) { // sd: 0..1 tasodif
    const f = k => { const v = Math.sin(sd * 917.3 + k * 78.233 + x * .37 + z * .71) * 43758.5453; return v - Math.floor(v); }, L = hl * 2, W = Math.min(hl, hw), q = .88 + f(1) * .16, br = c => new T.Color(c.r * q, c.g * q, c.b * q), HC = this.HC, P = (l, k) => l[Math.floor(f(k) * l.length)], roof = rc || br(this.RF[Math.floor(f(2) ** 1.35 * this.RF.length)]); let nm, h, w;
    if (t === 1) { nm = f(3) < .72 || hl < 1.7 ? 'o0' : 'o1'; h = 2.1 + f(4) * .5; w = br(f(5) < .4 ? P(this.BR, 6) : P(HC, 6)); }
    else if (t === 3) { nm = L < 20 ? 'a3' : L < 42 ? 'a6' : 'a10'; h = clamp(3.6 + hw * .22, 4, 9.5); w = br(P(this.IN, 6)); }
    else if (t === 4) { const two = f(3) < .4 && W > 5; nm = (two ? 'J' : 'j') + (L < 24 ? 5 : 9); h = two ? 6.8 : 3.6; w = br(P(HC, 6)); }
    else if (t === 2 && L > 7) { nm = L < 11 ? 'q3' : L < 15.5 ? 'q4' : 'q6'; h = 6.4; w = br(P(HC, 6)); }
    else { const n = L < 4.6 ? 1 : L < 7.4 ? 2 : L < 10.8 ? 3 : L < 14.8 ? 4 : L < 21 ? 6 : 8; let st = f(3) < .42 ? 0 : f(3) < .7 ? 1 : 2; if (st === 0 && W > 5) st = 2; nm = 'u' + st + n; h = [2.85, 2.95, 3.2][st] + f(4) * .35; if (n === 1) h = 2.6; w = br(st === 1 && f(5) < .72 ? P(this.BR, 6) : P(HC, 6)); }
    return [nm, x, z, a, Math.max(1.3, hl), h, Math.max(1, hw), w, roof];
  },
  // hovli devori chizig'i -> devor bo'laklari va darvozalar; col - to'qnashuv
  FC: [0xf1ece0, 0xe7dcc4, 0xd9e2e4, 0xeccfa8, 0xe3ddd0, 0xf4f1ea, 0xd8c9b0].map(col), GC: [0x1f5a40, 0x274f78, 0x5a3520, 0x6a1f1c, 0x4a5560, 0x2a6462, 0x33373a].map(col), PC: [0x8a8f92, 0x35608a, 0x3e6a50, 0x7a4a34, 0xb9b4a8].map(col),
  devor(p, o, inner) {
    let left = rr(9, 18), kd = rnd() < .5 ? 1 : 0, k = pick(this.FC), h = rr(1.9, 2.35), rf = pick(this.PC); const nw = () => { left = rr(10, 20); const r = rnd(); kd = r < .4 ? 1 : r < .72 ? 0 : r < .9 ? 2 : 3; k = pick(kd === 2 ? this.BR : this.FC); h = rr(1.9, 2.35); rf = pick(this.PC); };
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < .35) continue; const u = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], an = Math.atan2(u[1], u[0]), P = (s, n) => [a[0] + u[0] * (s + n / 2), a[1] + u[1] * (s + n / 2)]; let s = 0;
      const seg = (s0, n) => { if (n < .12) return; const m = P(s0, n); o.push([inner ? 'd0' : 'd' + kd, m[0], m[1], an, n / 2 + .03, inner ? h * .92 : h, .1, k, rf]); };
      while (s < l - .01) { const n = Math.min(l - s, left); if (!inner && n > 6.8) { const g = Math.floor(rnd() * 3), w = [2.12, 2.27, 2.02][g], t = n * rr(.35, .65); seg(s, t - w); seg(s + t + w, n - t - w); const m = P(s + t, 0); o.push(['g' + g, m[0], m[1], an, 1, 1, 1, k, pick(this.GC)]); } else seg(s, n); s += n; left -= n; if (left < .05) nw(); } }
  }
};
