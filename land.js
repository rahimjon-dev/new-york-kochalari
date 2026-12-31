// Quvasoy relyefi: shahar atrofidagi haqiqiy adirlar, yer rangi va uzoqdagi tog'lar
const Land = {
  init() {
    const un = a => { const o = []; for (const v of a) if (v < 0) for (let i = 0; i < -v; i++) o.push(0); else o.push(v); return o; };
    [this.x, this.z, this.g, this.w, this.d] = QT.x; this.H = Float32Array.from(un(QT.h), v => v / 2); [this.X, this.Z, this.G, this.W, this.D] = QT.o; this.O = Float32Array.from(un(QT.H)); this.n = this.d - 2; // oxirgi qatorlar tashqi to'r bilan ustma-ust
    // chetdagi nuqtalar tashqi yirik to'rga moslanadi: yoriq qolmaydi
    const k = this.G / this.g, at = (i, j) => this.O[j * this.W + i], i0 = (this.x - this.X) / this.G, j0 = (this.z - this.Z) / this.G, S = (i, j, v) => this.H[j * this.w + i] = v;
    const e = (i, j) => { const a = i / k + i0, b = j / k + j0, x = Math.floor(a), y = Math.floor(b), u = a - x, v = b - y; return lerp(lerp(at(x, y), at(Math.min(this.W - 1, x + 1), y), u), lerp(at(x, Math.min(this.D - 1, y + 1)), at(Math.min(this.W - 1, x + 1), Math.min(this.D - 1, y + 1)), u), v); };
    for (let i = 0; i < this.w; i++) { S(i, 0, e(i, 0)); S(i, this.n - 1, e(i, this.n - 1)); } for (let j = 0; j < this.n; j++) { S(0, j, e(0, j)); S(this.w - 1, j, e(this.w - 1, j)); }
  },
  h(x, z) { const a = (x - this.x) / this.g, b = (z - this.z) / this.g, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= this.w - 1 || j >= this.n - 1) return 0; const u = a - i, v = b - j, H = this.H, o = j * this.w + i, p = H[o + 1], q = H[o + this.w]; return u + v < 1 ? H[o] + (p - H[o]) * u + (q - H[o]) * v : H[o + this.w + 1] + (q - H[o + this.w + 1]) * (1 - u) + (p - H[o + this.w + 1]) * (1 - v); },
  slope(x, z) { return [(this.h(x + 2, z) - this.h(x - 2, z)) / 4, (this.h(x, z + 2) - this.h(x, z - 2)) / 4]; },
  build(scene, M) {
    const p = [], ix = [], grid = (X, Z, G, w, d, H, skip) => { const o = p.length / 3; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) p.push(X + i * G, H[j * w + i] - .12, Z + j * G); for (let j = 0; j < d - 1; j++) for (let i = 0; i < w - 1; i++) { if (skip && skip(X + (i + .5) * G, Z + (j + .5) * G)) continue; const a = o + j * w + i; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } };
    const x1 = this.x + (this.w - 1) * this.g, z1 = this.z + (this.n - 1) * this.g; grid(this.x, this.z, this.g, this.w, this.n, this.H); grid(this.X, this.Z, this.G, this.W, this.D, this.O, (x, z) => x > this.x && x < x1 && z > this.z && z < z1);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const u = new Float32Array(p.length / 3 * 2); for (let i = 0; i < u.length / 2; i++) { u[i * 2] = p[i * 3] / 11; u[i * 2 + 1] = -p[i * 3 + 2] / 11; } g.setAttribute('uv', new T.BufferAttribute(u, 2));
    const L = new T.TextureLoader(), tex = f => { const t = L.load(f); t.anisotropy = 4; return t; }, U = { tA: { value: tex('yer.jpg') }, tB: { value: tex('yer2.jpg') }, bA: { value: new T.Vector4(...QT.sat) }, bB: { value: new T.Vector4(this.X, this.Z, (this.W - 1) * this.G, (this.D - 1) * this.G) } }, m = M.dirt;
    const old = m.onBeforeCompile; m.onBeforeCompile = s => { if (old) old(s); Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vLd;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLd=position;').replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\nfogDepth=min(fogDepth*mix(1.,.2,smoothstep(3.,40.,position.y)),620.+fogDepth*.03);\n#endif');
      s.fragmentShader = 'varying vec3 vLd;uniform sampler2D tA,tB;uniform vec4 bA,bB;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q1=(vLd.xz-bA.xy)/bA.zw,q2=(vLd.xz-bB.xy)/bB.zw;vec3 g1=texture2D(tA,vec2(q1.x,1.-q1.y)).rgb,g2=texture2D(tB,vec2(q2.x,1.-q2.y)).rgb;vec2 ed=smoothstep(vec2(0.),vec2(.03),q1)*smoothstep(vec2(1.),vec2(.97),q1);vec3 gr=mix(g2,g1,ed.x*ed.y);gr=pow(gr,vec3(1.6))*vec3(.35,.34,.325);
float dv=length(vLd-cameraPosition);vec3 dt=texture2D(map,vUv).rgb,d2=texture2D(map,vUv*.13).rgb;float da=dot(dt,vec3(.333))/.19,db=dot(d2,vec3(.333))/.19;gr*=mix(da*1.2,.7,smoothstep(20.,240.,dv))*mix(db,1.,smoothstep(500.,2500.,dv)*.6);float ny=fract(sin(dot(floor(vLd.xz*7.),vec2(12.9,78.2)))*43758.5);gr*=1.+(ny-.5)*.22*smoothstep(26.,6.,dv);diffuseColor.rgb*=gr;`); };
    const o = m.customProgramCacheKey; m.customProgramCacheKey = () => 'yer' + (o ? o.call(m) : ''); const x = new T.Mesh(g, m); x.receiveShadow = true; x.layers.set(1); x.matrixAutoUpdate = false; scene.add(x); return x;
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
