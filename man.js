// Piyoda odam: bo'g'imli model, yurish, yugurish, sakrash va yiqilish harakati
const Man = {
  build() {
    const mat = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x181818, shininess: 12 }), g = new T.Group(), tilt = new T.Group(); g.add(tilt);
    const JK = col(0x1b2f52), JD = col(0x14233f), SH = col(0xe9e6de), JN = col(0x2b3a55), BL = col(0x15161a), SK = col(0xd9a37c), HR = col(0x17110d), WH = col(0xf1f0ec), SO = col(0xd9d9d6);
    const lathe = (b, p, k, sz = 1, m, n = 16) => { const q = new T.LatheGeometry(p.map(v => new T.Vector2(v[0], v[1])), n), s = new T.Matrix4().makeScale(1, 1, sz); b.geo(q, k, m ? m.clone().multiply(s) : s); }, ball = (b, x, y, z, rx, ry, rz, k, n = 12) => b.geo(new T.SphereGeometry(1, n, n - 3), k, new T.Matrix4().makeScale(rx, ry, rz).setPosition(x, y, z));
    const part = (par, x, y, z, f) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); if (f) { const b = new Bag(); f(b); const m = new T.Mesh(b.build(), mat); m.castShadow = true; o.add(m); } return o; };
    const hip = part(tilt, 0, .93, 0, b => lathe(b, [[.001, -.13], [.1, -.12], [.158, -.05], [.165, .03], [.155, .09]], JN, .74));
    const tor = part(hip, 0, .06, 0, b => {
      lathe(b, [[.15, -.09], [.172, -.09], [.178, -.05], [.165, .08], [.178, .22], [.196, .33], [.192, .4], [.155, .465], [.085, .505], [.062, .515]], JK, .68); lathe(b, [[.173, -.1], [.181, -.1], [.181, -.05], [.173, -.05]], JD, .69); // kurtka va beli
      b.cbox(0, -.08, .118, .014, .5, .02, col(0xb9bec6)); for (const q of [-1, 1]) { b.geo(new T.BoxGeometry(.075, .11, .02), JD, new T.Matrix4().makeRotationX(-.42).setPosition(q * .05, .47, .098)); b.cbox(q * .1, .02, .121, .085, .012, .012, JD); }
      ball(b, 0, .478, .068, .045, .035, .04, SH); lathe(b, [[.056, .47], [.052, .56], [.056, .61]], SK, 1);
    });
    const head = part(tor, 0, .6, 0, b => {
      ball(b, 0, .1, .005, .083, .112, .1, SK, 18); ball(b, 0, .035, .03, .06, .05, .062, SK, 14); ball(b, 0, .085, .104, .014, .024, .018, SK, 8); for (const q of [-1, 1]) { ball(b, q * .084, .09, 0, .013, .03, .02, SK, 8); ball(b, q * .033, .112, .088, .015, .0095, .01, WH, 8); ball(b, q * .033, .112, .0965, .0065, .0075, .004, BL, 7); b.cbox(q * .033, .13, .096, .036, .008, .012, HR); }
      b.cbox(0, .042, .092, .042, .006, .008, col(0xa8604f)); b.geo(new T.SphereGeometry(1, 16, 10, 0, 7, 0, 1.62), HR, new T.Matrix4().makeRotationX(-.42).multiply(new T.Matrix4().makeScale(.09, .118, .108)).setPosition(0, .108, -.008));
      // do'ppi: qora, oq qalampir gulli
      b.geo(new T.CylinderGeometry(.099, .104, .062, 20), BL, new T.Matrix4().makeTranslation(0, .196, -.004)); b.geo(new T.SphereGeometry(.099, 20, 6, 0, 7, 0, 1.2), BL, new T.Matrix4().makeScale(1, .34, 1).setPosition(0, .223, -.004));
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.geo(new T.BoxGeometry(.018, .006, .006), WH, new T.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * .1035, .176, Math.cos(a) * .1035 - .004)); } for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, m = new T.Matrix4().makeRotationY(a); b.geo(new T.TorusGeometry(.02, .0042, 5, 10, 4.4), WH, m.multiply(new T.Matrix4().makeRotationZ(-.6)).setPosition(Math.sin(a) * .101, .205, Math.cos(a) * .101 - .004)); }
    });
    const arms = [-1, 1].map(q => { const u = part(tor, q * .19, .4, 0, b => { ball(b, 0, 0, 0, .064, .06, .066, JK); lathe(b, [[.044, -.29], [.05, -.27], [.056, -.12], [.063, 0]], JK); }), f = part(u, 0, -.275, 0, b => { ball(b, 0, 0, 0, .047, .047, .047, JK); lathe(b, [[.036, -.225], [.043, -.22], [.049, -.02]], JK); lathe(b, [[.037, -.235], [.0405, -.235], [.0405, -.2], [.037, -.2]], JD); ball(b, 0, -.262, .004, .024, .05, .038, SK); ball(b, -q * .016, -.25, .034, .012, .032, .014, SK, 8); }); return { u, f, q }; });
    const legs = [-1, 1].map(q => { const u = part(hip, q * .088, -.03, 0, b => { ball(b, 0, 0, 0, .08, .08, .088, JN); lathe(b, [[.056, -.44], [.062, -.4], [.077, -.16], [.082, 0]], JN); }), s = part(u, 0, -.43, 0, b => { ball(b, 0, 0, 0, .058, .058, .06, JN); lathe(b, [[.05, -.38], [.056, -.36], [.06, -.14], [.057, 0]], JN); }), f = part(s, 0, -.4, 0, b => { ball(b, 0, -.012, .045, .046, .048, .118, WH); b.cbox(0, -.07, .043, .09, .026, .25, SO); b.cbox(0, .012, .07, .034, .03, .085, col(0x9aa3ad)); ball(b, 0, .02, -.01, .043, .05, .05, WH); }); return { u, s, f }; });
    return { g, tilt, hip, tor, head, arms, legs, ph: 0, mat, a: 0, r: 0, j: 0, d: 0 };
  },
  // v tezlik (m/s), air havoda, down yiqilgan
  pose(m, dt, v, air, down, t) {
    if (m.od) { Odam.pose(m.od, dt, v, air, down, t); m.ph = m.od.ph * Math.PI * 2; return; }
    const k = 1 - Math.exp(-dt * 9), E = (n, to, q = k) => m[n] += (to - m[n]) * q; E('a', clamp(v / 1.3, 0, 1)); E('r', clamp((v - 2.2) / 2.6, 0, 1)); E('j', air ? 1 : 0, 1 - Math.exp(-dt * 14)); E('d', down ? 1 : 0, 1 - Math.exp(-dt * (down ? 9 : 5)));
    m.ph += Math.PI * 2 * v / lerp(1.5, 2.8, m.r) * dt; const { a, r, j, d } = m, br = Math.sin(t * 1.7) * (1 - a);
    m.legs.forEach((l, i) => { const p = m.ph + i * Math.PI, s = Math.sin(p), c = Math.max(0, Math.cos(p)), th = (s * lerp(.42, .82, r) + .1 * r) * a, kn = (.08 + c * lerp(.85, 1.5, r) + Math.max(0, -s) * .1) * a; l.u.rotation.x = lerp(-th, i ? -.85 : -.35, j); l.s.rotation.x = lerp(kn, i ? 1.2 : .7, j); l.f.rotation.x = lerp(clamp(th - kn, -.5, .4) * .55, .35, j); l.u.rotation.z = (i ? 1 : -1) * .025; });
    m.arms.forEach((o, i) => { const s = Math.sin(m.ph + i * Math.PI), sw = s * lerp(.4, .8, r) * a; o.u.rotation.x = lerp(sw - .12 * r + br * .02, -.5, j) - d * 1.2; o.u.rotation.z = o.q * (.1 + .06 * r + j * .55 + d * .5 + br * .008); o.f.rotation.x = -lerp(.16 + .16 * a, 1.45, r) * (1 - j * .4); });
    m.hip.position.y = .93 + (Math.abs(Math.cos(m.ph)) - .6) * lerp(.03, .075, r) * a - j * .04; m.hip.rotation.y = Math.sin(m.ph) * .1 * a; m.tor.rotation.y = -Math.sin(m.ph) * .2 * a; m.tor.rotation.x = .02 + .05 * a + .17 * r; m.tor.scale.z = 1 + br * .012; m.head.rotation.x = -.04 * a - .13 * r; m.head.rotation.y = Math.sin(t * .43) * .22 * (1 - a);
    m.tilt.rotation.x = -d * 1.5; m.tilt.position.y = d * .14;
  }
};
