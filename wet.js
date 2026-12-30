// Neon nurlanish, yorug'lik halqalari, ho'l asfaltdagi akslar va yomg'ir
const NEON_H = [['OPEN', '#ff2d4f', '#22d3ff'], ['BAR', '#ff3df0', '#ffd23d'], ['Cocktails', '#38f0ff', '#ff4fa3', 1], ['PIZZA', '#ff4a2a', '#4dff88'], ['COFFEE', '#ffb03a', '#ff5a3a'], ['Choyxona', '#4dffb0', '#ffcf40', 1], ['OSH 24/7', '#ffd23d', '#ff4a2a'], ['JAZZ', '#7a6bff', '#ff4fd0'], ['KARAOKE', '#ff4fd0', '#35e0ff'], ['Diner', '#ff5a5a', '#5ad1ff', 1], ['ARCADE', '#35ff9a', '#b45cff'], ['Broadway', '#ffe14a', '#ff3d6e', 1], ['SOMSA', '#ff8a1f', '#ffe14a'], ['MUSIC', '#35b6ff', '#ff4fd0'], ['Salom!', '#ff4f8f', '#4dffd8', 1], ['TATTOO', '#ff3030', '#35e0ff']];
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
  DYN: 176, // birinchi o'rinlar harakatdagi mashinalar uchun
  points(n) { const g = new T.BufferGeometry(), N = this.DYN + n, A = (k, s) => { const a = new T.BufferAttribute(new Float32Array(N * s), s); g.setAttribute(k, a); return a.array; }; this.P = A('position', 3); this.C = A('hc', 3); this.S = A('hs', 1); this.g = g; this.n = this.DYN; const p = new T.Points(g, this.ptsMat); p.frustumCulled = false; p.renderOrder = 8; return p; },
  add(x, y, z, s, c) { const i = this.n++; this.P.set([x, y, z], i * 3); this.C.set([c.r, c.g, c.b], i * 3); this.S[i] = s; return i; },
  dirty() { for (const k of ['position', 'hc', 'hs']) this.g.attributes[k].needsUpdate = true; },
  cars(list, P, s, brake) { let i = 0; const put = (x, y, z, sz, r, g, b) => { if (i >= this.DYN) return; this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z; this.C[i * 3] = r; this.C[i * 3 + 1] = g; this.C[i * 3 + 2] = b; this.S[i++] = sz; };
    const car = (c, h, L, W, y, k) => { const f = [Math.sin(h), Math.cos(h)]; for (const q of [-1, 1]) { const w = q * W * .68; put(c.x + f[0] * (L + .12) - f[1] * w, y, c.z + f[1] * (L + .12) + f[0] * w, 1.7, 1, .93, .78); put(c.x - f[0] * (L + .14) - f[1] * w, y + .12, c.z - f[1] * (L + .14) + f[0] * w, k ? 1.7 : 1.05, 1, .06, .03); } };
    car(P, P.h, s.L / 2, s.W / 2, (s.lamp[0] + s.lamp[1]) / 2, brake); for (const c of list) car(c, c.h + (c.oh || 0), DIM[c.t][0], DIM[c.t][1], c.t === 'bus' ? .8 : .66, c.v < 1); while (i < this.DYN) this.S[i++] = 0; this.dirty(); }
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
  U: { tMir: { value: null }, uMir: { value: new T.Matrix4() }, uWet: { value: 0 }, uRain: { value: 0 }, uT: { value: 0 }, uNi: { value: 0 } }, cam: new T.PerspectiveCamera(), rt: null, k: 0, far: 420,
  patch(m, rough) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.U, Snow.U);
      s.vertexShader = 'varying vec4 vMir;varying vec3 vW;uniform mat4 uMir;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vW=wq.xyz;vMir=uMir*wq;');
      s.fragmentShader = `varying vec4 vMir;varying vec3 vW;uniform sampler2D tMir;uniform float uWet,uRain,uT,uNi,uSnow;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
vec2 ring(vec2 p,float o){vec2 c=floor(p),f=fract(p)-.5;float h=wh(c+o),t=fract(uT*1.15+h);vec2 q=f-(vec2(wh(c+3.1+o),wh(c+7.7+o))-.5)*.5;float d=length(q);return q/(d+1e-3)*sin((d-t*.45)*48.)*smoothstep(.09,0.,abs(d-t*.45))*(1.-t);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float sno=0.;if(uSnow>0.){float n=wn(vW.xz*.5)*.55+wn(vW.xz*2.1)*.45,A=abs(mod(vW.x+450.,100.)-50.),Z=abs(mod(vW.z+468.,72.)-36.),t=9.;
if(A<11.)t=min(abs(abs(A-2.5)-.78),abs(abs(A-6.3)-.78));if(Z<7.)t=min(t,abs(abs(Z-2.35)-.78));
sno=clamp(uSnow*2.1-1.15+n*1.1,0.,1.)*(1.-.8*smoothstep(.52,.2,t+(n-.5)*.5));
diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.7,uSnow),vec3(.76,.82,.91)*(.86+.2*wn(vW.xz*7.)),sno*.95);}`).replace('#include <fog_fragment>', `#include <fog_fragment>
if(uWet>0.){ vec3 vd=cameraPosition-vW;float ds=length(vd);vd/=ds;
  float pn=wn(vW.xz*.13)*.62+wn(vW.xz*.47+9.)*.38,pud=smoothstep(.5,.62,pn+uRain*.05)*${(1 - rough * .5).toFixed(2)};
  vec2 mic=vec2(wn(vW.xz*11.),wn(vW.xz*11.+40.))-.5;float ro=mix(1.,.05,pud);vec2 of=mic*.05*ro;
  if(uRain>0.&&ds<45.)of+=(ring(vW.xz*1.7,0.)+ring(vW.xz*2.6+.5,5.))*.022*uRain*(.35+pud)*smoothstep(45.,12.,ds);
  vec2 uv=vMir.xy/vMir.w+of/(1.+ds*.03);vec3 r=vec3(0.);
  for(int i=0;i<5;i++){float k=float(i)-1.2;r+=texture2D(tMir,clamp(uv+vec2(mic.y*.006*k,k*.034*ro),.002,.998),ro*2.6).rgb*(i==1?.32:.17);}
  r+=r*r*.35*uNi;r/=1.+max(0.,dot(r,vec3(.33))-.45)*.9; float fr=pow(1.-max(vd.y,0.),3.2),F=mix(.1+fr*.62,.24+fr*.72,pud)*uWet*(1.-sno);
  gl_FragColor.rgb=mix(gl_FragColor.rgb*mix(1.,mix(.66,.42,pud),uWet*(1.-sno)),r,clamp(F,0.,.88)); }`); };
    m.customProgramCacheKey = () => 'wet' + rough; m.needsUpdate = true;
  },
  size(w, h, k) { w = Math.max(256, Math.round(w * k)); h = Math.max(160, Math.round(h * k)); if (!this.rt) { this.rt = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, generateMipmaps: true, encoding: T.sRGBEncoding }); this.U.tMir.value = this.rt.texture; } else if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h); },
  render(R, scene, cam) { // y=0 tekisligiga nisbatan aks kamera
    const v = this.cam, p = cam.getWorldPosition(new T.Vector3()), d = cam.getWorldDirection(new T.Vector3()), up = new T.Vector3(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));
    v.position.set(p.x, -p.y, p.z); v.up.set(up.x, -up.y, up.z); v.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z); v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(true); v.projectionMatrix.copy(cam.projectionMatrix); { const e = v.projectionMatrix.elements, n = cam.near, f = this.far; e[10] = -(f + n) / (f - n); e[14] = -2 * f * n / (f - n); } v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    this.U.uMir.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const au = R.shadowMap.autoUpdate, sc = Glow.U.sc.value; const nu = R.shadowMap.needsUpdate; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; Glow.U.sc.value = sc * this.rt.height / R.domElement.height; R.setRenderTarget(this.rt); R.clear(); R.render(scene, v); R.setRenderTarget(null); R.shadowMap.autoUpdate = au; R.shadowMap.needsUpdate = nu; Glow.U.sc.value = sc;
  }
};
