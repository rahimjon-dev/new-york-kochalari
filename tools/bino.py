# Quvasoy binolari: Blender (bpy) da yasalib, bino/bino.bin ga yoziladi.
# Ishlatish: python tools/bino.py bld.json bino/bino.bin [raqam,raqam]   (bld.json - o'yindan olingan binolar konturi)
# O'lchov birligi metr, y yuqoriga, shimol = -z. Bino konturi xaritadagi bilan bir xil.
import sys, os, json, math, struct, random
import bpy
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = [int(q) for q in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
FONT = bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')
PAL = []
def C(h):
    if h in PAL: return PAL.index(h)
    f = lambda k: sum(abs((h >> s & 255) - (PAL[k] >> s & 255)) for s in (16, 8, 0)); n = min(range(len(PAL)), key=f, default=None)  # rang raqami bir bayt: juda yaqin ranglar birlashadi
    if n is not None and (f(n) <= 9 or len(PAL) > 254): return n
    PAL.append(h); return len(PAL) - 1
def mul(h, k): return sum(max(0, min(255, int((h >> s & 255) * k))) << s for s in (16, 8, 0))
Y0 = -.12
class Fr:  # devor ramkasi: A nuqta, u bo'ylab, n tashqariga
    def __init__(s, A, B): d = math.hypot(B[0] - A[0], B[1] - A[1]); s.A = A; s.l = d; s.u = ((B[0] - A[0]) / d, (B[1] - A[1]) / d); s.n = (-s.u[1], s.u[0])
    def __call__(s, a, o, y): return V((s.A[0] + s.u[0] * a + s.n[0] * o, y, s.A[1] + s.u[1] * a + s.n[1] * o))
    def sub(s, a, o, l): p = s(a, o, 0); q = s(a + l, o, 0); return Fr((p.x, p.z), (q.x, q.z))
class Bino:
    def __init__(s): s.q = []; s.win = []; s.shop = []; s.solid = []; s.toza = None
    def quad(s, a, b, c, d, col, part=0, n=None):  # a,b,c,d tashqaridan soat miliga teskari
        if n is None:
            m = (b - a).cross(c - a) if d is None or (c - a).length_squared > 1e-9 else V()
            if m.length < 1e-9 and d is not None: m = (c - a).cross(d - a)
            if m.length < 1e-9: return
            m.normalize(); n = (m, m, m, m)
        s.q.append((a, b, c, d or c, n, C(col), part))
    def box(s, F, a0, a1, o0, o1, y0, y1, col, part=0, top=None, back=False, bot=False):
        P = F
        s.quad(P(a0, o1, y0), P(a1, o1, y0), P(a1, o1, y1), P(a0, o1, y1), col, part)
        s.quad(P(a1, o1, y0), P(a1, o0, y0), P(a1, o0, y1), P(a1, o1, y1), col, part)
        s.quad(P(a0, o0, y0), P(a0, o1, y0), P(a0, o1, y1), P(a0, o0, y1), col, part)
        s.quad(P(a0, o1, y1), P(a1, o1, y1), P(a1, o0, y1), P(a0, o0, y1), top or col, part)
        if back: s.quad(P(a1, o0, y0), P(a0, o0, y0), P(a0, o0, y1), P(a1, o0, y1), col, part)
        if bot: s.quad(P(a0, o0, y0), P(a1, o0, y0), P(a1, o1, y0), P(a0, o1, y0), col, part)
    def lathe(s, x, z, pr, col, seg=16, part=0, rib=0, ph=0):  # pr: (r, y[, rang]) pastdan yuqoriga; silliq normal
        def R(r, i): return r * (1 + rib * abs(math.sin(i * math.pi / 2))) if rib else r
        P = [[V((x + math.cos(ph + i / seg * 2 * math.pi) * R(e[0], i), e[1], z + math.sin(ph + i / seg * 2 * math.pi) * R(e[0], i))) for i in range(seg)] for e in pr]
        for k in range(len(pr) - 1):
            dy, dr = pr[k + 1][1] - pr[k][1], pr[k + 1][0] - pr[k][0]; L = math.hypot(dy, dr) or 1; c = pr[k][2] if len(pr[k]) > 2 else col
            def N(j):  # qo'shni bo'laklar o'rtachasi, keskin burchakda yassi
                t = [(dy / L, -dr / L)]
                m = k - 1 if j == 0 else k + 1
                if 0 <= m < len(pr) - 1:
                    e, r = pr[m + 1][1] - pr[m][1], pr[m + 1][0] - pr[m][0]; l = math.hypot(e, r) or 1; q = (e / l, -r / l)
                    if q[0] * t[0][0] + q[1] * t[0][1] > .75: t.append(q)
                a = sum(q[0] for q in t); b = sum(q[1] for q in t); l = math.hypot(a, b) or 1; return a / l, b / l
            n0, n1 = N(0), N(1)
            for i in range(seg):
                j = (i + 1) % seg; A, B = ph + i / seg * 2 * math.pi, ph + (i + 1) / seg * 2 * math.pi
                f = lambda a, n: V((math.cos(a) * n[0], n[1], math.sin(a) * n[0]))
                s.quad(P[k][j], P[k][i], P[k + 1][i], P[k + 1][j], c, part, (f(B, n0), f(A, n0), f(A, n1), f(B, n1)))
    def cap(s, x, z, r, y, col, seg=16, part=0):
        c = V((x, y, z))
        for i in range(0, seg, 2): a = [V((x + math.cos((i + k) / seg * 2 * math.pi) * r, y, z + math.sin((i + k) / seg * 2 * math.pi) * r)) for k in range(3)]; s.quad(c, a[2], a[1], a[0], col, part, (V((0, 1, 0)),) * 4)
    def text(s, F, t, a, o, y, h, col, part=0, dep=.12, maxw=None):  # hajmli harflar, a - markaz
        cu = bpy.data.curves.new('t', 'FONT'); cu.font = FONT; cu.body = t; cu.size = 1; cu.resolution_u = 2; cu.extrude = .5; cu.align_x = 'CENTER'; ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob)
        me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); X = [v.co.x for v in me.vertices]; Yv = [v.co.y for v in me.vertices]; w = max(X) - min(X); k = h / .72
        if maxw and w * k > maxw: k = maxw / w
        mx = (max(X) + min(X)) / 2
        for f in me.polygons:
            if f.normal.z < -.5: continue
            P = [F(a + (v.x - mx) * k, o + (v.z + .5) * dep, y + v.y * k) for v in (me.vertices[i].co for i in f.vertices)]
            for i in range(1, len(P) - 1, 2): s.quad(P[0], P[i], P[i + 1], P[i + 2] if i + 2 < len(P) else None, col, part)
        bpy.data.objects.remove(ob); bpy.data.curves.remove(cu); return w * k
    def ring(s, p, prof, col, part=0, close=True):  # kontur bo'ylab profil (tashqariga chiqish, balandlik): karniz, sokol, parapet
        L = [off(p, e[0]) for e in prof]; n = len(p)
        for k in range(len(prof) - 1):
            c = prof[k][2] if len(prof[k]) > 2 else col
            for i in range(n):
                j = (i + 1) % n; f = lambda q, e: V((q[0], e[1], q[1])); s.quad(f(L[k][i], prof[k]), f(L[k][j], prof[k]), f(L[k + 1][j], prof[k + 1]), f(L[k + 1][i], prof[k + 1]), c, part)
    def flat(s, p, y, col, part=0):
        T = [V((q[0], q[1], 0)) for q in p]
        for t in tessellate_polygon([T]):
            a, b, c = (V((T[i].x, y, T[i].y)) for i in t)
            if (b - a).cross(c - a).y < 0: b, c = c, b
            s.quad(a, b, c, None, col, part)
    def hip(s, F, a0, a1, o0, o1, y, sl, ov, col, fas, gab=False, wall=0):  # to'rt nishabli (yoki uchburchakli) tom
        a0 -= ov; a1 += ov; o0 -= ov; o1 += ov; ye = y - .1; L, W = a1 - a0, o1 - o0; h = min(L, W) / 2 * sl; P = F
        if L >= W: i = 0 if gab else W / 2; r0, r1 = P(a0 + i, (o0 + o1) / 2, ye + h), P(a1 - i, (o0 + o1) / 2, ye + h)
        else: i = 0 if gab else L / 2; r0, r1 = P((a0 + a1) / 2, o0 + i, ye + h), P((a0 + a1) / 2, o1 - i, ye + h)
        A, B, D, E = P(a0, o1, ye), P(a1, o1, ye), P(a1, o0, ye), P(a0, o0, ye)
        if L >= W: fs = [(A, B, r1, r0), (D, E, r0, r1), (B, D, r1, None), (E, A, r0, None)]
        else: fs = [(B, D, r0, r1), (E, A, r1, r0), (A, B, r1, None), (D, E, r0, None)]
        for k, (a, b, c, d) in enumerate(fs): s.quad(a, b, c, d, wall if gab and k > 1 else col)
        dn = V((0, -.16, 0))
        for a, b in ((A, B), (B, D), (D, E), (E, A)): s.quad(a + dn, b + dn, b, a, fas)
    def hips(s, p, y, sl, ov, col, fas): 
        F, R = rects(p)
        for r in R: s.hip(F, *r, y, sl, ov, col, fas)
    # qavatma-qavat devor: haqiqiy o'yilgan derazalar bilan. K = {col, fh, w, h, sill, gap, dep, ...}
    def wall(s, F, y0, fl, K, skip=(), bays=None):
        fh, ww, wh, si, dep = K['fh'], K['w'], K['h'], K['sill'], K.get('dep', .16); n = bays if bays is not None else max(0, round((F.l - .8) / K['gap'])); col = K['col']; st = K.get('st', 0); m = (F.l) / n if n else 0; P = F
        if n == 0 or F.l < 2.2: s.quad(P(0, 0, y0), P(F.l, 0, y0), P(F.l, 0, y0 + fl * fh), P(0, 0, y0 + fl * fh), col); return
        ww = min(ww, m - .5)
        for f in range(fl):
            y = y0 + f * fh; b, t = y + si, y + si + wh; e = K.get('low', col)
            s.quad(P(0, 0, y), P(F.l, 0, y), P(F.l, 0, b), P(0, 0, b), e if K.get('band') else col); s.quad(P(0, 0, t), P(F.l, 0, t), P(F.l, 0, y + fh), P(0, 0, y + fh), col); x = 0
            for j in range(n):
                c = (j + .5) * m; l, r = c - ww / 2, c + ww / 2
                if (f, j) in skip: continue
                s.quad(P(x, 0, b), P(l, 0, b), P(l, 0, t), P(x, 0, t), col); x = r; rc = K.get('rev', mul(col, .93))
                s.quad(P(l, 0, b), P(l, -dep, b), P(l, -dep, t), P(l, 0, t), rc); s.quad(P(r, -dep, b), P(r, 0, b), P(r, 0, t), P(r, -dep, t), rc); s.quad(P(l, -dep, t), P(r, -dep, t), P(r, 0, t), P(l, 0, t), rc); s.quad(P(l, 0, b), P(r, 0, b), P(r, -dep, b), P(l, -dep, b), rc)
                s.window(P, c, -dep, b, ww, wh, st)
                if K.get('silled', 1): s.box(P, l - .08, r + .08, 0, .1, b - .07, b, K.get('sc', 0xe9e7e0), 1)
                if K.get('hood'): s.box(P, l - .12, r + .12, 0, .08, t + .06, t + .2, K['hood'], 1)
            s.quad(P(x, 0, b), P(F.l, 0, b), P(F.l, 0, t), P(x, 0, t), col)
    def window(s, F, a, o, y, w, h, st=0): p = F(a, o, y); s.win.append((p.x, p.y, p.z, F.u[0], F.u[1], w, h, st))
    def door(s, F, a, o, y, w, h, col=0xf2f2ee, gl=0x24303a, part=0):  # ikki qanotli oynali eshik
        s.box(F, a - w / 2, a + w / 2, o - .05, o + .03, y, y + h, gl, part)
        for k in (-w / 2, -.04, w / 2 - .08): s.box(F, a + k, a + k + .08, o, o + .07, y, y + h, col, part)
        s.box(F, a - w / 2, a + w / 2, o, o + .07, y + h - .1, y + h, col, part); s.box(F, a - w / 2, a + w / 2, o, o + .07, y, y + .35, col, part); s.box(F, a - w / 2, a + w / 2, o, o + .06, y + h * .76, y + h * .76 + .06, col, part)
        for k in (-.16, .1): s.box(F, a + k, a + k + .05, o + .05, o + .13, y + .9, y + 1.5, 0xc9ced3, 1, back=True)
    def steps(s, F, a, o, w, n, col=0xb9b4a8, h=.16, d=.32):
        for i in range(n): s.box(F, a - w / 2 - i * .0, a + w / 2, 0 if i else 0, o + (n - i) * d, Y0 + i * h, Y0 + (i + 1) * h, col)
    def ac(s, F, a, y, part=1):
        s.box(F, a - .42, a + .42, .12, .44, y, y + .58, 0xe9e9e6, part, bot=True); c = F(a - .1, .445, y + .29)
        s.box(F, a - .34, a + .12, .44, .455, y + .06, y + .52, 0x6f7376, part); s.box(F, a - .14, a - .08, .44, .47, y + .06, y + .52, 0xd9d9d6, part); s.box(F, a - .36, a - .3, 0, .4, y - .05, y, 0x8f9396, part); s.box(F, a + .3, a + .36, 0, .4, y - .05, y, 0x8f9396, part)
    # uchli (sharqona) yoki yarim doira ravoqli devor bo'lagi
    def arch(s, F, a0, a1, c, w, ys, ya, y0, y1, o, dep, col, rev=None, back=None, seg=8, part=0, point=1):
        P = F; r = w / 2; h = ya - ys; pts = [(c - r, ys)]
        for i in range(1, seg): 
            t = i / seg
            if point: # ikki yoy
                g = t * 2 if t <= .5 else (1 - t) * 2; e = math.sin(g * math.pi / 2) ** .92; X = r * (1 - (1 - math.cos(g * math.pi / 2)) ** 1.0) ; yy = ys + h * e; pts.append((c - X if t <= .5 else c + X, yy) if abs(t - .5) > 1e-6 else (c, ya))
            else: pts.append((c - r * math.cos(t * math.pi), ys + h * math.sin(t * math.pi)))
        pts.append((c + r, ys))
        s.quad(P(a0, o, y0), P(c - r, o, y0), P(c - r, o, ys), P(a0, o, ys), col, part); s.quad(P(c + r, o, y0), P(a1, o, y0), P(a1, o, ys), P(c + r, o, ys), col, part)
        s.quad(P(a0, o, ys), P(c - r, o, ys), P(c - r, o, y1), P(a0, o, y1), col, part); s.quad(P(c + r, o, ys), P(a1, o, ys), P(a1, o, y1), P(c + r, o, y1), col, part)
        rv = rev or mul(col, .9)
        for (x, y), (X, Y) in zip(pts, pts[1:]):
            s.quad(P(x, o, y), P(X, o, Y), P(X, o, y1), P(x, o, y1), col, part); s.quad(P(x, o - dep, y), P(X, o - dep, Y), P(X, o, Y), P(x, o, y), rv, part)
            if back is not None: s.quad(P(x, o - dep, y0), P(X, o - dep, y0), P(X, o - dep, Y), P(x, o - dep, y), back, part)
        s.quad(P(c - r, o, y0), P(c - r, o - dep, y0), P(c - r, o - dep, ys), P(c - r, o, ys), rv, part); s.quad(P(c + r, o - dep, y0), P(c + r, o, y0), P(c + r, o, ys), P(c + r, o - dep, ys), rv, part)
        return pts
    def flag(s, F, a, o, h=10):
        p = F(a, o, 0); s.lathe(p.x, p.z, [(.09, Y0), (.05, h)], 0xd5d8da, 6)
        for i, (c, q) in enumerate(((0x0099b5, .5), (0xce1126, .04), (0xffffff, .46), (0xce1126, .04), (0x1eb53a, .5))):
            y = h - .1 - sum((.5, .04, .46, .04, .5)[:i + 1]); 
            for k in range(4):
                w = lambda t: math.sin(t * 1.9) * .16
                A, B = F(a + .05 + k * .68, o + w(k), y), F(a + .05 + (k + 1) * .68, o + w(k + 1), y); s.quad(A, B, B + V((0, q, 0)), A + V((0, q, 0)), c, 1); s.quad(B, A, A + V((0, q, 0)), B + V((0, q, 0)), c, 1)
    def bench(s, F, a, o): s.box(F, a - .9, a + .9, o, o + .42, .36, .42, 0x8a5a32, 1, back=True, bot=True); [s.box(F, a + k, a + k + .1, o + .05, o + .37, Y0, .36, 0x4a4d50, 1, back=True) for k in (-.8, .7)]
def off(p, d):
    n = len(p); R = []
    for i in range(n):
        a, v, b = p[i - 1], p[i], p[(i + 1) % n]; n1 = (-(v[1] - a[1]), v[0] - a[0]); n2 = (-(b[1] - v[1]), b[0] - v[0]); l1 = math.hypot(*n1) or 1; l2 = math.hypot(*n2) or 1; x = n1[0] / l1 + n2[0] / l2; z = n1[1] / l1 + n2[1] / l2; m = d * 2 / max(.7, x * x + z * z); R.append((v[0] + x * m, v[1] + z * m))
    return R
def inside(p, x, z):
    c = False; j = len(p) - 1
    for i in range(len(p)):
        if (p[i][1] > z) != (p[j][1] > z) and x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]: c = not c
        j = i
    return c
def rects(p):  # kontur ichini to'g'ri to'rtburchaklar bilan qoplash (tom uchun); (ramka, [a0,a1,o0,o1])
    n = len(p); i = max(range(n), key=lambda i: math.dist(p[i], p[(i + 1) % n])); F = Fr(p[i], p[(i + 1) % n]); Q = [((q[0] - F.A[0]) * F.u[0] + (q[1] - F.A[1]) * F.u[1], (q[0] - F.A[0]) * F.n[0] + (q[1] - F.A[1]) * F.n[1]) for q in p]
    def snap(v):
        r = []
        for x in sorted(v):
            if not r or x - r[-1][-1] > 1.1: r.append([x])
            else: r[-1].append(x)
        return [sum(g) / len(g) for g in r]
    X, Z = snap([q[0] for q in Q]), snap([q[1] for q in Q]); nx, nz = len(X) - 1, len(Z) - 1
    G = [[inside(Q, (X[a] + X[a + 1]) / 2, (Z[b] + Z[b + 1]) / 2) for b in range(nz)] for a in range(nx)]; need = {(a, b) for a in range(nx) for b in range(nz) if G[a][b]}; R = []
    while need and len(R) < 14:
        best = None
        for a in range(nx):
            for c in range(a, nx):
                for b in range(nz):
                    for d in range(b, nz):
                        if not all(G[x][z] for x in range(a, c + 1) for z in range(b, d + 1)): break
                        w, h = X[c + 1] - X[a], Z[d + 1] - Z[b]; g = sum((X[x + 1] - X[x]) * (Z[z + 1] - Z[z]) for x in range(a, c + 1) for z in range(b, d + 1) if (x, z) in need); v = g + .15 * w * h
                        if g > 0 and (best is None or v > best[0]): best = (v, a, c, b, d)
        if not best: break
        _, a, c, b, d = best; need -= {(x, z) for x in range(a, c + 1) for z in range(b, d + 1)}
        if (X[c + 1] - X[a]) > 1.5 and (Z[d + 1] - Z[b]) > 1.5: R.append((X[a], X[c + 1], Z[b], Z[d + 1]))
    return F, R
def edges(p): return [Fr(p[i], p[(i + 1) % len(p)]) for i in range(len(p)) if math.dist(p[i], p[(i + 1) % len(p)]) > .05]
def edge(b): p = b['p']; return Fr(p[b['fi']], p[(b['fi'] + 1) % len(p)])
exec(open(__file__.replace('bino.py', 'bino_tur.py')).read())
exec(open(__file__.replace('bino.py', 'bino_dokon.py')).read())
exec(open(__file__.replace('bino.py', 'bino_joy.py')).read())
JOY = {int(k): v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'joylar.json')))['qv' if len(json.load(open(SRC))) > 1000 else 'hd'].items()}
# ---- soyalanish (ambient occlusion) va yozish ----
def ao(B):
    vs, fs = [], []
    for a, b, c, d, n, k, pt in B.q: i = len(vs); vs += [a, b, c, d]; fs += [(i, i + 1, i + 2)] + ([(i, i + 2, i + 3)] if d is not c else [])
    for w in B.win:  # oynalar ham to'sadi
        u = V((w[3], 0, w[4])) * w[5] / 2; p = V(w[:3]); i = len(vs); vs += [p - u, p + u, p + u + V((0, w[6], 0)), p - u + V((0, w[6], 0))]; fs += [(i, i + 1, i + 2), (i, i + 2, i + 3)]
    T = BVHTree.FromPolygons(vs, fs); rnd = random.Random(4); D = []
    for i in range(22): z = (i + .5) / 22; r = math.sqrt(1 - z); t = i * 2.39996; D.append((r * math.cos(t), r * math.sin(t), math.sqrt(z)))
    S = []; cache = {}
    for a, b, c, d, n, k, pt in B.q:
        m = (a + b + c + d) / 4; r = []
        for q, nn in zip((a, b, c, d), n):
            key = (round(q.x, 2), round(q.y, 2), round(q.z, 2), round(nn.x, 1), round(nn.y, 1), round(nn.z, 1), round(m.x, 1), round(m.z, 1))
            if key not in cache:
                L = (m - q).length; o = q.lerp(m, min(.45, (.9 if L > 2 else .06) / max(.06, L))) + nn * .02; t = nn.orthogonal().normalized(); bt = nn.cross(t); h = 0
                for x, y, z in D:
                    v = t * x + bt * y + nn * z; e = T.ray_cast(o, v, 1.9)[3]
                    if v.y < -.02: g = (o.y - Y0) / -v.y; e = min(e, g) if e is not None else (g if g < 1.9 else None)
                    if e is not None: h += 1 - e / 1.9
                cache[key] = 1 - h / 22 * .58
            r.append(cache[key])
        S.append(r)
    return S
def qosh(i): _, x, z = QOSH[i]; return dict(t=9, a=1, fl=0, r=0, cx=x, cz=z, fi=0, p=[[x + 2, z + 1], [x + 2, z - 1], [x - 2, z - 1], [x - 2, z + 1]])
def ish(L):  # bir jarayonda bir nechta bino: (sarlavha, uch qism, ranglar)
    BL = json.load(open(SRC)); R = []; KT = {}
    for b in BL:
        if b.get('nm') and b['a'] > KT.get(b['nm'], b)['a'] - 1e-9: KT[b['nm']] = b  # maktab nomi eng katta binosiga yoziladi
    for b in KT.values(): b['bosh'] = 1
    r = lambda v: max(-32768, min(32767, round(v * 200)))
    for i in L:
        b = BL[i] if i < len(BL) else qosh(i); f = joy(*JOY[i], b['a']) if i in JOY else STYLE.get(i) or (QOSH[i][0] if i in QOSH else shop if b['t'] == 2 else qishloq if 'nm' in b else school); random.seed(i); B = Bino(); f(B, b, i); S = ao(B); cx, cz = b['cx'], b['cz']; parts = []; o = {'i': i, 'c': [cx, cz], 'n': [0, 0, 0]}
        for pt in (0, 1, 2):
            P, N, K = [], [], []
            for q, s in zip(B.q, S):
                if q[6] != pt: continue
                o['n'][pt] += 1
                for v, n, k in zip(q[:4], q[4], s): P.append(struct.pack('<3h', r(v.x - cx), r(v.y), r(v.z - cz))); N.append(struct.pack('<3b', *(round(e * 127) for e in n))); K.append(struct.pack('<B', round(max(0, min(1, k)) * 255)))
                K.append(struct.pack('<B', q[5]))
            parts.append((b''.join(P) + b''.join(N), b''.join(K)))
        F = edge(b); q = F(F.l / 2, 0, 0); st = i in STYLE; sh = b['t'] == 2 or i in JOY or i in (3950, 4414, 4637) or i in NOMLI  # kirish oldi: daraxtsiz (yarim eni, chuqurligi) va devorsiz joy
        o['z'] = [round(e, 2) for e in (q.x, q.z, *F.n, max(5, min(F.l * .36, 13)) if st else max(3.6, min(F.l * .42, 8)) if i in JOY else 0, (27 if i == 3950 else 15) if st else min(JOY[i][2], 8) + 1.6 if i in JOY else 0, F.l / 2 + 1 if sh else 0, 16 if sh else 0)]
        if i in (3921, 2852): o['z'][4:6] = [16, 27 if i == 3921 else 15]
        if i in QOSH or f is bosh: o['z'] = [round(q.x, 2), round(q.z, 2), 0, 1, 0, 0, 0, 0]
        if B.toza: o['q'] = [[round(e, 2) for e in w] for w in B.toza]
        o['w'] = [[round(e, 3) for e in w] for w in B.win]; o['s'] = [[round(e, 3) for e in w] for w in B.shop]; o['h'] = [[round(e, 2) for q in w for e in q] for w in B.solid]; R.append((o, parts)); print(i, f.__name__, 'quad', o['n'], 'win', len(B.win), flush=True)
    return R, PAL
def main():  # binolar to'rt jarayonga bo'linadi
    import multiprocessing as mp
    BL = json.load(open(SRC)); L = [i for i, b in enumerate(BL) if (not ONLY or i in ONLY) and (i in STYLE or i in JOY or b['t'] in (2, 5))]; QB = [i for i in QOSH if len(BL) > 1000 and (not ONLY or i in ONLY)]; n = min(4, os.cpu_count() or 1, len(L)); L.sort(key=lambda i: -BL[i]['a']); L = QB + L; head = {'pal': None, 'b': []}; body = []; at = 0; A = []; pal = PAL[:]
    with mp.get_context('fork').Pool(n) as pool: W = pool.map(ish, [L[k::n] for k in range(n)], 1)
    PAL[:] = pal
    for R, p in W: t = bytes([C(p[k]) if k < len(p) else 0 for k in range(256)]); A += [(o, parts, t) for o, parts in R]
    for o, parts, t in sorted(A, key=lambda q: q[0]['i']):
        blob = b''
        for P, K in parts: K = bytearray(K); K[4::5] = bytes(K[4::5]).translate(t); blob += P + bytes(K)
        blob += b'\0' * (-len(blob) % 4); o['o'] = at; at += len(blob); body.append(blob); head['b'].append(o)
    head['pal'] = PAL; h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); body = b''.join(body)
    open(OUT, 'wb').write(struct.pack('<I', len(h)) + h + body); print('jami', len(body) // 1024, 'KB', len(PAL), 'rang', sum(sum(q['n']) for q in head['b']), 'quad')
main()
