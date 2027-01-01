// Derazalar nuri (Emission): har bir deraza o'zicha tasodifiy yonadi yoki o'chiq turadi, rangi iliq sariq
const Deraza = {
  ULUSH: .46, // yoniq derazalar ulushi
  // h: deraza raqami (0..1). Vaqt o'tishi bilan ayrimlari o'chib, boshqalari yonadi (to'liq aylanish 15 daqiqa)
  GL: () => `uniform float uDt;
float dzH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float dzYon(float h){return step(fract(h*7.13+uDt/900.),${Deraza.ULUSH.toFixed(3)});}
vec3 dzRang(float h){float a=fract(h*57.31),b=fract(h*131.7);return mix(vec3(1.,.36,.045),vec3(1.,.5,.12),a)*(.55+.6*b);}
`,
  // fasad rasmi 8 x 8 katak: har katakda bitta deraza. Devor tekisligi ham hisobga olinadi, shunda binolar bir xil chiqmaydi
  patch(m) {
    m.onBeforeCompile = s => { s.uniforms.uDt = Glow.U.t;
      s.vertexShader = 'flat varying float vDk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDk=floor(dot(normal.xz,(modelMatrix*vec4(position,1.)).xz)*.31+normal.x*9.+.137);');
      s.fragmentShader = 'flat varying float vDk;\n' + this.GL() + s.fragmentShader.replace('#include <emissivemap_fragment>', `vec4 dzM=texture2D(emissiveMap,vUv);
if(dzM.r>.004){vec2 q=vUv*8.,w=fwidth(q);float h=dzH(vec3(floor(q)+300.,vDk+700.));vec3 e=dzYon(h)*dzRang(h);e=mix(e,vec3(.85,.37,.07)*${this.ULUSH.toFixed(3)},smoothstep(.4,.9,max(w.x,w.y)));totalEmissiveRadiance*=dzM.r*e*1.35;}else totalEmissiveRadiance=vec3(0.);`); };
    m.customProgramCacheKey = () => 'deraza'; m.needsUpdate = true;
  },
  // yoniq oyna ichi: tepada chiroq, chetda parda, pastda soya (oq-qora niqob)
  niqob(g, x, y, w, h) {
    const t = g.createLinearGradient(x, y, x, y + h); t.addColorStop(0, '#d8d8d8'); t.addColorStop(.3, '#ffffff'); t.addColorStop(1, '#8f8f8f'); g.fillStyle = t; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(0,0,0,.42)'; const p = Math.random(); if (p < .55) { const q = w * (.14 + Math.random() * .16); g.fillRect(x, y, q, h); if (p < .4) g.fillRect(x + w - q, y, q, h); } else if (p < .7) g.fillRect(x, y, w, h * .3);
    g.fillStyle = '#000'; g.fillRect(x + w / 2 - 1, y, 2, h); if (h > 24) g.fillRect(x, y + h * .3, w, 2);
  }
};
