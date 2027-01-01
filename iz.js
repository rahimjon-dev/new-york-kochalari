// Harakat izi (motion blur): har piksel oldingi kadrda qayerda boʻlganiga qarab choʻziladi.
// Uch xil harakat hisobga olinadi: kamera, mashinalarning oʻzi (oʻyinchi va yaqin trafik) va gʻildiraklarning aylanishi.
const Iz = {
  SHUTTER: .5, // kadr vaqtining qancha qismida «parda» ochiq turadi (Blender’dagi Shutter kabi)
  N: 6, ENG: .07, // izi hisoblanadigan yaqin mashinalar soni; izning eng katta uzunligi (ekran kengligiga nisbatan)
  U: { nVP: { value: new T.Matrix4() }, nCar: { value: new T.Matrix4() }, iM: { value: [] }, iS: { value: [] }, iD: { value: [] }, iZ: { value: [] }, iN: { value: 0 }, oW: { value: new T.Vector4() }, oD: { value: 0 } },
  BAL: { bus: 3.2, truck: 3.1 }, _a: null, _c: null,
  // kadrda bir marta: har mashina shu kadrda qancha yurdi, buningcha gʻildiragi qancha aylandi
  yur(c, W) {
    const h = c.h + (c.oh || 0), m = c.iz || (c.iz = { x: c.x, z: c.z, h, d: [0, 0, 0, 0], a: Math.random() * 6 }), dx = c.x - m.x, dz = c.z - m.z, dh = angDiff(h, m.h), ok = dx * dx + dz * dz < 9 && Math.abs(dh) < .6, r = W ? W[0][0] : .3;
    const q = ok ? (dx * Math.sin(h) + dz * Math.cos(h)) / r : 0; m.a = (m.a + q) % 6.283185; m.d[0] = ok ? dx : 0; m.d[1] = ok ? dz : 0; m.d[2] = ok ? dh : 0; m.d[3] = q; m.x = c.x; m.z = c.z; m.h = h; return m.a;
  },
  // kameraga eng yaqin yurayotgan mashinalar va oʻyinchi gʻildiragi
  yig(cam, car, few, cut) {
    const U = this.U, L = [], e = cam.matrixWorld.elements, X = e[12], Z = e[14], fx = -e[8], fz = -e[10]; if (!cut) for (const l of [Traffic.rivals, Traffic.cars]) for (const c of l) { if (!c.iz || Math.abs(c.iz.d[0]) + Math.abs(c.iz.d[1]) + Math.abs(c.iz.d[2]) < .004) continue; const dx = c.x - X, dz = c.z - Z, d = Math.hypot(dx, dz); if (d < 70 && dx * fx + dz * fz > -8) L.push([d, c]); }
    L.sort((a, b) => a[0] - b[0]); const n = U.iN.value = Math.min(L.length, few ? 3 : this.N);
    for (let i = 0; i < n; i++) { const c = L[i][1], h = c.h + (c.oh || 0), D = DIM[c.t], W = Traffic.im[c.t].wh || [[.3, 9], [.3, 9]], d = c.iz.d; U.iM.value[i].set(c.x, c.z, Math.sin(h), Math.cos(h)); U.iS.value[i].set(D[1] + .05, D[0] + .06, this.BAL[c.t] || 1.75, W[0][0]); U.iD.value[i].set(...d); U.iZ.value[i].set(W[0][1], W[W.length - 1][1]); }
    U.nCar.value.copy(car.g.matrixWorld); const w = car.wheels && car.wheels[0].w.rotation.x, s = car.s; U.oD.value = w !== undefined && this._c === car && !cut ? clamp(w - this._a, -3, 3) : 0; this._c = car; this._a = w; U.oW.value.set(s.wf || 9, s.wr || 9, s.r || .3, s.W / 2);
  },
  GLSL() { const N = this.N; return `uniform mat4 nVP,nCar;uniform vec4 iM[${N}],iS[${N}],iD[${N}],oW;uniform vec2 iZ[${N}];uniform int iN;uniform float oD;
vec2 ek(vec3 p){vec4 q=nVP*vec4(p,1.);return q.xy/q.w*.5+.5;}
vec2 eski(vec3 p){vec4 q=pVP*vec4(p,1.);return q.w>0.?q.xy/q.w*.5+.5:vec2(-9.);}
vec3 joy(vec4 m,vec3 l){return vec3(m.x+m.w*l.x+m.z*l.z,l.y,m.y-m.z*l.x+m.w*l.z);} // mashina ichidagi nuqta -> shahar
vec3 oldin(int i,vec3 l){vec4 m=iM[i],d=iD[i];float c=cos(d.z),s=sin(d.z);return joy(vec4(m.xy-d.xy,m.z*c-m.w*s,m.w*c+m.z*s),l);}
bool ichda(int i,vec3 p){vec4 m=iM[i],s=iS[i];vec2 a=p.xz-m.xy;return abs(a.x*m.w-a.y*m.z)<s.x&&abs(a.x*m.z+a.y*m.w)<s.y&&p.y>.05&&p.y<s.z;}
bool disk(vec3 l,vec2 z,float r,float w,out float zc){zc=abs(l.z-z.x)<abs(l.z-z.y)?z.x:z.y;return abs(l.x)>w-.36&&length(vec2(l.y-r,l.z-zc))<r*.76;}
`; },
  // c — rang, w — piksel joyi, u — ekrandagi joyi; natija c ga yoziladi
  MAIN() { const N = this.N; return `bool mv=false;if(k>0.){bool ic=inCar(w);int sw=-1;vec3 lc=vec3(0.);vec2 v=vec2(0.),pu;bool g=false;float zc=0.,wr=.3,da=0.;vec4 M=vec4(0.);
if(ic){pu=eski((pCar*vec4(w,1.)).xyz);lc=(toCar*vec4(w,1.)).xyz;wr=oW.z;da=oD;g=da!=0.&&disk(lc,oW.xy,wr,oW.w,zc);}
else{pu=eski(w);}v=pu.x>-8.?(u-pu)*k:vec2(0.);
if(!ic&&iN>0){vec3 o=wp(u,0.),e=w-o;for(int i=0;i<${N};i++){if(i>=iN)break;vec4 m=iM[i],s=iS[i],d=iD[i];vec2 a=w.xz-m.xy,b=o.xz-m.xy;vec3 l=vec3(a.x*m.w-a.y*m.z,w.y,a.x*m.z+a.y*m.w);
if(abs(l.x)<s.x&&abs(l.z)<s.y&&w.y>.05&&w.y<s.z){sw=-1;lc=l;M=m;wr=s.w;da=d.w;pu=eski(oldin(i,l));v=pu.x>-8.?(u-pu)*k:vec2(0.);g=disk(l,iZ[i],wr,s.x,zc);break;}
vec3 q=vec3(b.x*m.w-b.y*m.z,o.y,b.x*m.z+b.y*m.w),r=l-q,S=vec3(s.x+abs(d.x*m.w-d.y*m.z)*.25,s.z*.5,s.y+length(d.xy)*.25);q.y-=s.z*.5+.05;r=mix(r,vec3(1e-4),vec3(lessThan(abs(r),vec3(1e-4))));vec3 t0=(-S-q)/r,t1=(S-q)/r,n=min(t0,t1),x=max(t0,t1);float A=max(max(n.x,n.y),max(n.z,0.)),B=min(min(x.x,x.y),min(x.z,1.));
if(A<B){vec3 h=q+r*A;h.y+=s.z*.5+.05;vec2 p=eski(oldin(i,h)),y=p.x>-8.?(ek(joy(m,h))-p)*k:vec2(0.);if(dot(y,y)>dot(v,v)){v=y;sw=i;}}}}
float l=length(v*vec2(px.y/px.x,1.));v*=min(1.,${this.ENG.toFixed(3)}/max(l,1e-5));g=g&&abs(da*k)>.02;
if(g||length(v/px)>1.2){mv=true;float j=ign(gl_FragCoord.xy),n=1.;vec3 s=c*c;for(int i=0;i<10;i++){if(i>=uB)break;float t=(float(i)+j)/float(uB)-.5;vec2 q=u+v*t;
if(g){float a=da*k*t,cs=cos(a),sn=sin(a),y=lc.y-wr,z=lc.z-zc;vec3 h=vec3(lc.x,y*cs-z*sn+wr,y*sn+z*cs+zc);q=ek(ic?(nCar*vec4(h,1.)).xyz:joy(M,h))+v*t;}
if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec3 e=texture2D(tC,q).rgb;if(!g){vec3 p=wp(q,texture2D(tD,q).x);if(inCar(p)!=ic)continue;if(sw>=0){bool b=false;for(int n=0;n<${N};n++)if(n==sw)b=ichda(n,p);if(!b)e=c;}}s+=e*e;n+=1.;}c=sqrt(s/n);}}`; }
};
for (let i = 0; i < Iz.N; i++) { for (const k of ['iM', 'iS', 'iD']) Iz.U[k].value.push(new T.Vector4()); Iz.U.iZ.value.push(new T.Vector2()); }
