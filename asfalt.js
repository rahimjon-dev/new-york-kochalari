// Protsedura asfalt: surat yo'q. Bitta shovqin teksturasi to'rt xil o'lchamda o'qiladi, qiymati rang o'tishi (colorramp) orqali rangga aylanadi
const Asfalt = {
  U: { tSh: { value: null }, tRa: { value: null } },
  // rang o'tishlari: [o'rni 0..1, rang]. 1-qator asfalt rangi, qolganlari ustiga ko'paytiriladigan dog'lar (oq = o'zgarmaydi)
  RAMP: [
    [[0, '#2e2e33'], [.24, '#3c3d42'], [.44, '#4a4a4d'], [.58, '#555452'], [.76, '#64605b'], [1, '#7a746a']],
    [[0, '#ffffff'], [.70, '#ffffff'], [.712, '#8c8c90'], [.722, '#929296'], [.736, '#cfd0d4'], [1, '#bfc1c7']], // yamoq: chetida qora choki bor
    [[0, '#ffffff'], [.74, '#ffffff'], [.82, '#e2dfdc'], [.92, '#c0bcb9'], [1, '#9c9895']], // moy va suv dog'lari
    [[0, '#fff6e6'], [.16, '#fffaf0'], [.30, '#ffffff'], [1, '#ffffff']] // och chang dog'lari
  ],
  // takrorlanadigan shovqin: R yirik-mayda bulut, G boshqa bulut, B tosh donachalari, A darzlar
  shovqin(N) {
    let sd = 7919; const r = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const bulut = (f0, n, k) => { const o = new Float32Array(N * N); let a = 1; for (let q = 0, f = f0; q < n; q++, f *= 2, a *= k) { const L = Float32Array.from({ length: f * f }, r), X = new Int32Array(N), Y = new Int32Array(N), S = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i * f / N, j = Math.floor(u), t = u - j; X[i] = j % f; Y[i] = (j + 1) % f; S[i] = t * t * (3 - 2 * t); } for (let y = 0; y < N; y++) { const A = X[y] * f, B = Y[y] * f, v = S[y]; for (let x = 0; x < N; x++) { const c = X[x], d = Y[x], u = S[x], p = L[A + c] + (L[A + d] - L[A + c]) * u, w = L[B + c] + (L[B + d] - L[B + c]) * u; o[y * N + x] += (p + (w - p) * v) * a; } } }
      let m = 0, s = 0; for (const v of o) m += v; m /= o.length; for (const v of o) s += (v - m) ** 2; s = Math.sqrt(s / o.length); return o.map(v => Math.min(1, Math.max(0, .5 + (v - m) / s * .2))); };
    // eng yaqin ikki nuqta: [d1, d2, nuqta soni]
    const katak = f => { const P = Float32Array.from({ length: f * f * 2 }, r), R = [0, 0, 0]; return (u, v) => { const i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, k = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const n = (((j + y) % f + f) % f) * f + ((i + x) % f + f) % f, dx = i + x + P[n * 2] - u, dy = j + y + P[n * 2 + 1] - v, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; k = n; } else if (d < b) b = d; } R[0] = a; R[1] = b; R[2] = k; return R; }; };
    const R = bulut(4, 6, .55), G = bulut(7, 5, .5), fT = N / 6 | 0, tosh = katak(fT), rang = Float32Array.from({ length: fT * fT }, r), darz = katak(5), D = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; D[i * 4] = R[i] * 255; D[i * 4 + 1] = G[i] * 255; let q = tosh(x * fT / N, y * fT / N); D[i * 4 + 2] = Math.min(1, Math.max(0, .16 + rang[q[2]] * .95 - q[0] * .5)) * 255; q = darz(x * 5 / N + (R[i] - .5) * .9, y * 5 / N + (G[i] - .5) * .9); D[i * 4 + 3] = Math.max(0, 1 - (q[1] - q[0]) / .035) * 255; }
    return D;
  },
  build(touch) {
    if (this.U.tSh.value) return; const N = touch ? 256 : 512, t = new T.DataTexture(this.shovqin(N), N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = touch ? 2 : 6; t.needsUpdate = true; this.U.tSh.value = t;
    const H = this.RAMP.length, D = new Uint8Array(256 * H * 4), hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); this.RAMP.forEach((S, y) => { for (let x = 0; x < 256; x++) { const v = x / 255; let i = 1; while (i < S.length - 1 && S[i][0] < v) i++; const [a, p] = S[i - 1], [b, q] = S[i], k = Math.min(1, Math.max(0, (v - a) / (b - a))), A = hx(p), B = hx(q); for (let c = 0; c < 3; c++) D[(y * 256 + x) * 4 + c] = Math.round(A[c] + (B[c] - A[c]) * k); D[(y * 256 + x) * 4 + 3] = 255; } });
    const q = new T.DataTexture(D, 256, H, T.RGBAFormat); q.magFilter = q.minFilter = T.LinearFilter; q.needsUpdate = true; this.U.tRa.value = q;
  },
  PARS: `uniform sampler2D tSh,tRa;
vec3 ramp(float y,float t){return sRGBToLinear(texture2D(tRa,vec2(clamp(t,0.,1.)*.996+.002,(y+.5)/4.))).rgb;}
vec3 asfalt(vec2 p,vec3 m){
  vec2 q=mat2(.8,.6,-.6,.8)*p; vec4 a=texture2D(tSh,p/47.),b=texture2D(tSh,q/9.7+.31),d=texture2D(tSh,p.yx/2.3+.6); float e=texture2D(tSh,q/263.+.17).r,g=texture2D(tSh,p/1.35).b;
  // yirik (ko'chadan ko'chaga), o'rta (bo'lak-bo'lak) va mayda (tosh) farq bitta qiymatga yig'iladi
  float t=.5+(e-.5)*.55+(a.r-.5)*.6+(b.r-.5)*.42+(d.r-.5)*.26+(g-.5)*.42;
  t+=m.g*.1-m.b*.05+(1.-smoothstep(0.,1.1,m.r))*step(.001,m.r)*(.1+(b.g-.5)*.3); // g'ildirak izi silliq-och, yo'l cheti changli
  vec3 c=ramp(0.,t);
  c*=ramp(1.,a.g+(b.r-.5)*.05);
  c*=ramp(2.,d.g+(g-.5)*.08+(b.g-.5)*.35+m.b*.13);
  c*=ramp(3.,b.r+(a.g-.5)*.5);
  return c*(1.-.6*b.a*smoothstep(.42,.6,a.r+(b.g-.5)*.3));
}
`,
  // m: R chetgacha masofa (m), G g'ildirak izi, B bo'lak o'rtasi (moy tomadigan joy); xarita chetiga yaqin so'nadi
  MAIN: `{vec2 k=(vW.xz-uMs.xy)/uMs.z;float f=smoothstep(.49,.34,max(abs(k.x),abs(k.y)));vec3 m=f>0.?texture2D(tMsk,k+.5).rgb*vec3(4.,f,f):vec3(0.);if(m.r>0.)m.r=mix(4.,m.r,f);diffuseColor.rgb*=asfalt(vW.xz,m);}
`
};
