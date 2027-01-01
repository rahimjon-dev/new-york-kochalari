// Hajmli nur: havoda juda yengil tuman (Volume Scatter) va faralar Spot light sifatida.
// FX ikki joyda ishlatadi: VOL — nurning havoda koʻrinishi (kichik oʻlchamda), SPOT — shu nurning yoʻl, devor, daraxt va mashinalarni yoritishi.
const Hajm = {
  ZICH: .0011, BAL: 7, // tuman zichligi (1 metrga) va qancha balandlikda siyraklashishi, metr
  FARA: { R: 46, co: .958, kuch: 1, havo: 46, yuza: 13 }, // fara nuri: uzunligi (m), konus kengligi (burchak kosinusi), havodagi kuchi, yuzani yoritishi
  U: { uH: { value: 0 }, hz: { value: new T.Color() }, hT: { value: 0 }, hK: { value: 1 } },
  // rang: osmon ufqi rangidan, vaqt va ob-havoga qarab zichlik
  vaqt(k, wx, rang) { this.U.hz.value.copy(rang); const q = { day: .55, oltin: 1, sunset: 1, night: 1 }[k], w = { rain: 1.9, wet: 1.3, snow: 1.5 }[wx] || 1; this.zq = q * w; this.U.hK.value = w > 1.4 ? 1.35 : 1; },
  zq: 1,
  VOL: N => `uniform int uH;uniform vec3 hz;uniform float hT,hK,hZ;
float dud(vec3 p){vec3 q=p*.55+vec3(hT*.35,-hT*.08,hT*.2);return .74+.3*(sin(q.x+1.7*sin(q.z*.8+q.y))*sin(q.z*1.3+1.3*sin(q.y*1.1-q.x*.6))+.6*sin(q.x*2.3+q.y*3.1)*sin(q.z*2.7-q.y*1.9));}
vec3 tuman(vec3 o,vec3 rd,float L){float H=${Hajm.BAL.toFixed(1)},y=max(o.y,0.)/H,k=rd.y/H,E=min(L,260.),x=k*E,g=abs(x)<1e-3?1.-x*.5:(1.-exp(-clamp(x,-30.,30.)))/x;return hz*(1.-exp(-hZ*E*exp(-y)*min(g,6.)));}
vec3 fara(vec3 o,vec3 rd,float L,vec4 l,vec4 a,vec3 col,float j){vec3 d=l.xyz-o;float R=l.w,c2=a.w*a.w,tc=dot(d,rd),dd=dot(d,d),dv=dot(rd,a.xyz),cv=-dot(d,a.xyz),A=dv*dv-c2,B=dv*cv+c2*tc,C=cv*cv-c2*dd,D=B*B-A*C;if(D<0.||abs(A)<1e-5)return vec3(0.);
float q=sqrt(D),t0=(-B-q)/A,t1=(-B+q)/A,lo=min(t0,t1),hi=max(t0,t1),h2=dd-tc*tc;if(A>0.){if(dv>0.){lo=hi;hi=1e4;}else{hi=lo;lo=-1e4;}}
if(h2>R*R)return vec3(0.);float s=sqrt(R*R-h2);lo=max(max(lo,tc-s),0.);hi=min(min(hi,tc+s),L);if(hi<=lo||cv+dv*(lo+hi)*.5<0.)return vec3(0.);
float h=sqrt(max(h2,.04)),ta=atan((lo-tc)/h),tb=atan((hi-tc)/h),k=0.;for(int n=0;n<7;n++){float t=tc+h*tan(mix(ta,tb,(float(n)+j)/7.));vec3 v=rd*t-d;float r2=dot(v,v)+1e-4,r=sqrt(r2),f=max(1.-r/R,0.),m=smoothstep(a.w,mix(a.w,1.,.92),dot(v,a.xyz)/r);k+=m*(.35+.65*m)*f*f*r2/(.5+.25*r+.13*r2)*dud(o+rd*t);}
k*=${Hajm.FARA.havo.toFixed(2)}*hK/7.*(tb-ta)/h*(.5-.32*dv*dv);return col*k/(1.+k*(1.05+(dv<0.?11.:3.)*dv*dv*dv*dv));}
`,
  SPOT: N => `uniform vec4 uL[${N}],uD[${N}];uniform vec3 uC[${N}];uniform int uH;
vec3 spot(vec3 w,vec3 c){vec3 n=cross(dFdx(w),dFdy(w));n/=max(length(n),1e-9);vec3 E=vec3(0.);for(int i=0;i<8;i++){if(i>=uH)break;vec3 v=w-uL[i].xyz;float r2=dot(v,v),R=uL[i].w;if(r2>R*R)continue;float r=sqrt(r2)+1e-4,a=dot(v,uD[i].xyz)/r,co=uD[i].w;if(a<co)continue;
float f=1.-r2/(R*R),q=abs(dot(n,v))/r;E+=uC[i]*f*f*smoothstep(co,mix(co,1.,.8),a)*(.12+.88*q)*smoothstep(.3,1.6,r)/(1.+r2*.008);}
vec3 s=sqrt(1.+E*${Hajm.FARA.yuza.toFixed(1)});return c*s/(1.+c*(s-1.)*.92);}
`
};
Hajm.U.hZ = { value: Hajm.ZICH };
