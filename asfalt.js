// Protsedura asfalt: surat yo'q. Shovqin teksturasi to'rt xil o'lchamda o'qiladi, qiymati rang o'tishi (colorramp) orqali rangga aylanadi
const Asfalt = {
  U: { tSh: { value: null }, tRa: { value: null }, tNo: { value: null } },
  // rang o'tishlari: [o'rni 0..1, rang]. 1-qator asfalt rangi, qolganlari ustiga ko'paytiriladigan dog'lar (oq = o'zgarmaydi)
  RAMP: [
    [[0, '#2e2e33'], [.24, '#3c3d42'], [.44, '#4a4a4d'], [.58, '#555452'], [.76, '#64605b'], [1, '#7a746a']],
    [[0, '#ffffff'], [.25, '#d6d6d8'], [.6, '#8a8a8e'], [1, '#55555a']], // chok: bitum surtilgan qora chiziq
    [[0, '#ffffff'], [.74, '#ffffff'], [.82, '#e2dfdc'], [.92, '#c0bcb9'], [1, '#9c9895']], // moy va suv dog'lari
    [[0, '#fff6e6'], [.16, '#fffaf0'], [.30, '#ffffff'], [1, '#ffffff']], // och chang dog'lari
    [[0, '#8c8c8c'], [.3, '#b4b4b4'], [.5, '#d2d2d2'], [.72, '#ebebeb'], [1, '#fafafa']] // Roughness: qora silliq (yaltiraydi), oq g'adir-budur (xira)
  ],
  // takrorlanadigan shovqin: R yirik-mayda bulut, G boshqa bulut, B tosh donachalari, A darzlar
  shovqin(N) {
    let sd = 7919; const r = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const bulut = (f0, n, k) => { const o = new Float32Array(N * N); let a = 1; for (let q = 0, f = f0; q < n; q++, f *= 2, a *= k) { const L = Float32Array.from({ length: f * f }, r), X = new Int32Array(N), Y = new Int32Array(N), S = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i * f / N, j = Math.floor(u), t = u - j; X[i] = j % f; Y[i] = (j + 1) % f; S[i] = t * t * (3 - 2 * t); } for (let y = 0; y < N; y++) { const A = X[y] * f, B = Y[y] * f, v = S[y]; for (let x = 0; x < N; x++) { const c = X[x], d = Y[x], u = S[x], p = L[A + c] + (L[A + d] - L[A + c]) * u, w = L[B + c] + (L[B + d] - L[B + c]) * u; o[y * N + x] += (p + (w - p) * v) * a; } } }
      let m = 0, s = 0; for (const v of o) m += v; m /= o.length; for (const v of o) s += (v - m) ** 2; s = Math.sqrt(s / o.length); return o.map(v => Math.min(1, Math.max(0, .5 + (v - m) / s * .2))); };
    // eng yaqin ikki nuqta: [d1, d2, nuqta soni]
    const katak = f => { const P = Float32Array.from({ length: f * f * 2 }, r), R = [0, 0, 0]; return (u, v) => { const i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, k = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const n = (((j + y) % f + f) % f) * f + ((i + x) % f + f) % f, dx = i + x + P[n * 2] - u, dy = j + y + P[n * 2 + 1] - v, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; k = n; } else if (d < b) b = d; } R[0] = a; R[1] = b; R[2] = k; return R; }; };
    const R = bulut(4, 6, .55), G = bulut(7, 5, .5), fT = N / 6 | 0, tosh = katak(fT), rang = Float32Array.from({ length: fT * fT }, r), darz = katak(5), D = new Uint8Array(N * N * 4), T1 = new Float32Array(N * N), T2 = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; D[i * 4] = R[i] * 255; D[i * 4 + 1] = G[i] * 255; let q = tosh(x * fT / N, y * fT / N); D[i * 4 + 2] = Math.min(1, Math.max(0, .16 + rang[q[2]] * .95 - q[0] * .5)) * 255; T1[i] = (1 - Math.min(1, q[0] / q[1]) ** 2) * (.45 + .55 * rang[q[2]]) + (R[i] - .5) * .8; q = darz(x * 5 / N + (R[i] - .5) * .9, y * 5 / N + (G[i] - .5) * .9); D[i * 4 + 3] = Math.max(0, 1 - (q[1] - q[0]) / .035) * 255; T2[i] = -Math.exp(-(((q[1] - q[0]) / .05) ** 2)); }
    // normal map: balandlik (Voronoi + Noise) farqidan qiyalik; RG tosh, BA darz
    const E = this.nor = new Uint8Array(N * N * 4), o = v => Math.max(0, Math.min(255, Math.round(127.5 + v * 127.5))), q5 = N / 512; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, l = y * N + (x + N - 1) % N, r = y * N + (x + 1) % N, u = ((y + N - 1) % N) * N + x, d = ((y + 1) % N) * N + x; E[i * 4] = o((T1[r] - T1[l]) * q5); E[i * 4 + 1] = o((T1[d] - T1[u]) * q5); E[i * 4 + 2] = o((T2[r] - T2[l]) * q5); E[i * 4 + 3] = o((T2[d] - T2[u]) * q5); }
    return D;
  },
  build(touch) {
    if (this.U.tSh.value) return; const N = touch ? 256 : 512, tex = d => { const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = touch ? 2 : 6; t.needsUpdate = true; return t; }; this.U.tSh.value = tex(this.shovqin(N)); this.U.tNo.value = tex(this.nor); this.uz = touch ? '38.' : '75.';
    const H = this.RAMP.length, D = new Uint8Array(256 * H * 4), hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); this.RAMP.forEach((S, y) => { for (let x = 0; x < 256; x++) { const v = x / 255; let i = 1; while (i < S.length - 1 && S[i][0] < v) i++; const [a, p] = S[i - 1], [b, q] = S[i], k = Math.min(1, Math.max(0, (v - a) / (b - a))), A = hx(p), B = hx(q); for (let c = 0; c < 3; c++) D[(y * 256 + x) * 4 + c] = Math.round(A[c] + (B[c] - A[c]) * k); D[(y * 256 + x) * 4 + 3] = 255; } });
    const q = new T.DataTexture(D, 256, H, T.RGBAFormat); q.magFilter = q.minFilter = T.LinearFilter; q.needsUpdate = true; this.U.tRa.value = q;
  },
  HOL: .05, // ho'l asfaltning g'adir-budurligi (Blender'dagi Roughness)
  PARS: `uniform sampler2D tSh,tRa,tNo;vec2 asN;float asR,asW,asP,asH; // qiyalik, g'adir-budurlik, ho'llik (0..1), ko'lmak, yer balandligi
vec4 rmp(float y,float t){return texture2D(tRa,vec2(clamp(t,0.,1.)*.996+.002,(y+.5)/5.));}
vec3 ramp(float y,float t){return sRGBToLinear(rmp(y,t)).rgb;}
// p joy (m), dp/dq uning ekran hosilalari, m: [chetgacha masofa, g'ildirak izi, moy chizig'i, yamoq chetigacha masofa], f maska kuchi
vec3 asfalt(vec2 p,vec2 dp,vec2 dq,vec4 m,float f,float uz){
  mat2 M=mat2(.8,.6,-.6,.8);vec2 q=M*p; vec4 a=texture2D(tSh,p/47.),b=texture2D(tSh,q/9.7+.31),d=texture2D(tSh,p.yx/2.3+.6); float e=texture2D(tSh,q/263.+.17).r,g=texture2D(tSh,p/1.35).b;
  float px=max(length(dp),length(dq)),dt=dp.x*dq.y-dp.y*dq.x; dt=abs(dt)<1e-9?1e-9:dt;
  #define GR(v) (vec2(dFdx(v)*dq.y-dFdy(v)*dp.y,dFdy(v)*dp.x-dFdx(v)*dq.x)/dt)
  // yamoqlar: maskadagi to'g'ri kesilganlari va shovqindan chiqqan qiyshiqlari; qirrasi mayda shovqin bilan notekis
  float s1=m.w+(d.r-.5)*.05,s2=(a.g+(b.r-.5)*.05-.74)*11.,sd=max(s1,s2),w=max(.032,px*.8),yam=smoothstep(-w*.5,w*.5,sd),k1=.032/w;
  float chok=exp(-sd*sd/(w*w))*mix(.55,1.,k1)*min(1.,k1*3.);
  // yotqizish choki: yo'l bo'ylab, uzuq-uzuq
  float j=m.r-3.05+(b.g-.5)*.12,wj=max(.016,px*.7),uq=smoothstep(.42,.52,b.r+(a.r-.5)*.5)*f*step(m.r,3.9)*(1.-yam),jo=exp(-j*j/(wj*wj))*uq*min(1.,.05/wj);
  // darzlar: Voronoi katagi chegaralari; yirigi va mayda to'rsimoni (charchagan joyda)
  float dz=(1.-yam)*smoothstep(.40,.55,a.r+(b.g-.5)*.35),to=(1.-yam)*smoothstep(.60,.70,b.r+(a.r-.5)*.45-m.b*.05),yor=clamp(b.a*dz+d.a*to*.8,0.,1.);
  float t=.5+(e-.5)*.55+(a.r-.5)*.6+(b.r-.5)*.42+(d.r-.5)*.26+(g-.5)*.42;
  t+=m.g*.1-m.b*.05+(1.-smoothstep(0.,1.1,m.r))*step(.001,m.r)*(.1+(b.g-.5)*.3); // g'ildirak izi silliq-och, yo'l cheti changli
  vec3 c=ramp(0.,mix(t,t*.55+.1,yam));
  c*=ramp(1.,chok);
  c*=ramp(2.,d.g+(g-.5)*.08+(b.g-.5)*.35+m.b*.13);
  c*=ramp(3.,b.r+(a.g-.5)*.5);
  c*=(1.-.72*yor)*(1.-.6*jo);
  // Bump: balandlikning yerdagi qiyaligi. Tosh va darz normal mapdan, yamoq va chok masofa maydonidan
  asN=vec2(0.);if(uz>0.){
    vec2 h=(texture2D(tNo,p/1.35).rg-.5)*mix(.62,.4,yam)*(1.-.5*m.g);
    h+=((texture2D(tNo,q/9.7+.31).ba-.5)*dz*1.6)*M;
    h+=(texture2D(tNo,p.yx/2.3+.6).ba-.5).yx*to*1.3+(texture2D(tNo,p.yx/2.3+.6).rg-.5).yx*.16;
    vec2 gs=s1>s2?GR(s1):GR(s2);float lg=length(gs);gs*=min(1.,1.4/max(lg,1e-4))*exp(-sd*sd/(w*w))*(.5+1.5*sd/w)*k1; h+=gs*.75;
    vec2 gj=GR(j);gj*=min(1.,1.4/max(length(gj),1e-4))*jo*j/wj*1.1;h+=gj;
    asN=clamp(h*uz,-1.1,1.1);}
  // Roughness: Noise -> ramp; moy, bitum va g'ildirak izi silliqroq, chang xiraroq
  asR=rmp(4.,.5+(b.r-.5)*.8+(d.g-.5)*.5+(g-.5)*.5).r;
  asR-=.26*smoothstep(.76,.95,d.g+(b.g-.5)*.35+m.b*.13)+.16*chok+.07*yam+.1*m.g;
  // ho'l joylar: past yerlar avval ho'llanadi, oxirida quriydi; chegarasini Noise notekis qiladi
  asW=0.;asP=0.;
  if(uWet>0.){
    float yr=mix(.80,.14,uHo*uHo)-uRain*.06,hn=asH+(b.r-.5)*.16+(d.r-.5)*.09-(g-.5)*.025,pT=mix(.9,.585,uHo);
    asW=smoothstep(yr,yr+.075,hn)*min(1.,uWet*1.6);asP=smoothstep(pT,pT+.045,asH)*asW;
    asR=mix(mix(asR,HOLR+.05*g*(1.-asP)+.05*max(0.,b.g-.5),asW),HOLR,asP);asN*=(1.-.72*asW)*(1.-.94*asP); // ho'l joyda roughness ~0.05: suv toshlar orasini to'ldiradi
  }
  asR=clamp(asR+min(.25,px*1.2)*(1.-asW),.05,1.); // uzoqda mildiramasin
  return c;
}
`,
  // maska o'yinchidan uzoqda so'nadi; bo'rtma ham uzoqda o'chadi (u yerda baribir ko'rinmaydi)
  MAIN: `{vec2 asPM=vec2(0.);vec2 k=(vW.xz-uMs.xy)/uMs.z;float f=smoothstep(.49,.34,max(abs(k.x),abs(k.y)));vec4 m=vec4(0.,0.,0.,-1.);if(f>0.){m=texture2D(tMsk,k+.5);asPM=m.rg;m=vec4(m.r*4.,m.g*f,m.b*f,mix(-1.,m.a*2.-1.,f));}
asH=0.;if(uWet>0.)asH=yerH(vW.xz,asPM.r*4.,asPM.g);
vec3 v=(vec4(-vViewPosition,0.)*viewMatrix).xyz;diffuseColor.rgb*=asfalt(vW.xz,dFdx(v).xz,dFdy(v).xz,m,f,smoothstep(ASUZ,ASUZ*.45,length(v)));}
`,
  // Phong kuchi roughness'dan: silliq joyda tor va yorqin yaltirash, g'adir-budurda deyarli yo'q
  ROUGH: '#include <lights_phong_fragment>\n{float r=mix(asR,1.,sno),a=r*r;material.specularShininess=clamp(2./(a*a)-2.,1.,1400.);material.specularStrength=mix(1.,.34,smoothstep(.1,.85,r));}\n',
  NORM: 'normal=normalize(normal-mat3(viewMatrix)*vec3(asN.x,0.,asN.y));\n'
};
