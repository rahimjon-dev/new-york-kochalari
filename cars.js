// Mashina modellari. Old tomoni +z.
const SPEC = {
  sedan: { L: 4.9, W: 1.86, H: 1.47, r: .345, wf: 1.45, wr: -1.42, cowl: 1.02, wt: .2, rt: -1, deck: -1.72, belt: .95, tail: .98, tum: .2, bow: .2, end: [.78, .8],
    top: [[-2.45, .93], [-2.3, 1.0], [-1.72, 1.03], [-1, 1.0], [1.02, 1.0], [1.6, .94], [2.1, .84], [2.33, .76], [2.45, .69]], sh: [[-2.45, .88], [-2.3, .94], [-1.6, .96], [-.5, .92], [.9, .92], [1.5, .885], [2.1, .8], [2.33, .72], [2.45, .65]],
    roof: [[-1.72, 1.02], [-1.45, 1.17], [-1, 1.385], [-.55, 1.46], [-.1, 1.47], [.2, 1.435], [.6, 1.25], [1.02, .985]], pil: [-.36], zA: .74, zC: -1.3, lamp: [.53, .655], tl: [.67, .85], gr: [.38, .5, .615], low: [.31, .44], gap: [.82, -.36] },
  sport: { L: 4.55, W: 1.98, H: 1.2, r: .365, wf: 1.36, wr: -1.3, cowl: .86, wt: -.06, rt: -.7, deck: -1.75, belt: .84, tail: .93, tum: .25, bow: .26, end: [.74, .84],
    top: [[-2.27, .88], [-2.1, .93], [-1.6, .92], [-.8, .87], [.86, .82], [1.4, .77], [1.95, .65], [2.15, .58], [2.27, .52]], sh: [[-2.27, .84], [-2.1, .9], [-1.3, .92], [-.5, .84], [.5, .83], [1.32, .865], [1.8, .74], [2.1, .58], [2.27, .49]],
    roof: [[-1.75, .9], [-1.35, 1.01], [-.7, 1.165], [-.35, 1.2], [-.06, 1.19], [.3, 1.075], [.86, .815]], pil: [-.62], zA: .5, zC: -1.02, lamp: [.45, .55], tl: [.7, .79], gr: [.62, .26, .4], low: [.24, .36], gap: [.62, -.62] },
  suv: { L: 4.95, W: 2, H: 1.84, r: .41, wf: 1.5, wr: -1.48, cowl: 1.1, wt: .42, rt: -2.0, deck: -2.34, belt: 1.13, tail: 1.12, tum: .19, bow: .16, end: [.84, .88],
    top: [[-2.47, 1.1], [-2.34, 1.17], [-1.5, 1.18], [1.1, 1.17], [1.7, 1.12], [2.2, 1.02], [2.38, .95], [2.47, .87]], sh: [[-2.47, 1.06], [-2.3, 1.12], [-1, 1.1], [1, 1.1], [1.6, 1.06], [2.2, .97], [2.38, .9], [2.47, .83]],
    roof: [[-2.34, 1.17], [-2.2, 1.45], [-2, 1.73], [-1.5, 1.815], [-.6, 1.84], [.1, 1.82], [.42, 1.76], [.75, 1.5], [1.1, 1.155]], pil: [-.42, -1.42], zA: .86, zC: -2.02, lamp: [.72, .87], tl: [.76, 1.04], gr: [.44, .58, .86], low: [.36, .5], gap: [.88, -.42] }
};
const K = { glass: col(0x141c24), tyre: col(0x26262a), rim: col(0xd3d8dd), trim: col(0x1b1c1f), chrome: col(0xc9ced3), head: col(0xfff4d8), tail: col(0xd3120c), amber: col(0xff8a00), white: col(0xf4f4f2), plate: col(0xf0b429) };

function wheelBag(b, r, w, x, z, lite) {
  const rot = new T.Matrix4().makeRotationZ(Math.PI / 2), at = (g, k, dx = 0) => { const m = new T.Matrix4().makeTranslation(x + dx, r, z).multiply(rot); b.geo(g, k, m); };
  at(new T.CylinderGeometry(r, r, w, lite ? 12 : 22), K.tyre); at(new T.CylinderGeometry(r * .7, r * .7, w + .012, lite ? 10 : 18), lite ? K.rim : col(0x6d7278)); if (lite) return at(new T.CylinderGeometry(r * .3, r * .3, w + .03, 6), K.trim);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; for (const s of [-1, 1]) b.bar([x + s * (w / 2 + .012), r + Math.cos(a) * r * .1, z + Math.sin(a) * r * .1], [x + s * (w / 2 + .012), r + Math.cos(a) * r * .66, z + Math.sin(a) * r * .68], .02, .1, K.rim); }
  at(new T.CylinderGeometry(r * .17, r * .17, w + .05, 8), K.rim);
}
function wheelGeo(r) { // tashqi yuzi +x ga qaragan batafsil g'ildirak
  const b = new Bag(), rot = new T.Matrix4().makeRotationZ(-Math.PI / 2), R = r * .72, RM = col(0x9a9fa5), lathe = (pts, k, n = 72) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n); b.geo(g, k, rot); };
  const t = [[R, -.105], [R + .02, -.122], [r - .06, -.128], [r - .022, -.12], [r - .004, -.1]]; for (const g of [-.062, -.022, .022, .062]) t.push([r, g - .009], [r - .011, g - .006], [r - .011, g + .006], [r, g + .009]); t.push([r - .004, .1], [r - .022, .12], [r - .035, .1245], [r - .04, .13], [r - .06, .128], [R + .02, .122], [R, .105]); lathe(t, K.tyre);
  lathe([[R, .105], [R - .008, .117], [R - .022, .114], [R - .03, .09], [R - .04, -.1], [R, -.105]], RM);
  const s = new T.Shape(); s.absarc(0, 0, R - .012, 0, Math.PI * 2, false); const N = 5; for (let i = 0; i < N; i++) for (const [o, w0, w1, r0] of [[0, .43, .3, .36], [.5, .1, .02, .56]]) { const a = (i + o) / N * 6.2832, h = new T.Path(), r1 = R - .04, r2 = R * r0; h.absarc(0, 0, r1, a - w0, a + w0, false); h.absarc(0, 0, r2, a + w1, a - w1, true); h.closePath(); s.holes.push(h); }
  const f = new T.ExtrudeGeometry(s, { depth: .02, bevelThickness: .009, bevelSize: .007, bevelSegments: 3, curveSegments: 22 }); f.rotateY(Math.PI / 2); const P = f.attributes.position; for (let i = 0; i < P.count; i++) { const q = Math.hypot(P.getY(i), P.getZ(i)) / R; P.setX(i, P.getX(i) + .058 + .03 * q * q); } f.computeVertexNormals(); b.geo(f, RM);
  lathe([[0, .112], [.028, .11], [.036, .1], [.038, .07]], K.trim, 32); for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * 6.2832; b.geo(new T.CylinderGeometry(.01, .01, .03, 6), K.chrome, new T.Matrix4().makeTranslation(.088, Math.cos(a) * .062, Math.sin(a) * .062).multiply(rot)); }
  lathe([[.05, .012], [R - .06, .012], [R - .055, 0], [R - .06, -.012], [.05, -.012]], col(0x2f3235), 48); return b.build();
}
const caliper = r => { const b = new Bag(), R = r * .72; b.geo(new T.TorusGeometry(R - .085, .034, 10, 18, 1.1), col(0xc01616), new T.Matrix4().makeRotationY(Math.PI / 2)); return b.build(); };

// silliq egri chiziq (monoton kub interpolyatsiya)
const curve = pts => { const n = pts.length, m = [], d = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { x = clamp(x, pts[0][0], pts[n - 1][0]); let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++; const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * pts[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * pts[i + 1][1] + (b - a) * h * m[i + 1]; }; };
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Kuzov yuzasi: z bo'ylab kesimlar. Shu funksiyalardan ham batafsil, ham yengil model olinadi.
function carSurface(s) {
  const l = s.L / 2, hw = s.W / 2, ar = s.r + .05, top = curve(s.top), sh = curve(s.sh), roof = curve(s.roof), RC = .055;
  const rnd0 = z => { const e = clamp((Math.abs(z) - (l - .07)) / .07, 0, 1); return .055 * (1 - Math.sqrt(1 - e * e)); };
  const w = z => { const f = z > 0, a = (f ? .75 : .6), e = clamp((Math.abs(z) - (l - a)) / a, 0, 1); return hw * (1 - (1 - s.end[f ? 0 : 1]) * Math.pow(e, 2.3)) - rnd0(z); };
  const ys = z => sh(z) - rnd0(z), yt = z => top(z) - rnd0(z), arch = z => { for (const c of [s.wf, s.wr]) { const d = z - c; if (Math.abs(d) <= ar + 1e-6) return s.r + Math.sqrt(Math.max(0, ar * ar - d * d)); } return 0; };
  const y0 = z => Math.max(.235 + rnd0(z) + .05 * sstep(l - .5, l, Math.abs(z)), arch(z));
  const side = (z, y) => { const k = y - .56, W = w(z), cy = ys(z) - .15, fade = 1 - sstep(l - .8, l - .3, Math.abs(z)); let x = W * (1 - (k > 0 ? .3 * k * k : .42 * k * k)) + fade * (.016 * Math.max(0, 1 - Math.abs(y - cy) / .1) - .014 * Math.exp(-Math.pow((y - .43) / .07, 2))); for (const c of [s.wf, s.wr]) { const d = Math.hypot(z - c, y - s.r) - ar; if (d > -.02) x += .034 * Math.exp(-Math.max(0, d) / .075) * (1 - sstep(l - .3, l, Math.abs(z))); } return x; };
  const topY = (z, x) => { const q = Math.abs(x) / w(z), a = ys(z), hood = sstep(s.cowl, s.cowl + .25, z) * (1 - sstep(l - .45, l - .1, z)); return a + (yt(z) - a) * (1 - q * q) + hood * .013 * Math.exp(-Math.pow((q - .52) / .07, 2)); };
  const cor = z => { const ye = ys(z) - RC, xe = side(z, ye), x2 = xe - .085; return { ye, xe, x2, y2: topY(z, x2) }; };
  const bez = (a, b, c, t) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]];
  const body = (z, zone, t) => { const c = cor(z); if (zone === 0) { const y = lerp(Math.min(y0(z), c.ye - .004), c.ye, t); return [side(z, y), y, z]; } if (zone === 1) { const p = bez([c.xe, c.ye], [c.xe - .002, c.y2], [c.x2, c.y2], t); return [p[0], p[1], z]; } const x = c.x2 * (1 - t); return [x, topY(z, x), z]; };
  const cab = (z, zone, t) => { const c = cor(z), xb = c.x2, yb = c.y2 - .004, yr = Math.max(roof(z), yb + .004), h = yr - yb, rc = Math.min(.1, h * .42), k = rc / .1, ye = yr - rc, X = y => xb - s.tum * Math.pow(Math.max(0, y - yb) / (s.H - yb), 1.2); let x, y; const xp = X(ye) - .1 * k - .01, cr = .035 * k;
    if (zone === 0) { y = lerp(yb, ye, t); x = X(y) + .012 * Math.sin(t * Math.PI) * k; } else if (zone === 1) [x, y] = bez([X(ye), ye], [X(ye) - .02 * k, yr - cr], [xp, yr - cr], t); else { x = xp * (1 - t); y = yr - cr * (1 - t) * (1 - t); }
    const q = 1 - (x / xb) * (x / xb); return [x, y, z + (zone ? s.bow * q * (sstep(s.wt - .25, s.cowl, z) - .8 * sstep(-s.rt - .25, -s.deck, -z)) : 0)]; };
  const cap = (x, y, f) => { const zE = f * (l - .001), X = side(zE, y), q = clamp(Math.abs(x) / X, 0, 1); return [x, y, f * (l + .085 * (1 - q * q) * (f > 0 ? 1 : .7))]; };
  // oldi/orqadan yonga o'raladigan yo'l (faralar uchun)
  const wrap = (f, x0, ls) => (u, y, off = 0) => { const X = side(f * (l - .012), y) - .004, Lc = X - x0, d = u * (Lc + ls); if (d < Lc) { const p = cap(x0 + d, y, f); p[2] += f * off; return p; } const z = l - .012 - (d - Lc), e = sstep(0, .1, d - Lc); return [side(f * z, y) + off * (.4 + .6 * e), y, f * (z + off * (1 - e))]; };
  return { l, hw, ar, w, ys, y0, side, topY, cor, body, cab, cap, wrap, arch };
}

function carParts(s, o = {}) {
  const hi = !!o.hi, F = carSurface(s), { l, hw, ar } = F, W1 = col(0xffffff), paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), chrome = hi ? new Bag() : trim, black = col(0x0c0c0e);
  // nuqtalar to'ri -> silliq normalli yuza; sel(i,j) qaysi materialga tushishini aytadi
  const grid = (P, sel, m = {}) => {
    const nu = P.length, nv = P[0].length, N = P.map(r => r.map(() => [0, 0, 0])); let sg = 0;
    for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1], u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; sg += n[0] * a[0] + n[1] * (a[1] - .5) + n[2] * a[2]; for (const q of [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]) { q[0] += n[0]; q[1] += n[1]; q[2] += n[2]; } }
    if (m.flip) sg = -sg; const S = sg < 0 ? -1 : 1; for (const r of N) r.forEach((q, j) => { if (m.center && j === nv - 1) q[0] = 0; const L = Math.hypot(...q) * S || 1; q[0] /= L; q[1] /= L; q[2] /= L; });
    for (const mir of m.single ? [1] : [1, -1]) for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const B = sel(i, j); if (!B) continue; const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], ord = S * mir > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const k of ord) { const [a, b] = Q[k], p = P[a][b], n = N[a][b]; B[0].p.push(p[0] * mir, p[1], p[2]); B[0].n.push(n[0] * mir, n[1], n[2]); B[0].u.push(a / (nu - 1), b / (nv - 1)); B[0].c.push(B[1].r, B[1].g, B[1].b); } }
  };
  const patch = (bag, k, f, nu, nv, m) => { if (!hi) { nu = Math.max(2, Math.ceil(nu / 5)); nv = Math.max(1, Math.ceil(nv / 5)); } const P = []; for (let i = 0; i <= nu; i++) { const r = []; for (let j = 0; j <= nv; j++) r.push(f(i / nu, j / nv)); P.push(r); } grid(P, () => [bag, k], m); };
  const uniq = a => a.sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 4e-4);
  const line = (bag, pts, w, k) => { for (const q of [1, -1]) for (let i = 1; i < pts.length; i++) bag.bar([pts[i - 1][0] * q, pts[i - 1][1], pts[i - 1][2]], [pts[i][0] * q, pts[i][1], pts[i][2]], w, w, k); };
  const seq = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  // ---- kuzov ----
  const st = hi ? .04 : .42, zs = [], na = hi ? 34 : 8, ne = hi ? 8 : 2; for (let z = -l; z < l; z += st) if (![s.wf, s.wr].some(c => Math.abs(z - c) < ar + .01)) zs.push(z);
  for (const c of [s.wf, s.wr]) { for (let i = 0; i <= na; i++) zs.push(c - ar * Math.cos(i / na * Math.PI)); zs.push(c - ar - .001, c + ar + .001); } for (let i = 0; i <= ne; i++) { const e = l - .07 + .07 * Math.sin(i / ne * Math.PI / 2); zs.push(e, -e); } zs.push(s.cowl, s.deck);
  const Z = uniq(zs.filter(z => Math.abs(z) <= l)), ns = hi ? 26 : 4, nc = hi ? 8 : 2, nt = hi ? 20 : 2, rows = [...seq(ns, t => [0, t]), ...seq(nc, t => [1, t]).slice(1), ...seq(nt, t => [2, t]).slice(1)];
  const P = Z.map(z => rows.map(r => F.body(z, ...r))); grid(P, (i, j) => j >= ns + nc && Z[i] >= s.deck - 1e-6 && Z[i + 1] <= s.cowl + 1e-6 ? null : [paint, W1], { center: true });
  for (const f of [1, -1]) { const e = P[f > 0 ? Z.length - 1 : 0]; grid(e.map(p => seq(hi ? 18 : 3, t => { const c = F.cap(p[0] * (1 - t), Math.min(p[1], F.ys(f * l) - .02), f); c[1] = p[1]; return c; })), () => [paint, W1], { center: true }); }
  for (const flip of [false, true]) grid(P.map(r => [r[0], [r[0][0] - .09, r[0][1] + .004, r[0][2]]]), () => [trim, black], { flip }); // pastki labi, ikki tomonlama
  for (const c of [s.wf, s.wr]) { const n = hi ? 30 : 8; for (const q of [1, -1]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, R = ar + .004, x0 = q * (hw - .05), x1 = q * (hw - .48), A = [s.r + Math.sin(a) * R, c + Math.cos(a) * R], B = [s.r + Math.sin(b) * R, c + Math.cos(b) * R]; const v = [[x0, ...A], [x1, ...A], [x1, ...B], [x0, ...B]]; q > 0 ? trim.quad(...v, black) : trim.quad(v[1], v[0], v[3], v[2], black); if (hi) q > 0 ? trim.quad(v[1], v[0], v[3], v[2], black) : trim.quad(...v, black); } for (const q of [-1, 1]) for (const e of [-1, 1]) trim.cbox(q * (hw - .25), .2, c + e * (ar + .012), .45, s.r - .19, .022, black); trim.cbox(0, .2, c, s.W - .94, s === SPEC.sport ? .36 : .52, ar * 2, black); }
  trim.cbox(0, .2, 0, s.W - .3, .12, s.wf - s.wr - ar * 2 - .04, black); trim.cbox(0, .24, (l + s.wf + ar) / 2 - .04, s.W * .74, .1, l - s.wf - ar - .1, black); trim.cbox(0, .24, -(l - s.wr + ar) / 2 + .04, s.W * .74, .1, l + s.wr - ar - .1, black);

  // ---- salon qismi: ustunlar, tom, oynalar ----
  const wsT = s.wt + .1, rwT = s.rt - .06, cz = [s.deck, s.cowl, s.zA, s.zC, wsT, wsT - .025, rwT, rwT + .025, s.cowl - .03, s.deck + .05]; for (const p of s.pil) cz.push(p - .045, p + .045); for (let z = s.deck; z < s.cowl; z += hi ? .035 : .4) cz.push(z); const C = uniq(cz);
  const sr = hi ? [0, .04, .075, ...seq(12, t => .12 + t * .76), .94, .97, 1] : [0, .07, .94, 1], tr = hi ? [.035, .06, ...seq(16, t => .1 + t * .9)] : [.06, 1], cc = hi ? 8 : 2, crow = [...sr.map(t => [0, t]), ...seq(cc, t => [1, t]).slice(1), ...tr.map(t => [2, t])], n0 = sr.length - 1, n1 = n0 + cc;
  const inP = z => s.pil.some(p => Math.abs(z - p) < .045), CP = C.map(z => crow.map(r => F.cab(z, ...r)));
  grid(CP, (i, j) => { const z = (C[i] + C[i + 1]) / 2; if (j < n0) { if (z > s.zC && z < s.zA) { const t = (sr[j] + sr[j + 1]) / 2; if (t < .05) return [chrome, K.chrome]; if (t < (hi ? .07 : 0) || t > .95) return [trim, black]; return inP(z) ? [trim, black] : [glass, hi ? W1 : K.glass]; } return [paint, W1]; }
    if (j >= n1) { const t = tr[j - n1 - 1 + 0] === undefined ? 0 : tr[j - n1 - 1], ws = z > wsT, rw = z < rwT; if (ws || rw) return t < (hi ? .035 : 0) || z > s.cowl - .03 || z < s.deck + .05 ? [trim, black] : [glass, hi ? W1 : K.glass]; if ((z > wsT - .025 || z < rwT + .025) && hi) return [trim, black]; } return [paint, W1]; }, { center: true });

  // ---- faralar va orqa chiroqlar ----
  const [a0, a1] = s.lamp, [b0, b1] = s.tl, sport = s === SPEC.sport, suv = s === SPEC.suv, hd = F.wrap(1, hw * (sport ? .42 : .44), sport ? .42 : .34), tl = F.wrap(-1, hw * (sport ? .1 : suv ? .56 : .4), .3), slim = (u, v, y0, y1, k) => lerp(y0 + k * u * (y1 - y0), y1, v);
  patch(trim, hi ? col(0x15171a) : col(0x8d949a), (u, v) => hd(u, slim(u, v, a0, a1, .45), .005), 40, 10);
  patch(glow, K.head, (u, v) => hd(lerp(.04, .96, u), slim(u, lerp(.8, .95, v), a0, a1, .45), .011), 40, 2);
  if (hi) { for (const u of [.2, .42]) { const y = lerp(a0, a1, .42), p = hd(u, y, .0), r = (a1 - a0) * .27; for (const q of [1, -1]) { glow.geo(new T.SphereGeometry(r, 20, 12), K.head, new T.Matrix4().makeScale(1, 1, .5).setPosition(p[0] * q, y, p[2] + .004)); chrome.geo(new T.TorusGeometry(r * 1.12, .006, 8, 28), K.chrome, TR(p[0] * q, y, p[2] + .012)); } } patch(chrome, K.amber, (u, v) => hd(lerp(.72, .95, u), slim(.8, lerp(.35, .55, v), a0, a1, .45), .011), 10, 2); }
  else patch(glow, K.head, (u, v) => hd(lerp(.06, .5, u), lerp(a0 + .02, a1 - .04, v), .012), 6, 2);
  patch(trim, col(0x4d0705), (u, v) => tl(u, slim(u, v, b0, b1, .2), .005), 40, 10); patch(glow, K.tail, (u, v) => tl(lerp(.04, .96, u), slim(u, lerp(.62, .92, v), b0, b1, .2), .011), 40, 3); if (hi) { patch(glow, K.tail, (u, v) => tl(lerp(.04, .55, u), slim(u, lerp(.14, .3, v), b0, b1, .2), .011), 24, 2); patch(chrome, col(0xd8d8d8), (u, v) => tl(lerp(.1, .34, u), slim(u, lerp(.38, .54, v), b0, b1, .2), .011), 12, 2); }
  // ---- panjara, bamper, raqam ----
  const [gx, g0, g1] = s.gr, fr = (f, X, y0, y1, off) => (u, v) => { const p = F.cap(lerp(-X, X, u) * (1 - .1 * v), lerp(y0, y1, v), f); p[2] += f * off; return p; }, one = { single: true };
  patch(trim, black, fr(1, gx * hw * 1.05, g0, g1, .005), 36, 8, one); patch(trim, black, fr(1, hw * .62, s.low[0], s.low[1] - (sport ? 1e-3 : .02), .006), 36, 6, one); patch(trim, black, fr(-1, hw * .72, .3, .42, .006), 30, 6, one);
  const strip = (bag, k, f, X, y, h, off, n = 24) => { if (!hi) n = 4; for (let i = 0; i < n; i++) { const p = F.cap(lerp(-X, X, i / n), y, f), q = F.cap(lerp(-X, X, (i + 1) / n), y, f); p[2] += f * off; q[2] += f * off; bag.bar(p, q, h, h, k); } };
  const ng = hi ? (sport ? 5 : 7) : 2; for (let i = 0; i < ng; i++) strip(chrome, sport ? K.trim : K.chrome, 1, gx * hw * (1.02 - .1 * i / ng), lerp(g0 + .012, g1 - .012, i / (ng - 1)), i === 0 || i === ng - 1 ? .016 : .008, .009);
  if (hi) { for (let i = -9; i <= 9; i++) { const x = i / 9 * gx * hw * .95, p = F.cap(x, g0 + .01, 1), q = F.cap(x * .93, g1 - .01, 1); p[2] += .006; q[2] += .006; trim.bar(p, q, .006, .006, col(0x3a3d41)); } for (let i = 1; i < 4; i++) strip(trim, col(0x34373b), 1, hw * .6, lerp(s.low[0], s.low[1] - .02, i / 4), .007, .009); strip(chrome, K.chrome, -1, hw * .3, b0 + (sport ? -.05 : suv ? .2 : .1), .014, .016); }
  const py = sport ? .5 : suv ? .82 : .64; trim.cbox(0, py - .015, -l - .06, .4, .2, .014, black); if (!hi) trim.cbox(0, py, -l - .07, .34, .16, .01, K.plate);
  for (const q of [-1, 1]) { const ex = q * hw * .56; if (hi) { chrome.geo(new T.TorusGeometry(.043, .009, 10, 28), K.chrome, TR(ex, .3, -l - .05)); chrome.geo(new T.CylinderGeometry(.043, .043, .16, 28, 1, true).rotateX(Math.PI / 2), K.chrome, TR(ex, .3, -l + .03)); trim.geo(new T.CircleGeometry(.042, 24).rotateY(Math.PI), black, TR(ex, .3, -l - .035)); } else trim.cbox(ex, .27, -l - .03, .1, .06, .06, K.chrome); }

  // ---- ko'zgular, tutqichlar, choklar ----
  const zm = s.zA + .03, cm = F.cor(zm), El = (bag, k, x, y, z, a, b, c, n = 1) => bag.geo(new T.SphereGeometry(1, hi ? 32 : 8, hi ? 20 : 5), k, new T.Matrix4().makeScale(a, b, c).setPosition(x, y, z));
  for (const q of [-1, 1]) {
    El(paint, W1, q * (cm.xe + .1), cm.y2 + .085, zm - .03, .115, .072, .085); trim.bar([q * (cm.x2 - .005), cm.y2 + .015, zm], [q * (cm.xe + .06), cm.y2 + .06, zm - .02], .05, .025, black); if (hi) { chrome.geo(new T.CircleGeometry(1, 28).rotateY(Math.PI), K.chrome, new T.Matrix4().makeScale(.094, .056, 1).setPosition(q * (cm.xe + .1), cm.y2 + .085, zm - .1)); El(trim, black, q * (cm.xe + .1), cm.y2 + .085, zm - .046, .108, .067, .072); }
    for (const z of sport ? [s.gap[1] + .16] : [s.gap[1] + .16, s.wr + ar + .22]) { const y = F.ys(z) - .125, x = F.side(z, y); if (hi) { El(trim, black, q * (x - .003), y, z, .012, .03, .075); El(chrome, K.chrome, q * (x + .02), y + .004, z, .011, .013, .1); } else trim.cbox(q * (x + .01), y, z, .02, .025, .17, K.chrome); }
  }
  const off = .0015, sd = (z, y) => [F.side(z, y) + off, y, z], gw = hi ? .007 : .014, nl = hi ? 22 : 3, vert = z => seq(nl, t => sd(z, lerp(.3, F.ys(z) - .06, t)));
  line(trim, vert(s.gap[0]), gw, black); line(trim, vert(s.gap[1]), gw, black); if (hi) {
    if (!sport) line(trim, seq(26, t => { const y = lerp(.3, F.ys(-1) - .06, t), d = y < s.r + ar ? Math.sqrt(Math.max(0, (ar + .05) ** 2 - (y - s.r) ** 2)) : 0; return sd(Math.min(-.62, s.wr + Math.max(d, .16)), y); }), gw, black);
    line(trim, seq(30, t => sd(lerp(s.gap[0], sport ? s.gap[1] : s.wr + ar + .06, t), .3)), .006, black);
    line(trim, seq(26, t => { const z = lerp(s.cowl + .02, l - .13, t), x = F.w(z) * .84; return [x, F.topY(z, x) + off, z]; }), .007, black); line(trim, seq(14, t => { const z = lerp(s.deck - .02, -l + .1, t), x = F.w(z) * .83; return [x, F.topY(z, x) + off, z]; }), .007, black);
    line(trim, seq(16, t => { const z = l - .13, x = F.w(z) * .84 * (1 - t); return [x, F.topY(z, x) + off, z]; }), .007, black);
    for (const f of [1, -1]) { const h = F.wrap(f, 0, .6), y = f > 0 ? s.lamp[0] - .025 : s.tl[0] - .03; line(trim, seq(40, t => h(lerp(f > 0 ? gx * 1.1 / 1.7 : 0, 1, t) * .82, y, .0015)), .006, black); }
    { const z = s.wr - .05, y = F.ys(z) - .1; if (y > s.r + ar + .03) line(trim, seq(28, t => sd(z + Math.cos(t * 6.283) * .0, y)), .001, black); }
    // artgichlar, antenna
    for (const [x0, x1] of [[.12, -.52], [.62, .02]]) { const g = (x, dz) => { const z = s.cowl - dz, c = F.cab(z, 2, 0), t = 1 - Math.abs(x) / c[0], p = F.cab(z, 2, clamp(t, 0, 1)); return [x, p[1] + .016, p[2]]; }; trim.bar(g(x0, .03), g(x1, .13), .012, .012, black); trim.bar(g(x0, .025), g((x0 + x1) / 2, .085), .018, .01, black); }
    El(trim, black, 0, F.cab(s.rt + .1, 2, 1)[1] + .006, s.rt + .1, .016, .032, .1);
    // salon ichi
    const sc = col(sport ? 0x5c1512 : 0x4a443d), sy = suv ? .34 : sport ? -.17 : 0; for (const q of [-1, 1]) for (const z of sport ? [-.32] : [-.28, -1.12]) { El(trim, sc, q * .37, .92 + sy, z - .16, .235, .4, .09); El(trim, sc, q * .37, .68 + sy, z + .08, .24, .1, .27); El(trim, sc, q * .37, 1.24 + sy * .92, z - .2, .12, .075, .05); chrome.cbox(q * .37 - .05, 1.12 + sy, z - .2, .012, .1, .012, K.chrome); chrome.cbox(q * .37 + .05, 1.12 + sy, z - .2, .012, .1, .012, K.chrome); }
    const dz = s.zA - .06; El(trim, black, 0, .9 + sy * .95, dz + .1, .74, .1, .25); trim.cbox(0, .32, -.3, s.W - .42, .1, 2.1, black); glow.cbox(0, .97 + sy * .95, dz - .1, .26, .1, .01, col(0x2a6d8f)); chrome.cbox(0, s.H - .16, s.wt + .13, .2, .055, .015, K.trim);
    const sw = new T.Matrix4().makeRotationX(-.45).setPosition(.37, .97 + sy * .95, dz - .3); trim.geo(new T.TorusGeometry(.17, .016, 12, 44), black, sw); trim.geo(new T.CylinderGeometry(.045, .045, .03, 20).rotateX(Math.PI / 2), black, sw); trim.geo(new T.BoxGeometry(.32, .025, .012), K.trim, sw);
    // haydovchi
    const hz = -.36, sk = col(0xd9a67e), hy = sport ? -.04 : 0; El(trim, col(0x27456e), .37, .92 + sy, hz, .2, .28, .13); El(trim, sk, .37, 1.23 + sy * .9 + hy, hz + .03, .085, .115, .098); El(trim, col(0x1f1712), .37, 1.27 + sy * .9 + hy, hz + .012, .093, .09, .1); for (const q of [-1, 1]) { trim.bar([.37 + q * .19, 1.05 + sy, hz], [.37 + q * .24, .9 + sy, hz + .22], .075, .075, col(0x27456e)); trim.bar([.37 + q * .24, .9 + sy, hz + .22], [.37 + q * .15, .98 + sy * .95, dz - .32], .06, .06, sk); }
  }
  if (sport) { const n = hi ? 24 : 4, Yp = 1.02; grid(seq(n, t => { const x = (1 - t) * hw * .88; return seq(hi ? 14 : 5, v => { const a = v * 6.283, d = .025 * (1 - t); return [x, Yp + d * -1 + Math.sin(a) * .014 + Math.cos(a) * .012, -l + .22 + Math.cos(a) * .13]; }); }), () => [paint, W1]); for (const q of [-1, 1]) trim.bar([q * .55, .9, -l + .3], [q * .55, 1, -l + .24], .02, .12, black); }
  if (suv) line(chrome, seq(hi ? 24 : 3, t => { const z = lerp(-1.9, .2, t), p = F.cab(z, 1, .75); return [p[0], p[1] + .045 * Math.min(1, Math.sin(t * Math.PI) * 6), z]; }), .026, hi ? K.chrome : K.trim);
  if (o.taxi) glow.cbox(0, s.H, -.45, .82, .2, .26, col(0xffe9a0));
  if (o.wheels) for (const z of [s.wf, s.wr]) for (const q of [-1, 1]) wheelBag(trim, s.r, .24, q * (hw - .13), z, 1);
  const out = { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() }; if (hi) out.chrome = chrome.build(); return out;
}
// kuzov yuzasiga yopishgan yozuv (taksi, politsiya)
function sideDecal(s, z0, z1, y0, y1, tex) {
  const F = carSurface(s), g = new T.PlaneGeometry(1, 1, 48, 8), G = []; for (const q of [1, -1]) { const h = g.clone(), P = h.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + .5, v = P.getY(i) + .5, z = q > 0 ? lerp(z1, z0, u) : lerp(z0, z1, u), y = lerp(y0, y1, v); P.setXYZ(i, q * (F.side(z, y) + .005), y, z); } h.computeVertexNormals(); G.push(h); }
  const m = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 }); return G.map(h => new T.Mesh(h, m));
}
function busParts() {
  const paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), W = 1.28, L = 5.6, w = col(0xffffff), blue = col(0x1f7a4a);
  paint.cbox(0, .42, 0, W * 2, 2.7, L * 2, w); paint.cbox(0, 3.12, -.6, 1.9, .22, 8, col(0xd6d6d6));
  trim.cbox(0, .95, 0, W * 2 + .02, .34, L * 2 + .02, blue);
  for (const q of [-1, 1]) for (let i = 0; i < 7; i++) glass.cbox(q * W, 1.5, L - 1.5 - i * 1.45, .05, 1.05, 1.28, K.glass);
  glass.cbox(0, 1.32, L, 2.2, 1.35, .06, K.glass); glass.cbox(0, 1.7, -L, 1.9, .8, .06, K.glass);
  glow.cbox(0, 2.75, L + .01, 1.7, .26, .05, K.amber);
  for (const q of [-1, 1]) { glow.cbox(q * .95, .62, L + .02, .32, .18, .05, K.head); glow.cbox(q * 1.05, .7, -L - .02, .22, .4, .05, K.tail); for (const z of [3.4, -2.7]) wheelBag(trim, .5, .3, q * (W - .13), z, 1); }
  return { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() };
}
function truckParts() {
  const paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), w = col(0xffffff);
  paint.cbox(0, .5, 2.55, 2.1, 1.05, 1.9, w); paint.box(-1, 1, 1.5, 2.25, 1.6, 2.9, w); trim.cbox(0, .75, -1, 2.35, 2.35, 5, col(0xe9e6de)); trim.cbox(0, .45, -.5, 1.4, .3, 6.2, K.trim);
  glass.quad([-.92, 1.54, 3.3], [.92, 1.54, 3.3], [.86, 2.2, 2.92], [-.86, 2.2, 2.92], K.glass);
  for (const q of [-1, 1]) { glass.cbox(q * 1, 1.6, 2.35, .04, .5, .85, K.glass); glow.cbox(q * .8, .85, 3.5, .34, .2, .05, K.head); glow.cbox(q * 1, .8, -3.52, .16, .3, .05, K.tail); trim.cbox(q * 1.18, 2, -1, .03, .5, 4.2, col(0xb3261e)); for (const z of [2.4, -2.2]) wheelBag(trim, .44, .28, q * .95, z, 1); }
  trim.cbox(0, .5, 3.52, 2, .22, .1, K.chrome);
  return { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() };
}

// O'yinchi tanlaydigan mashinalar
// "Damas" mikroavtobusi
function damasParts() {
  const paint = new Bag(), trim = new Bag(), glass = new Bag(), glow = new Bag(), w = col(0xffffff), W = .7, L = 1.7;
  paint.cbox(0, .3, 0, W * 2, .72, L * 2, w); const P = [[L, 1.02], [1.2, 1.72], [-L + .05, 1.76], [-L, 1.02]], x1 = .6; for (const s of [-1, 1]) { const q = P.map(([z, y]) => [s * (y > 1.3 ? x1 : W), y, z]); s > 0 ? paint.quad(q[0], q[3], q[2], q[1], w) : paint.quad(q[3], q[0], q[1], q[2], w); }
  paint.quad([-x1, 1.72, 1.2], [x1, 1.72, 1.2], [x1, 1.76, -L + .05], [-x1, 1.76, -L + .05], w); glass.quad([-W + .05, 1.04, L + .012], [W - .05, 1.04, L + .012], [x1 - .04, 1.7, 1.22], [-x1 + .04, 1.7, 1.22], K.glass); glass.quad([W - .08, 1.12, -L - .012], [-W + .08, 1.12, -L - .012], [-x1 + .06, 1.66, -L + .035], [x1 - .06, 1.66, -L + .035], K.glass); paint.quad([W, 1.02, -L], [-W, 1.02, -L], [-x1, 1.76, -L + .05], [x1, 1.76, -L + .05], w);
  for (const s of [-1, 1]) { for (const [a, b] of [[1.1, .35], [.25, -.55], [-.65, -1.45]]) { const p = (z, y) => [s * (lerp(W, x1, (y - 1.02) / .72) + .012), y, z]; const q = [p(a, 1.1), p(b, 1.1), p(b, 1.6), p(a > 1 ? .95 : a, 1.6)]; s > 0 ? glass.quad(...q, K.glass) : glass.quad(q[1], q[0], q[3], q[2], K.glass); } glow.cbox(s * .5, .62, L + .01, .24, .17, .04, K.head); glow.cbox(s * .6, .62, -L - .01, .12, .3, .04, K.tail); trim.cbox(s * .78, 1.12, 1.25, .12, .16, .08, K.trim); for (const z of [1.05, -1.05]) wheelBag(trim, .27, .17, s * .62, z, 1); }
  trim.cbox(0, .28, L + .03, 1.38, .16, .1, K.trim); trim.cbox(0, .28, -L - .03, 1.38, .16, .1, K.trim); trim.cbox(0, .62, L + .015, .5, .1, .03, K.trim); trim.cbox(0, .5, 0, W * 2 + .02, .05, L * 1.9, K.trim); trim.cbox(0, .46, -L - .05, .4, .1, .02, K.white);
  return { paint: paint.build(), trim: trim.build(), glass: glass.build(), glow: glow.build() };
}
const GARAGE = [
  { id: 'taxi', name: 'Sariq taksi', note: 'Yengil, itoatkor', spec: 'sedan', base: 0xffb400, fin: 'gloss', vmax: 43, acc: 10, grip: 7.5 },
  { id: 'sport', name: 'Sport kupe', note: 'Eng tez', spec: 'sport', base: 0xc8101a, fin: 'metal', vmax: 64, acc: 16, grip: 8.5 },
  { id: 'police', name: 'Politsiya', note: 'Tez va barqaror', spec: 'sedan', base: 0xf3f4f5, fin: 'gloss', vmax: 54, acc: 13, grip: 9 },
  { id: 'suv', name: 'Jip', note: 'Og‘ir, kuchli', spec: 'suv', base: 0x0c5a43, fin: 'metal', vmax: 46, acc: 11, grip: 6.6 }
];
// Avtomobil lagi: rang qatlami + metall zarrachalar + qiya qarashda o'zgaruvchi tus + shaffof lak
const FINISH = {
  gloss: { name: 'Yaltiroq', metal: 0, rough: .45, coat: 1, coatR: .03, flake: 0, flop: 0 },
  metal: { name: 'Metallik', metal: .62, rough: .36, coat: 1, coatR: .03, flake: .13, flop: .35 },
  pearl: { name: 'Perlamutr', metal: .4, rough: .34, coat: 1, coatR: .02, flake: .09, flop: .75 },
  matte: { name: 'Mat', metal: .25, rough: .62, coat: 0, coatR: 1, flake: .025, flop: 0 },
  chrome: { name: 'Xrom', metal: 1, rough: .07, coat: 0, coatR: 0, flake: 0, flop: 0 }
};
const SWATCH = [0xffb400, 0xe8501a, 0xc8101a, 0x7a0f2b, 0x5a2a9c, 0x0b3fae, 0x0f8fb8, 0x0c5a43, 0x2b3036, 0x0b0b0d, 0x9aa0a6, 0xf3f4f5];
const PXU = { value: .0018 }; // bitta pikselning burchak o'lchami
function carPaint() {
  const u = { uFlake: { value: 0 }, uFlop: { value: 0 }, uPx: PXU, uAlt: { value: new T.Color() } }, m = new T.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 1 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vLp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
    s.fragmentShader = `varying vec3 vLp;uniform float uFlake,uFlop,uPx;uniform vec3 uAlt;
vec3 fh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float ndv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,uAlt,uFlop*smoothstep(.05,.95,pow(1.-ndv,1.4)));
  if(uFlake>0.){ float k=uFlake*clamp(.0015/uPx,.3,1.); float l=max(0.,log2(length(vViewPosition)*uPx*1.15/.0011)); float s0=900./exp2(floor(l)); vec3 a=fh(floor(vLp*s0)+7.),b=fh(floor(vLp*s0*.5)+19.); vec3 f=mix(a,b,fract(l)); normal=normalize(normal+f*k); diffuseColor.rgb*=1.+f.x*k*1.1; } }`); };
  { const base = m.onBeforeCompile; m.onBeforeCompile = s => { base(s); Snow.inject(s, .34, true); }; m.customProgramCacheKey = () => 'lak'; }
  m.setPaint = (hex, fin) => { const f = FINISH[fin], c = col(hex), h = {}; c.getHSL(h); m.color.copy(c).multiplyScalar(f.metal > .9 ? 1 : .8); if (fin === 'chrome') m.color.lerp(new T.Color(1, 1, 1), .35); m.metalness = f.metal; m.roughness = f.rough; m.clearcoat = f.coat; m.clearcoatRoughness = f.coatR; m.envMapIntensity = fin === 'chrome' ? 2 : fin === 'matte' ? .9 : 1.5; u.uFlake.value = f.flake; u.uFlop.value = f.flop; u.uAlt.value.copy(m.color); if (fin === 'pearl') u.uAlt.value.setHSL((h.h + .1) % 1, Math.max(.5, h.s * .9), clamp(h.l * 1.25 + .04, .08, .5)); else u.uAlt.value.multiplyScalar(.3); m.needsUpdate = true; };
  return m;
}

const LITE = {}, HI = {}; // batafsil geometriya keshi
function buildPlayerCar(c, mats) {
  const s = SPEC[c.spec], g = new T.Group(), body = new T.Group(), p = HI[c.spec] || (HI[c.spec] = { ...carParts(s, { hi: 1 }), wheel: wheelGeo(s.r), cal: caliper(s.r) });
  const std = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, envMapIntensity: 1 }, o));
  const paint = carPaint(); paint.setPaint(c.paint, c.finish);
  const trim = std({ roughness: .62, metalness: 0, envMapIntensity: .6 }), chrome = std({ roughness: .14, metalness: .95, envMapIntensity: 1.3 }), rub = std({ roughness: .42, metalness: .3, envMapIntensity: .8 }), glass = new T.MeshStandardMaterial({ color: 0x0b1116, roughness: .03, metalness: .1, transparent: true, opacity: .5, envMapIntensity: 1.5, depthWrite: false });
  const add = (geo, m, sh) => { const x = new T.Mesh(geo, m); x.castShadow = !!sh; body.add(x); return x; };
  add(p.paint, paint, 1); add(p.trim, trim); add(p.chrome, chrome); add(p.glow, mats.glow); add(p.glass, glass, 1).renderOrder = 2;
  const brake = add(new T.BoxGeometry(.42, .022, .03).translate(0, s.H - .075, s.rt - .13), new T.MeshBasicMaterial({ color: 0x400000 }));
  const std2 = []; const decal = (z0, z1, y0, y1, w, h, draw) => sideDecal(s, z0, z1, y0, y1, canvasTex(w, h, draw, { aniso: 8 })).forEach(m => { std2.push(m.material); body.add(m); });
  const py = c.spec === 'sport' ? .5 : c.spec === 'suv' ? .82 : .64, plate = new T.Mesh(new T.PlaneGeometry(.36, .165), new T.MeshLambertMaterial({ map: canvasTex(256, 116, (x, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a1a1a'; x.lineWidth = 5; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#1a1a1a'; x.fillRect(58, 4, 4, h - 8); x.textAlign = 'center'; x.font = '900 40px Overpass,Arial'; x.fillText('40', 32, 74); const n = { taxi: ['T 104', 'TX'], sport: ['S 777', 'SS'], police: ['P 091', 'PA'], suv: ['Q 202', 'QS'] }[c.id]; x.font = '900 50px Overpass,Arial'; x.fillText(n[0], 142, 62); x.font = '900 34px Overpass,Arial'; x.fillText(n[1], 142, 100); [['#0099b5', 70], ['#ffffff', 77], ['#1eb53a', 84]].forEach(q => { x.fillStyle = q[0]; x.fillRect(214, q[1], 26, 7); }); }) })); plate.rotation.y = Math.PI; plate.position.set(0, py + .085, -s.L / 2 - .069); body.add(plate);
  let siren = null;
  if (c.id === 'taxi') {
    decal(-.95, .95, .56, .76, 768, 80, (x, w, h) => { x.fillStyle = '#111'; x.font = '900 62px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAKSI 40', w * .34, h * .56); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(w * .64 + i * 17, 6 + j * 17, 17, 17); });
    const t = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#ffeaa0'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 50px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAKSI', w / 2, h * .56); }), sh = new T.Shape(); sh.moveTo(-.12, 0); sh.lineTo(.12, 0); sh.quadraticCurveTo(.1, .19, .06, .19); sh.lineTo(-.06, .19); sh.quadraticCurveTo(-.1, .19, -.12, 0);
    const eg = new T.ExtrudeGeometry(sh, { depth: .78, bevelThickness: .03, bevelSize: .015, bevelSegments: 5, curveSegments: 14 }); eg.translate(0, 0, -.39); eg.rotateY(Math.PI / 2); const lamp = new T.Mesh(eg, new T.MeshBasicMaterial({ color: 0xffeaa0 })); lamp.position.set(0, s.H + .01, -.35); lamp.castShadow = true; body.add(lamp);
    for (const q of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(.7, .15), new T.MeshBasicMaterial({ map: t })); f.position.set(0, s.H + .1, -.35 + q * .142); f.rotation.set(-q * .21, q > 0 ? 0 : Math.PI, 0, 'YXZ'); f.rotation.x = -.21; body.add(f); }
  }
  if (c.id === 'police') {
    decal(-.98, .98, .54, .78, 768, 94, (x, w, h) => { x.fillStyle = '#0a47a8'; x.fillRect(0, 76, w, 12); x.font = '900 74px Overpass,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLITSIYA', w * .36, 42); });
    const bar = new T.SphereGeometry(1, 28, 18), R = new T.Mesh(bar, new T.MeshBasicMaterial({ color: 0xff2020 })), B = new T.Mesh(bar, new T.MeshBasicMaterial({ color: 0x2050ff })); for (const [m, q] of [[R, 1], [B, -1]]) { m.scale.set(.27, .065, .12); m.position.set(q * .27, s.H + .06, -.36); body.add(m); } const base = new T.Mesh(new T.BoxGeometry(1.06, .03, .2), trim); base.position.set(0, s.H + .012, -.36); body.add(base); siren = [R, B];
  }
  const wheels = [];
  for (const z of [s.wf, s.wr]) for (const q of [-1, 1]) { const h = new T.Group(), w = new T.Group(), m = new T.Mesh(p.wheel, rub), k = new T.Mesh(p.cal, trim); m.castShadow = true; if (q < 0) m.rotation.y = Math.PI; w.add(m); h.position.set(q * (s.W / 2 - .125), s.r, z); k.rotation.x = z > 0 ? Math.PI * .85 : .1; k.position.x = q * .02; h.add(w, k); g.add(h); wheels.push({ h, w, front: z > 0 }); }
  g.add(body);
  // aniq model faqat asosiy kadrda; soya va ho'l yo'l aksi uchun yengil nusxa
  g.traverse(o => { o.layers.set(1); o.castShadow = false; }); const L = LITE[c.id] || (LITE[c.id] = carParts(s, { wheels: 1, taxi: c.id === 'taxi' })), lite = new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x444444 }), ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); lite.color.copy(paint.color);
  for (const [q, m, y, cs] of [[L.paint, lite, 2], [L.trim, mats.trim, 2], [L.glass, mats.glass, 2], [L.glow, mats.glow, 2], [L.paint, ghost, 1, 1], [L.trim, ghost, 1, 1]]) { const x = new T.Mesh(q, m); x.layers.set(y); x.castShadow = !!cs; g.add(x); }
  return { g, body, wheels, siren, brake, s, paint, lite, std: [paint, trim, chrome, rub, glass, ...std2] };
}
