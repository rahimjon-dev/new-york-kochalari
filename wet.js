// Neon nurlanish, yorug'lik halqalari, ho'l asfaltdagi akslar va yomg'ir
const NEON_H = [['OCHIQ', '#ff2d4f', '#22d3ff'], ['24/7', '#ff3df0', '#ffd23d'], ['Kafe', '#38f0ff', '#ff4fa3', 1], ['LAVASH', '#ff4a2a', '#4dff88'], ['KABOB', '#ffb03a', '#ff5a3a'], ['Choyxona', '#4dffb0', '#ffcf40', 1], ['OSH', '#ffd23d', '#ff4a2a'], ['MARKET', '#7a6bff', '#ff4fd0'], ['KARAOKE', '#ff4fd0', '#35e0ff'], ['Dorixona', '#35ff9a', '#5ad1ff', 1], ['GAZ-SUV', '#35ff9a', '#b45cff'], ['Quvasoy', '#ffe14a', '#ff3d6e', 1], ['SOMSA', '#ff8a1f', '#ffe14a'], ['TO‘YXONA', '#35b6ff', '#ff4fd0'], ['Salom!', '#ff4f8f', '#4dffd8', 1], ['NON', '#ffb030', '#35e0ff']];
const NEON_V = [['HOTEL', '#ff2d4f', '#ffd23d'], ['PIZZA', '#ff7a1f', '#4dff88'], ['JAZZ', '#35b6ff', '#ff4fd0'], ['CLUB', '#ff3df0', '#35e0ff'], ['CHOYXONA', '#4dffb0', '#ffcf40'], ['BAR', '#ff4a2a', '#35e0ff'], ['THEATER', '#ffe14a', '#ff3d6e'], ['OSHXONA', '#ffb03a', '#4dff88']];

function neonAtlas() {
  return canvasTex(2048, 2048, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.lineJoin = g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    // shisha naycha: keng nur, rangli tana, oqish o'zak
    const tube = (draw, c, w) => { g.save(); g.shadowColor = c; g.strokeStyle = c; for (const [b, a, k] of [[46, .55, 1.3], [22, .8, 1.1], [8, 1, 1]]) { g.shadowBlur = b; g.globalAlpha = a; g.lineWidth = w * k; draw(); } g.shadowBlur = 0; g.globalAlpha = .92; g.strokeStyle = '#fff'; g.lineWidth = w * .36; draw(); g.restore(); };
    const rrect = (x, y, w, h, r) => () => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.stroke(); };
    const clip = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(); g.restore(); };
    NEON_H.forEach(([t, c, d, script], i) => clip((i % 2) * 512, Math.floor(i / 2) * 256, 512, 256, () => {
      let f = script ? 112 : 128; const font = () => script ? `400 ${f}px Pacifico,"Brush Script MT",cursive` : `400 ${f}px "Tilt Neon",Overpass,Arial`; do { f -= 2; g.font = font(); } while (g.measureText(t).width > 372);
      tube(() => g.strokeText(t, 256, script ? 122 : 134), c, script ? 6 : 8); if (script) tube(() => { g.beginPath(); g.moveTo(110, 200); g.quadraticCurveTo(256, 222, 402, 196); g.stroke(); }, d, 6); else tube(rrect(38, 36, 436, 184, 34), d, 6);
    }));
    NEON_V.forEach(([t, c, d], i) => clip(1024 + (i % 4) * 256, Math.floor(i / 4) * 1024, 256, 1024, () => { const n = t.length, s = Math.min(170, 860 / n); tube(rrect(34, 34, 188, 956, 40), d, 7); g.font = `400 ${s}px "Tilt Neon",Overpass,Arial`; [...t].forEach((q, k) => tube(() => g.strokeText(q, 128, 512 + (k - (n - 1) / 2) * Math.min(s * 1.04, 900 / n)), c, 9)); }));
  }, { aniso: 8 });
}
const Glow = {
  U: { map: { value: null }, t: { value: 0 }, pw: { value: 1 }, fd: { value: .002 }, sc: { value: 600 }, soft: { value: null } },
  neonMat: null, ptsMat: null,
  init(soft) {
    if (this.neonMat) return; this.U.map.value = neonAtlas(); this.U.soft.value = soft;
    // rang atributi: r — kuch, g — miltillash fazasi
    this.neonMat = new T.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 color;varying vec2 vU;varying float vA;uniform float t,fd;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);float d=length(m.xyz)*fd;float ph=color.g*40.;float fl=color.g>.86?step(.22,fract(sin(floor(t*11.+ph)*12.9898)*43758.5))*.85+.15:1.;vA=color.r*fl*(1.+.05*sin(t*50.+ph))*exp(-d*d*.8);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D map;uniform float pw;varying vec2 vU;varying float vA;void main(){vec3 c=texture2D(map,vU).rgb;gl_FragColor=vec4((c+c*c*.5)*vA*pw,1.);}' });
    this.ptsMat = new T.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 hc;attribute float hs;varying vec3 c;uniform float sc,fd;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=length(m.xyz);c=hc*exp(-d*d*fd*fd*.7);gl_PointSize=min(hs*sc/max(.1,-m.z),260.);m.z+=.35;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D soft;uniform float pw;varying vec3 c;void main(){float a=texture2D(soft,gl_PointCoord).a;gl_FragColor=vec4(c*(a*a*.75+a*.12)*pw,1.);}' });
  },
  LP: {}, DYN: 380, // birinchi o'rinlar harakatdagi mashinalar uchun
  points(n) { const g = new T.BufferGeometry(), N = this.DYN + n, A = (k, s) => { const a = new T.BufferAttribute(new Float32Array(N * s), s); g.setAttribute(k, a); return a.array; }; this.P = A('position', 3); this.C = A('hc', 3); this.S = A('hs', 1); this.g = g; this.n = this.DYN; const p = new T.Points(g, this.ptsMat); p.frustumCulled = false; p.renderOrder = 8; return p; },
  add(x, y, z, s, c) { const i = this.n++; this.P.set([x, y, z], i * 3); this.C.set([c.r, c.g, c.b], i * 3); this.S[i] = s; return i; },
  dirty() { for (const k of ['position', 'hc', 'hs']) this.g.attributes[k].needsUpdate = true; },
  tun: 1, cars(list, P, s, brake, on) { let i = 0; const T1 = .06 + .94 * Math.min(1, this.tun * 1.6); const put = (x, y, z, sz, r, g, b) => { if (i >= this.DYN) return; this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z; this.C[i * 3] = r; this.C[i * 3 + 1] = g; this.C[i * 3 + 2] = b; this.S[i++] = sz; };
    const bl = this.U.t.value % .8 < .42, B1 = .55 + .45 * T1, qora = a => a && a[0] > .12; // burilish chirog'i, tormoz; singan chiroq yonmaydi
    const car = (c, h, L, W, y, k, sg, lp, fr) => { const f = [Math.sin(h), Math.cos(h)], e = c.ez; for (const q of [-1, 1]) { const w = q * W * .68, x0 = c.x + f[0] * (L + .12) - f[1] * w, z0 = c.z + f[1] * (L + .12) + f[0] * w, t = lp && lp.t, R = t ? t[2] : L + .14, wr = t ? q * t[0] : w, yr = t ? (c.y || 0) + t[1] : y + .12, x1 = c.x - f[0] * R - f[1] * wr, z1 = c.z - f[1] * R + f[0] * wr; if (!qora(e)) { const u = lp ? q * lp[0] : w, v = lp ? lp[2] : L + .12, X = c.x + f[0] * v - f[1] * u, Z = c.z + f[1] * v + f[0] * u, Y = lp ? (c.y || 0) + lp[1] : y; const T2 = fr === undefined ? T1 : fr ? Math.max(.8, T1) : 0; if (T2) put(X, Y, Z, 1.9, T2, .86 * T2, .6 * T2); if (T2 > .2) put(X, Y, Z, .5, T2, .95 * T2, .8 * T2); } /* fara: keng nur va linza o'zagi */ if (!(e && e[1] > .12)) put(x1, yr, z1, k ? 1.7 : 1.05, k ? Math.max(.34, T1) : T1, .06 * T1, .03 * T1); if (sg && bl && (sg === 2 || sg === q)) { const u = q * W * .16; put(x0 - f[1] * u, y + .02, z0 + f[0] * u, 1.25, B1, .5 * B1, .04); put(x1 - f[1] * u, yr, z1 + f[0] * u, 1.25, B1, .46 * B1, .03); } } };
    if (on) car(P, P.h, s.L / 2, s.W / 2, (s.lamp[0] + s.lamp[1]) / 2, brake, P.sg, s.lp, P.far); const sir = (c, o) => { if (!c.sir || c.x > 9000) return; const t = this.U.t.value, a = Math.floor(t * 5) % 2, f = [Math.sin(c.h), Math.cos(c.h)], y = (c.t === 'tez' ? 1.98 : 1.56) + (c.y || 0), w = c.t === 'tez' ? .55 : -.38; for (const q of [1, -1]) { const u = q * .3, on = (q > 0) === !!a, X = c.x + f[1] * u + f[0] * w, Z = c.z - f[0] * u + f[1] * w; if (on) { put(X, y, Z, 3.1, q > 0 ? .1 : 1.1, .12, q > 0 ? 1.2 : .08); put(X, y, Z, .8, q > 0 ? .5 : 1.2, .4, q > 0 ? 1.3 : .35); } } }; for (const c of Traffic.xiz) { if (c.x < 9000) car(c, c.h, c.L, c.W, .66, c.brk, c.sir ? 0 : c.sg, this.LP[c.t]); sir(c); } for (const c of list) if (c.x < 9000) car(c, c.h + (c.oh || 0), DIM[c.t][0], DIM[c.t][1], c.t === 'bus' ? .8 : .66, c.brk, c.sg, this.LP[c.t]); while (i < this.DYN) this.S[i++] = 0; this.dirty(); }
};

// Qor qoplami: yuqoriga qaragan yuzalar oqaradi
const Snow = {
  U: { uSnow: { value: 0 } },
  inject(s, k, local) { s.uniforms.uSnow = this.U.uSnow;
    s.vertexShader = 'varying vec3 vSW;varying float vSY;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{vec3 sN=objectNormal;vec4 sP=vec4(transformed,1.);
#ifdef USE_INSTANCING
sN=mat3(instanceMatrix)*sN;sP=instanceMatrix*sP;
#endif
vSW=${local ? 'transformed*1.6' : '(modelMatrix*sP).xyz'};vSY=normalize(mat3(modelMatrix)*sN).y;}`);
    s.fragmentShader = `varying vec3 vSW;varying float vSY;uniform float uSnow;
float sh1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float sn1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if(uSnow>0.){float q=sn1(vSW.xz*1.9+vSW.y*.7)*.6+sn1(vSW.xz*6.)*.4;q=smoothstep(.3,.72,vSY+(q-.5)*.75)*clamp(uSnow*1.7-.35+q*.5,0.,1.)*${k.toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.94),q);}`); },
  patch(m, k = 1, local) { m.onBeforeCompile = s => this.inject(s, k, local); m.customProgramCacheKey = () => 'snow' + k + !!local; m.needsUpdate = true; }
};

// Ho'l yuzalar: ko'zgu tasviri ekran fazosida olinadi, ko'lmaklarda tiniq, asfaltda cho'zilgan
const Wet = {
  U: { tMir: { value: null }, uMir: { value: new T.Matrix4() }, uWet: { value: 0 }, uRain: { value: 0 }, uT: { value: 0 }, uNi: { value: 0 }, uGz: { value: 0 }, tMsk: { value: null }, uMs: { value: new T.Vector3(1e6, 1e6, 180) }, uHo: { value: 0 }, uIz: { value: new T.Vector4(0, 0, 0, 0) } }, cam: new T.PerspectiveCamera(), rt: null, k: 0, far: 420,
  patch(m, rough, asf) { // asf: protsedura asfalt
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.U, Snow.U, asf ? Asfalt.U : null);
      s.vertexShader = 'varying vec4 vMir;varying vec3 vW;uniform mat4 uMir;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vW=wq.xyz;vMir=uMir*wq;');
      s.fragmentShader = `varying vec4 vMir;varying vec3 vW;uniform sampler2D tMir;uniform sampler2D tMsk;uniform vec3 uMs;uniform vec4 uIz;uniform float uGz,uWet,uRain,uT,uNi,uSnow,uHo;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
float yerH(vec2 p,float D,float g){float h=wn(p*.13)*.5+wn(p*.47+9.)*.33+wn(p*1.9+3.)*.17;return D>.03?h+.17*exp(-pow((D-.45)/.5,2.))-.05*smoothstep(1.2,3.5,D)+.07*g:h;}
vec2 ring(vec2 p,float o){vec2 c=floor(p),f=fract(p)-.5;float h=wh(c+o),t=fract(uT*1.15+h);vec2 q=f-(vec2(wh(c+3.1+o),wh(c+7.7+o))-.5)*.5;float d=length(q);return q/(d+1e-3)*sin((d-t*.45)*48.)*smoothstep(.09,0.,abs(d-t*.45))*(1.-t);}
${asf ? '#define ASUZ ' + Asfalt.uz + '\n#define HOLR ' + Asfalt.HOL.toFixed(3) + '\n' + Asfalt.PARS : ''}` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
${asf ? Asfalt.MAIN : ''}float sno=0.;if(uSnow>0.){float n=wn(vW.xz*.5)*.55+wn(vW.xz*2.1)*.45;
sno=clamp(uSnow*2.1-1.15+n*1.1,0.,1.);
diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.7,uSnow),vec3(.76,.82,.91)*(.86+.2*wn(vW.xz*7.)),sno*.95);}`).replace('#include <normal_fragment_maps>', asf ? Asfalt.NORM : '#include <normal_fragment_maps>').replace('#include <lights_phong_fragment>', asf ? Asfalt.ROUGH : '#include <lights_phong_fragment>').replace('#include <fog_fragment>', `#include <fog_fragment>
if(uWet>0.){ vec3 vd=cameraPosition-vW;float ds=length(vd);vd/=ds;
  // ko'lmak maskasi: notekis yer + yo'l chetidagi ariqcha va g'ildirak o'yiqlari (tMsk), suv sathi uHo
  ${asf ? 'float ph=asH;' : 'vec2 mk=(vW.xz-uMs.xy)/uMs.z+.5;vec2 mt=mk.x>0.&&mk.x<1.&&mk.y>0.&&mk.y<1.?texture2D(tMsk,mk).rg:vec2(0.);float ph=yerH(vW.xz,mt.x*4.,mt.y);'}
  float pT=mix(.9,.585,uHo),pud=smoothstep(pT,pT+.045,ph)*${(1 - rough * .5).toFixed(2)},dp=clamp((ph-pT)*6.,0.,1.),rim=smoothstep(pT-.09,pT,ph)*(1.-pud),nam=${asf ? 'asW' : 'smoothstep(0.,.1,ph-mix(.80,.14,uHo*uHo)+uRain*.06)'};
  vec2 mic=${asf ? '(texture2D(tNo,vW.xz/2.9+.17).rg-.5)*1.4' : 'vec2(wn(vW.xz*11.),wn(vW.xz*11.+40.))-.5'};float ro=${asf ? 'clamp(asR*1.9,.05,1.)' : 'mix(1.,.05,pud)'};vec2 of=mic*.05*ro;${asf ? 'of+=asN*.05*ro;' : ''}
  if(uRain>0.&&ds<45.)of+=(ring(vW.xz*1.7,0.)+ring(vW.xz*2.6+.5,5.))*.022*uRain*(.35+pud)*smoothstep(45.,12.,ds);
  if(uIz.w>.02&&pud>0.){vec2 q=vW.xz-uIz.xy;float l=length(q);of+=q/(l+.01)*sin(l*9.-uT*16.)*exp(-l*.55)*.05*uIz.w;}
  vec2 uv=vMir.xy/vMir.w+of/(1.+ds*.03);vec3 r=vec3(0.);
  for(int i=0;i<3;i++){float k=float(i)*1.9-1.5;r+=texture2D(tMir,clamp(uv+vec2(mic.y*.006*k,k*.034*ro),.002,.998),ro*3.).rgb*(i==1?.4:.3);}
  // chiroq izi: yorqin nuqtalar ho'l yo'lda kameraga qarab cho'ziladi
  if(uGz>0.){vec3 e=vec3(0.);for(int i=0;i<3;i++){float k=float(i)*1.4+.7+mic.x;vec3 q=texture2D(tMir,clamp(uv+vec2(mic.y*.012,-k*.03),.002,.998),3.2).rgb;e+=q*smoothstep(.5,1.,max(q.r,max(q.g,q.b)))*(1.3-k*.25);}r+=e*uGz;}
  r+=r*r*.35*uNi;r/=1.+max(0.,dot(r,vec3(.33))-.45)*.9; float fr=pow(1.-max(vd.y,0.),3.2),F=mix(${asf ? '(.3+fr*.72)*nam*clamp(1.22-asR*1.4,0.,1.15)' : '(.1+fr*.62)*nam'},.2+.1*dp+fr*.7,pud)*uWet*(1.-sno)${!asf && rough < .5 ? '*.5' : ''}; // yo'l chiziqlari aks tagida ham ko'rinib turadi
  gl_FragColor.rgb=mix(gl_FragColor.rgb*mix(1.,mix(mix(1.,${asf ? '.56' : '.66'},nam)*(1.-.3*rim),.5-.12*dp,pud),uWet*(1.-sno)),r,clamp(F,0.,.88)); }`); };
    m.customProgramCacheKey = () => 'wet' + rough + !!asf; m.needsUpdate = true;
  },
  // suv sathi: yomg'irda ko'tariladi, to'xtagach yo'l avval quriydi, ko'lmaklar chetdan kichrayib oxirida yo'qoladi
  ho: 0, baz: 0, MQ: { rain: 1, wet: .9, snow: .45, dry: 0 },
  step(dt, wx) { const t = this.MQ[wx]; if (!this.bor || wx === 'wet') { this.bor = 1; this.ho = Math.max(t, this.ho); } this.ho = t > this.ho ? Math.min(t, this.ho + dt / 25) : Math.max(t, this.ho - dt / 70); this.U.uHo.value = this.ho; this.U.uWet.value = this.ho > .015 ? this.baz * Math.min(1, this.ho * 8) : 0; },
  // yo'l shakli xaritasi: R chetgacha masofa (4 m gacha), G g'ildirak o'yig'i, B bo'lak o'rtasi, A yamoq chetigacha masofa (-1..1 m); o'yinchi atrofidagi 180 m
  msk(R, A, touch) {
    const M = this.M || (this.M = (() => { const rt = new T.WebGLRenderTarget(touch ? 512 : 1024, touch ? 512 : 1024, { format: T.RGBAFormat, depthBuffer: false }), sc = new T.Scene(), c = new T.OrthographicCamera(-90, 90, -90, 90, 0, 10), g = new T.BufferGeometry(), m = new T.Mesh(g, new T.ShaderMaterial({ depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, vertexShader: 'attribute vec4 l;attribute vec2 s;varying vec4 v;varying vec2 w;uniform vec3 o;void main(){v=l;w=s;gl_Position=vec4((position.xz-o.xy)/o.z*2.,0.,1.);}', fragmentShader: `varying vec4 v;varying vec2 w;float h(float n){vec3 p=fract(vec3(n,w.y,n)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
// yamoq: har 10 m da, yo'lga parallel; ba'zisi yo'lni ko'ndalang kesgan ariq izi
float yam(){float n=floor(w.x/10.)*7.,t=w.x-(floor(w.x/10.)+.5+(h(n+2.)-.5)*.35)*10.,r=h(n+1.);if(r>.75)return -1.;float L=r<.16?.45:.5+h(n+3.)*1.7,W=r<.16?50.:.45+h(n+5.)*1.2;return min(L-abs(t),W-abs(v.x-(h(n+4.)-.5)*1.7*v.y));}
void main(){float a=abs(v.x),q=(abs(a-v.z)-.75)/.3;gl_FragColor=vec4(clamp(min(v.y-a,v.w>.9?2.9:4.)/4.,0.,1.),exp(-q*q)*v.w,exp(-(a-v.z)*(a-v.z)*9.)*v.w,clamp(.5+yam()*.5,0.,1.));}`, uniforms: { o: this.U.uMs } })); m.frustumCulled = false; sc.add(m); this.U.tMsk.value = rt.texture; return { rt, sc, c, g }; })()), o = this.U.uMs.value;
    if (Math.hypot(o.x - A.x, o.y - A.z) < 22) return; o.x = Math.round(A.x); o.y = Math.round(A.z); const p = [], l = [], S = [], I = []; for (const e of Net.near(o.x, o.y, 100)) { const h = e.w / 2, x = Math.min(2, h * .6), k = [.5, .6, .8, 1, 1.2][e.c]; for (const ln of new Set(e.lan.map(Math.abs))) for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = p.length / 3; for (const [q, s, t] of [[a, -1, -1], [a, -1, 1], [b, 1, 1], [b, 1, -1]]) { S.push((s < 0 ? e.cum[i - 1] : e.cum[i]) + x * s + 500, e.i % 4096); p.push(q[0] + ux * x * s - uz * h * t, 0, q[1] + uz * x * s + ux * h * t); l.push(h * t, h, ln, k); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); } }
    M.g.dispose(); M.g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); M.g.setAttribute('l', new T.Float32BufferAttribute(l, 4)); M.g.setAttribute('s', new T.Float32BufferAttribute(S, 2)); M.g.setIndex(I); R.setRenderTarget(M.rt); R.clear(); R.render(M.sc, M.c); R.setRenderTarget(null);
  },
  // shu nuqtada ko'lmak bormi (0..1): shaderdagi hisobning aynan o'zi
  pud(x, z) {
    if (this.U.uWet.value < .05) return 0; const fr = v => v - Math.floor(v), wh = (a, b) => { let q = fr(a * .1031), w = fr(b * .1031), e = q; const d = q * (w + 33.33) + w * (e + 33.33) + e * (q + 33.33); q += d; w += d; e += d; return fr((q + w) * e); }, wn = (a, b) => { const i = Math.floor(a), j = Math.floor(b); let f = a - i, g = b - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return lerp(lerp(wh(i, j), wh(i + 1, j), f), lerp(wh(i, j + 1), wh(i + 1, j + 1), f), g); };
    let D = 0, r = 0; Net.near(x, z, 9, (e, k) => { const a = e.pts[k - 1], b = e.pts[k], ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1), d = Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t); D = Math.max(D, Math.min(4, e.w / 2 - d)); if (d < e.w / 2) for (const l of e.lan) r = Math.max(r, Math.exp(-(((Math.abs(d - Math.abs(l)) - .75) / .3) ** 2)) * [.5, .6, .8, 1, 1.2][e.c]); }); if (D <= .03) return 0;
    const h = wn(x * .13, z * .13) * .5 + wn(x * .47 + 9, z * .47 + 9) * .33 + wn(x * 1.9 + 3, z * 1.9 + 3) * .17 + .17 * Math.exp(-(((D - .45) / .5) ** 2)) - .05 * clamp((D - 1.2) / 2.3, 0, 1) + .07 * r, t = lerp(.9, .585, this.ho); return clamp((h - t) / .045, 0, 1);
  },
  size(w, h, k) { w = Math.max(256, Math.round(w * k)); h = Math.max(160, Math.round(h * k)); if (!this.rt) { this.rt = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, generateMipmaps: true, encoding: T.sRGBEncoding }); this.U.tMir.value = this.rt.texture; } else if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h); },
  render(R, scene, cam) { // y=0 tekisligiga nisbatan aks kamera
    const v = this.cam, p = cam.getWorldPosition(new T.Vector3()), d = cam.getWorldDirection(new T.Vector3()), up = new T.Vector3(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));
    v.position.set(p.x, -p.y, p.z); v.up.set(up.x, -up.y, up.z); v.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z); v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(true); v.projectionMatrix.copy(cam.projectionMatrix); { const e = v.projectionMatrix.elements, n = cam.near, f = this.far; e[10] = -(f + n) / (f - n); e[14] = -2 * f * n / (f - n); } v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    this.U.uMir.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const au = R.shadowMap.autoUpdate, sc = Glow.U.sc.value; const nu = R.shadowMap.needsUpdate; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; Glow.U.sc.value = sc * this.rt.height / R.domElement.height; R.setRenderTarget(this.rt); R.clear(); R.render(scene, v); R.setRenderTarget(null); R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; Glow.U.sc.value = sc;
  }
};
