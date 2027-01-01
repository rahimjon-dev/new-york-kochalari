// Zarrachalar: uchqun, tutun, oyna sinig'i, suv sachrashi, barg, chang. Harakati butunlay videokartada hisoblanadi:
// har zarra bir marta yoziladi (joyi, tezligi, umri), keyingi kadrlarda protsessor unga tegmaydi.
const Zarra = {
  N: 0, i: 0, lo: 1e9, hi: -1, S: 20, t: 0, on: true, U: { uT: { value: 0 }, uPx: PXU, fd: { value: .001 }, uY: { value: new T.Color(1, 1, 1) } },
  TUR: { tutun: 0, uchqun: 1, shisha: 2, tomchi: 3, barg: 4, chang: 5, olov: 6 },
  build(scene, touch) {
    const N = this.N = touch ? 900 : 2600, S = this.S, g = this.g = new T.InstancedBufferGeometry(), A = this.A = new Float32Array(N * S); for (let i = 0; i < N; i++) A[i * S + 3] = -1e6;
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const B = this.B = new T.InstancedInterleavedBuffer(A, S, 1); B.setUsage(T.DynamicDrawUsage); ['a', 'b', 'c', 'd', 'e'].forEach((k, i) => g.setAttribute(k, new T.InterleavedBufferAttribute(B, 4, i * 4))); g.instanceCount = N;
    const m = new T.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation,
      // a: joy, boshlanish vaqti; b: tezlik, umr; c: o'lcham, o'sish, havo qarshiligi, og'irlik; d: rang, xiralik; e: tur, tasodif, yer, sakrash
      vertexShader: `attribute vec4 a,b,c,d,e;uniform float uT,uPx,fd;varying vec2 q;varying vec4 k;varying vec3 s;varying float h;
mat3 rot(vec3 x,float w){float C=cos(w),S=sin(w),o=1.-C;return mat3(C+x.x*x.x*o,x.y*x.x*o+x.z*S,x.z*x.x*o-x.y*S,x.x*x.y*o-x.z*S,C+x.y*x.y*o,x.z*x.y*o+x.x*S,x.x*x.z*o+x.y*S,x.y*x.z*o-x.x*S,C+x.z*x.z*o);}
void main(){float t=uT-a.w,u=t/b.w;if(t<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
float D=max(c.z,.001),f=exp(-D*t),m=(1.-f)/D,G=c.w;vec3 v=b.xyz*f,p=a.xyz+b.xyz*m;int T=int(e.x+.5);bool still=false;
if(e.w>0.&&G>0.){float y0=max(a.y-e.z,0.),w=sqrt(b.y*b.y+2.*G*y0),t1=(b.y+w)/G,y;if(t<t1){y=y0+b.y*t-.5*G*t*t;v.y=b.y-G*t;}else{float tt=t-t1,V=w*e.w;y=0.;v.y=0.;still=true;for(int i=0;i<4;i++){float L=2.*V/G;if(tt<L){y=V*tt-.5*G*tt*tt;v.y=V-G*tt;still=V<.4;break;}tt-=L;V*=e.w;}}p.y=e.z+y+.02;}
else{p.y-=G*(t-m)/D;v.y-=G*m;}
float z=c.x+c.y*u;vec3 C=cameraPosition-p;float ds=length(C);C/=max(ds,.001);vec3 o;
if(T==1||T==3){float l=clamp(length(v)*(T==1?.030:.022),z,T==1?.9:.32);vec3 n=still?vec3(0.,1.,0.):normalize(v+1e-4),sd=normalize(cross(n,C)+1e-5);z=max(c.x,ds*uPx*(T==1?.9:.45));o=n*l*.5*position.y+sd*z*position.x;}
else if(T==2||T==4){float w=still?e.y*3.:t*(T==2?9.+e.y*14.:2.4+e.y*2.);vec3 x=normalize(vec3(sin(e.y*51.),cos(e.y*37.),sin(e.y*91.)+.01));if(still)x=vec3(1.,0.,0.),w=1.5708;if(T==4)p.xz+=vec2(sin(t*1.7+e.y*40.),cos(t*1.3+e.y*23.))*.35;mat3 R=rot(x,w);z=max(z,ds*uPx);o=R*vec3(position.xy*vec2(z,z*(.45+.5*e.y)),0.);s=vec3(abs(dot(R[2],C)),e.y,0.);}
else{vec3 r=normalize(cross(vec3(0.,1.,0.),C)+1e-5),U=cross(C,r);float w=e.y*6.28+t*(e.y-.5)*1.2;vec2 x=mat2(cos(w),sin(w),-sin(w),cos(w))*position.xy*z*.5;if(T==5){p+=vec3(sin(uT*.6+e.y*60.),sin(uT*.4+e.y*80.)*.6,cos(uT*.5+e.y*47.))*.3;x=position.xy*max(z,ds*uPx);}o=r*x.x+U*x.y;}
p+=o;q=position.xy;h=T==0?smoothstep(-.1,.5*min(z,1.6),p.y-e.z):1.;
float al=d.a;if(T==0)al*=(1.-u)*min(1.,u*9.+.15);else if(T==5)al*=sin(u*3.1416)*smoothstep(.6,2.5,ds);else if(T==6)al*=(1.-u)*(1.-u);else al*=smoothstep(1.,.75,u);
if(T==0||T==6)al*=smoothstep(.5,2.2,ds);al*=exp(-ds*ds*fd*fd*.8);k=vec4(d.rgb,al);if(T!=2&&T!=4)s=vec3(u,e.y,0.);s.z=e.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float uT;uniform vec3 uY;varying vec2 q;varying vec4 k;varying vec3 s;varying float h;
float zh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float zn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zh(i),zh(i+vec2(1,0)),f.x),mix(zh(i+vec2(0,1)),zh(i+vec2(1,1)),f.x),f.y);}
void main(){int T=int(s.z+.5);float r=length(q),a;vec3 c=k.rgb;
if(T==0){float n=zn(q*2.2+s.y*40.)*.6+zn(q*4.7+s.y*70.)*.4;a=smoothstep(1.,.15,r+(n-.5)*.75)*k.a*h;c*=.82+.34*n-.1*q.y*0.;gl_FragColor=vec4(c*a,a);}
else if(T==1){float x=1.-abs(q.x),l=smoothstep(-1.,.9,q.y)*smoothstep(1.,.9,q.y);a=x*l*k.a;c=mix(vec3(1.,.93,.7),c,smoothstep(0.,.55,s.x))*(1.9-s.x);gl_FragColor=vec4(c*a,0.);}
else if(T==2){float g=pow(s.x,18.)*2.2+.35;a=step(abs(q.x)+max(q.y,-q.y*.4),1.)*k.a;gl_FragColor=vec4((c*.55+uY*g*.5)*a,a*(.45+.4*s.y));}
else if(T==3){a=(1.-abs(q.x))*smoothstep(1.,.3,abs(q.y))*k.a;gl_FragColor=vec4(c*a,a*.7);}
else if(T==4){a=step(length(q*vec2(1.,1.1+.5*abs(q.x))),1.)*k.a;c*=.6+.5*s.x-.25*step(abs(q.y),.07);gl_FragColor=vec4(c*a,a);}
else if(T==5){a=smoothstep(1.,0.,r);a*=a*k.a;gl_FragColor=vec4(c*a,a*.1);}
else{float n=zn(q*2.4+vec2(s.y*30.,-uT*5.));a=smoothstep(1.,.1,r+n*.5)*k.a;c=mix(vec3(1.,.85,.4),vec3(1.,.25,.04),s.x+r*.4);gl_FragColor=vec4(c*a*1.3,a*.25);}
if(a<.004)discard;}` });
    this.m = new T.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 9; scene.add(this.m); return this.m;
  },
  put(tur, x, y, z, vx, vy, vz, l, o, gr, D, G, r, g, b, al, yer = -50, sk = 0) {
    const A = this.A; if (!A) return; const i = this.i, k = i * this.S; this.i = (i + 1) % this.N; A[k] = x; A[k + 1] = y; A[k + 2] = z; A[k + 3] = this.t; A[k + 4] = vx; A[k + 5] = vy; A[k + 6] = vz; A[k + 7] = l; A[k + 8] = o; A[k + 9] = gr; A[k + 10] = D; A[k + 11] = G; A[k + 12] = r; A[k + 13] = g; A[k + 14] = b; A[k + 15] = al; A[k + 16] = tur; A[k + 17] = Math.random(); A[k + 18] = yer; A[k + 19] = sk; if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i;
  },
  step(dt) {
    this.t += dt; if (this.t > 2000) { const A = this.A; for (let i = 3; i < A.length; i += this.S) A[i] -= this.t; this.t = 0; this.lo = 0; this.hi = this.N - 1; } this.U.uT.value = this.t;
    if (this.hi >= 0) { this.B.updateRange.offset = this.lo * this.S; this.B.updateRange.count = (this.hi - this.lo + 1) * this.S; this.B.needsUpdate = true; this.lo = 1e9; this.hi = -1; }
  },
  // tayyor to'plamlar; (dx, dz) - asosiy yo'nalish va tezlik
  tutun(x, y, z, vx, vy, vz, l, o, gr, al, c, yer) { this.put(0, x, y, z, vx, vy, vz, l, o, gr, .9, -.05, c[0], c[1], c[2], al, yer); },
  uchqun(x, y, z, dx, dz, n, k, yer) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = Math.random() * k; this.put(1, x, y, z, dx * (.5 + Math.random() * .7) + Math.cos(a) * s, Math.random() * k * .75 + .4, dz * (.5 + Math.random() * .7) + Math.sin(a) * s, .35 + Math.random() * .9, .011, 0, 1.3, 9.8, 1, .48, .12, 1, yer, .42); } },
  shisha(x, y, z, dx, dz, n, yer, c = [.72, .84, .86]) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = Math.random() * 2.6; this.put(2, x + (Math.random() - .5) * .5, y + (Math.random() - .5) * .25, z + (Math.random() - .5) * .5, dx * (.4 + Math.random() * .7) + Math.cos(a) * s, Math.random() * 3.2 + .4, dz * (.4 + Math.random() * .7) + Math.sin(a) * s, 2.5 + Math.random() * 5, .012 + Math.random() * .022, 0, .9, 9.8, c[0], c[1], c[2], .9, yer, .32); } },
  suv(x, y, z, dx, dz, n, k, c, yer) { for (let i = 0; i < n; i++) { const s = .5 + Math.random() * .8; this.put(3, x + (Math.random() - .5) * .5, y, z + (Math.random() - .5) * .5, dx * s + (Math.random() - .5) * k * .3, k * (.35 + Math.random() * .6), dz * s + (Math.random() - .5) * k * .3, .45 + Math.random() * .5, .007 + Math.random() * .009, 0, .5, 9.8, c[0], c[1], c[2], .42, yer, 0); } },
  chang(x, y, z, vx, vz, c, yer, k = 1) { this.put(0, x + (Math.random() - .5) * .6, y, z + (Math.random() - .5) * .6, vx + (Math.random() - .5) * 1.4, .5 + Math.random() * .8, vz + (Math.random() - .5) * 1.4, 1.1 + Math.random() * 1.2, .6, 2.6 * k, 1.1, -.03, c[0], c[1], c[2], .34 * Math.min(1, k), yer); },
  barg(x, y, z, k) { const c = [[.62, .44, .12], [.5, .52, .16], [.7, .3, .1], [.42, .5, .2]][Math.floor(Math.random() * 4)]; this.put(4, x, y, z, .9 * k + Math.random(), -.5 - Math.random() * .4, .5 * k + Math.random() * .6, 6 + Math.random() * 4, .045 + Math.random() * .03, 0, .05, 0, ...c, 1); }
};
