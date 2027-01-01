// Qor (particle system): oʻyinchi ustida katta tekislik turadi, mayda oq zarrachalar shu tekislikdan tugʻilib, har biri oʻz tezligida sekin tushadi.
// Hammasi videokartada hisoblanadi: zarrachaning joyi faqat vaqt va oʻz raqamiga bogʻliq. Faqat «Qor» ob-havosida ishlaydi.
const Qor = {
  EN: 110, BAL: 17, // tekislikning kengligi va yerdan balandligi, metr
  TEZ: [.55, 1.75], // eng sekin va eng tez zarracha, m/s
  RAD: [.009, .026], // eng mayda va eng yirik zarracha radiusi, metr
  n: 0, k: 0, on: false,
  U: { qT: { value: 0 }, qY: { value: 17 }, qK: { value: 0 }, qV: { value: new T.Vector2() } },
  build(touch, lit) {
    const N = this.n = touch ? 6500 : 15000, g = new T.InstancedBufferGeometry(), r = new Float32Array(N * 4); for (let i = 0; i < r.length; i++) r[i] = Math.random();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('r', new T.InstancedBufferAttribute(r, 4)); g.instanceCount = N; this.geo = g;
    this.tekis = new T.Mesh(new T.PlaneGeometry(this.EN, this.EN).rotateX(Math.PI / 2), new T.MeshBasicMaterial()); this.tekis.visible = false; // zarracha chiqaradigan tekislik, oʻzi koʻrinmaydi
    const f = v => v.toFixed(4), [v0, v1] = this.TEZ, [r0, r1] = this.RAD.map(v => touch ? v * 1.5 : v); // telefon ekranida kichik zarracha koʻrinmay qoladi, shuning uchun yirikroq
    const m = new T.ShaderMaterial({ uniforms: { ...Rain.U, ...this.U }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 r;uniform vec3 vel,cb,k;uniform mat4 tc;uniform float uPx,qT,qY,qK;uniform vec2 qV;varying float a;varying vec2 q;varying vec3 col;${lit}
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){q=position.xy;a=0.;gl_Position=vec4(2.,2.,2.,1.);col=vec3(0.);if(h(r.x*71.+r.z*13.)>qK)return;
float s=r.w,H=${f(this.BAL + 2)},e0=h(r.y*57.+r.x*9.),E=e0<.35?24.:e0<.7?50.:${f(this.EN)};
float v=mix(${f(v0)},${f(v1)},.65*s*s+.35*h(r.z*33.+r.y*5.));
float y=qY-mod(qY+qT*v+r.y*H,H);
vec2 w=qV*(.55+.9*r.z)+vec2(sin(qT*(.5+r.x)+r.y*40.)+.5*sin(qT*(1.3+r.z)+s*50.),cos(qT*(.45+r.z)+r.x*40.)+.5*sin(qT*(1.1+r.y)+s*30.))*(.55-.3*s);
vec2 c=cameraPosition.xz,z=mod(r.xz*E+w-c,E)-E*.5;vec3 p=vec3(z.x+c.x,y,z.y+c.y),to=p-cameraPosition;float d=length(to),R=E*.5;if(d>R)return;
vec3 l=(tc*vec4(p,1.)).xyz;if(abs(l.x)<cb.x&&abs(l.z)<cb.z&&l.y<cb.y)return;
vec3 rel=vec3(0.,-v,0.)-vel,dir=normalize(rel),sd=normalize(cross(dir,to)),up=normalize(cross(to,sd));
float ra=mix(${f(r0)},${f(r1)},s*s),pw=d*uPx*${touch ? '1.7' : '1.05'},W=max(ra,pw),st=length(rel-to/d*dot(rel,to/d))*.011;
vec3 e=p+sd*W*q.x+up*(W+st)*q.y;
col=min(k*1.12+lit(p)*1.5,vec3(1.25));a=smoothstep(R,R*.6,d)*smoothstep(.5,2.,d)*smoothstep(qY,qY-1.5,y)*clamp(ra/pw*1.6+.3,0.,1.)*W/(W+st*.6);
gl_Position=projectionMatrix*viewMatrix*vec4(e,1.);}`, fragmentShader: 'varying float a;varying vec2 q;varying vec3 col;void main(){float o=a*smoothstep(1.,.2,length(q));if(o<.01)discard;gl_FragColor=vec4(col,o);}' });
    const o = this.mesh = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 10; o.layers.set(1); o.visible = false; return o;
  },
  mode(k) { this.on = k === 'snow'; if (this.on) this.mesh.visible = true; },
  // yer: oʻyinchi turgan joy balandligi; tekislik oʻyinchi bilan birga yuradi
  update(dt, x, yer, z, slow) {
    if (!this.mesh.visible) return; const U = this.U; this.k = clamp(this.k + (this.on ? dt / 2.5 : -dt / 1.2), 0, 1); if (!this.on && !this.k) { this.mesh.visible = false; return; }
    const t = U.qT.value = (U.qT.value + dt) % 7200, v = U.qV.value, e = .35 + .3 * Math.sin(t * .11) + .2 * Math.sin(t * .29 + 1); v.x += e * dt; v.y += e * .5 * dt; U.qK.value = this.k; this.tekis.position.set(x, yer + this.BAL, z); U.qY.value = this.tekis.position.y;
    this.geo.instanceCount = Math.round(this.n * (slow > 3 ? .4 : slow > 1 ? .65 : 1));
  }
};
