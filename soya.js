// Yumshoq soya: quyosh nuqta emas, BURCHAK gradusli doira deb olinadi (Blender'dagi Sun > Angle).
// Soya chetining kengligi to'suvchi narsagacha masofaga qarab o'sadi: yaqinida aniq, uzoqda xira
const Soya = {
  BURCHAK: 5, CHUQ: 519, // CHUQ: soya xaritasi chuqurligi (m). Kichik bo'lsa aniqligi yuqori
  init(R) { // three.js dagi oddiy PCF o'rniga: avval to'suvchi masofasi topiladi, keyin shu kenglikda yumshatiladi
    if (!R.capabilities.isWebGL2) return; this.on = true; const S = T.ShaderChunk, a = 'float getShadow( sampler2D shadowMap', b = 'if ( frustumTest ) {'; if (!S.shadowmap_pars_fragment.includes(a) || !S.shadowmap_pars_fragment.includes(b)) { this.on = false; return; }
    S.shadowmap_pars_fragment = S.shadowmap_pars_fragment.replace(a, `float yumSoya(sampler2D m,vec2 sz,float rad,vec3 c){
float N=floor(rad),k=rad-N,M=.0045;
if(N<5.){vec2 w=c.xy*sz-.5,f=fract(w);w=(floor(w)+.5)/sz;vec2 e=vec2(1./sz.x,0.);float z=c.z-SB2;vec2 h=mix(vec2(step(z,unpackRGBAToDepth(texture2D(m,w))),step(z,unpackRGBAToDepth(texture2D(m,w+e.yx)))),vec2(step(z,unpackRGBAToDepth(texture2D(m,w+e.xy))),step(z,unpackRGBAToDepth(texture2D(m,w+e.xx)))),f.x);return mix(h.x,h.y,f.y);}
vec3 dx=dFdx(c),dy=dFdy(c);float det=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(det)>1e-20?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det:vec2(0.);g*=min(1.,1.3/max(length(g),1e-6));
vec2 p=mod(floor(gl_FragCoord.xy),4.);float u=mod((p.x*4.+p.y)*7.,16.)/16.,a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),n=0.,s=0.,z=c.z-SB1;
for(int i=0;i<7;i++){float j=i==0?0.:(float(i)-.5+u)/6.5,r=M*j*(.35+.65*j),t=a+float(i)*2.39996;vec2 q=(floor((c.xy+r*vec2(cos(t),sin(t)))*sz)+.5)/sz;float d=z+dot(g,q-c.xy)-unpackRGBAToDepth(texture2D(m,q));if(d>0.&&r<=k*d+1./sz.x){n+=1.;s+=d;}}
float v=n<.5?1.:0.;if(n>.5&&n<6.5){float R=clamp(k*s/n,1.2/sz.x,M);for(int i=0;i<20;i++){if(float(i)>=N)break;float r=R*sqrt((float(i)+u)/N),t=a+float(i)*2.39996;vec2 q=(floor((c.xy+r*vec2(cos(t),sin(t)))*sz)+.5)/sz;v+=step(z+dot(g,q-c.xy),unpackRGBAToDepth(texture2D(m,q)));}v/=N;}
return v;}
` + a).replace(b, b + '\nif(shadowRadius>2.){vec2 sE=abs(shadowCoord.xy-.5);return mix(yumSoya(shadowMap,shadowMapSize,shadowRadius,shadowCoord.xyz),1.,smoothstep(.44,.495,max(sE.x,sE.y)));}');
    S.shadowmap_pars_fragment = S.shadowmap_pars_fragment.replace('SB1', (.1 / this.CHUQ).toFixed(7)).replace('SB2', (.2 / this.CHUQ).toFixed(7));
  },
  // N: namunalar soni (4 va undan kam bo'lsa, telefon uchun yengil usul: 4 ta o'qish), en: soya xaritasi kengligi (m), chuq: chuqurligi (m). Ikkisi bitta sonda uzatiladi: butuni - N, kasri - yoyilish
  qoy(sun, N, en, chuq) { if (!this.on) return; sun.shadow.radius = N + Math.min(.99, Math.tan(this.BURCHAK / 2 * Math.PI / 180) * chuq / en); sun.shadow.bias = 0; }
};
