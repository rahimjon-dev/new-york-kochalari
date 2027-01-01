// Kadr effektlari: burchak soyasi (ambient occlusion), hajmli nur, harakat izi, yomg'ir zarralari
const NL = 18; // bir vaqtda hisoblanadigan chiroqlar
const LU = { uL: { value: Array.from({ length: NL }, () => new T.Vector4(0, -99, 0, 1)) }, uD: { value: Array.from({ length: NL }, () => new T.Vector4(0, -1, 0, -1)) }, uC: { value: Array.from({ length: NL }, () => new T.Vector3()) }, uN: { value: 0 } };

const FX = {
  on: false, blur: true, cut: true, rt: null, vt: null, scale: 3,
  init(R, calm) {
    if (!R.capabilities.isWebGL2) return; this.on = true; this.blur = !calm;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (un, fs) => { const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: un, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false; const s = new T.Scene(); s.add(m); s.autoUpdate = false; return s; };
    const M4 = () => ({ value: new T.Matrix4() }), ign = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
    this.V = { tD: { value: null }, tS: { value: null }, iVP: M4(), sM: M4(), cp: { value: new T.Vector3() }, sd: { value: new T.Vector3(0, 1, 0) }, sc: { value: new T.Color() }, dens: { value: 1 }, uSS: { value: 14 }, ...LU };
    // har bir chiroq uchun nur bo'ylab teng burchakli namunalar; quyosh uchun soya xaritasi bo'ylab yurish
    this.vol = mk(this.V, `#include <packing>
varying vec2 u;uniform sampler2D tD,tS;uniform mat4 iVP,sM;uniform vec3 cp,sd,sc;uniform float dens;uniform int uSS,uN;uniform vec4 uL[${NL}],uD[${NL}];uniform vec3 uC[${NL}];
${ign}void main(){vec4 w=iVP*vec4(vec3(u,texture2D(tD,u).x)*2.-1.,1.);vec3 rd=w.xyz/w.w-cp;float L=length(rd);rd/=L;float j=ign(gl_FragCoord.xy);vec3 c=vec3(0.);
if(sc.r+sc.g+sc.b>.001){float E=min(L,100.),dt=E/float(uSS),s=0.;for(int i=0;i<20;i++){if(i>=uSS)break;float t=(float(i)+j)*dt;vec4 q=sM*vec4(cp+rd*t,1.);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)continue;s+=step(q.z-.0025,unpackRGBAToDepth(texture2D(tS,q.xy)))*(1.-t/110.);}
float m=dot(rd,sd),g=.68;c+=sc*s*dt*((1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.2+.05);}
for(int i=0;i<${NL};i++){if(i>=uN)break;vec3 d=uL[i].xyz-cp;float Rr=uL[i].w,tc=dot(d,rd),h2=dot(d,d)-tc*tc;if(h2>Rr*Rr)continue;float s=sqrt(Rr*Rr-h2),a=max(tc-s,0.),b=min(tc+s,L);if(b<=a)continue;float h=sqrt(max(h2,.05)),ta=atan((a-tc)/h),tb=atan((b-tc)/h),k=0.;
for(int n=0;n<6;n++){float tt=h*tan(mix(ta,tb,(float(n)+j)/6.));vec3 v=rd*(tc+tt)-d;float r2=dot(v,v),f=1.-r2/(Rr*Rr);if(f<=0.)continue;float co=uD[i].w;k+=f*f*(co<-.9?1.:smoothstep(co,mix(co,1.,.55),dot(v,uD[i].xyz)/sqrt(r2+1e-4)));}
c+=uC[i]*2.1*k/6.*(tb-ta)/max(h,.6);}
c=sqrt(clamp(c*dens,0.,1.))+(j-.5)/255.;gl_FragColor=vec4(c,sqrt(min(L/160.,1.)));}`);
    // Ambient occlusion: chuqurlikdan yuza qiyaligi tiklanadi, atrofdagi namunalar yuzadan qancha ko'tarilsa, nuqta shuncha qorayadi.
    // Ikki doira: 1.3 m (mashina tagi, devor oldi) va 0.32 m (bordyur, tirqishlar)
    const LZ = 'uniform sampler2D tD;uniform vec3 nf;uniform vec4 pj;float lz(vec2 q){return nf.x/(nf.y-texture2D(tD,q).x*nf.z);}\n';
    this.O = { tD: { value: null }, nf: { value: new T.Vector3() }, pj: { value: new T.Vector4() }, px: { value: new T.Vector2() }, uN: { value: 14 } };
    this.ao = mk(this.O, `varying vec2 u;uniform vec2 px;uniform int uN;${LZ}
vec3 vp(vec2 q){float L=lz(q);return vec3((q*2.-1.+pj.zw)*pj.xy*L,-L);}
void main(){vec2 q=(floor(u/px)+.5)*px;vec3 C=vp(q);float L=-C.z;vec2 g=vec2(floor(min(L/160.,.999)*255.)/255.,fract(min(L/160.,.999)*255.));if(L>95.){gl_FragColor=vec4(1.,g,1.);return;}
vec3 a=vp(q+vec2(px.x,0.))-C,b=C-vp(q-vec2(px.x,0.)),c=vp(q+vec2(0.,px.y))-C,d=C-vp(q-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
vec2 f=mod(floor(gl_FragCoord.xy),4.);float j=mod((f.x*4.+f.y)*7.,16.)/16.,A=0.,B=0.,N=float(uN);vec2 rs=.5/(pj.xy*L);rs*=min(1.,.22/rs.y);
for(int i=0;i<18;i++){if(i>=uN)break;bool k=i-(i/2)*2==1;float R=k?.32:1.3,t=(float(i)+j)/N,w=float(i)*2.39996+j*6.28318;vec2 o=vec2(cos(w),sin(w))*rs*R*(k?.25+.75*t:t);vec2 s=q+o;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)continue;
vec3 v=vp(s)-C;float vv=dot(v,v),h=max(R*R-vv,0.)/(R*R),e=max(dot(v,n)-.012-.0016*L,0.)/sqrt(vv+1e-4);e*=h;if(k)B+=e;else A+=e;}
gl_FragColor=vec4(max(.28,clamp(1.-A*2./N*4.2,0.,1.)*clamp(1.-B*2./N*3.,0.,1.)),g,1.);}`);
    this.W = { t: { value: null }, vp: { value: new T.Vector2() } };
    this.aoS = mk(this.W, `varying vec2 u;uniform sampler2D t;uniform vec2 vp;float D(vec2 g){return (g.x+g.y/255.)*160.;}void main(){vec4 m=texture2D(t,u);float L=D(m.gb),s=0.,n=0.;vec2 X=vec2(vp.x,0.),Y=vec2(0.,vp.y);float a=D(texture2D(t,u+X).gb)-L,b=L-D(texture2D(t,u-X).gb),c=D(texture2D(t,u+Y).gb)-L,d=L-D(texture2D(t,u-Y).gb);vec2 g2=vec2(abs(a)<abs(b)?a:b,abs(c)<abs(d)?c:d);for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 q=texture2D(t,u+vec2(x,y)*vp);float g=clamp(2.-abs(D(q.gb)-L-dot(g2,vec2(x,y)))/(.015+.006*L),0.,1.);s+=q.r*g;n+=g;}gl_FragColor=vec4(n>0.?s/n:m.r,m.gb,1.);}`);
    this.B = { t: { value: null }, vp: { value: new T.Vector2() } };
    this.soft = mk(this.B, `varying vec2 u;uniform sampler2D t;uniform vec2 vp;void main(){vec4 m=texture2D(t,u);vec3 s=vec3(0.);float n=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 q=texture2D(t,u+vec2(x,y)*vp);float g=exp(-abs(q.a-m.a)*26.);s+=q.rgb*q.rgb*g;n+=g;}gl_FragColor=vec4(sqrt(s/n),m.a);}`);
    this.C = { tC: { value: null }, tD: { value: null }, tV: { value: null }, iVP: M4(), pVP: M4(), toCar: M4(), pCar: M4(), cb: { value: new T.Vector3(1, 1, 2) }, px: { value: new T.Vector2() }, vp: { value: new T.Vector2() }, k: { value: 0 }, vk: { value: 1 }, hit: { value: 0 }, sek: { value: 0 }, ol: { value: 0 }, qs: { value: new T.Vector4() }, qc: { value: new T.Color() }, tG: { value: null }, gp: { value: new T.Vector2() }, gk: { value: 0 }, tA: { value: null }, pA: { value: new T.Vector2() }, ak: { value: 0 }, nf: this.O.nf, uB: { value: 8 }, sh: { value: .35 } };
    // harakat izi: har piksel oldingi kadrdagi joyiga proyeksiyalanadi, o'yinchi mashinasi alohida
    // bloom: yorqin nuqtalar (deraza, chiroq, fara) chorak o'lchamda ajratiladi, mipmap orqali yoyiladi
    this.G = { t: { value: null }, px: { value: new T.Vector2() } };
    this.glow = mk(this.G, `varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=texture2D(t,u+(vec2(x,y)-.5)*2.*px).rgb;float m=max(c.r,max(c.g,c.b));s+=c*smoothstep(.62,1.,m)*mix(.35,1.,smoothstep(.04,.3,m-min(c.r,min(c.g,c.b))));}gl_FragColor=vec4(s*.25,1.);}`);
    this.comp = mk(this.C, `varying vec2 u;uniform sampler2D tG;uniform vec2 gp;uniform float gk;vec3 yoy(vec2 q,float l){vec2 o=gp*exp2(l)*.75;return(texture2DLodEXT(tG,q+o,l).rgb+texture2DLodEXT(tG,q-o,l).rgb+texture2DLodEXT(tG,q+vec2(o.x,-o.y),l).rgb+texture2DLodEXT(tG,q+vec2(-o.x,o.y),l).rgb)*.25;}
uniform sampler2D tC,tD,tV,tA;uniform vec2 pA;uniform vec3 nf;uniform float ak;uniform mat4 iVP,pVP,toCar,pCar;uniform vec3 cb;uniform vec2 px,vp;uniform float k,vk,hit,sh,sek,ol;uniform vec4 qs;uniform vec3 qc;uniform int uB;
${ign}bool inCar(vec3 p){vec3 q=(toCar*vec4(p,1.)).xyz;return abs(q.x)<cb.x&&abs(q.z)<cb.z&&q.y>.07&&q.y<cb.y;}
vec3 wp(vec2 q,float z){vec4 w=iVP*vec4(vec3(q,z)*2.-1.,1.);return w.xyz/w.w;}
void main(){float z=texture2D(tD,u).x;vec3 w=wp(u,z);vec3 c=texture2D(tC,u).rgb;
bool mv=false;if(k>0.){bool ic=inCar(w);vec4 p=pVP*(ic?pCar*vec4(w,1.):vec4(w,1.));vec2 v=(u-(p.xy/p.w*.5+.5))*k;float l=length(v*vec2(px.y/px.x,1.));v*=min(1.,.045/max(l,1e-5));
if(p.w>0.&&length(v/px)>1.2){mv=true;float j=ign(gl_FragCoord.xy),n=1.;vec3 s=c*c;for(int i=0;i<10;i++){if(i>=uB)break;vec2 q=u+v*((float(i)+j)/float(uB)-.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;if(inCar(wp(q,texture2D(tD,q).x))!=ic)continue;vec3 e=texture2D(tC,q).rgb;s+=e*e;n+=1.;}c=sqrt(s/n);}}
if(!mv&&sh>0.){vec3 n=texture2D(tC,u+vec2(0.,px.y)).rgb,s=texture2D(tC,u-vec2(0.,px.y)).rgb,e=texture2D(tC,u+vec2(px.x,0.)).rgb,o=texture2D(tC,u-vec2(px.x,0.)).rgb;vec3 lo=min(c,min(min(n,s),min(e,o))),hi=max(c,max(max(n,s),max(e,o)));c=clamp(c+(c-(n+s+e+o)*.25)*sh,lo*.9,hi*1.08+.01);}
if(ak>0.&&z<.99999){float L=nf.x/(nf.y-z*nf.z);if(L<95.){float s=0.,n=0.;for(int i=0;i<4;i++){vec3 t=texture2D(tA,u+(vec2(i-(i/2)*2,i/2)-.5)*pA).rgb;float g=exp(-abs((t.y+t.z/255.)*160.-L)/(.015+.006*L))+1e-5;s+=t.x*g;n+=g;}
float a=mix(1.,s/n,ak*smoothstep(95.,45.,L));vec3 q=(toCar*vec4(w,1.)).xyz;if(abs(q.y)<.3)a*=1.-.62*ak*exp(-3.4*length(max(abs(q.xz)-cb.xz+.3,0.))); // mashina tagi: kuzov izi bo'yicha zich soya
c*=mix(a,1.,.3*smoothstep(.7,1.,dot(c,vec3(.3,.55,.15))));}} // yorug' tushgan joyda soya kuchsizroq
if(vk>0.){float a=sqrt(min(length(w-wp(u,0.))/160.,1.));vec3 s=vec3(0.);float n=1e-3;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.2,.5):i==2?vec2(-.5,1.2):i==3?vec2(-1.2,-.5):vec2(.5,-1.2);vec4 t=texture2D(tV,u+o*vp);float g=exp(-abs(t.a-a)*30.)+1e-3;s+=t.rgb*t.rgb*g;n+=g;}s=s/n*vk;c+=sqrt(s)*(1.-c);}
if(gk>0.){vec3 b=texture2DLodEXT(tG,u,1.).rgb*.5+yoy(u,2.5)*.8+yoy(u,4.)*1.1;c=sqrt(c*c+b*b*gk*(1.-.6*c));}
vec2 e=u-.5;float r=dot(e,e);
if(qs.z>0.){float oc=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):vec2(i<3?float(i*2-3):0.,i<3?0.:float(i*2-7))*7.;oc+=step(.99999,texture2D(tD,qs.xy+o*px).x)*.2;}vec2 d=(u-qs.xy)*vec2(px.y/px.x,1.);float l=length(d);c+=qc*(qs.z*oc*(.34*exp(-l*4.2)+.3*exp(-l*l*70.)+.13*exp(-abs(d.y)*70.)*exp(-abs(d.x)*2.6)))*(1.-c*.8);}
if(ol>0.){float L=dot(c,vec3(.3,.55,.15));c=mix(c,c*mix(vec3(.95,.97,1.07),vec3(1.07,1.01,.9),smoothstep(.12,.62,L)),ol);}
if(sek>.01){vec2 o=e*r*.05*sek;c.r=mix(c.r,texture2D(tC,u-o).r,sek*.8);c.b=mix(c.b,texture2D(tC,u+o).b,sek*.8);float L=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(L),c,.72)*vec3(.95,1.01,1.05),sek);c*=1.-r*.7*sek;}
c*=1.-r*.42;c=mix(c,vec3(.75,.05,.03),hit*smoothstep(.12,.5,r));gl_FragColor=vec4(c,1.);}`);
    this.vp = new T.Matrix4(); this.car = new T.Matrix4();
  },
  size(w, h, q, touch, soft) {
    if (!this.on) return; w = Math.max(2, Math.floor(w)); h = Math.max(2, Math.floor(h)); const s = touch ? 4 : q.v, a = Math.ceil(w / s), b = Math.ceil(h / s);
    if (!this.rt) { this.rt = new T.WebGLMultisampleRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, encoding: T.sRGBEncoding }); this.rt.samples = touch ? 2 : q.ms; const d = this.rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); d.minFilter = d.magFilter = T.NearestFilter; const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: false }; this.vt = new T.WebGLRenderTarget(a, b, o); this.v2 = new T.WebGLRenderTarget(a, b, o); this.B.t.value = this.vt.texture; this.V.tD.value = this.C.tD.value = d; const p = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat, depthBuffer: false }; this.a1 = new T.WebGLRenderTarget(a, b, p); this.a2 = new T.WebGLRenderTarget(a, b, p); this.W.t.value = this.a1.texture; this.C.tA.value = this.a2.texture; this.O.tD.value = d; this.C.tC.value = this.rt.texture; this.C.tV.value = this.v2.texture; }
    else { const n = touch ? 2 : q.ms; if (this.rt.samples !== n) { this.rt.samples = n; this.rt.dispose(); } this.rt.setSize(w, h); this.vt.setSize(a, b); this.v2.setSize(a, b); }
    if (!this.gt) { this.gt = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: false, generateMipmaps: true }); this.C.tG.value = this.gt.texture; } this.past = !q.ao; this.G.t.value = this.rt.texture; { const x = Math.ceil(w / 4), y = Math.ceil(h / 4); this.gt.setSize(x, y); this.G.px.value.set(1 / w, 1 / h); this.C.gp.value.set(1 / x, 1 / y); } this.C.px.value.set(1 / w, 1 / h); this.C.vp.value.set(1 / a, 1 / b); this.B.vp.value.set(1 / a, 1 / b); this.C.uB.value = q.bl; this.C.sh.value = soft ? .75 : .35; { const k = touch ? 3 : 2, x = Math.ceil(w / k), y = Math.ceil(h / k); this.a1.setSize(x, y); this.a2.setSize(x, y); this.O.px.value.set(1 / w, 1 / h); this.W.vp.value.set(1 / x, 1 / y); this.C.pA.value.set(1 / x, 1 / y); const n = touch ? Math.min(8, q.ao) : q.ao; this.O.uN.value = n; this.C.ak.value = n ? 1 : 0; } this.V.uSS.value = q.v > 3 || touch ? 9 : 14; this.cut = true;
  },
  render(R, scene, cam, sun, car, dt) {
    if (!this.on) { R.render(scene, cam); return; }
    R.setRenderTarget(this.rt); R.render(scene, cam); const V = this.V, C = this.C, cm = car.g.matrixWorld, m = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    V.iVP.value.copy(m).invert(); C.iVP.value.copy(V.iVP.value); V.cp.value.setFromMatrixPosition(cam.matrixWorld); V.tS.value = sun.shadow.map ? sun.shadow.map.texture : null; V.sM.value.copy(sun.shadow.matrix);
    if (this.cut) { this.vp.copy(m); this.car.copy(cm); this.cut = false; }
    C.pVP.value.copy(this.vp); C.toCar.value.copy(cm).invert(); C.pCar.value.multiplyMatrices(this.car, C.toCar.value); C.cb.value.set(car.s.W / 2 + .2, car.s.H + .42, car.s.L / 2 + .2); C.k.value = this.blur ? clamp(.0075 / dt, .15, .8) : 0;
    { const q = this._s || (this._s = new T.Vector3()), w = this.kuch || 0; q.copy(V.sd.value).multiplyScalar(4000).add(V.cp.value).applyMatrix4(cam.matrixWorldInverse); const o = q.z < 0; q.applyMatrix4(cam.projectionMatrix); const e = Math.max(Math.abs(q.x), Math.abs(q.y)); C.qs.value.set(q.x * .5 + .5, q.y * .5 + .5, o && w ? w * clamp((1.06 - e) * 9, 0, 1) : 0, 0); }
    if (C.ak.value > 0) { const e = cam.projectionMatrix.elements, n = cam.near, f = cam.far; this.O.nf.value.set(n * f, f, f - n); this.O.pj.value.set(1 / e[0], 1 / e[5], e[8], e[9]); R.setRenderTarget(this.a1); R.render(this.ao, this.cam); R.setRenderTarget(this.a2); R.render(this.aoS, this.cam); }
    if (C.vk.value > 0) { R.setRenderTarget(this.vt); R.render(this.vol, this.cam); R.setRenderTarget(this.v2); R.render(this.soft, this.cam); } C.gk.value = this.past ? 0 : this.nur || 0; if (C.gk.value > 0) { R.setRenderTarget(this.gt); R.render(this.glow, this.cam); } R.setRenderTarget(null); R.render(this.comp, this.cam); this.vp.copy(m); this.car.copy(cm);
  },
  // eng yaqin chiroqlar; ro'yxat chetidagilari so'nib boradi, shuning uchun almashish sezilmaydi
  lights(P, car, night, cam, few, on) {
    let n = 0; const put = (x, y, z, r, dx, dy, dz, co, c, k) => { if (n >= NL || k <= .002) return; LU.uL.value[n].set(x, y, z, r); LU.uD.value[n].set(dx, dy, dz, co); LU.uC.value[n++].set(c[0] * k, c[1] * k, c[2] * k); };
    if (night > 0) {
      const f = [Math.sin(P.h), Math.cos(P.h)], cx = cam.position.x * .5 + P.x * .5 + f[0] * 16, cz = cam.position.z * .5 + P.z * .5 + f[1] * 16;
      const near = (l, m, fn, D) => { const a = []; for (const o of l) { const d = Math.hypot(o.x - cx, o.z - cz); if (d < D && !o.s) a.push([d, o]); } a.sort((p, q) => p[0] - q[0]); const e = a.length > m ? a[m][0] : D; for (let i = 0; i < Math.min(m, a.length); i++) fn(a[i][1], clamp((e - a[i][0]) / (e * .3), 0, 1)); };
      const s = car.s, y = P.y + (s.lamp[0] + s.lamp[1]) / 2; if (on) for (const q of [-1, 1]) put(P.x + f[0] * s.L / 2 - f[1] * q * s.W * .34, y, P.z + f[1] * s.L / 2 + f[0] * q * s.W * .34, 27, f[0] * .998, -.055, f[1] * .998, .962, [1, .93, .78], .62 * night);
      near(City.lamps, few ? 5 : 7, (o, k) => put(o.lx, 8.6, o.lz, 10.5, 0, -1, 0, .42, [1, .74, .44], .68 * k * night * clamp((Math.hypot(o.lx - cam.position.x, o.lz - cam.position.z, 8.6 - cam.position.y) - 3) / 11, .12, 1)), 85);
      near(City.neons, few ? 2 : 5, (o, k) => put(o.x, 7.6, o.z, 7.5, 0, -1, 0, -1, [o.c.r, o.c.g, o.c.b], .3 * o.a * k * night), 70);
      near(Traffic.cars, few ? 2 : 4, (o, k) => { const h = o.h + (o.oh || 0), g = [Math.sin(h), Math.cos(h)], l = DIM[o.t][0]; put(o.x + g[0] * l, .75, o.z + g[1] * l, 17, g[0] * .998, -.06, g[1] * .998, .93, [1, .93, .78], .55 * k * night); }, 70);
    } LU.uN.value = n;
  }
};

const Rain = {
  U: { uOff: { value: new T.Vector3() }, uFl: { value: new T.Vector3() }, vel: { value: new T.Vector3() }, c: { value: new T.Vector3() }, k: { value: new T.Color() }, uPx: PXU, uT: { value: 0 }, sc: { value: 600 }, sq: { value: .4 }, tc: { value: new T.Matrix4() }, cm: { value: new T.Matrix4() }, cb: { value: new T.Vector3(1, 1, 2) }, ...LU },
  g: new T.Group(), n: 0, roof: null,
  build(touch) {
    const lit = `uniform vec4 uL[${NL}],uD[${NL}];uniform vec3 uC[${NL}];uniform int uN;vec3 lit(vec3 p){vec3 s=vec3(0.);for(int i=0;i<${NL};i++){if(i>=uN)break;vec3 v=p-uL[i].xyz;float r2=dot(v,v),f=1.-r2/(uL[i].w*uL[i].w);if(f<=0.)continue;float co=uD[i].w;s+=uC[i]*f*f*(co<-.9?1.:smoothstep(co,mix(co,1.,.4),dot(v,uD[i].xyz)/sqrt(r2+.01)))/(1.+r2*.02);}return s;}\n`;
    const N = this.n = touch ? 1700 : 4600, g = new T.InstancedBufferGeometry(), r = new Float32Array(N * 4); for (let i = 0; i < r.length; i++) r[i] = Math.random(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('r', new T.InstancedBufferAttribute(r, 4)); g.instanceCount = N; this.geo = g;
    const base = { uniforms: this.U, transparent: true, depthWrite: false, side: T.DoubleSide };
    const s = this.streaks = new T.Mesh(g, new T.ShaderMaterial({ ...base, vertexShader: `attribute vec4 r;uniform vec3 uOff,vel,c,cb,k;uniform mat4 tc;uniform float uPx;varying float a;varying vec2 q;varying vec3 col;${lit}
void main(){vec3 B=vec3(46.,20.,46.);vec3 fall=vec3(2.2,-19.-r.w*5.,1.1);vec3 p=mod(r.xyz*B+uOff*vec3(1.,.86+r.w*.24,1.)-c,B)-B*.5+c;vec3 rel=fall-vel;vec3 to=p-cameraPosition;float d=length(to);
vec3 dir=normalize(rel),sd=normalize(cross(dir,to));float len=clamp(length(rel)*.026,.4,1.25)*(.6+r.w*.7),w=max(.009+.008*r.w,d*uPx*.8);vec3 e=p-dir*len*position.y+sd*w*position.x;
vec3 l=(tc*vec4(p,1.)).xyz;float hid=(abs(l.x)<cb.x&&abs(l.z)<cb.z&&l.y<cb.y)||p.y<0.?0.:1.;q=position.xy;col=k*.95+lit(p)*3.4;a=hid*smoothstep(24.,15.,d)*smoothstep(.5,2.2,d)*(.42+.45*r.w)*min(1.,.009/w+.35)*(1.+min(2.2,dot(lit(p),vec3(1.6))));gl_Position=projectionMatrix*viewMatrix*vec4(e,1.);}`, fragmentShader: 'varying float a;varying vec2 q;varying vec3 col;void main(){float w=1.-abs(q.x);gl_FragColor=vec4(col,a*w*smoothstep(0.,.12,q.y)*(1.-q.y*.85));}' }));
    // yerga va mashina tomiga urilgan tomchilar: toj va halqa
    const spl = car => new T.ShaderMaterial({ ...base, vertexShader: `attribute vec4 r;uniform vec3 c,k;uniform mat4 cm;uniform float uT,sc;varying float t,a;varying vec3 col;${lit}
float h(float n){return fract(sin(n)*43758.5453);}
void main(){float q=uT*(${car ? '2.6' : '2.1'}+r.w)+r.x*17.;float n=floor(q);t=fract(q);vec3 p;${car ? 'p=(cm*vec4(position,1.)).xyz;if(h(n+r.y*91.)>.45)t=2.;' : `vec2 B=vec2(38.);vec2 s=vec2(h(n*1.37+r.y*311.),h(n*2.11+r.z*173.))*B;p.xz=mod(s-c.xz,B)-B*.5+c.xz;float dx=abs(mod(p.x+450.,100.)-50.),dz=abs(mod(p.z+468.,72.)-36.);p.y=dx<11.||dz<7.?.03:.18;`}
vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;col=k*.75+lit(p+vec3(0.,.3,0.))*3.;a=smoothstep(${car ? '26.,14.' : '20.,9.'},d)*(1.-t)*${car ? '.8' : '.85'};float z=${car ? '.06+.05' : '.17+.2'}*r.w;p.y+=z*.32;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=t>1.?0.:clamp(z*sc/max(d,.3),0.,64.);if(t>1.)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: `uniform float sq;varying float t,a;varying vec3 col;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;vec2 e=vec2(p.x,(p.y+.55)/max(sq,.18));float R=.15+t*.75,o=smoothstep(.17,0.,abs(length(e)-R))*.8;float g=t*(1.-t)*4.;for(int i=0;i<4;i++){float f=float(i)-1.5;vec2 c=vec2(f*.34*(.4+t),-.55+g*(1.05-abs(f)*.25));o+=smoothstep(.15,.04,length(p-c));}if(o<.02)discard;gl_FragColor=vec4(col,min(1.,o)*a);}` });
    const G = touch ? 260 : 760, gg = new T.BufferGeometry(), rr4 = n => new T.BufferAttribute(Float32Array.from({ length: n * 4 }, Math.random), 4); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(G * 3), 3)); gg.setAttribute('r', rr4(G)); this.ground = new T.Points(gg, spl(false)); this.G = G;
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(new Float32Array(130 * 3), 3)); rg.setAttribute('r', rr4(130)); this.roof = new T.Points(rg, spl(true));
    const Q = this.nf = touch ? 1500 : 4200, fg = new T.InstancedBufferGeometry(), fr = new Float32Array(Q * 4); for (let i = 0; i < fr.length; i++) fr[i] = Math.random(); fg.setAttribute('position', g.attributes.position); fg.setIndex([0, 1, 2, 0, 2, 3]); fg.setAttribute('r', new T.InstancedBufferAttribute(fr, 4)); fg.instanceCount = Q; this.fgeo = fg;
    this.flakes = new T.Mesh(fg, new T.ShaderMaterial({ ...base, vertexShader: `attribute vec4 r;uniform vec3 uFl,vel,c,cb,k;uniform mat4 tc;uniform float uPx,uT;varying float a;varying vec2 q;varying vec3 col;${lit}
void main(){vec3 B=vec3(38.,16.,38.);float s=r.w;vec3 sw=vec3(sin(uT*(.8+s)+r.x*40.),0.,cos(uT*(.7+r.y)+r.z*40.))*.45;vec3 p=mod(r.xyz*B+uFl*vec3(1.,.7+s*.6,1.)+sw-c,B)-B*.5+c;vec3 rel=vec3(.9,-1.7-s,.5)-vel;vec3 to=p-cameraPosition;float d=length(to);
vec3 dir=normalize(rel),sd=normalize(cross(dir,to)),up=normalize(cross(to,sd));float w=max(.017+.026*s*s,d*uPx*.9),st=length(rel-to/d*dot(rel,to/d))*.012;up=dot(up,dir)<0.?-up:up;vec3 e=p+sd*w*position.x-up*(w+st)*(position.y*2.-1.);
vec3 l=(tc*vec4(p,1.)).xyz;float hid=(abs(l.x)<cb.x&&abs(l.z)<cb.z&&l.y<cb.y)||p.y<0.?0.:1.;q=vec2(position.x,position.y*2.-1.);col=min(k*1.15+lit(p)*2.4,vec3(1.6));a=hid*smoothstep(19.,12.,d)*smoothstep(.6,2.4,d)*.95*w/(w+st*.6);gl_Position=projectionMatrix*viewMatrix*vec4(e,1.);}`, fragmentShader: 'varying float a;varying vec2 q;varying vec3 col;void main(){gl_FragColor=vec4(col,a*smoothstep(1.,.25,length(q)));}' }));
    for (const o of [s, this.flakes, this.ground, this.roof]) { o.frustumCulled = false; o.renderOrder = 10; o.layers.set(1); this.g.add(o); } return this.g;
  },
  mode(k) { this.g.visible = k === 'rain' || k === 'snow'; this.flakes.visible = k === 'snow'; this.streaks.visible = this.ground.visible = this.roof.visible = k === 'rain'; },
  fit(car) { // tomchi tushadigan nuqtalar: kuzovning yuqoriga qaragan joylari
    const at = this.roof.geometry.attributes.position, L = []; car.g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(car.body.matrixWorld).invert(), v = new T.Vector3(), m = new T.Matrix4();
    car.body.traverse(o => { if (!o.isMesh || (o.material !== car.paint && o.material !== car.std[4])) return; const p = o.geometry.attributes.position, n = o.geometry.attributes.normal; m.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < p.count; i += 7) if (n.getY(i) > .8 && p.getY(i) > car.s.H * .5) L.push(v.fromBufferAttribute(p, i).applyMatrix4(m).toArray()); });
    for (let i = 0; i < at.count; i++) at.setXYZ(i, ...(L.length ? L[Math.floor(Math.random() * L.length)] : [0, -9, 0])); at.needsUpdate = true;
  },
  update(dt, P, cam, car, sc, moving, slow) {
    const U = this.U, o = U.uOff.value; o.x += 2.2 * dt; o.y -= 21 * dt; o.z += 1.1 * dt; const w = U.uFl.value; w.x += .9 * dt; w.y -= 2.1 * dt; w.z += .5 * dt; U.uT.value = (U.uT.value + dt) % 3600; U.vel.value.set(P.vx, 0, P.vz).multiplyScalar(moving ? .85 : 0); const d = cam.getWorldDirection(new T.Vector3()); U.c.value.copy(cam.position).addScaledVector(d, 12); U.sc.value = sc; U.sq.value = Math.abs(d.y); U.tc.value.copy(car.g.matrixWorld).invert(); U.cm.value.copy(car.body.matrixWorld); U.cb.value.set(car.s.W / 2, car.s.H, car.s.L / 2); const f = slow > 3 ? .45 : slow > 1 ? .7 : 1; this.geo.instanceCount = Math.round(this.n * f); this.fgeo.instanceCount = Math.round(this.nf * f); this.ground.geometry.setDrawRange(0, slow > 2 ? this.G >> 1 : this.G);
  }
};
