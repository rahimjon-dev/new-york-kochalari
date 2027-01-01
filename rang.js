// Rang ishlovi (color grade): View Transform AgX, Look «Medium High Contrast», soʻng soya va yorugʻ joylar rangi, vinyetka.
// Egri chiziq va matritsalar Blender’ning OCIO sozlamasidagi AgX natijasiga moslangan (tools/agx.py tekshiradi).
const Rang = {
  EXP: 1.08, // AgX oʻrta yorugʻlikni ACES’dan pastroq beradi, shuni qoplaydi
  SOYA: [-.026, .002, .05], YORUG: [1.06, 1.01, .89], VIN: .28, TOY: 1.14, // soyaga qoʻshiladi; yorugʻ joyga koʻpaytiriladi (koʻk osmonga emas); burchak qancha qorayadi; AgX xiralashtirgan ranglar toʻyinligi
  // vaqtga qarab kuchi: x soya, y yorugʻ joy
  K: { day: [.75, .7], oltin: [1, 1.1], sunset: [1, .9], night: [.55, 1] },
  U: { rk: { value: new T.Vector2(1, 1) } },
  AGX: `vec3 CustomToneMapping( vec3 color ) {
vec3 v=max(mat3(.5448,.1404,.0888,.3738,.7541,.1789,.0814,.1054,.7323)*color*toneMappingExposure*AGXE,0.);
v=pow(v/(v+.3235),vec3(.7763))*1.0105;
v=max(mat3(1.9483,-.3412,-.1903,-.829,1.3708,-.2373,-.1193,-.0296,1.4276)*v,0.);
return min(pow(v,vec3(2.2)),vec3(1.));
}`,
  init(R) { const k = 'tonemapping_pars_fragment', a = 'vec3 CustomToneMapping( vec3 color ) { return color; }', s = T.ShaderChunk[k]; if (!s.includes(a)) { R.toneMapping = T.ACESFilmicToneMapping; return; } T.ShaderChunk[k] = s.replace(a, this.AGX.replace('AGXE', this.EXP.toFixed(3))); R.toneMapping = T.CustomToneMapping; },
  // bulutli, yomgʻirli, qorli kunda iliq nur yoʻq
  vaqt(k, wx) { const q = this.K[k], b = wx === 'rain' ? .5 : wx === 'snow' ? .25 : 1; this.U.rk.value.set(q[0], q[1] * (k === 'night' ? 1 : b)); },
  MAIN() { const v = a => `vec3(${a.map(x => x.toFixed(3))})`; return `{float L=dot(c,vec3(.3,.55,.15)),s=1.-smoothstep(0.,.55,L),h=smoothstep(.35,.9,L)*rk.y*(1.-smoothstep(0.,.14,c.b-c.r));c=mix(vec3(L),c,${this.TOY.toFixed(2)});c=max(c+${v(this.SOYA)}*(s*rk.x*smoothstep(0.,.06,L+.025)),0.);c*=mix(vec3(1.),${v(this.YORUG)},h);}`; },
  VINYET() { return `c*=1.-${this.VIN.toFixed(3)}*smoothstep(.09,.5,r);`; }
};
