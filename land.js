// Quvasoy relyefi: shahar atrofidagi haqiqiy adirlar, yer rangi va uzoqdagi tog'lar
const Land = {
  init() {
    const un = a => { const o = []; for (const v of a) if (v < 0) for (let i = 0; i < -v; i++) o.push(0); else o.push(v); return o; };
    [this.x, this.z, this.g, this.w, this.d] = QT.x; this.H = Float32Array.from(un(QT.h), v => v / 2); [this.X, this.Z, this.G, this.W, this.D] = QT.o; this.O = Float32Array.from(un(QT.H)); { const w = Math.floor((this.w - 1) / 5) * 5 + 1; this.n = Math.floor((this.d - 1) / 5) * 5 + 1; const H = new Float32Array(w * this.n); for (let j = 0; j < this.n; j++) H.set(this.H.subarray(j * this.w, j * this.w + w), j * w); this.H = H; this.w = w; this.d = this.n; } // tashqi yirik to'rga karrali
    // chetdagi nuqtalar tashqi yirik to'rga moslanadi: yoriq qolmaydi
    const k = this.G / this.g, at = (i, j) => this.O[j * this.W + i], i0 = (this.x - this.X) / this.G, j0 = (this.z - this.Z) / this.G, S = (i, j, v) => this.H[j * this.w + i] = v;
    const e = (i, j) => { const a = i / k + i0, b = j / k + j0, x = Math.floor(a), y = Math.floor(b), u = a - x, v = b - y; return lerp(lerp(at(x, y), at(Math.min(this.W - 1, x + 1), y), u), lerp(at(x, Math.min(this.D - 1, y + 1)), at(Math.min(this.W - 1, x + 1), Math.min(this.D - 1, y + 1)), u), v); };
    for (let i = 0; i < this.w; i++) { S(i, 0, e(i, 0)); S(i, this.n - 1, e(i, this.n - 1)); } for (let j = 0; j < this.n; j++) { S(0, j, e(0, j)); S(this.w - 1, j, e(this.w - 1, j)); }
  },
  h(x, z) { const a = (x - this.x) / this.g, b = (z - this.z) / this.g, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= this.w - 1 || j >= this.n - 1) return 0; const u = a - i, v = b - j, H = this.H, o = j * this.w + i, p = H[o + 1], q = H[o + this.w]; return u + v < 1 ? H[o] + (p - H[o]) * u + (q - H[o]) * v : H[o + this.w + 1] + (q - H[o + this.w + 1]) * (1 - u) + (p - H[o + this.w + 1]) * (1 - v); },
  slope(x, z) { return [(this.h(x + 2, z) - this.h(x - 2, z)) / 4, (this.h(x, z + 2) - this.h(x, z - 2)) / 4]; },
  // butun hudud 1200 m bo'laklarga bo'lingan: yaqini 40 m to'r, uzog'i 200 m; chetlari pastga bukilgan, yoriq ko'rinmaydi
  build(scene, M) {
    const nrm = (H, W, D, i, j, G) => { const a = H[j * W + Math.min(W - 1, i + 1)] - H[j * W + Math.max(0, i - 1)], b = H[Math.min(D - 1, j + 1) * W + i] - H[Math.max(0, j - 1) * W + i], l = Math.hypot(a, 2 * G, b); return [-a / l * 127, 254 * G / l, -b / l * 127]; }, grid = (X, Z, G, W, D, H, i0, j0, nx, nz, st, skip) => {
      const p = [], n = [], ix = [], w = Math.ceil(nx / st), d = Math.ceil(nz / st), at = i => Math.min(i0 + nx, i0 + i * st), bt = j => Math.min(j0 + nz, j0 + j * st), V = (i, j, dn) => { p.push(X + i * G, H[j * W + i] - .12 - dn, Z + j * G); n.push(...nrm(H, W, D, i, j, G), 0); return p.length / 3 - 1; };
      for (let j = 0; j <= d; j++) for (let i = 0; i <= w; i++) V(at(i), bt(j), 0); const q = w + 1; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { if (skip && skip(X + (at(i) + st / 2) * G, Z + (bt(j) + st / 2) * G)) continue; const a = j * q + i; ix.push(a, a + q, a + 1, a + 1, a + q, a + q + 1); }
      if (!skip) { const s = (l, f) => { const r = l.map(([i, j]) => [j * q + i, V(at(i), bt(j), 14)]); for (let k = 1; k < r.length; k++) { const [a, c] = r[k - 1], [b, e] = r[k]; if (f) ix.push(a, b, c, b, e, c); else ix.push(a, c, b, b, c, e); } }, R = m => Array.from({ length: m + 1 }, (_, i) => i); s(R(w).map(i => [i, 0]), 1); s(R(w).map(i => [i, d]), 0); s(R(d).map(j => [0, j]), 0); s(R(d).map(j => [w, j]), 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(n), 4, true)); g.setIndex(ix); g.computeBoundingSphere(); return g; };
    const x1 = this.x + (this.w - 1) * this.g, z1 = this.z + (this.n - 1) * this.g;
    const L = new T.TextureLoader(), tex = f => { const t = L.load(f); t.anisotropy = 4; return t; }, U = { tA: { value: tex('yer.jpg') }, tC: { value: tex('yer3.jpg') }, bC: { value: new T.Vector4(...QT.sat3) }, tB: { value: tex('yer2.jpg') }, bA: { value: new T.Vector4(...QT.sat) }, bB: { value: new T.Vector4(this.X, this.Z, (this.W - 1) * this.G, (this.D - 1) * this.G) } }, m = M.dirt;
    const old = m.onBeforeCompile; m.onBeforeCompile = s => { if (old) old(s); Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vLd;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLd=position;').replace('#include <uv_vertex>', 'vUv=vec2(position.x,-position.z)/11.;').replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\n{float hy=smoothstep(3.,40.,position.y);fogDepth=min(fogDepth*mix(1.,.2,hy),mix(1100.,620.,hy)+fogDepth*.03);}\n#endif');
      s.fragmentShader = 'varying vec3 vLd;uniform sampler2D tA,tB,tC;uniform vec4 bA,bB,bC;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q1=(vLd.xz-bA.xy)/bA.zw,q2=(vLd.xz-bB.xy)/bB.zw;vec2 q3=(vLd.xz-bC.xy)/bC.zw;vec3 g1=texture2D(tA,vec2(q1.x,1.-q1.y)).rgb,g2=texture2D(tB,vec2(q2.x,1.-q2.y)).rgb,g3=texture2D(tC,vec2(q3.x,1.-q3.y)).rgb;vec2 e3=smoothstep(vec2(0.),vec2(.02),q3)*smoothstep(vec2(1.),vec2(.98),q3);g2=mix(g2,g3,e3.x*e3.y);vec2 ed=smoothstep(vec2(0.),vec2(.03),q1)*smoothstep(vec2(1.),vec2(.97),q1);vec3 gr=mix(g2,g1,ed.x*ed.y);gr=pow(gr,vec3(1.6))*vec3(.35,.34,.325);
float dv=length(vLd-cameraPosition);vec3 dt=texture2D(map,vUv).rgb,d2=texture2D(map,vUv*.13).rgb;float da=dot(dt,vec3(.333))/.19,db=dot(d2,vec3(.333))/.19;float d3=dot(texture2D(map,vUv*.37+.31).rgb,vec3(.333))/.19;gr*=mix(pow(da,1.5)*1.2,.7,smoothstep(20.,240.,dv))*mix(db,1.,smoothstep(500.,2500.,dv)*.6)*mix(pow(d3,1.6),1.,smoothstep(60.,420.,dv));float ny=fract(sin(dot(floor(vLd.xz*7.),vec2(12.9,78.2)))*43758.5);gr*=1.+(ny-.5)*.22*smoothstep(26.,6.,dv);diffuseColor.rgb*=gr;`); };
    const o = m.customProgramCacheKey; m.customProgramCacheKey = () => 'yer' + (o ? o.call(m) : ''); const add = (g, v) => { const x = new T.Mesh(g, m); x.receiveShadow = true; x.layers.set(1); x.matrixAutoUpdate = false; x.visible = v; scene.add(x); return x; };
    add(grid(this.X, this.Z, this.G, this.W, this.D, this.O, 0, 0, this.W - 1, this.D - 1, 1, (x, z) => x > this.x && x < x1 && z > this.z && z < z1), true).frustumCulled = false; this.B = []; const S = 30;
    for (let j = 0; j < this.n - 1; j += S) for (let i = 0; i < this.w - 1; i += S) { const a = Math.min(S, this.w - 1 - i), b = Math.min(S, this.n - 1 - j), q = st => grid(this.x, this.z, this.g, this.w, this.n, this.H, i, j, a, b, st); this.B.push({ x0: this.x + i * 40, z0: this.z + j * 40, x1: this.x + (i + a) * 40, z1: this.z + (j + b) * 40, lo: add(q(5), true), hi: null, q, add }); }
  },
  // yaqin bo'laklar aniq to'rga o'tadi (kerak bo'lganda yasaladi)
  near(P, R) { for (const b of this.B || []) { const d = Math.hypot(Math.max(b.x0 - P.x, 0, P.x - b.x1), Math.max(b.z0 - P.z, 0, P.z - b.z1)), on = d < R; if (on && !b.hi) b.hi = b.add(b.q(1), false); if (b.hi) { b.hi.visible = on; b.lo.visible = !on; if (d > R + 2500) { b.hi.parent.remove(b.hi); b.hi.geometry.dispose(); b.hi = null; } } }
  },
  // 7 km dan uzoqdagi tog'lar: har bir yo'nalish uchun haqiqiy ko'tarilish burchagi va cho'qqi balandligi
  horizon() { const n = QT.hor[0].length, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) d.set([QT.hor[0][i], QT.hor[1][i], QT.top[0][i], QT.top[1][i]], i * 4); const t = new T.DataTexture(d, n, 1, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; },
  // tom rangi: katta binolarda suratdagi rang, kichik uylarda faqat turi (qizil yoki oqish shifer)
  roof(i, a) {
    if (i * 3 >= QT.roof.length) { a = 0; i = Math.floor(rnd() * 900) * 5; }
    const s = QT.roof.substr(i * 3, 3), v = [0, 1, 2].map(k => (parseInt(s[k], 16) + .5) / 16), m = (v[0] + v[1] + v[2]) / 3, tn = (c, q) => new T.Color(c.r * q, c.g * q, c.b * q);
    if (a > 260) { const c = new T.Color(...v.map(q => clamp(m + (q - m) * 1.35, .06, 1))).convertSRGBToLinear(); return c.multiplyScalar(.58); }
    const q = rr(.85, 1.08); return v[0] > v[1] * 1.2 && v[0] > .42 && rnd() < .6 ? tn(col(pick([0x8f4a3c, 0x9a5a4c, 0x84463a])), q) : tn(col(rnd() < .95 ? pick([0xb3a794, 0xa99f8f, 0x9d9f9c, 0xbdb2a0, 0xa39c90, 0xb8aa92]) : pick([0x7a4a34, 0x3e6a50, 0x35608a])), q);
  }
};
Land.init();
