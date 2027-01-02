// Ko'chadagi odamlar: tayyor modellar, suyak harakati videokartada hisoblanadi (Microsoft Rocketbox, MIT)
const Piyoda = {
  N: 16, XIZ: [16, 17, 18], yk: {}, on: false, V: [], st: [], fr: 0, AYOL: 10, // 10 dan boshlab ayollar
  R: { idle: [0, 64], walk: [64, 40], run: [104, 24] }, B: 52,
  async load(scene) {
    const [M, F] = await Promise.all([Odam.rig('m'), Odam.rig('f')]), W = this.B * 3, H = Poza.H, D = new Float32Array(W * H * 4); [M, F].forEach((r, g) => this.bake(r, D, W, g * 128)); Poza.bake(M, D, W);
    const at = new T.DataTexture(D, W, H, T.RGBAFormat, T.FloatType); at.needsUpdate = true; this.clip = [M, F].map(r => r.clip); this.U = { aT: { value: at } };
    const one = async i => {
      const [b, im] = await Promise.all([fetch(Odam.U + 'p' + i + '.bin').then(r => { if (!r.ok) throw Error('p' + i); return r.arrayBuffer(); }), Odam.img('p' + i + '.webp')]), l = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), o = 4 + l, tx = Odam.tex(im); tx.generateMipmaps = true; tx.minFilter = T.LinearMipmapLinearFilter;
      const mat = this.patch(new T.MeshPhongMaterial({ map: tx, alphaTest: .4, side: T.DoubleSide, specular: 0x141414, shininess: 12 })), dep = this.patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }));
      return h.l.map((L, lod) => {
        const g = new T.BufferGeometry(), A = (k, C, q, s, n) => g.setAttribute(k, new T.BufferAttribute(new C(b, o + L.o[q], L.n * s), s, n)); const p = new Float32Array(L.n * 3), P = new Int16Array(b, o + L.o[0], L.n * 3), u = new Float32Array(L.n * 2), U = new Int16Array(b, o + L.o[1], L.n * 2); for (let j = 0; j < p.length; j++) p[j] = P[j] / 15000; for (let j = 0; j < u.length; j++) u[j] = U[j] / 32000;
        const nr = new Float32Array(L.n * 3), Nn = new Int8Array(b, o + L.o[2], L.n * 3); for (let j = 0; j < nr.length; j++) nr[j] = Nn[j] / 127; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); A('sI', Uint8Array, 3, 4, false); A('sW', Uint8Array, 4, 4, true); g.setIndex(new T.BufferAttribute(new Uint16Array(b, o + L.o[5], L.i), 1));
        const n = lod ? 40 : 14, a = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); a.setUsage(T.DynamicDrawUsage); g.setAttribute('iA', a); const m = new T.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = !lod; m.customDepthMaterial = dep; m.count = 0; m.visible = false; scene.add(m); return m;
      });
    };
    // bittadan qo'shiladi, internet sekin bo'lsa ham o'yin to'xtab qolmaydi
    for (let i = 0; i < this.N; i += 4) (await Promise.all([0, 1, 2, 3].map(j => one(i + j)))).forEach((v, j) => this.V[i + j] = v); this.on = true;
    this.yukla = i => this.V[i] ? Promise.resolve() : this.yk[i] || (this.yk[i] = one(i).then(v => this.V[i] = v)); // askarlar faqat kerak bo'lganda
    for (const i of this.XIZ) this.V[i] = await one(i); // shifokorlar va YPX inspektori
  },
  ayol(id) { return id >= this.AYOL && id < this.N || id === 17; },
  // har qadam uchun suyak matritsalari (3 ta qator) teksturaga
  bake(r, D, W, y0) {
    const n = r.n, m = [], L = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), p = new T.Vector3(), one = new T.Vector3(1, 1, 1), S = new T.Matrix4(); for (let i = 0; i < n; i++) m.push(new T.Matrix4());
    for (const k in this.R) { const [s, c] = this.R[k], C = r.clip[k]; for (let f = 0; f < c; f++) { const t = (((f / c + C.off) % 1) + 1) % 1 * C.n, a = Math.floor(t) % C.n, b = (a + 1) % C.n, w = t - Math.floor(t);
      for (let i = 0; i < n; i++) { q.fromArray(C.q, (a * n + i) * 4).normalize(); q2.fromArray(C.q, (b * n + i) * 4).normalize(); q.slerp(q2, w); if (r.par[i] < 0) p.set(lerp(C.p[a * 3], C.p[b * 3], w), lerp(C.p[a * 3 + 1], C.p[b * 3 + 1], w), lerp(C.p[a * 3 + 2], C.p[b * 3 + 2], w)); else p.fromArray(r.rp, i * 3); L.compose(p, q, one); if (r.par[i] < 0) m[i].copy(L); else m[i].multiplyMatrices(m[r.par[i]], L); const e = S.multiplyMatrices(m[i], r.inv[i]).elements, o = ((y0 + s + f) * W + i * 3) * 4; for (let z = 0; z < 3; z++) for (let x = 0; x < 4; x++) D[o + z * 4 + x] = e[x * 4 + z]; } } }
  },
  patch(m) {
    m.onBeforeCompile = s => {
      s.uniforms.aT = this.U.aT; const K = 'mat4 sk=skM();'; let v = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 sI;attribute vec4 sW;attribute vec3 iA;uniform sampler2D aT;
vec4 aR(float b,float r,float y){return texture2D(aT,vec2((b*3.+r+.5)/${this.B * 3}.,(y+.5)/${Poza.H}.));}
mat4 skM(){vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int i=0;i<3;i++){float w=sW[i],k=sI[i];if(w>0.){a+=w*mix(aR(k,0.,iA.x),aR(k,0.,iA.y),iA.z);b+=w*mix(aR(k,1.,iA.x),aR(k,1.,iA.y),iA.z);c+=w*mix(aR(k,2.,iA.x),aR(k,2.,iA.y),iA.z);}}float s=1./max(.001,sW.x+sW.y+sW.z);a*=s;b*=s;c*=s;return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}`);
      v = m.isMeshDepthMaterial ? v.replace('#include <begin_vertex>', K + 'vec3 transformed=(sk*vec4(position,1.)).xyz;') : v.replace('#include <beginnormal_vertex>', K + 'vec3 objectNormal=mat3(sk)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(sk*vec4(position,1.)).xyz;'); s.vertexShader = v;
    }; m.customProgramCacheKey = () => 'piyoda' + !!m.isMeshDepthMaterial; return m;
  },
  // k-odam holati; v tezlik, ph qadam fazasi 0..1 (idle da sekund)
  set(k, mt, id, v, ph, pz) { const s = this.st[k] || (this.st[k] = { m: new T.Matrix4() }); s.m.copy(mt); s.id = id; s.v = v; s.ph = ph; s.on = true; s.pz = pz && !this.ayol(id) ? Poza.BOSH + Poza.N[pz] : 0; },
  hide(k) { if (this.st[k]) this.st[k].on = false; },
  flush(cam, low) {
    if (!this.on) return; for (const v of this.V) if (v) for (const m of v) m.count = 0; const c = cam.position, near = low ? 11 : 17;
    for (const s of this.st) {
      if (!s || !s.on) continue; const e = s.m.elements, dx = e[12] - c.x, dz = e[14] - c.z, D = Math.hypot(dx, dz); if (D > (low ? 95 : 140) || (D > 14 && !Cull.see(e[12], e[14], 2))) continue; const V = this.V[s.id]; if (!V) continue; let m = V[D < near ? 0 : 1]; if (m.count >= m.instanceMatrix.count) m = V[1]; if (m.count >= m.instanceMatrix.count) continue;
      const g = this.ayol(s.id) ? 128 : 0, k = s.v < .15 ? 'idle' : s.v < 2.6 ? 'walk' : 'run', [o, n] = this.R[k], t = ((s.ph % 1) + 1) % 1 * n, a = Math.floor(t) % n, i = m.count++; m.instanceMatrix.array.set(e, i * 16); if (s.pz) { m.geometry.attributes.iA.setXYZ(i, s.pz, s.pz, 0); continue; } m.geometry.attributes.iA.setXYZ(i, g + o + a, g + o + (a + 1) % n, t - Math.floor(t));
    }
    for (const v of this.V) if (v) for (const m of v) { m.visible = m.count > 0; if (m.visible) { qis(m.count, m.instanceMatrix, m.geometry.attributes.iA); } }
  }
};
