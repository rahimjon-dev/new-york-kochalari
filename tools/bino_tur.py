# Bino turlari (bino.py ichida o'qiladi). Har funksiya: B - yasovchi, b - xaritadagi bino, i - raqami.
WHT, TQ, GLD, STN = 0xf4f1e8, 0x1a9fae, 0xd9ae3c, 0xb7b1a5
def base(B, p, col=0x9a958b, h=.45, o=.07): B.ring(p, [(o, Y0), (o, h - .04), (0, h)], col)
def cornice(B, p, H, col, d=.35, h=.5): B.ring(p, [(0, H - h), (.08, H - h + .05), (.1, H - h * .55), (d * .7, H - h * .3), (d, H - h * .22), (d, H), (0, H)], col)
def parapet(B, p, H, h, col, cap=0xb9b4a8): B.ring(p, [(0, H), (0, H + h), (.06, H + h, cap), (.06, H + h + .07, cap), (-.24, H + h + .07, cap), (-.24, H + h), (-.2, H)], col)
def pilasters(B, F, y0, y1, n, col, w=.42, o=.1, capc=None):
    m = F.l / n
    for j in range(n + 1):
        a = min(max(j * m, w / 2), F.l - w / 2); B.box(F, a - w / 2, a + w / 2, 0, o, y0, y1, col)
        if capc: B.box(F, a - w / 2 - .06, a + w / 2 + .06, 0, o + .06, y1 - .28, y1 - .1, capc, 1); B.box(F, a - w / 2 - .06, a + w / 2 + .06, 0, o + .06, y0, y0 + .22, capc, 1)
def portal(B, F, c, w, d, h, col, tr, txt=None, tc=0x1d4f8c, cols=4, st=3, dw=2.2, sq=False, base_h=.42):  # ustunli kirish ayvoni
    G = F; hs = Y0 + st * .16
    B.box(G, c - w / 2, c + w / 2, 0, d, Y0, hs, 0xc9c3b6); 
    for k in range(st - 1): B.box(G, c - w / 2, c + w / 2, d, d + (st - 1 - k) * .34, Y0 + k * .16, Y0 + (k + 1) * .16, 0xc2bcaf)
    for j in range(cols):
        a = c - w / 2 + .45 + j * (w - .9) / (cols - 1); q = G(a, d - .5, 0)
        if sq: B.box(G, a - .24, a + .24, d - .74, d - .26, hs, h, col, back=True)
        else: B.lathe(q.x, q.z, [(.33, hs), (.33, hs + .16), (.25, hs + .22), (.215, h - .34), (.25, h - .28), (.32, h - .2), (.32, h)], col, 12)
    B.box(G, c - w / 2, c + w / 2, 0, d, h, h + .55, col, bot=True); B.box(G, c - w / 2 - .14, c + w / 2 + .14, 0, d + .14, h + .55, h + .72, tr, bot=True)
    for a in ([c] if w < 7 else [c - 1.7, c + 1.7]): B.door(G, a, 0.02, hs, dw, 2.45)
    B.box(G, c - w * .32, c + w * .32, .0, .12, h - .9, h - .3, 0xe7e2d4, 1)
    if txt: B.text(G, txt, c, d + .0, h + .13, .32, tc, 0, .06, w - .7)
    s = c + w / 2 + .35; B.box(G, s, s + 1.3, 0, d + .3, Y0, hs, 0xb9b4a8)  # pandus
    for a in (s, s + 1.24): B.box(G, a, a + .05, d + .2, d + .25, hs, hs + .9, 0xc9ced3, 1, back=True); B.box(G, a, a + .05, .1, d + .25, hs + .86, hs + .91, 0xc9ced3, 1, bot=True)
SCH = [(0xf3ead6, 0xd98f4e, 0x8a3a2c), (0xf5f2ea, 0x5b9fc4, 0x3f6f8e), (0xf6efd9, 0x7fb08a, 0x3e6a50), (0xf0e7d8, 0xb9785a, 0x7a3b2c), (0xf4f4ee, 0x4f86b8, 0x35608a)]
def body(B, p, y, fl, K, pil=None, pc=None, every=1):
    for F in edges(p):
        n = max(0, round((F.l - .8) / K['gap'])) if F.l >= 2.2 else 0; B.wall(F, y, fl, K, bays=n)
        if pil and n: pilasters(B, F, y, y + fl * K['fh'], n if every == 1 else max(1, n // every), pil, capc=pc)
def school(B, b, i, txt=None, fl=None, sc=None, med=False):
    p = b['p']; fl = fl or b.get('fl') or (3 if b['a'] > 700 else 2 if b['a'] > 330 else 1); wc, ac, rc = SCH[(sc if sc is not None else i) % 5]; fh = 3.3; y = .45; H = y + fl * fh
    K = dict(col=wc, fh=fh, w=2.05, h=1.95, sill=.85, gap=3.3, st=0, hood=None, band=0); base(B, p, mul(ac, .62)); body(B, p, y, fl, K, ac if not med else 0xffffff, mul(ac, .8))
    for f in range(1, fl): B.ring(p, [(.0, y + f * fh - .1), (.13, y + f * fh - .06), (.13, y + f * fh + .06), (0, y + f * fh + .1)], 0xfaf7ee)
    cornice(B, p, H + .35, 0xfaf7ee, .45, .6); B.hips(p, H + .4, .36 if b['a'] < 900 else .3, .55, b['r'] and rc or rc, mul(rc, .7))
    F = edge(b)
    if F.l > 9:
        n = max(1, round((F.l - .8) / 3.3)); m = F.l / n; c = (n // 2 + .5) * m; w = 9 if F.l > 24 else 6.4 if F.l > 14 else 4.4
        portal(B, F, c, w, 2.6, 3.25, 0xfbf8f0, mul(ac, .8), txt, mul(ac, .55), 4 if w > 7 else 2, 3)
        if F.l > 24 and not med: # kirish ustidagi ko'tarma peshtoq
            B.box(F, c - 5, c + 5, .0, .3, H - .2, H + 1.7, wc, back=True); B.box(F, c - 5.15, c + 5.15, 0, .42, H + 1.7, H + 1.9, mul(ac, .8), bot=True)
            if txt: B.text(F, txt, c, .3, H + .45, .8, mul(ac, .55), 0, .1, 9)
        if F.l > 20: B.flag(F, c + w / 2 + 3.5, 5, 8)
        for k in (-1, 1):
            if F.l > 18: B.bench(F, c + k * (w / 2 + 2.6), 1.2)
def maktab(t, sc, fl=None): return lambda B, b, i: school(B, b, i, t, fl, sc)
def kasalxona(t, fl=None):
    def f(B, b, i):
        p = b['p']; f_ = fl or (4 if b['a'] > 2000 else 3 if b['a'] > 800 else 2); school(B, b, i, t, f_, 1, True); F = edge(b); y = .45 + f_ * 3.3 + .35
        c = F.l / 2; B.box(F, c - .3, c + .3, .12, .3, y - 2.6, y - .8, 0x1f8f6a); B.box(F, c - .9, c + .9, .12, .3, y - 2.0, y - 1.4, 0x1f8f6a)
    return f
def bogcha(B, b, i):
    p = b['p']; school(B, b, i, 'NAVRUZ BOG‘CHASI', 2, 2); F = edge(b); R = [0xe2574c, 0xf0b429, 0x3fa66b, 0x3a86c8, 0x9457b0]
    for G in edges(p):  # rangli doiralar
        n = max(1, round((G.l - .8) / 3.3))
        for j in range(1, n): q = j * G.l / n; [B.quad(G(q, .13, 3.75), G(q + math.cos(a) * .3, .13, 3.75 + math.sin(a) * .3), G(q + math.cos(a + .785) * .3, .13, 3.75 + math.sin(a + .785) * .3), G(q + math.cos(a + 1.57) * .3, .13, 3.75 + math.sin(a + 1.57) * .3), R[j % 5], 1) for a in (0, 1.57, 3.14, 4.71)]
NAQ = (0x1257a6, 0xd9ae3c, 0x1a9fae)
def naqsh(B, F, a0, a1, o, y, h, bg=0xf7f2e3):  # girih naqshli tasma
    n = max(2, round((a1 - a0) / (h * 1.05))); m = (a1 - a0) / n
    B.box(F, a0, a1, 0, o, y, y + h, bg, 1, bot=True)
    for j in range(n):
        c = a0 + (j + .5) * m; yy = y + h / 2; r = min(m, h) * .44
        for k in range(4):
            t = k * math.pi / 2; P = lambda a, q: F(c + math.cos(a) * q, o + .012, yy + math.sin(a) * q)
            B.quad(P(t - .39, r * .55), P(t, r), P(t + .39, r * .55), F(c, o + .012, yy), NAQ[j % 2], 1); B.quad(P(t + .39, r * .5), P(t + .785, r * .92), P(t + 1.18, r * .5), F(c, o + .012, yy), NAQ[2], 1)
def chiziq(B, F, x0, y0, x1, y1, t, o0, o1, col, part=0):  # devor tekisligidagi qiya to'sin
    d = math.hypot(x1 - x0, y1 - y0) or 1; ux, uy = (x1 - x0) / d, (y1 - y0) / d; nx, ny = -uy * t / 2, ux * t / 2; P = lambda x, y, s, o: F(x + nx * s, o, y + ny * s)
    B.quad(P(x0, y0, -1, o1), P(x1, y1, -1, o1), P(x1, y1, 1, o1), P(x0, y0, 1, o1), col, part)
    B.quad(P(x0, y0, 1, o1), P(x1, y1, 1, o1), P(x1, y1, 1, o0), P(x0, y0, 1, o0), col, part); B.quad(P(x1, y1, -1, o1), P(x0, y0, -1, o1), P(x0, y0, -1, o0), P(x1, y1, -1, o0), col, part)
def archa(B, x, z, h, k=0x35603c):  # archa daraxti
    B.lathe(x, z, [(.13, Y0), (.1, h * .3)], 0x6b5140, 6)
    for j in range(4): y = h * (.14 + j * .2); r = h * (.235 - j * .046); B.lathe(x, z, [(.12, y + .1), (r, y), (r * .55, y + h * .15), (.03, y + h * .3)], mul(k, .85 + .1 * j), 9)
    B.solid.append([(x - .25, z - .25), (x + .25, z - .25), (x + .25, z + .25), (x - .25, z + .25)])
def disk(B, F, x, y, r, o0, o1, col, side=None, n=14, part=0):  # yotiq o'qli doira
    P = lambda k, o: F(x + math.cos(k / n * 6.28319) * r, o, y + math.sin(k / n * 6.28319) * r)
    for k in range(n): B.quad(P(k + 1, o0), P(k, o0), P(k, o1), P(k + 1, o1), side or col, part, tuple(V((*(P(j, 0) - F(x, 0, y)),)).normalized() for j in (k + 1, k, k, k + 1)))
    for k in range(0, n, 2): B.quad(F(x, o1, y), P(k, o1), P(k + 1, o1), P(k + 2, o1), col, part); B.quad(F(x, o0, y), P(k + 2, o0), P(k + 1, o0), P(k, o0), col, part)
def hokimlik(B, b, i):  # suratdagi bino: och kulrang, zich tik qirralar orasida tor oynalar, chap burchakda pastak kirish
    p = b['p']; W, Q, D = 0xdadbd8, 0xc3c6c7, 0x8f9599; fl, fh, y = 4, 3.15, .7; H = y + fl * fh; base(B, p, 0x9b9d9c, y); fi = b['fi']
    for k in range(4):
        F = Fr(p[(fi + k) % 4], p[(fi + k + 1) % 4])
        if k % 2:  # oynasiz yon devor: ikki to'p qirra va plita choklari
            B.quad(F(0, 0, y), F(F.l, 0, y), F(F.l, 0, H + .3), F(0, 0, H + .3), W)
            for c in (F.l * .3, F.l * .72): [B.box(F, c + q * .5 - .11, c + q * .5 + .11, 0, .3, y + .8, H - .3, Q) for q in range(-2, 3)]
            for j in range(1, 9): B.box(F, 0, F.l, 0, .012, y + j * 1.4, y + j * 1.4 + .025, 0xc6c7c4, 1)
            continue
        n = round(F.l / 1.55); m = F.l / n; B.wall(F, y, fl, dict(col=0x8d969d, fh=fh, w=1.12, h=2.2, sill=.55, gap=1.55, st=3, dep=.1, silled=0), bays=n); B.quad(F(0, 0, H), F(F.l, 0, H), F(F.l, 0, H + .3), F(0, 0, H + .3), W)
        for j in range(n + 1): a = min(max(j * m, .12), F.l - .12); B.box(F, a - .13, a + .13, 0, .62, y + .15, H - .05, W); B.box(F, a - .3, a - .22, 0, .3, y + .15, H - .05, Q, 1); B.box(F, a + .22, a + .3, 0, .3, y + .15, H - .05, Q, 1)
        for j in range(fl): B.box(F, 0, F.l, 0, .1, y + j * fh - .02, y + j * fh + .5, 0x7c858c)
    B.ring(p, [(0, H - .1), (.7, H), (.7, H + .42), (-.3, H + .42), (-.3, H + .2)], 0xe4e5e2); B.flat(p, H + .22, 0x8f9190)
    F = edge(b); hs = Y0 + 5 * .16; a0, a1, d = -.6, 9.6, 5  # kirish: qalin yassi soyabon, jigarrang oynali eshiklar
    B.box(F, a0, a1, 0, d, Y0, hs, 0xb9bab7); [B.box(F, a0 + 2.2, a1, d, d + (4 - k) * .36, Y0 + k * .16, Y0 + (k + 1) * .16, 0xb0b1ae) for k in range(4)]
    B.box(F, a0, a0 + 2.2, 0, d - .3, hs, 3.7, W); B.box(F, a1 - .5, a1, 0, .9, hs, 3.7, W); [B.box(F, x - .16, x + .16, d - .75, d - .4, hs, 3.7, W, back=True) for x in (5.4, a1 - .35)]
    B.box(F, a0 - .5, a1 + .4, 0, d + .3, 3.7, 4.75, 0xe4e5e2, bot=True); B.box(F, a0 - .62, a1 + .52, 0, d + .42, 4.75, 4.92, D, bot=True)
    B.box(F, a0 + 2.2, a1 - .5, .1, 1.5, hs, 3.7, 0x33261f); [B.box(F, x - .05, x + .05, 1.5, 1.58, hs, 3.7, 0x7a4a2c) for x in [a0 + 2.25 + q * 1.06 for q in range(8)]]; [B.box(F, a0 + 2.2, a1 - .5, 1.5, 1.57, q, q + .1, 0x7a4a2c) for q in (hs + .02, hs + 2.35, 3.6)]
    B.text(F, 'QUVASOY SHAHAR HOKIMLIGI', (a0 + a1) / 2, d + .3, 4.02, .42, 0x1d4f8c, 0, .06, a1 - a0 - .4); B.flag(F, 12.6, 5.5, 11)
    disk(B, F, F.l * .62, H - 1.35, .85, .52, .62, 0x2f8fc4, 0xd9ae3c); disk(B, F, F.l * .62, H - 1.35, .52, .6, .66, 0xf4f1e8, 0xd9ae3c)
def panjara(B, F, x0, w, y, h, G=0x9ea3a2, E=0x5e6366):  # beton panjara naqshi: olti burchak, uning ichida uchta tasma
    c, m = x0 + w / 2, y + h / 2; r = min(w * .34, h * .27); L = lambda *a: chiziq(B, F, *a, .17, .08, .3, G)
    B.box(F, x0, x0 + w, 0, .08, y, y + h, E)
    P = [(c + math.cos(t * math.pi / 3) * r * 1.12, m + math.sin(t * math.pi / 3) * r * 1.12) for t in range(6)]
    for t in range(6): L(*P[t], *P[(t + 1) % 6])
    for q in (-.36, 0, .36): L(c - r * .62, m + q * r, c + r * .62, m + q * r)
    for sx in (-1, 1):
        for sy in (-1, 1): L(c + sx * r * .56, m + sy * r * .97, c + sx * w * .3, y + h / 2 + sy * h * .5)
        L(c + sx * r * 1.12, m, c + sx * w * .5, m)
def madaniyat(B, b, i):  # suratdagi 12-son madaniyat markazi: ustki qavati oldinga chiqqan, beton panjarali
    p = b['p']; W, G, CR, BRK = 0xe6e5e1, 0x8f9596, 0xefe0b8, 0xb98a5e; y, y1, y2, H = .75, 4.5, 6.1, 10.2; base(B, p, 0xa9a7a1, y); fi = b['fi']; n4 = len(p)
    for k in range(n4):
        F = Fr(p[(fi + k) % n4], p[(fi + k + 1) % n4]); L = F.l; d = 2.6 if k == 0 else .0
        if k == 0:  # pastki qavat: chapda va o'ngda g'isht devor, o'rtada ko'k-oq vitraj
            g0, g1 = L * .24, L * .72
            for x0, x1 in ((0, g0), (g1, L)):
                B.quad(F(x0, 0, y), F(x1, 0, y), F(x1, 0, y1), F(x0, 0, y1), BRK); [B.box(F, x0, x1, 0, .012, y + q * .3, y + q * .3 + .03, 0x9c7048, 1) for q in range(1, 12)]
                m = max(1, round((x1 - x0) / 4.2)); [(B.box(F, x0 + (j + .5) * (x1 - x0) / m - .95, x0 + (j + .5) * (x1 - x0) / m + .95, 0, .06, 1.75, 3.65, 0xf2f2ee), B.window(F, x0 + (j + .5) * (x1 - x0) / m, .07, 1.85, 1.7, 1.7, 0)) for j in range(m)]
            m = round((g1 - g0) / 1.25); w = (g1 - g0) / m; B.quad(F(g0, -.1, y), F(g1, -.1, y), F(g1, -.1, y1), F(g0, -.1, y1), 0x2a3a4a)
            for j in range(m):
                x = g0 + j * w; dr = j % 9 in (3, 4); [B.box(F, x + (.0 if q == 0 else .02), x + .09, -.1, .06, y, y1, 0xf4f5f3) for q in (0,)]
                if j % 3 == 1 and not dr: B.box(F, x + .09, x + w, -.1, -.03, y, y1 - .75, 0x2257b8)
                elif not dr: B.box(F, x + .09, x + w, -.1, -.02, y, y + .8, 0xf4f5f3)
                else: B.box(F, x + .09, x + w, -.1, .0, y, y + .35, 0xf4f5f3); B.box(F, x + (w - .2 if j % 9 == 3 else .16), x + (w - .15 if j % 9 == 3 else .21), 0, .1, y + .9, y + 1.6, 0xc9ced3, 1, back=True)
            B.box(F, g0, g1, -.1, .06, y1 - .8, y1 - .68, 0xf4f5f3); B.box(F, g0, g1, -.1, .06, y1 - .1, y1, 0xf4f5f3)
            for j in range(9): x = 1 + j * (L - 2) / 8; B.box(F, x - .32, x + .32, d - .75, d - .15, Y0, y1, CR, back=True)
        else: B.wall(F, y, 1, dict(col=BRK, fh=y1 - y, w=1.5, h=1.8, sill=1.05, gap=5, st=0))
        B.box(F, 0, L, 0, d + .02, y1, y2, W, bot=True)
        m = max(1, round(L / 2.9)); w = L / m; B.quad(F(0, d, y2), F(L, d, y2), F(L, d, H), F(0, d, H), 0x5e6366)
        for j in range(m):
            f = F.sub(j * w, d, w)
            if k in (0, 1, 3) and (k == 0 or j % 2 == 0): panjara(B, f, .3, w - .6, y2 + .15, H - y2 - .3)
            else: B.window(f, w / 2, .02, y2 + .5, w - 1.1, H - y2 - 1, 3)
            B.box(f, -.14, .14, 0, .62, y2 - .7, H, G); B.box(f, .2, .3, 0, .42, y2 - .4, H, G, 1); B.box(f, -.3, -.2, 0, .42, y2 - .4, H, G, 1)
    f0 = [(q.x, q.z) for q in (Fr(p[fi], p[(fi + 1) % n4])(0, 2.6, 0), Fr(p[fi], p[(fi + 1) % n4])(Fr(p[fi], p[(fi + 1) % n4]).l, 2.6, 0))]; R = [p[(fi + k) % n4] for k in range(n4)]; R[0], R[1] = f0
    B.ring(R, [(0, H - .05), (.55, H + .1), (.55, H + .5), (.7, H + .62), (.7, H + .85), (-.3, H + .85), (-.3, H + .4)], 0xe3c9b0); B.flat(R, H + .42, 0x9b9a96)
    F = edge(b); L = F.l; g0, g1 = L * .24, L * .72; d = 4.2; n = 5  # keng zinapoya va granit gulzor
    B.box(F, g0 - 1, g1 + 1, 0, d, Y0, y, 0xd6d3cb); [B.box(F, g0 - 1, g1 + 1, d, d + (n - 1 - k) * .4, Y0 + k * (y - Y0) / n, Y0 + (k + 1) * (y - Y0) / n, 0xcfccc3) for k in range(n - 1)]
    for x0, x1 in ((.5, g0 - 1.6), (g1 + 1.6, L - .5)):
        B.box(F, x0, x1, 2.8, 4.6, Y0, 1.05, 0x8a5a4e); [B.box(F, x0 + q * 1.5, x0 + q * 1.5 + .03, 4.6, 4.612, Y0, 1.0, 0x6b4038, 1) for q in range(1, int((x1 - x0) / 1.5) + 1)]; B.box(F, x0 - .06, x1 + .06, 2.74, 4.66, 1.05, 1.14, 0x74483e); B.box(F, x0 + .3, x1 - .3, 3.05, 4.35, 1.14, 1.18, 0x5f8f42)
        for q in range(int((x1 - x0) / 2.4)): v = F(x0 + 1.4 + q * 2.4, 3.7, 0); B.lathe(v.x, v.z, [(.05, 1.15), (.5, 1.35), (.62, 1.75), (.3, 2.1), (.01, 2.2)], 0x3f7434, 8, 1)
    c = (g0 + g1) / 2; B.text(F, 'MADANIYAT MARKAZI', c, 2.64, y1 + .42, .78, 0x1d4f8c, 0, .1, g1 - g0 - 8); [B.box(F, c + s * 16 - 2, c + s * 16 + 2, 2.62, 2.7, y1 + .3, y1 + 1.35, 0x2f9ad0) for s in (-1, 1)]; [B.text(F, t, c + s * 16, 2.7, y1 + .62, .36, 0xffffff, 1, .02, 3.5) for s, t in ((-1, '12-SON'), (1, 'QUVASOY'))]
    f, R = rects(p); a0, a1, o0, o1 = R[0]; ca, co = (a0 + a1) / 2, (o0 + o1) / 2; T = 16.5  # sahna minorasi
    g = f.sub(ca - 15, co - 9, 30); B.box(g, 0, 30, 0, 18, H, T, 0xe3d8c4, back=True); B.box(g, -.4, 30.4, -.4, 18.4, T, T + .6, 0xe3c9b0, back=True, bot=True); [B.box(g, k * 3 - .15, k * 3 + .15, 18, 18.25, H + 1, T - .4, 0xefe6d6) for k in range(1, 10)]
    for k in (-1, 1): B.flag(F, L / 2 + k * (L / 2 - 3), 8, 10)
def dome(B, x, z, r, y, col, seg=32, rib=.05, dr=.5, dc=WHT, fin=1.0, w=0):  # barabanli gumbaz
    h = r * dr; B.lathe(x, z, [(r * 1.08, y), (r * 1.08, y + .25), (r * .97, y + .3), (r * .97, y + h - .3), (r * 1.06, y + h - .25), (r * 1.06, y + h)], dc, seg)
    if w:
        for k in range(w):
            a = (k + .5) / w * 2 * math.pi; c, s = math.cos(a), math.sin(a); F = Fr((x + c * r * .97 - s * .5, z + s * r * .97 + c * .5), (x + c * r * .97 + s * .5, z + s * r * .97 - c * .5)); n = F.n[0] * c + F.n[1] * s
            if n < 0: F = Fr((x + c * r * .97 + s * .5, z + s * r * .97 - c * .5), (x + c * r * .97 - s * .5, z + s * r * .97 + c * .5))
            B.box(F, .1, .9, -.1, .06, y + .5, y + h - .5, TQ); B.box(F, .22, .78, 0, .09, y + .6, y + h - .7, 0x24303a)
    pr = []
    for k in range(13): t = k / 12; a = t * math.pi / 2; pr.append((r * (1.02 * math.cos(a) ** .82 + .05 * math.sin(a * 2)), y + h + r * 1.12 * math.sin(a) ** .96 + (.12 * r * t ** 6)))
    pr[-1] = (.02, pr[-1][1]); B.lathe(x, z, pr, col, seg, rib=rib); t = pr[-1][1]; B.lathe(x, z, [(.09 * fin, t - .1), (.2 * fin, t + .25 * fin), (.05 * fin, t + .5 * fin), (.13 * fin, t + .75 * fin), (.03 * fin, t + 1 * fin), (.02, t + 1.7 * fin)], GLD, 8)
def minora(B, x, z, H, r=1.35):
    B.lathe(x, z, [(r * 1.35, Y0), (r * 1.35, 1), (r * 1.1, 1.2), (r, 1.4), (r * .97, H * .3), (r * 1.03, H * .3, TQ), (r * 1.03, H * .3 + .8, TQ), (r * .95, H * .3 + .8), (r * .88, H * .6), (r * .94, H * .6, 0x1257a6), (r * .94, H * .6 + .8, 0x1257a6), (r * .86, H * .6 + .8), (r * .8, H * .84), (r * 1.05, H * .87, TQ), (r * 1.45, H * .9), (r * 1.45, H * .9 + .9), (r * 1.38, H * .9 + .9), (r * 1.38, H * .9 + .1), (r * .7, H * .9 + .1)], 0xf4efe2, 18)
    for k in range(8): a = k * math.pi / 4; q = r * .85; B.lathe(x + math.cos(a) * q, z + math.sin(a) * q, [(.09, H * .9 + .1), (.09, H * .9 + 2.5)], 0xf4efe2, 6)
    B.lathe(x, z, [(r * 1.1, H * .9 + 2.5), (r * 1.1, H * .9 + 2.8), (r * .95, H * .9 + 2.8)], TQ, 18); dome(B, x, z, r * .9, H * .9 + 2.7, TQ, 16, .04, .15, fin=.7)
def masjid(B, b, i):
    p = b['p']; W = 0xf4efe2; H = 8; base(B, p, 0xb9b09c, .6); fi = b['fi']
    for k, F in enumerate(edges(p)):
        n = max(1, round(F.l / 4)); m = F.l / n
        for j in range(n): B.arch(F, j * m, (j + 1) * m, (j + .5) * m, min(2.3, m - 1.1), 3.9, 5.5, .6, H, 0, .28, W, TQ, None, 8); B.window(F, (j + .5) * m, -.26, .6, min(2.3, m - 1.1), 4.9, 2)
        pilasters(B, F, .6, H - .8, n, 0xfaf6ea, .5, .14); naqsh(B, F, 0, F.l, .16, H - .85, .75, 0xeaf3f2)
    cornice(B, p, H + .55, 0xfaf6ea, .45, .55); B.flat(p, H + .5, 0x9b9a96); parapet(B, p, H + .55, .55, W, TQ)
    f, R = rects(p); a0, a1, o0, o1 = R[0]; ca, co = (a0 + a1) / 2, (o0 + o1) / 2; q = f(ca, co, 0); dome(B, q.x, q.z, 7.2, H + .5, 0x45b9cf, 48, .02, .5, 0x4f74c4, 1.5, 12); [B.lathe(q.x, q.z, [(7.2 * .985, H + .5 + 3.6 * t), (7.2 * .99, H + .5 + 3.6 * t + .22)], k, 48) for t, k in ((.16, 0xe8eef6), (.3, 0x2f9fb8), (.78, 0xe8eef6))]
    for s in (-1, 1): q = f(ca + s * (a1 - a0) * .33, co, 0); dome(B, q.x, q.z, 3.4, H + .5, TQ, 32, .04, .5, W, 1, 8)
    F = edge(b); L = F.l; c = L / 2; hs = Y0 + .48; w = 13; d = 3.2; T = 13.2  # peshtoq
    G = F.sub(c - w / 2, d, w); B.arch(G, 0, w, w / 2, 6.4, 6.4, 10.6, hs, T, 0, 2.6, W, 0x1f8f9e, 0xeaf3f2, 14); [B.box(F, c + s * w / 2 - (.01 if s > 0 else 0), c + s * w / 2 + (0 if s > 0 else .01), 0, d, hs, T, W, back=True) for s in (-1, 1)]; B.box(F, c - w / 2, c + w / 2, 0, d - .01, T - .4, T, W, back=True)
    for a in (.35, w - 1.35): naqsh(B, G.sub(a, 0, 1), 0, 1, .07, 1.2, 1); [naqsh(B, G.sub(a, 0, 1), 0, 1, .07, 1.2 + k * 1.05, 1) for k in range(1, 11)]
    naqsh(B, G, .35, w - .35, .08, T - 1.35, 1.1, 0x1257a6); B.box(G, -.25, w + .25, -d, .25, T, T + .45, TQ, back=True, bot=True); B.box(F, c - w / 2, c + w / 2, 0, d + 1.2, Y0, hs, 0xcfc7b7)
    B.door(G, w / 2, -2.55, hs, 3, 3.6, 0x6b4a2a, 0x3a2716); B.window(G, w / 2, -2.56, hs + 3.8, 3, 2.6, 2)
    for s in (-1, 1): q = F(c + s * (w / 2 + 2.4), d - .6, 0); minora(B, q.x, q.z, 23)
    B.text(G, 'ISLOM JOME MASJIDI', w / 2, .2, T - 1.02, .5, 0xffe9a8, 0, .08, w - 2.4)
def cherkov(B, b, i): # Aziz Ioann Kronshtadtskiy ibodatxonasi
    p = b['p']; A = b['p']; L = max(range(len(p)), key=lambda k: math.dist(p[k], p[(k + 1) % len(p)])); E = Fr(p[L], p[(L + 1) % len(p)]); W = 0xf3f3ef; BL = 0x3f78a8
    if E.u[0] < 0: # uzun o'q sharqqa qarasin
        q = [(E.u[0] * v[0] + E.u[1] * v[1], E.n[0] * v[0] + E.n[1] * v[1]) for v in p]; E = Fr((p[L][0], p[L][1]), (p[(L + 1) % len(p)][0], p[(L + 1) % len(p)][1]))
    xs = [(v[0] - b['cx']) * E.u[0] + (v[1] - b['cz']) * E.u[1] for v in p]; zs = [(v[0] - b['cx']) * E.n[0] + (v[1] - b['cz']) * E.n[1] for v in p]; sg = 1 if E.u[0] > 0 else -1
    x0, x1 = min(xs), max(xs); ln = x1 - x0; hw = 3.9; mz = (min(zs) + max(zs)) / 2; O = lambda a, o: (b['cx'] + E.u[0] * a * sg + E.n[0] * (o + mz), b['cz'] + E.u[1] * a * sg + E.n[1] * (o + mz)); lo = min(x0 * sg, x1 * sg)
    def rect(a0, a1, o0, o1): q = [O(a0, o0), O(a1, o0), O(a1, o1), O(a0, o1)]; s = sum(q[k][0] * q[(k + 1) % 4][1] - q[(k + 1) % 4][0] * q[k][1] for k in range(4)); return q[::-1] if s > 0 else q
    nv = rect(lo + 4.6, lo + ln - 3, -hw, hw); base(B, nv, 0x8b8f94, .6); K = dict(col=W, fh=5.4, w=1.05, h=2.7, sill=1.3, gap=2.9, st=2, hood=BL, dep=.22)
    for F in edges(nv): B.wall(F, .6, 1, K); pilasters(B, F, .6, 6, max(1, round((F.l - .8) / 2.9)), 0xffffff, .3, .09)
    cornice(B, nv, 6.3, 0xffffff, .35, .5); f, R = rects(nv); r = R[0]; B.hip(f, *r, 6.3, .62, .4, 0x2f7a63, 0x1f5a48)
    c = O(lo + 4.6 + (ln - 7.6) * .55, 0); B.lathe(*c, [(1.9, 6.6), (1.9, 9.6), (2.1, 9.7), (2.1, 9.95)], W, 8, ph=math.pi / 8)
    lk = lambda x, z, r, y, col: (B.lathe(x, z, [(r * .62, y), (r * .85, y + r * .25), (r * 1.02, y + r * .7), (r * .98, y + r * 1.05), (r * .7, y + r * 1.5), (r * .3, y + r * 1.95), (r * .08, y + r * 2.4), (.03, y + r * 2.7)], col, 20), cross(x, z, y + r * 2.6, r))
    def cross(x, z, y, r):
        G = Fr((x - .5, z), (x + .5, z)); h = max(1.1, r * .9); B.box(G, .46, .54, -.04, .04, y, y + h, GLD, back=True); B.box(G, .5 - h * .28, .5 + h * .28, -.03, .03, y + h * .58, y + h * .66, GLD, back=True, bot=True); B.box(G, .5 - h * .14, .5 + h * .14, -.03, .03, y + h * .8, y + h * .86, GLD, back=True, bot=True)
    lk(*c, 1.9, 9.95, GLD)
    for da, do in ((-2.6, -2.4), (2.6, -2.4), (-2.6, 2.4), (2.6, 2.4)): q = O(lo + 4.6 + (ln - 7.6) * .55 + da, do); B.lathe(*q, [(.55, 6.8), (.55, 8.5), (.62, 8.6)], W, 8); lk(*q, .6, 8.6, GLD)
    q = O(lo + ln - 3, 0); B.lathe(*q, [(2.6, Y0), (2.6, 5), (2.8, 5.1), (2.8, 5.3), (1.6, 6.3), (.05, 6.9)], W, 14) # apsida
    tw = rect(lo + .6, lo + 4.8, -2.1, 2.1); base(B, tw, 0x8b8f94, .6); [B.wall(F, .6, 2, dict(col=W, fh=4.4, w=1, h=2.4, sill=1.1, gap=4, st=2, hood=BL)) for F in edges(tw)]; cornice(B, tw, 9.6, 0xffffff, .35, .5); B.flat(tw, 9.5, 0x2f7a63)
    c = O(lo + 2.7, 0); B.lathe(*c, [(1.75, 9.6), (1.75, 10.2), (1.6, 10.2)], W, 8, ph=math.pi / 8)
    for k in range(8): a = math.pi / 8 + k * math.pi / 4; B.lathe(c[0] + math.cos(a) * 1.55, c[1] + math.sin(a) * 1.55, [(.2, 10.2), (.2, 12.4)], W, 6)
    B.lathe(*c, [(.0, 11.2), (.3, 11.25), (.42, 10.9), (.5, 10.75)], 0xb08d3a, 10); B.lathe(*c, [(1.8, 12.4), (1.95, 12.8), (1.95, 13), (.5, 16.4)], 0x2f7a63, 8, ph=math.pi / 8); B.lathe(*c, [(.42, 16.2), (.42, 17)], W, 8); lk(*c, .62, 17, GLD)
    wq = rect(lo - 1.2, lo + .7, -1.6, 1.6); F = min(edges(wq), key=lambda F: (F(F.l / 2, 0, 0).x - O(lo - 1.2, 0)[0]) ** 2 + (F(F.l / 2, 0, 0).z - O(lo - 1.2, 0)[1]) ** 2)
    B.box(F, 0, F.l, -1.9, 0, Y0, .5, 0xb9b4a8); [B.box(F, a - .12, a + .12, -.3, -.06, .5, 3.3, W, back=True) for a in (.2, F.l - .2)]; f, R = rects(wq); B.hip(f, *R[0], 3.4, .8, .25, 0x2f7a63, 0x1f5a48); B.door(F.sub(F.l / 2 - 1, -1.88, 2), 1, 0, .5, 1.6, 2.5, 0x6b4a2a, 0x4a3018)
def vokzal(B, b, i):
    p = b['p']; W, A_ = 0xf2e6c8, 0xffffff; H = 6; base(B, p, 0x8d7f6a, .6); fi = b['fi']
    for k, F in enumerate(edges(p)):
        n = max(1, round(F.l / 3.3)); m = F.l / n; w = min(1.7, m - .9)
        for j in range(n): B.arch(F, j * m, (j + 1) * m, (j + .5) * m, w, 3.3, 4.15, .6, H, 0, .22, W, 0xffffff, None, 8, point=0); B.window(F, (j + .5) * m, -.2, .6, w, 3.55, 2)
        pilasters(B, F, .6, H - .5, n, A_, .36, .12, 0xe4d9bd)
    cornice(B, p, H + .4, A_, .45, .55); B.hips(p, H + .45, .4, .5, 0x8a3a2c, 0x5a261c); F = edge(b); L = F.l; c = L / 2
    B.box(F, c - 2.6, c + 2.6, 0, .5, .6, H + 2.4, W, back=True); B.box(F, c - 2.8, c + 2.8, -.1, .7, H + 2.4, H + 2.7, A_, bot=True, back=True); q = F(c, .5, 0)
    n = 16; [B.quad(F(c, .56, H + 1.35), F(c + math.cos(k / n * 6.2832) * .72, .56, H + 1.35 + math.sin(k / n * 6.2832) * .72), F(c + math.cos((k + 1) / n * 6.2832) * .72, .56, H + 1.35 + math.sin((k + 1) / n * 6.2832) * .72), F(c + math.cos((k + 2) / n * 6.2832) * .72, .56, H + 1.35 + math.sin((k + 2) / n * 6.2832) * .72), 0xfdfdf8) for k in range(0, n, 2)]
    B.box(F, c - .03, c + .03, .57, .6, H + 1.35, H + 1.9, 0x222222); B.box(F, c, c + .36, .57, .6, H + 1.32, H + 1.38, 0x222222); B.text(F, 'QUVASOY', c, .5, H - .15, .55, 0x7a1a14, 0, .1, 4.8); B.steps(F, c, .5, 5, 3); B.door(F, c, .52, .36, 2.6, 2.8, 0x6b4a2a)
    G = edges(p)[(fi + 2) % len(p)]; B.box(G, .5, G.l - .5, .2, 4, 3.6, 3.75, 0x35608a, bot=True); [B.box(G, a - .07, a + .07, 3.6, 3.74, Y0, 3.6, 0x35608a, back=True) for a in (.8, G.l / 2, G.l - .8)]
def poly(F, a0, a1, o0, o1): return [(q.x, q.z) for q in (F(a0, o1, 0), F(a1, o1, 0), F(a1, o0, 0), F(a0, o0, 0))]
def itacademy(B, b, i):  # suratdagi bino: och sariq tosh bloklar, jigarrang g'isht sokol, qora temir eshik va ayvoncha, tomda yozuv
    W, W2, BR, BK, RD = 0xecd6a0, 0xe0c78c, 0x4a2f25, 0x1c1d20, 0x9c4434; F = edge(b); L = F.l; D = math.dist(b['p'][(b['fi'] + 1) % 4], b['p'][(b['fi'] + 2) % 4]); H = 7.4; c = L * .44
    A = poly(F, c, L, -13, 0); 
    for k, G in enumerate(edges(A)):
        B.quad(G(0, 0, .9), G(G.l, 0, .9), G(G.l, 0, H), G(0, 0, H), W); n = round((H - .9) / .54)
        for j in range(1, n): y = .9 + j * (H - .9) / n; B.box(G, 0, G.l, 0, .012, y - .02, y + .02, W2, 1)
        for j in range(n):  # tosh bloklarning tik choklari va burchak toshlari
            y = .9 + j * (H - .9) / n; h = (H - .9) / n; m = max(2, round(G.l / 1.15)); s = G.l / m
            for q in range(m): x = (q + (.5 if j % 2 else .02)) * s; B.box(G, x, x + .03, 0, .01, y, y + h, W2, 1)
            for x in (0, G.l - (.85 if j % 2 else .55)): B.box(G, x, x + (.85 if j % 2 else .55), 0, .07, y + .03, y + h - .03, 0xf3e2b4)
    B.ring(A, [(.16, Y0), (.16, .84), (.04, .92)], BR); [B.ring(A, [(.165, y), (.172, y + .012), (.165, y + .024)], 0x7a5a48, 1) for y in (.08, .24, .40, .56, .72)]
    B.ring(A, [(0, H - .1), (.16, H), (.16, H + .22), (.3, H + .34), (.3, H + .5), (-.28, H + .5), (-.28, H + .1)], 0xe6d2a4); B.flat(A, H + .12, 0x85827c)
    for q in A: g = Fr((q[0] - .55, q[1]), (q[0] + .55, q[1])); B.box(g, 0, 1.1, -.55, .55, H + .3, H + 1.05, W, back=True); B.box(g, -.1, 1.2, -.65, .65, H + 1.05, H + 1.2, 0xe6d2a4, back=True, bot=True)
    e = c + 3.1; hs = Y0 + .54; [B.box(F, e - 1.5 - (2 - k) * .3, e + 1.5 + (2 - k) * .3, 0, 1.1 + (2 - k) * .36, Y0 + k * .18, Y0 + (k + 1) * .18, 0x77736c) for k in range(3)]
    B.box(F, e - .95, e + .95, 0, .1, hs, hs + 2.75, 0x2b2c30); B.box(F, e - .8, e + .8, .1, .13, hs + .05, hs + 2.55, BK)
    for x in (-.76, .04): B.box(F, e + x, e + x + .72, .13, .17, hs + .12, hs + 1.0, 0x2e3034); B.box(F, e + x, e + x + .72, .13, .16, hs + 1.15, hs + 2.4, 0x3b4148); [B.box(F, e + x + u, e + x + u + .03, .16, .19, hs + 1.15, hs + 2.4, BK, 1) for u in (.1, .24, .38, .52, .64)]; B.box(F, e + (.05 if x > 0 else -.12), e + (.12 if x > 0 else -.05), .17, .24, hs + 1.05, hs + 1.3, 0xc9a24a, 1)
    yt, yo = hs + 3.75, hs + 3.2; o = 1.75  # qiya temir ayvoncha va naqshli tirgaklar
    for u, v in ((0, 1),): B.quad(F(e - 1.7, o, yo), F(e + 1.7, o, yo), F(e + 1.7, .02, yt), F(e - 1.7, .02, yt), 0x33363b); B.quad(F(e + 1.7, o, yo - .03), F(e - 1.7, o, yo - .03), F(e - 1.7, .02, yt - .03), F(e + 1.7, .02, yt - .03), 0x24262a)
    for x in range(12): q = e - 1.7 + x * 3.4 / 11; B.quad(F(q - .02, o + .01, yo + .02), F(q + .02, o + .01, yo + .02), F(q + .02, .02, yt + .02), F(q - .02, .02, yt + .02), 0x4a4e55, 1)
    B.box(F, e - 1.72, e + 1.72, o - .03, o + .03, yo - .26, yo, BK)
    for x in range(17): q = e - 1.65 + x * 3.3 / 16; B.box(F, q - .06, q + .06, o + .03, o + .045, yo - .34, yo - .2, BK, 1)
    for s in (-1.6, 1.56):
        for t in range(9): r0, r1 = t / 9 * math.pi / 2, (t + 1) / 9 * math.pi / 2; P = lambda r, d: (o * (1 - math.cos(r)) * .95 + .05 , yo - 1.35 + 1.2 * math.sin(r) + d); (a0, y0), (a1, y1) = P(r0, 0), P(r1, 0); B.quad(F(e + s, a0, y0), F(e + s + .05, a0, y0), F(e + s + .05, a1, y1), F(e + s, a1, y1), BK, 1); B.quad(F(e + s + .05, a0, y0), F(e + s + .05, a0, y0 + .07), F(e + s + .05, a1, y1 + .07), F(e + s + .05, a1, y1), BK, 1); B.quad(F(e + s, a0, y0 + .07), F(e + s, a0, y0), F(e + s, a1, y1), F(e + s, a1, y1 + .07), BK, 1)
    # tomdagi yozuv: uch rangli belgi va kulrang harflar
    w = L - c; yy = H + 1.15; x0 = c + 1.3; [B.box(F, x, x + .06, -.5, -.42, H + .4, yy + 1.5, 0x5a6068, back=True) for x in (x0 + .5, x0 + 4, x0 + 8, x0 + w - 3.4)]; B.box(F, x0, x0 + w - 2.6, -.46, -.4, yy + .32, yy + .38, 0x5a6068, back=True)
    T = lambda pts, k: (B.quad(*[F(x0 + p[0], -.1, yy + p[1]) for p in pts], k), B.quad(*[F(x0 + p[0], -.32, yy + p[1]) for p in pts[::-1]], k))
    T([(0, .1), (.95, .1), (.72, .62), (.28, .62)], 0x1b9e4b); T([(.72, .62), (1.0, .1), (1.95, .1), (1.35, .62)], 0x1f6fd0); T([(.34, .72), (.95, .72), (1.3, 1.75), (.85, 1.55)], 0xd9302c); T([(1.0, .72), (1.55, .72), (1.3, 1.3), (1.18, 1.2)], 0xb3201e)
    B.text(F, 'IT·ACADEMY', x0 + 2.2 + (w - 4.9) / 2, -.35, yy + .6, 1.45, 0xdde3ec, 0, .25, w - 5); B.text(F, 'QUVASOY', x0 + 2.2 + (w - 4.9) / 2, -.35, yy + .02, .4, 0xdde3ec, 0, .15, 3)
    # orqadagi ikki qavatli o'quv binosi va qizil tom
    p2 = poly(F, 0, c, -D, -6); p3 = poly(F, c, L, -D, -13); y = .6; fh = 3.1
    for p in (p2, p3): base(B, p, BR, .7); [B.wall(G, y, 2, dict(col=W, fh=fh, w=1.6, h=1.75, sill=.85, gap=3.1, st=0, hood=0xf3e2b4, dep=.18)) for G in edges(p)]; cornice(B, p, y + 2 * fh + .3, 0xf3e2b4, .4, .5); B.hips(p, y + 2 * fh + .35, .45, .5, RD, 0x6b2f24)
    [B.ac(edges(p2)[0], x, 3.9) for x in (3.4, 9.2)]
    # yo'nalishlar yozilgan sariq devor
    G = F.sub(0, 0, c); m = 5; s = (c - .3) / m; B.box(G, 0, c, -.3, 0, Y0, 2.35, W, back=True); B.box(G, 0, c, -.36, .06, Y0, .55, BR, back=True); B.box(G, 0, c, -.4, .1, 2.35, 2.5, 0xf3e2b4, back=True, bot=True)
    for j, (t, k) in enumerate((('FRONT-END', '</>'), ('BACK-END', '{ }'), ('FULL-STACK', '1 0'), ('MOBILE', 'APP'), ('GRAFIK DIZAYN', 'Aa'))):
        x = .15 + (j + .5) * s; B.box(G, j * s, j * s + .34, 0, .1, .55, 2.35, 0xf3e2b4); B.box(G, x - .88, x + .92, 0, .05, .72, 2.2, 0x1b8f47); B.box(G, x - .79, x + .83, .05, .065, .81, 2.11, 0xf6f8f6); B.text(G, t, x + .02, .065, 1.86, .15, 0x17202a, 1, .01, 1.45); B.text(G, k, x + .02, .065, 1.08, .5, 0x1b8f47, 1, .015, 1.2)
    B.box(F, L - .3, L - .16, .07, .19, .2, H, 0x8a6a4a); [B.bench(F, c + x, 2.6) for x in (7.5, 11)]; B.solid.append([(q.x, q.z) for q in (G(0, 0, 0), G(c, 0, 0), G(c, -.4, 0), G(0, -.4, 0))])
# ---- do'konlar ----
NM = ['oziq', 'dorixona', 'somsa', 'non', 'choyxona', 'sartarosh', 'gosht', 'telefon', 'osh', 'kiyim', 'gul', 'qurilish', 'meva', 'avto', 'kans', 'market']
SG = [0x1f7a43, 0x0c8f6a, 0xc4401d, 0x8a4b1f, 0x1d4f8c, 0x5a2d6e, 0xa81e22, 0x1565c0, 0xb3151b, 0x2b2b2b, 0xc2407c, 0xd9a400, 0x4d8a1f, 0x2f3f52, 0xe0691a, 0x0a7fa8]
SW = [0xefe6d2, 0xe6d3b0, 0xd9e2e4, 0xf1ece0, 0xe3c7a4, 0xcfd8d2, 0xe9dcc4]
def shopq(B, F, a, o, y, w, h, k, r): # do'kon atlasidan yozuv yoki vitrina; r = piksel (x0, y0, x1, y1)
    q = F(a, o, y); B.shop.append((q.x, q.y, q.z, F.u[0], F.u[1], w, h, (k * 128 + r[0]) / 2048, 1 - r[3] / 2048, (k * 128 + r[2]) / 2048, 1 - r[1] / 2048))
SK = ['oziq', 'dori', 'osh', 'shirin', 'choy', 'salon', 'gosht', 'telefon', 'osh', 'kiyim', 'salon', 'xojalik', 'oziq', 'avto', 'kitob', 'market']  # 16 turdagi do'kon vitrinasi
def sbay(B, F, a, w, k, H, big=False, door=1): # bitta do'kon old tomoni
    fr = random.choice([0xe9e9e6, 0x3a3f45, 0x6b4a2a, 0x8a9299]); d = .22; dw = 1.05 if door else 0; l, r = a - w / 2 + .32, a + w / 2 - .32; t = 2.75; b = .5; W = B.sw
    B.box(F, a - w / 2, l, -d, 0, .3, t, W); B.box(F, r, a + w / 2, -d, 0, .3, t, W); x = l + dw + (.12 if door else 0)
    B.quad(F(x, 0, .3), F(r, 0, .3), F(r, 0, b), F(x, 0, b), W); B.quad(F(x, 0, b), F(r, 0, b), F(r, -d, b), F(x, -d, b), 0xcfc9bd)
    vitr(B, F, (x + r) / 2, -d, b, r - x, t - b, KAT[SK[k]][0][random.randrange(2)], random.random()); n = max(1, round((r - x) / 1.25))
    for j in range(n + 1): q = x + (r - x) * j / n; B.box(F, max(x, q - .035), min(r, q + .035), -d, -d + .07, b, t, fr)
    B.box(F, x, r, -d, -d + .07, t - .07, t, fr); B.box(F, x, r, -d, -d + .07, b, b + .07, fr); B.box(F, x, r, -d, -d + .05, t - .62, t - .57, fr, 1)
    if door:
        shopq(B, F, l + dw / 2, -d, .06, dw, t - .06, k, (87, 98, 119, 254)); [B.box(F, q, q + .09, -d, -d + .09, .04, t, fr) for q in (l, l + dw - .09)]; B.box(F, l, l + dw, -d, -d + .09, 2.2, 2.28, fr); B.box(F, l, l + dw, -d, -d + .08, .04, .3, fr); B.box(F, l + dw - .2, l + dw - .16, -d + .08, -d + .15, .95, 1.35, 0xd9dde0, 1, back=True)
        B.box(F, l + dw, l + dw + .12, -d, 0, .3, t, W); B.box(F, l - .15, l + dw + .15, -.2, .75, Y0, .04, 0xb9b4a8); B.box(F, l - .15, l + dw + .15, .75, 1.1, Y0, -.04, 0xaaa598)
    sh = min(.95, H - t - .25); sw = min(w - .3, sh * 5.2); y = t + .12; B.box(F, a - sw / 2 - .06, a + sw / 2 + .06, 0, .2, y - .06, y + sh + .06, mul(SG[k], .6), bot=True); rs(B, F, a, .206, y, sw, sh, (k % 4 * 512 + 1, 257 + k // 4 * 96, k % 4 * 512 + 511, 351 + k // 4 * 96))
    for q in (-.3, .3): B.box(F, a + q * sw - .02, a + q * sw + .02, .2, .62, y + sh + .1, y + sh + .13, 0x3a3f45, 1, bot=True, back=True); B.box(F, a + q * sw - .09, a + q * sw + .09, .52, .7, y + sh + .02, y + sh + .13, 0x3a3f45, 1, bot=True, back=True)
    g = random.random()
    if g < .5: # yo'l-yo'l soyabon
        c = SG[k]; N = max(4, round(w / .45)); y1, y2, o = t + .08, t - .32, 1.45
        for j in range(N):
            q, z = a - w / 2 + .15 + j * (w - .3) / N, a - w / 2 + .15 + (j + 1) * (w - .3) / N; cc = c if j % 2 == 0 else 0xf4f1ea
            B.quad(F(q, o, y2), F(z, o, y2), F(z, .02, y1), F(q, .02, y1), cc, 1); B.quad(F(z, o, y2), F(q, o, y2), F(q, .02, y1), F(z, .02, y1), mul(cc, .6), 1); B.quad(F(q, o, y2 - .2), F(z, o, y2 - .2), F(z, o, y2), F(q, o, y2), cc, 1); B.quad(F(z, o, y2 - .2), F(q, o, y2 - .2), F(q, o, y2), F(z, o, y2), mul(cc, .6), 1)
    u = random.random(); A = KAT[SK[k]][2]; oy = r - x
    if A and u < .45: afisha(B, F, r - .4, -d + .075, b + .35, .62, 1.0, A[random.randrange(len(A))])
    if k == 12 or k == 0 and u < .5: yashiklar(B, F, x + .1, min(r, x + 2.6), .12)  # meva-sabzavot, muzlatkich, suv
    elif k in (0, 15) or k == 2 and u < .5:
        muzlat(B, F, r - .3, .1, random.randrange(3))
        if u > .6 and oy > 1.9: muzlat(B, F, r - 1.12, .1, random.randrange(3))
        elif oy > 2: suvlar(B, F, r - 1.35, .1, 1.1, .6) if k == 0 else sandiq(B, F, r - 1.45, .1)
    elif k == 10: [gulchelak(B, F, r - .2 - j * .42, .35, c) for j, c in enumerate((0xd22040, 0xf7a0c0, 0xf2c02a, 0xffffff)) if oy > .5 + j * .42]
    elif k == 11: mollar(B, F, a + w / 2, (0, x), 'c', A, 1.4)
    elif k in (3, 7, 9, 14) and u > .7: taxta(B, F, r - .4, .8, A[0] if A else 1)
    if k in (2, 4, 8) and random.random() < .7 and w > 3.4: # stol-stul
        q = r - .9; m = F(q, 1.7, 0); B.lathe(m.x, m.z, [(.04, Y0), (.04, .62), (.46, .63), (.46, .67)], 0xe9e9e6, 10, 1); B.cap(m.x, m.z, .46, .67, 0xf2f0ea, 10, 1); [B.box(F, q + s * .72 - .2, q + s * .72 + .2, 1.5, 1.9, .3, .34, 0xc0392b, 1, back=True, bot=True) or B.box(F, q + s * .92 - .02, q + s * .92 + .02, 1.5, 1.9, .3, .78, 0xc0392b, 1, back=True) for s in (-1, 1)]
def shop(B, b, i, name=None, sc=None, only=None):
    p = b['p']; big = b['a'] > 430; H = 4.1; fl = 2 if big else 1; HT = H * fl if not big else 8; W = B.sw = SW[i % 7] if not big else random.choice([0xf1ece0, 0xe4e8ea, 0xefe6d2]); base(B, p, 0x8d877c, .3, .05); F0 = edge(b); fi = b['fi']
    for k, F in enumerate(edges(p)):
        if F.l < 1.5 or (k != fi and not (big and F.l > 12)):
            if F.l < 5: B.quad(F(0, 0, .3), F(F.l, 0, .3), F(F.l, 0, HT), F(0, 0, HT), W)
            else:
                B.wall(F, .3, fl, dict(col=W, fh=(HT - .3) / fl, w=1.2, h=1.1, sill=1.6, gap=5, st=0)); 
                if random.random() < .5: B.ac(F, min(F.l - .8, F.l * .7), 2.75)
            continue
        n = max(1, round(F.l / 4.2)); m = F.l / n; B.quad(F(0, 0, 2.75), F(F.l, 0, 2.75), F(F.l, 0, H if not big else 4.3), F(0, 0, H if not big else 4.3), W)
        if m > 1.7:
            kk = random.randrange(16)
            for j in range(n): sbay(B, F, (j + .5) * m, m, only if only is not None else (kk + j * (1 + (i % 5)) if n > 1 else kk) % 16, H, big)
        else: B.quad(F(0, 0, .3), F(F.l, 0, .3), F(F.l, 0, 2.75), F(0, 0, 2.75), W)
        if big:
            B.box(F, 0, F.l, 0, .3, 4.15, 4.45, 0xfaf7ee, bot=True); M = max(1, round((F.l - 1) / 1.7)); w = (F.l - 1) / M; B.quad(F(0, 0, 4.4), F(.5, 0, 4.4), F(.5, 0, HT), F(0, 0, HT), W); B.quad(F(F.l - .5, 0, 4.4), F(F.l, 0, 4.4), F(F.l, 0, HT), F(F.l - .5, 0, HT), W); B.quad(F(.5, 0, 7.1), F(F.l - .5, 0, 7.1), F(F.l - .5, 0, HT), F(.5, 0, HT), W)
            for j in range(M): B.window(F, .5 + (j + .5) * w, -.1, 4.45, w, 2.65, 3); B.box(F, .5 + j * w - .04, .5 + j * w + .04, -.1, .06, 4.45, 7.1, 0x5a636b)
            B.box(F, .5, F.l - .5, -.1, .06, 5.35, 5.42, 0x5a636b, 1)
    if name or big: 
        c = F0.l / 2; w = min(F0.l - .5, 13); hh = 1.5; B.box(F0, c - w / 2, c + w / 2, -.35, .12, HT, HT + hh, sc or 0x7a1a14, back=True); B.text(F0, name or 'SAVDO MARKAZI', c, .12, HT + .38, .75, 0xffffff, 0, .1, w - .8)
    if b.get('hl') and not big and i % 3 == 0:
        f, R = rects(p); r = R[0]; B.hip(f, *r, HT, .42, .4, [0x9b3f2e, 0x35608a, 0x8f918f, 0x3e6a50][i % 4], 0x5a4a40)
    else: B.flat(p, HT, 0x8f8b84); parapet(B, p, HT, .55, mul(W, .97), [0xb9b4a8, 0x9b3f2e, 0x35608a][i % 3])
def yakka(name, sc, k): return lambda B, b, i: shop(B, b, i, name, sc, k)
def idora(name, sc): 
    def f(B, b, i):
        p = b['p']; W = 0xf2efe6; base(B, p, 0x7d776c, .4); body(B, p, .4, 2, dict(col=W, fh=3.2, w=1.7, h=1.8, sill=.85, gap=3, st=0, hood=mul(sc, 1.2)), 0xffffff, mul(sc, 1.1)); cornice(B, p, 7.15, 0xffffff, .4, .5); B.hips(p, 7.2, .36, .45, 0x5f6f7d, 0x3f4a54); F = edge(b); portal(B, F, F.l / 2, min(5.4, F.l - 1), 2, 3, 0xffffff, sc, name, sc, 2, 3)
    return f
# ---- nomi va joyi ma'lum do'kon, o'quv markaz va kafelar ----
def savdo(name, W=0xf2ede2, sc=0x1d4f8c, fl=1, fh=3.6, ln2=None, sc2=None, mode=None, bg=None, tr=None, pl=0x8a857b, st=2, stw=None, stc=0xb9b4a8, can=None, hip=None, ov=.6, gl=1, ww=1.7, wh=1.9, hood=None, bay=2.6, big=0, fr=0x5a636b, ls=.9, ex=None, dc=0xf2f2ee, y0=None, pw=.34, ty=None, kat=None, qop=None, ban=None, joyi=3):
    def f(B, b, i):
        KT = KAT.get(kat); md = mode or ('banner' if kat and ban != -1 else 'tom')
        p = b['p']; F0 = edge(b); fi = b['fi']; y = Y0 + st * .16 + .04 if y0 is None else y0; H = y + fl * fh; tr_ = tr or mul(W, .86); base(B, p, pl, y + .12, .06); g0 = big or min(2.75, fh - .7)
        for k, F in enumerate(Fr(p[q], p[(q + 1) % len(p)]) for q in range(len(p))):
            if F.l < .3: continue
            K = dict(col=W, fh=fh, w=ww, h=wh, sill=.85, gap=3.1, st=0, hood=hood, dep=.18)
            if k != fi or F.l < 4: B.wall(F, y, fl, K) if F.l > 6 else B.quad(F(0, 0, y), F(F.l, 0, y), F(F.l, 0, H), F(0, 0, H), W); continue
            if fl > 1: B.wall(F, y + fh, fl - 1, K)
            if not gl: B.wall(F, y, 1, K); B.door(F, F.l / 2, .02, y, 2, 2.4, dc); continue
            n = max(1, round((F.l - .6) / bay)); n += (n + 1) % 2; m = (F.l - .6) / n; mid = n // 2; B.quad(F(0, 0, y + g0), F(F.l, 0, y + g0), F(F.l, 0, y + fh), F(0, 0, y + fh), W)
            for x0, x1 in ((0, .3), (F.l - .3, F.l)): B.quad(F(x0, 0, y), F(x1, 0, y), F(x1, 0, y + g0), F(x0, 0, y + g0), W)
            for j in range(n):
                x = .3 + (j + .5) * m; w = m - (.34 if j == mid else pw); B.box(F, x - m / 2, x - w / 2, -.16, .03, y, y + g0, W); B.box(F, x + w / 2, x + m / 2, -.16, .03, y, y + g0, W)
                if j == mid: B.box(F, x - w / 2, x + w / 2, -.2, -.16, y, y + g0, 0x24303a); B.door(F, x, -.12, y, min(w, 2.1), min(2.5, g0 - .1), dc); KT and vitr(B, F, x, -.086, y + .05, min(w, 2.1) - .08, min(2.5, g0 - .1) - .1, KT[0][0], .5); continue
                B.box(F, x - w / 2, x + w / 2, -.16, 0, y, y + .45, mul(W, .93))
                if KT: vitr(B, F, x, -.12, y + .45, w, g0 - .45, KT[0][j % len(KT[0])], random.random()); KT[2] and random.random() < .4 and afisha(B, F, x + random.choice([-1, 1]) * (w / 2 - .42), -.045, y + .6, .62, 1.0, random.choice(KT[2]))
                else: B.window(F, x, -.12, y + .45, w, g0 - .45, 3)
                for q in range(1 + max(1, round(w / 1.1))): t = x - w / 2 + (w - .07) * q / max(1, round(w / 1.1)); B.box(F, t, t + .07, -.12, -.05, y + .45, y + g0, fr)
                B.box(F, x - w / 2, x + w / 2, -.12, -.05, y + g0 - .62, y + g0 - .56, fr, 1)
        if qop is not None and gl:  # old devor qoplamasi: vitrina ustida va ustunlarda
            F = F0; qopla(B, F, 0, F.l, .008, y + g0, H, qop) if fl == 1 else qopla(B, F, 0, F.l, .008, y + g0, y + fh - .12, qop); [qopla(B, F, a, e, .036, y, y + g0, qop) for a, e in [(.3 + j * m - pw / 2 if j else 0, .3 + j * m + pw / 2 if j < n else F.l) for j in range(n + 1)]]
        if fl > 1: B.ring(p, [(0, y + fh - .12), (.09, y + fh - .06), (.09, y + fh + .06), (0, y + fh + .12)], tr_)
        F = F0; L = F.l; c = L / 2
        if hip: cornice(B, p, H + .25, tr_, .35, .4); B.hips(p, H + .3, .4, ov, hip, mul(hip, .6)); top = H + .3
        else: cornice(B, p, H + .3, tr_, .3, .4); B.flat(p, H + .22, 0x8f8b84); parapet(B, p, H + .3, .65, W); top = H + 1.02
        w = min(stw or L * .6, L - .6)
        for k in range(st): B.box(F, c - w / 2 - (st - 1 - k) * .12, c + w / 2 + (st - 1 - k) * .12, 0, 1.3 + (st - 1 - k) * .34, Y0 + k * .16, Y0 + (k + 1) * .16, mul(stc, 1 - .07 * (k % 2)))
        if KT and st: kafel(B, F, c, w, 1.3, Y0 + st * .16 + .004)
        if can: B.box(F, .1, L - .1, 0, 1.7, y + g0 + .06, y + g0 + .2, can, bot=True); B.box(F, .1, L - .1, 1.66, 1.74, y + g0 - .1, y + g0 + .24, mul(can, .85), bot=True, back=True)
        h = ls; bn = ban if ban is not None else KT[1] if KT else -1
        if md == 'tom': B.box(F, max(.4, c - L * .4), min(L - .4, c + L * .4), -.32, -.27, top + .3, top + .35, 0x6a7078, back=True); [B.box(F, x, x + .06, -.34, -.28, top - .2, top + .3 + h, 0x6a7078, back=True) for x in (c - L * .36, c, c + L * .36)]; B.text(F, name, c, -.26, top + .36, h, sc, 0, .18, L - 1.2)
        elif bn >= 0:  # rasmli banner
            hb = max(1.0, min(1.35, L * .13, H - y - g0 - .2 if fl == 1 else 9)); yb = y + g0 + (.26 if can else .12); yb = max(yb, H - hb - .12) if fl == 1 and not can else yb; e = min(L * .5 - .1, 7.5); B.box(F, c - e, c + e, 0, .16, yb - .05, yb + hb + .05, 0x3a3f45, bot=True); q = lenta(B, F, c - e, c + e, .165, yb, hb, bn); h2 = ln2 and hb * .2; nomi(B, F, name, c, .17, yb + hb * (.4 if h2 else .25), hb * (.44 if h2 else .52), sc if sc > 0xf00000 else 0xffffff, 2 * e - 2 * q - .1); h2 and nomi(B, F, ln2, c, .17, yb + hb * .14, h2, 0xffe24a, 2 * e - 2 * q - .3)
        elif md == 'band': yb = y + (fh - .62 if fl > 1 else fh - .75); B.box(F, .05, L - .05, 0, .24, yb, yb + h + .36, bg or mul(sc, .4), bot=True); B.text(F, name, c, .24, yb + .19, h, sc, 0, .08, L - 1)
        else: B.text(F, name, c, .06, y + ty if ty is not None else y + (fl - 1) * fh - .44 if fl > 1 else H - h - .5, h, sc, 0, .14, L - 1.2)
        if KT and KT[3]: mollar(B, F, L, (c - w / 2, c + w / 2), KT[3], KT[2], joyi)
        if ln2 and not (bn >= 0 and md != 'tom'): B.text(F, ln2, c, .06 if md != 'band' else .1, (H - .75 if md == 'tom' else H - h - 1.02 if fl == 1 else y + fh - 1.0 - .02 if md != 'band' else H - .72) , h * .5, sc2 or sc, 0, .1, L - 1.5)
        if ex: ex(B, b, F, L, y, H, top)
    return f
def poster(B, F, x, y, w, h, k, t=None, tc=0xffffff): B.box(F, x - w / 2, x + w / 2, .02, .09, y, y + h, k, 1, bot=True); t and B.text(F, t, x, .09, y + h * .42, min(.34, h * .3), tc, 1, .02, w - .2)
def sag_ex(B, b, F, L, y, H, top):
    c = L / 2; [B.box(F, 0, L, 0, .02, y + k * .75, y + k * .75 + .03, 0xc9cdd0, 1) for k in range(1, 8)]
    for s in (-1, 1): poster(B, F, c + s * 1.95, y + 1.5, 1.1, 3.4, 0x138f9c, 'SAG'); [B.lathe(*(lambda q: (q.x, q.z))(F(c + s * (2.1 + .32 * k), .55, 0)), [(.15, y), (.15, y + 2.6 - .2 * k), (.01, y + 2.62 - .2 * k)], [0xb9a58a, 0x8a3b34, 0x5f7a4a][k], 8, 1) for k in range(3)]
    d = lambda a, q, k: B.quad(F(a, -.1, q - .5), F(a + .5, -.1, q), F(a, -.1, q + .5), F(a - .5, -.1, q), k); x = c - min(L * .42, 7.5); d(x, top + .8, 0x1a5fae); d(x + .55, top + .8, 0x2f8fd8)
def sherxon_ex(B, b, F, L, y, H, top):
    c = L / 2; [poster(B, F, x, y + .5, 2.2, 1.9, k, t, tc) for x, k, t, tc in ((L * .12, 0x2f8fc4, 'KIYIM', 0xffffff), (L * .88, 0xe8c52e, 'SAVDO', 0xc4241d))]; B.text(F, 'OCHIQ', c, .12, y + 2.8, .3, 0x25e07a, 2, .04, 2)
    f, R = rects(b['p']); r = max(R, key=lambda q: (q[1] - q[0]) * (q[3] - q[2])); a0, a1, o0, o1 = r; w, h = min(9, a1 - a0 - 1), min(7, o1 - o0 - 1); g = f.sub((a0 + a1) / 2 - w / 2, (o0 + o1) / 2 - h / 2, w); B.box(g, 0, w, 0, h, H, H + 3.4, 0xb98f7c, back=True); B.hip(g, 0, w, 0, h, H + 3.4, .3, .3, 0x9a9d9f, 0x6b6e70, gab=True, wall=0xb98f7c); [B.window(g, w * q, h + .02, H + 1.6, .9, 1.1, 0) for q in (.3, .7)]
def skver_ex(B, b, F, L, y, H, top): # keng karniz, qizil romli katta oynalar va skver bog'i
    [B.box(F, x, x + .1, 1.62, 1.72, Y0, y + 2.75, 0x7a2a26, back=True) for x in (.4, L * .33, L * .67, L - .5)]; skver(B)
def akmal_ex(B, b, F, L, y, H, top):
    c = L / 2; N, R = 0x16224f, 0xc4241d; yb = y + 3.08
    B.text(F, 'AKMAL', 1.35, .25, yb + .58, .3, 0xffffff, 0, .05, 1.8); B.text(F, 'FARM', 1.35, .25, yb + .2, .3, 0xffffff, 0, .05, 1.8); m = 14
    for k in range(m): a, e = k / m * 6.2832, (k + 1) / m * 6.2832; x = L - 1.2; P = lambda t, r: F(x + math.cos(t) * r, .26, yb + .52 + math.sin(t) * r); B.quad(P(a, .32), P(a, .46), P(e, .46), P(e, .32), R)
    B.text(F, '24', L - 1.2, .25, yb + .4, .28, 0xffffff, 0, .04, .6)
    for x in (L * .3, L * .7): [B.box(F, x - .42, x + .42, .03, .1, y + .42 * k, y + .42 * (k + 1), R if k == 0 else (N if k % 2 else 0xffffff)) for k in range(7)]
def neom_ex(B, b, F, L, y, H, top):
    B.box(F, L / 2 - 2.6, L / 2 + 2.6, .04, .16, y + 3.35, y + 4.35, 0x1b4f9c, bot=True); B.text(F, 'PROSPECT ACADEMY', L / 2, .16, y + 3.7, .4, 0xffffff, 0, .04, 4.6)
    for s in (-1, 1):
        n = max(1, int((L / 2 - 2) / 2.6))
        for k in range(n): x = L / 2 + s * (2.2 + 1.3 + k * 2.6); B.box(F, x - 1.25, x + 1.25, 4.4, 4.5, .15, 1.9, 0x1c48a0, back=True); B.box(F, x - 1.32, x - 1.25, 4.38, 4.52, Y0, 2.2, 0x20242a, back=True); B.box(F, x - 1.3, x + 1.3, 4.42, 4.48, 2.05, 2.1, 0x20242a, 1, back=True); B.text(F, 'NEOM', x, 4.5, 1.25, .34, 0xffffff, 1, .02, 1.8); B.text(F, 'SCHOOL', x, 4.5, .7, .34, 0xffffff, 1, .02, 1.8)
def sohil(B, b, i):  # terrakota rangli choyxona: dumaloq oynali burchak
    savdo('SOHIL', 0xc0705a, 0xf4ead6, 1, 3.7, mode='devor', pl=0x6b5247, tr=0xf2ece0, gl=0, hip=0x8a5a4a, ls=.62, ty=2.82, fr=0xf2ece0)(B, b, i); F = edge(b); L = F.l; q = F(2.2, -.4, 0); r = 3.1; A0 = math.atan2(F.n[1], F.n[0]); seg = 28; n = 11
    B.lathe(q.x, q.z, [(r + .18, Y0), (r + .18, .95), (r, 1.02)], 0x5a4238, seg); B.lathe(q.x, q.z, [(r - .1, 1.0), (r - .1, 2.75)], 0x2f4a78, seg); B.lathe(q.x, q.z, [(r, 2.72), (r + .22, 2.8), (r + .22, 2.98), (r, 3.02), (r, 4.7), (r + .28, 4.85), (r + .28, 5.1), (r - .2, 5.12)], 0xc0705a, seg); B.lathe(q.x, q.z, [(r + .23, 2.78), (r + .24, 3.0)], 0xf6f1e6, seg); B.cap(q.x, q.z, r, 5.08, 0x8f8b84, seg)
    for k in range(n * 2): a = A0 + (k - n + .5) / n * 1.9; P = lambda t, R: (q.x + math.cos(t) * R, q.z + math.sin(t) * R); g = Fr(P(a + .025, r - .1), P(a - .025, r - .1)); g = g if (g.n[0] * math.cos(a) + g.n[1] * math.sin(a)) > 0 else Fr(P(a - .025, r - .1), P(a + .025, r - .1)); B.box(g, 0, g.l, 0, .12, 1.0, 2.75, 0xf6f1e6)
    P = lambda t, R: (q.x + math.cos(t) * R, q.z + math.sin(t) * R); G = Fr(P(A0 + .75, r + .02), P(A0 - .75, r + .02)); G = G if G.n[0] * F.n[0] + G.n[1] * F.n[1] > 0 else Fr(P(A0 - .75, r + .02), P(A0 + .75, r + .02)); B.text(G, 'Choyxona', G.l / 2, r * .28, 3.5, .7, 0xf4ead6, 0, .12, G.l - .4)
    for x in (L * .5, L * .72, L * .92): # ko'chadagi stollar
        m = F(x, 2.3, 0); B.lathe(m.x, m.z, [(.05, Y0), (.05, .62), (.55, .63), (.55, .68)], 0xe9e9e6, 10, 1); B.cap(m.x, m.z, .55, .68, 0xf4f2ec, 10, 1); [(B.box(F, x + s * .85 - .2, x + s * .85 + .2, 2.1, 2.5, .3, .35, 0x5a3422, 1, back=True, bot=True), B.box(F, x + s * 1.05 - .02, x + s * 1.05 + .02, 2.1, 2.5, .3, .85, 0x5a3422, 1, back=True)) for s in (-1, 1)]
def chiroq(B, x, z, h=3.6): B.lathe(x, z, [(.16, Y0), (.13, .35), (.05, .5), (.045, h)], 0x26302c, 8); B.lathe(x, z, [(.04, h - .02), (.2, h + .14), (.22, h + .34), (.02, h + .52)], 0xfff0c8, 8, 2); B.lathe(x, z, [(.24, h + .38), (.02, h + .6)], 0x26302c, 8, 1)
def gul(B, x, z, a, b_, n, y=.1):
    for k in range(n): t = k * 2.39996; r = math.sqrt((k + .5) / n); B.lathe(x + math.cos(t) * r * a, z + math.sin(t) * r * b_, [(.05, y), (.26, y + .17), (.16, y + .35), (.01, y + .41)], [0xd8322f, 0xf2c12e, 0xe56aa0, 0xf4f1ea, 0x8a4fc0][k % 5], 6, 1)
def supa(B, p, y, k): # yerga yotqizilgan yuza, chetida bordyur
    p = p if sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) > 0 else p[::-1]; q = max((1, -1), key=lambda s: s)
    try: B.ring(p, [(0, Y0), (0, y)], mul(k, .85))
    except Exception: pass
    B.flat(p, y, k)
def skver(B):  # markaziy skver: aylana yo'l ichidagi yo'lak, gulzor, o'rindiq, chiroq va yozuv
    X, Z = SKV; F = Fr((X - 8, Z), (X + 8, Z)); c = 8; el = lambda a, b, n=30: [(X + math.cos(t / n * 6.2832) * a, Z + math.sin(t / n * 6.2832) * b) for t in range(n)]
    R = [9.3, 9, 9.3, 9.5, 9.8, 10.5, 11.5, 12.8, 14.8, 17, 17.3, 17.5, 18.3, 18.5, 18.5, 18.5, 18.5, 18.5, 18.5, 18.3, 16, 14.8, 13.8, 13.3, 12.8, 12.8, 12.8, 13, 13.5, 14.5, 15.8, 16.8, 15.8, 15.3, 15, 15, 15, 15.5, 15, 14.5, 14.3, 14.5, 14.8, 12.8, 11.3, 10.5, 9.8, 9.3]
    out = lambda d: [(827.5 + math.cos(k / 48 * 6.28319) * (r - d), 128 + math.sin(k / 48 * 6.28319) * (r - d)) for k, r in enumerate(R)]
    supa(B, out(.9), .05, 0xe9e4d8); supa(B, out(1.15), .06, 0x6f9b4e); supa(B, out(3.9), .08, 0xc9b79d); supa(B, el(6.2, 9.4), .12, 0x5f8f42); supa(B, el(4.0, 5.2), .14, 0xcbbfa8); supa(B, el(3.0, 3.9), .42, 0xb0a695); supa(B, el(2.6, 3.5), .5, 0x6a4a34); gul(B, X, Z, 2.35, 3.2, 46, .45)
    B.solid += [el(3.0, 3.9, 10)] + [[(X - 3, z - .3), (X + 3, z - .3), (X + 3, z + .3), (X - 3, z + .3)] for z in (Z + 8.9, Z - 8.9)]
    for s in (-1, 1):
        for q in range(-2, 3): x, z = X + s * 5.2 * math.cos(q * .4), Z + 6.6 * q / 2.2; B.lathe(x, z, [(.03, .1), (.5, .3), (.62, .75), (.4, 1.15), (.01, 1.3)], 0x3f7434, 8, 1)
        gul(B, X + s * 2.4, Z + 7.2, .9, .8, 9); gul(B, X + s * 2.4, Z - 7.2, .9, .8, 9)
        for q in (-1, 1): chiroq(B, X + s * 6.4, Z + q * 6.8)
    for s in (-1, 1): G = Fr((X + s * 6.7, Z + s * 3), (X + s * 6.7, Z - s * 3)); G = G if G.n[0] * s < 0 else Fr((X + s * 6.7, Z - s * 3), (X + s * 6.7, Z + s * 3)); [B.bench(G, x, .1) for x in (.6, 5.4)]
    for z, u in ((Z + 8.9, 1), (Z - 8.9, -1)): G = Fr((X - u * 3, z), (X + u * 3, z)); G = G if G.n[1] * u > 0 else Fr((X + u * 3, z), (X - u * 3, z)); B.box(G, 0, 6, -.3, .3, .05, .5, 0xe4ddce, back=True); B.text(G, 'SKVER', 3, -.12, .5, 1.2, 0xc4241d, 0, .24, 5.6)
def oldi(fn, o0, o1, w, k1=0xc4b9a6, k2=0xdcd3c1, k3=0xa99d8a):  # katta bino oldidagi tosh maydoncha, gulzorlar va chiroqlar
    def f(B, b, i):
        fn(B, b, i); F = edge(b); c = F.l / 2; R = lambda a0, a1, p0, p1, y, k: supa(B, [(q.x, q.z) for q in (F(c + a0, p0, 0), F(c + a1, p0, 0), F(c + a1, p1, 0), F(c + a0, p1, 0))], y, k)
        R(-w, w, o0, o1, .03, k1); R(-3.2, 3.2, o0, o1, .045, k2); m = (o0 + o1) / 2; h = (o1 - o0) / 2 - 1.2
        for a in range(1, int(w * 2 / 3)): x = -w + a * 3; abs(x) > 3.2 and R(x - .04, x + .04, o0, o1, .036, k3)
        for s in (-1, 1):
            a0, a1 = sorted((s * 4.6, s * (w - 1.4))); R(a0, a1, m - h, m + h, .22, 0xd8d0c0); R(a0 + .22, a1 - .22, m - h + .22, m + h - .22, .24, 0x5f8f42); n = max(2, round((a1 - a0) / 1.5))
            for k in range(n):
                x = a0 + .7 + k * (a1 - a0 - 1.4) / (n - 1)
                for o in (m - h + .7, m + h - .7): q = F(c + x, o, 0); B.lathe(q.x, q.z, [(.03, .2), (.42, .36), (.5, .7), (.01, 1.0)], 0x3f7434, 8, 1)
            q = F(c + (a0 + a1) / 2, m, 0); gul(B, q.x, q.z, min(2.4, (a1 - a0) / 2 - 1), max(.5, min(2.4, h - 1.3)), 34, .22)
            for o in (o0 + 1.2, o1 - 1.2): q = F(c + s * 3.7, o, 0); chiroq(B, q.x, q.z)
    return f
def darvoza(B, b, i):  # shaharga kirish darvozasi: oq, uch ravoqli
    shop(B, b, i); (X, Z), (ux, uz) = DAR; F = Fr((X - ux * 21, Z - uz * 21), (X + ux * 21, Z + uz * 21)); W, T_, BR = 0xf4efe2, 0xe2d6bd, 0x6b4030; H = 9.6
    for x0, x1 in ((0, 3.2), (8.2, 12.2), (29.8, 33.8), (38.8, 42)):
        big = x1 - x0 > 3.5; h = H if big else 6.4; B.box(F, x0, x1, -1.3, 1.3, Y0, 1.5, BR, back=True); B.box(F, x0 + .12, x1 - .12, -1.18, 1.18, 1.5, h, W, back=True); B.solid.append([(q.x, q.z) for q in (F(x0, -1.3, 0), F(x1, -1.3, 0), F(x1, 1.3, 0), F(x0, 1.3, 0))])
        for s in (1, -1): G = F if s > 0 else Fr((F(42, 0, 0).x, F(42, 0, 0).z), F.A); a, e = (x0, x1) if s > 0 else (42 - x1, 42 - x0); B.box(G, a + .5, e - .5, 1.18, 1.26, 2.1, h - 1.2, T_); B.box(G, a - .1, e + .1, 1.1, 1.42, h - .75, h - .45, T_, bot=True)
    for G in (F, Fr((F(42, 0, 0).x, F(42, 0, 0).z), F.A)):
        B.arch(G, 12.08, 29.92, 21, 17.7, 5.2, 8.4, 5.2, H, 1.18, 2.36, W, T_, seg=16, point=0)
        for x in (5.7, 36.3): B.arch(G, x - 2.6, x + 2.6, x, 5.0, 3.6, 5.4, 3.6, 6.4, 1.0, 2.0, W, T_, seg=10, point=0)
        B.box(G, 7.9, 34.1, 0, 1.55, H, H + .4, T_, bot=True); B.box(G, 8.3, 33.7, 0, 1.25, H + .4, H + 2.1, W); B.box(G, 7.9, 34.1, 0, 1.6, H + 2.1, H + 2.45, T_, bot=True)
        [(B.box(G, x - .42, x + .42, 1.25, 1.27, H + .62, H + 1.3, 0xb8ab90), disk(B, G, x, H + 1.3, .42, 1.25, 1.27, 0xb8ab90)) for x in [9.6 + 1.2 * k for k in range(20)]]
        B.text(G, 'QUVASOY SHAHRI', 21, 1.05, H + 2.9, 1.9, 0x1f5fb0, 0, .3, 23)
        for x0, x1 in ((-.2, 8.3), (33.7, 42.2)): B.box(G, x0, x1, 0, 1.45, 6.4, 6.8, T_, bot=True); B.box(G, x0 + .2, x1 - .2, 0, 1.2, 6.8, 7.3, W)
def maysa(fn, o0, o1, w):  # old tomoni maysazor: yo'laklar, archalar va gulzor (hokimiyat surati)
    def f(B, b, i):
        fn(B, b, i); F = edge(b); c = F.l / 2; R = lambda a0, a1, p0, p1, y, k: supa(B, [(q.x, q.z) for q in (F(a0, p0, 0), F(a1, p0, 0), F(a1, p1, 0), F(a0, p1, 0))], y, k)
        R(c - w, c + w, o0, o1, .03, 0x7f9a58); R(-.5, 6.5, o0, o1, .05, 0xc9c6bf); m = (o0 + o1) / 2; R(c - w, c + w, m - .8, m + .8, .048, 0xc9c6bf); R(c - w, c + w, o0, o0 + 1.6, .046, 0xc9c6bf); R(c + 5, c + 6.6, o0, o1, .052, 0xc9c6bf)
        for a, o, h in ((9, 11, 9), (15, 21, 7.5), (30, 10.5, 8), (35, 20.5, 9.5), (20.5, 10.5, 3.2), (-1.4, 19, 5)): q = F(a, o, 0); archa(B, q.x, q.z, h)
        for a, o in ((12, 20.4), (12, 11.6), (30.5, 20.4)): q = F(a, o, 0); gul(B, q.x, q.z, 1.7, 1.7, 22, .02)
        for a, o in ((7.4, 9.5), (7.4, 22), (22, 14), (22, 18.8)): q = F(a, o, 0); chiroq(B, q.x, q.z)
        for a in (9.5, 27, 32): B.bench(F, a, 14.1)
    return f
def ichki(P, F, a, o=.5): q = F(a, o, 0); return inside(P, q.x, q.z)
def fronton(B, F, c, w, h, y, col, rc, dp=4, tr=0xf6f2e8, win=1):  # uchburchak peshtoq va uning tomi
    A, C, T = c - w / 2, c + w / 2, y + h; B.quad(F(A, .1, y - .05), F(C, .1, y - .05), F(c, .1, T), None, col)
    for s in (-1, 1):
        x = c + s * (w / 2 + .3); yy = y - .3 / (w / 2) * h; q = [F(x, .5, yy), F(c, .5, T + .06), F(c, -dp, T + .06), F(x, -dp, yy)]; q = q if s > 0 else q[::-1]
        if (q[1] - q[0]).cross(q[2] - q[0]).y < 0: q = q[::-1]
        B.quad(*q, rc); chiziq(B, F, *((x, yy, c, T) if s < 0 else (c, T, x, yy)), .24, .1, .52, tr)
    if win: B.window(F, c, .12, y + h * .12, min(1.1, w * .24), h * .4, 0)
def blok(B, p, P0=None, fl=2, fh=3.3, y=.45, W=0xf2e6c8, PL=0x8d857a, gw=None, rc=0x8d9195, sur=None, quoin=0, pil=None, pe=3, w=1.75, h=1.9, gap=3.1, sl=.36, ov=.6, bel=None, kar=0xf6f2e8, fas=None, short=0, chek=None):
    H = y + fl * fh; base(B, p, PL, y)
    for F in edges(p):
        if P0 and F.l > 1 and all(ichki(P0, F, F.l * t) for t in (.08, .5, .92)):
            if short: B.quad(F(0, 0, short), F(F.l, 0, short), F(F.l, 0, H), F(0, 0, H), W)
            continue
        n = max(0, round((F.l - .6) / gap)) if F.l >= 2.4 else 0; m = F.l / n if n else 0; ww = min(w, m - .5) if n else 0
        for f in range(fl):
            k = gw if gw and f == 0 else W; B.wall(F, y + f * fh, 1, dict(col=k, fh=fh, w=w, h=h, sill=.85, gap=gap, st=0, dep=.17), bays=n)
            if chek and n: [B.box(F, j * m + (.0 if j else .0), min(F.l, j * m + m / 2 - ww / 2 - .12), 0, .05, y + f * fh + .85, y + f * fh + .85 + h, chek) for j in range(n)]; [B.box(F, j * m + m / 2 + ww / 2 + .12, (j + 1) * m, 0, .05, y + f * fh + .85, y + f * fh + .85 + h, chek) for j in range(n)]
            if sur and n:
                for j in range(n):
                    c, b_ = (j + .5) * m, y + f * fh + .85
                    if quoin: [B.box(F, c + s * (ww / 2 + e / 2) - e / 2, c + s * (ww / 2 + e / 2) + e / 2, 0, .07, b_ + q * h / 5, b_ + (q + 1) * h / 5, sur) for s in (-1, 1) for q in range(5) for e in (.3 if q % 2 else .16,)]
                    else: [B.box(F, c + s * (ww / 2 + .08) - .08, c + s * (ww / 2 + .08) + .08, 0, .06, b_, b_ + h, sur) for s in (-1, 1)]
                    B.box(F, c - ww / 2 - .26, c + ww / 2 + .26, 0, .09, b_ + h, b_ + h + .2, sur, bot=True); B.box(F, c - ww / 2 - .2, c + ww / 2 + .2, 0, .1, b_ - .16, b_, sur)
        if bel: [B.box(F, 0, F.l, 0, .09, y + f * fh - .1, y + f * fh + .1, bel) for f in range(1, fl)]
        if pil and n:
            for j in range(0, n + 1):
                if j % pe == 0 or j == n: a = min(max(j * m, .35), F.l - .35); B.box(F, a - .35, a + .35, 0, .12, y, H - .1, pil)
    cornice(B, p, H + .35, kar, .4, .5); B.hips(p, H + .4, sl, ov, rc, fas or mul(rc, .65)); return H + .4
def qism(p, k=None):  # kontur bo'laklari; k - shu tomon joylashgan bo'lak birinchi
    f, R = rects(p); L = [poly(f, *r) for r in R]
    if k is not None: F = Fr(p[k], p[(k + 1) % len(p)]); q = F(F.l * .1, -1.5, 0); L.sort(key=lambda w: not inside(w, q.x, q.z))
    return L
def shifoxona(B, b, i):  # tibbiyot birlashmasi: ko'cha tomoni sariq ikki qavatli, orqasi uzun kulrang korpus
    b['fi'] = 7; p = b['p']; L = qism(p, 7); H = blok(B, L[0], p, 2, 3.4, .5, 0xe8b964, 0xb58a72, rc=0xc9a7a4, sur=0xf7f4ec, quoin=1, w=1.45, h=1.9, gap=3.5, kar=0xf7f4ec, fas=0xf0ece4)
    for q in L[1:]: blok(B, q, p, 3, 3.3, .5, 0xc9d2d8, 0x8a8f94, rc=0xd9d2c4, bel=0xf4f6f6, w=1.7, gap=3.6)
    F = edge(b); c = F.l / 2; portal(B, F, c, 11.5, 3.2, 3.35, 0xc99a78, 0xb98a6a, 'QUVASOY SHAHAR TIBBIYOT BIRLASHMASI', 0x1d4fb8, 6, 3, sq=True); [fronton(B, F, c + s, 3.2, 1.7, H - .1, 0x6f7880, 0xc9a7a4, 5) for s in (0,)]
    for s in (-1, 1): B.bench(F, c + s * 8.4, 2.4); q = F(c + s * 10.5, 4.6, 0); chiroq(B, q.x, q.z)
    supa(B, [(q.x, q.z) for q in (F(c - 14, 4.3, 0), F(c + 14, 4.3, 0), F(c + 14, 14, 0), F(c - 14, 14, 0))], .03, 0xd98f86); [supa(B, [(q.x, q.z) for q in (F(c + a - .3, 4.4, 0), F(c + a + .3, 4.4, 0), F(c + a + .3, 14, 0), F(c + a - .3, 14, 0))], .04, 0xc9ced3) for a in (-9, -3, 3, 9)]
    q = F(c, 0, 0); B.toza = [[q.x, q.z, *F.n, 15, 15, 0, 0]]
def poliklinika(B, b, i):  # uch qavatli binafsharang-kulrang bino, to'q kulrang oyna hoshiyalari
    p = b['p']; W, D = 0xb7bac8, 0x4c5466; H = blok(B, p, None, 3, 3.3, .7, W, 0x6b6f7a, rc=0x5d646c, sur=D, w=1.7, h=1.9, gap=3.3, kar=0xe4e6ea, ov=.8); F = max(edges(p), key=lambda F: F.l * (1.2 if F.n[1] > 0 or F.n[0] > 0 else 1)); c = F.l / 2; b['fi'] = min(range(len(p)), key=lambda k: math.dist(p[k], F.A))
    portal(B, F, c, 7.2, 3, 3.4, 0xf1f2f4, D, None, D, 4, 4, sq=True); B.box(F, c - 3.6, c + 3.6, 3, 3.1, 3.3, 4.75, 0xf4f5f7, back=True); B.text(F, 'QUVASOY SHAHAR', c, 3.1, 4.12, .4, 0x1d4fb8, 0, .05, 6.4); B.text(F, 'OILAVIY POLIKLINIKASI', c, 3.1, 3.5, .4, 0x1d4fb8, 0, .05, 6.6); B.box(F, c - 1.6, c + 1.6, 2.6, 5.4, -.1, -.02, 0xb5232c)
    for G in edges(p): [B.box(G, a - .3, a + .3, 0, .1, .7, H - .4, D) for a in (.3, G.l - .3) if G.l > 5]
def idum(B, b, i):  # 1-IDUM: g'arbiy blok sariq, uchta peshtoqli va qizil tomli; sharqiy blok uzun, to'rt qavatli, pasti qizil
    p = b['p']; f, R = rects(p); L = [poly(f, *r) for r in R]; A = lambda q: abs(sum(q[k][0] * q[(k + 1) % 4][1] - q[(k + 1) % 4][0] * q[k][1] for k in range(4))) / 2; L.sort(key=A, reverse=True); cx = lambda q: sum(v[0] for v in q) / 4
    big = L[:2] if A(L[1]) > 350 else L[:1]; big.sort(key=cx); O, RD, RF = 0xf0b178, 0xd96a5c, 0x8c3f3c
    for q in L:
        if q in big: continue
        h = blok(B, q, p, 1, 3.6, .5, RD, 0x9a4a42, rc=0xc9564c, sur=0xf7efe0, sl=.4); [fronton(B, G, G.l * t, 4.2, 2.4, h - .1, RD, 0xc9564c, 3) for G in edges(q) if G.n[1] > .6 and G.l > 6 and not ichki(p, G, G.l / 2) for t in ((.27, .73) if G.l > 11 else (.5,))]
    if len(big) > 1:
        q = big[0]; h = blok(B, q, p, 3, 3.4, .6, 0xf3deac, 0xb5564c, rc=RF, sur=0xfaf4e4, w=1.7, h=2, gap=3.1, pil=0xe9cd92, pe=3, kar=0xfaf4e4, short=4)
        for G in edges(q):
            if ichki(p, G, G.l / 2): continue
            for t in ((.2, .5, .8) if G.l > 30 else (.5,)): fronton(B, G, G.l * t, 6.2, 4.6, h - .1, 0xf3deac, RF, 6)
    q = big[-1]; blok(B, q, p, 4, 3.2, .5, O, 0xa8483f, gw=RD, rc=0xd9d2c4, w=1.8, h=1.8, gap=3, sur=0xf9e6cf, kar=0xf7ead6, short=4)
    F = edge(b); c = F.l / 2; portal(B, F, c, min(8, F.l - 1), 2.8, 3.3, 0xf9f0de, RF, '1-IDUM', 0x1d4f8c, 4, 3); B.flag(F, c + 6, 5, 9)
def panj(B, F, x0, x1, y0, ys, yr, o, k, st=.3, t=.035, part=1):  # temir panjara darvoza, usti yoysimon
    c, r = (x0 + x1) / 2, (x1 - x0) / 2; top = lambda x: ys + yr * math.sqrt(max(0, 1 - ((x - c) / r) ** 2)); n = max(2, round((x1 - x0) / st))
    for j in range(n + 1): x = x0 + (x1 - x0) * j / n; e = t * (2.2 if j in (0, n) or abs(x - c) < st / 2 else 1); B.box(F, x - e / 2, x + e / 2, o - .02, o + .03, y0, top(x), k, part, back=True)
    for j in range(12): a, e = x0 + (x1 - x0) * j / 12, x0 + (x1 - x0) * (j + 1) / 12; chiziq(B, F, a, top(a), e, top(e), .08, o - .03, o + .05, k); chiziq(B, F, e, top(e), a, top(a), .08, o + .03, o - .04, k)
    for y in (y0 + .1, (y0 + ys) / 2, ys): B.box(F, x0, x1, o - .03, o + .04, y, y + .06, k, part, back=True)
def maktab29(B, b, i):  # qizil g'isht ustunli och sariq maktab, oq temir darvoza va ko'k yozuv
    p = b['p']; blok(B, p, None, 2, 3.4, .55, 0xf1e6cd, 0xb8513f, rc=0xd6cfc0, pil=0xc35a45, pe=2, w=2.3, h=2.1, gap=3.3, bel=0xc35a45, kar=0xfaf6ea); F = edge(b); c = F.l / 2; portal(B, F, c, 6.4, 2.6, 3.3, 0xfaf6ea, 0xc35a45, '29-MAKTAB', 0x1f6fb0, 4, 3, sq=True)
    G = F.sub(c - 3.4, 11, 6.8); [B.box(G, x - .13, x + .13, -.13, .13, Y0, 4.1, 0xf4f6f6, back=True) for x in (0, 6.8)]; B.box(G, -.2, 7, -.08, .08, 3.6, 4.75, 0x2f86c4, back=True, bot=True); B.text(G, 'QUVASOY SHAHAR', 3.4, .08, 4.28, .3, 0xffffff, 0, .03, 6.2); B.text(G, '29-UMUMIY O‘RTA TA’LIM MAKTABI', 3.4, .08, 3.78, .34, 0xffffff, 0, .03, 6.6)
    for s in (0, 1): # ochiq turgan ikki tavaqa, uch rangli chiziqlar bilan
        q = G(6.8 * s, 0, 0); e = G(6.8 * s, 3.1, 0); g = Fr((q.x, q.z), (e.x, e.z)); panj(B, g, .05, 3.1, .1, 3.3, 0, 0, 0xf4f6f6, .24); [chiziq(B, g, .2, y - .5, 2.95, y, .09, .03 * z, .06 * z, k, 1) for y, k in ((2.9, 0x2350c8), (2.6, 0xd8322f), (2.3, 0x2f9a4b)) for z in (1,)]
def maktab90(B, b, i):  # och sariq devor, qizg'ish temir tom, tosh sokol; qora darvoza va qorovulxona
    p = b['p']; blok(B, p, None, 2, 3.4, .7, 0xf0dcab, 0xb3a68e, rc=0xb7675f, w=1.35, h=2, gap=3.2, sur=0xf9f0d6, bel=0xf9f0d6, kar=0xf9f0d6, fas=0x8a4a44); F = edge(b); c = F.l / 2; portal(B, F, c, 6, 2.4, 3.3, 0xf9f0d6, 0xb7675f, '90-MAKTAB', 0x1d4f8c, 4, 3)
def sportm(B, b, i):  # 1-son sport maktabi: o'rtasi baland, pog'onali peshtoq, to'q hoshiyali kirish, rangli panellar
    p = b['p']; W, G, D = 0xe9edef, 0xc4ccd2, 0x3d444c; f, R = rects(p); H = 4.6; base(B, p, 0x8f979d, .45); fi = b['fi']; n = len(p); CC = [0x2f7fc4, 0x35b0b8, 0xe8c52e, 0x4fae5a]
    for k in range(n):
        F = Fr(p[k], p[(k + 1) % n])
        if F.l < .05: continue
        if k != fi: B.wall(F, .45, 1, dict(col=W, fh=H - .45, w=1.7, h=1.9, sill=1, gap=3.6, st=0, hood=0x2f7fc4)) if F.l > 4 else B.quad(F(0, 0, .45), F(F.l, 0, .45), F(F.l, 0, H), F(0, 0, H), W)
        if k != fi and F.l > 9: m = round((F.l - .8) / 3.6); [B.quad(F(j * F.l / m - .55, .03, .5), F(j * F.l / m + .55, .03, .5), F(j * F.l / m + (.55 if j % 2 else -.2), .03, 3.3), None, CC[j % 4], 1) for j in range(1, m)]
    cornice(B, p, H + .4, 0xf6f8f8, .35, .4); B.flat(p, H + .35, 0xc9c5ba); parapet(B, p, H + .4, .5, W); F = Fr(p[fi], p[(fi + 1) % n]); L = F.l; c = L / 2; T = 9.2
    B.box(F, 0, L, -9, .0, .45, 7.4, W, back=True); B.box(F, 1.2, L - 1.2, -.7, .02, 7.4, 8.4, W, back=True); B.box(F, 2.6, L - 2.6, -.7, .04, 8.4, T, W, back=True)
    for a0, a1, y in ((0, 1.35, 7.4), (L - 1.35, L, 7.4), (1.05, 2.75, 8.4), (L - 2.75, L - 1.05, 8.4), (2.45, L - 2.45, T)): B.box(F, a0 - .1, a1 + .1, -.8, .2, y, y + .22, G, bot=True, back=True)
    [B.box(F, x - .35, x + .35, 0, .14, .45, 7.4, G) for x in (.5, L - .5)]; B.box(F, c - 3.4, c - 3, 0, .16, .45, 6.2, D); B.box(F, c + 3, c + 3.4, 0, .16, .45, 6.2, D); B.box(F, c - 3.4, c + 3.4, 0, .16, 6.2, 6.6, D, bot=True)
    [(B.box(F, c + s * 1.3 - .75, c + s * 1.3 + .75, 0, .07, 4.35, 5.85, 0x2f6fb8), B.window(F, c + s * 1.3, .08, 4.45, 1.3, 1.3, 0)) for s in (-1, 1)]; B.door(F, c, .03, .4, 2.6, 2.6, 0xf2f2ee); B.box(F, c - 2.4, c + 2.4, 0, 2.2, Y0, .4, 0xb0b4b6); B.box(F, c - 2.4, c + 2.4, 2.2, 2.6, Y0, .14, 0xa6abae)
    for j in range(10): a, e = j / 10 * math.pi, (j + 1) / 10 * math.pi; P = lambda t, o: F(c - math.cos(t) * 2.5, o, 3.3 + math.sin(t) * .75); B.quad(P(a, 2.3), P(e, 2.3), P(e, 0), P(a, 0), 0x2a2d31); B.quad(P(e, 2.3), P(a, 2.3), P(a, 0), P(e, 0), 0x3a3e44); B.quad(F(c - math.cos(a) * 2.5, 2.3, 3.2), F(c - math.cos(e) * 2.5, 2.3, 3.2), P(e, 2.3), P(a, 2.3), 0x3a3e44)
    [B.box(F, c + s * 2.35 - .05, c + s * 2.35 + .05, 2.15, 2.25, .4, 3.3, 0x2a2d31, back=True) for s in (-1, 1)]; B.text(F, '1-SON', c, .04, 8.05, .5, 0x1f3f7a, 0, .08, 4); B.text(F, 'SPORT MAKTABI', c, .04, 7.2, .72, 0x1f3f7a, 0, .08, L - 3.2)
def bozor(B, b, i):  # Dehqon bozori: och tosh devorli ikki qavatli rasta binosi, o'rtasida ravoqli katta darvoza
    p = b['p']; W, T_ = 0xe8dcc0, 0xf3ead4; H = 7.6; k = max(range(4), key=lambda k: Fr(p[k], p[(k + 1) % 4]).n[1] * (Fr(p[k], p[(k + 1) % 4]).l > 60)); S = Fr(p[k], p[(k + 1) % 4]); L, D = S.l, math.dist(p[(k + 1) % 4], p[(k + 2) % 4]); g = (-853 - S.A[0]) * S.u[0] + (-543 - S.A[1]) * S.u[1]; B.sw = W; gw = 4.2
    for x0, x1, rc in ((0, g - gw, 0xc96a66), (g + gw, 86, 0xc96a66), (86, L, 0xb3aa9b)):
        q = poly(S, x0, x1, -D, 0); base(B, q, 0x9a8f7c, .3, .05); E = edges(q)
        for F in E:
            if F.l < 20: B.quad(F(0, 0, .3), F(F.l, 0, .3), F(F.l, 0, H), F(0, 0, H), W); [B.box(F, 0, F.l, 0, .012, y, y + .03, 0xd2c4a4, 1) for y in (1.2, 2.1, 3, 5, 5.9, 6.8)]; continue
            n = round(F.l / 4.3); m = F.l / n; so = F.n[1] > 0
            if so: B.quad(F(0, 0, 2.75), F(F.l, 0, 2.75), F(F.l, 0, 4.1), F(0, 0, 4.1), W); [sbay(B, F, (j + .5) * m, m, (j * 7 + 3) % 16, 4.1) for j in range(n)]
            else: B.wall(F, .3, 1, dict(col=W, fh=3.8, w=1.8, h=1.7, sill=1.1, gap=4.3, st=0), bays=n)
            B.box(F, 0, F.l, 0, .22, 4.1, 4.4, T_, bot=True)
            for j in range(n): # ikkinchi qavat: ravoqli oynalar, orasida rangli e'lonlar
                a = (j + .5) * m; ad = so and j % 3 == 2; B.arch(F, j * m, (j + 1) * m, a, 2.2, 5.75, 6.85, 4.4, H, 0, .2, W, T_, 0x2b3036, 8, point=0)
                B.window(F, a, -.17, 4.75, 2.0, 1.25, 0); B.box(F, a - 1.1, a + 1.1, -.2, .06, 4.4, 4.72, T_)
                if ad: x = j * m; B.box(F, x - .82, x + .82, .02, .09, 4.75, 7.3, 0x3a4046, bot=True); afisha(B, F, x, .095, 4.78, 1.58, 2.48, (j // 3 * 2 + 1) % 9)
                elif so and j % 3 == 0 and 0 < j < n - 1: lenta(B, F, j * m + .2, (j + 1) * m - .2, .03, 6.9, .62, [5, 9, 4, 1, 6, 10][j // 3 % 6])
                else: B.box(F, j * m - .16 if j else 0, j * m + .16, 0, .1, 4.4, H, T_)
        cornice(B, q, H + .45, T_, .4, .5); B.hips(q, H + .5, .3, .5, rc, mul(rc, .7))
    N = Fr((S(L, -D, 0).x, S(L, -D, 0).z), (S(0, -D, 0).x, S(0, -D, 0).z))
    for F, c in ((S, g), (N, L - g)):  # darvoza peshtog'i
        B.arch(F, c - gw - .9, c + gw + .9, c, 6.9, 4.9, 8.2, Y0, 9.1, .5, 1.1, W, T_, seg=16, point=0); [B.box(F, c + s * (gw + .45) - .45, c + s * (gw + .45) + .45, -.6, .72, Y0, 9.1, T_) for s in (-1, 1)]
        for j in range(12): a, e = j / 12 * math.pi, (j + 1) / 12 * math.pi; chiziq(B, F, c + math.cos(a) * 5.0, 8.9 + math.sin(a) * 1.7, c + math.cos(e) * 5.0, 8.9 + math.sin(e) * 1.7, .3, -.6, .62, T_); B.quad(F(c, .5, 8.9), F(c + math.cos(a) * 5, .5, 8.9 + math.sin(a) * 1.7), F(c + math.cos(e) * 5, .5, 8.9 + math.sin(e) * 1.7), None, W)
        panj(B, F, c - 3.4, c + 3.4, Y0 + .1, 4.9, 3.2, .1, 0x26292d, .34); B.text(F, 'DEHQON BOZORI', c, .52, 8.75, .85, 0x1d6b3a, 0, .12, 7.4)
    q = S(g, 0, 0); B.toza = [[q.x, q.z, *S.n, 6, 34, 0, 0]]
    for j in range(8):  # darvoza ustidagi yoysimon qora ayvon
        a, e = j / 8 * math.pi, (j + 1) / 8 * math.pi; P = lambda t, o: S(g - math.cos(t) * 4.1, o, 7.2 + math.sin(t) * 1.9); q = [P(a, -.7), P(e, -.7), P(e, -D + .7), P(a, -D + .7)]; B.quad(*q, 0x34383c); B.quad(*q[::-1], 0x34383c)
    [rasta(B, S, g + x0, g + x1, 4.2, q, q == 0, [0x3a4046, 0x2a5f9a, 0x8a2a24, 0x3a4046][q]) for q, (x0, x1) in enumerate(((7, 20), (-20, -7), (22, 32), (-32, -22)))]; B.toza += [[*(lambda c: (c.x, c.z))(S(g + d, 0, 0)), *S.n, 14, 8, 14, 8] for d in (-20, 20)]
def bosh(B, b, i): B.toza = []  # bino o'rnini boshqa yasalgan narsa egallaydi (stadion tribunasi)
WE = (Fr((-594.6, -679.9), (-584.4, -787.1)), Fr((-516.3, -782.1), (-524.4, -672.5)))  # Sementchi maydonining g'arbiy va sharqiy chizig'i
def qator(B, F, x0, x1, o, n, ks, y=.55, dy=.42, dd=.78):  # tribuna: pog'ona va o'rindiqlar
    for r in range(n):
        q = o - r * dd; h = y + r * dy; B.box(F, x0, x1, q - dd, q, Y0 if r == 0 else h - dy, h, 0xb7b3a8)
        m = round((x1 - x0) / 2.5)
        for j in range(m): a, e = x0 + j * (x1 - x0) / m + .12, x0 + (j + 1) * (x1 - x0) / m - .12; k = ks(r, j); B.box(F, a, e, q - .62, q - .22, h + .3, h + .37, k, bot=True); B.box(F, a, e, q - .68, q - .62, h + .34, h + .72, k, back=True)
    return y + n * dy, o - n * dd
def stadion(B, b, i):  # "Sementchi" o'yingohi: g'arbda ayvonli tribuna, sharqda uzun ochiq tribuna, projektorlar
    A, E = WE; Y, U, G, BG, BR = 0xe3b23a, 0x3f9bd0, 0x35a36a, 0xddc9a4, 0x9a8468
    top, o = qator(B, E, -2, 108, -3.2, 5, lambda r, j: U if r < 2 or (j % 7 == 5 and r < 4) else Y); B.box(E, -2.4, 108.4, o - .4, o, Y0, top + 1.9, BG, back=True); B.box(E, -2.5, 108.5, o - .5, o + .1, top + 1.9, top + 2.1, BR, back=True, bot=True)
    for j in range(23): x = -2 + j * 5; B.box(E, x - .22, x + .22, o, o + .12, top, top + 1.9, 0xcbb58e)
    B.solid.append(poly(E, -2, 108, o - .4, -3.1)); T = lambda F, x0, x1, q: ([B.box(F, x, x + .06, q, q + .06, Y0, 1.2, 0x2f8f7a, back=True) for x in [x0 + j * 2.5 for j in range(int((x1 - x0) / 2.5) + 1)]], [B.box(F, x0, x1, q, q + .05, h, h + .05, 0x2f8f7a, back=True, bot=True) for h in (.7, 1.15)])
    T(E, -2, 108, -2.7); AD = ('SEMENTCHI', 'QUVASOY', 'O‘ZBEKISTON PFL', 'BIRINCHI LIGA', 'FARG‘ONA')
    for F, x0, x1 in ((E, 6, 100), (A, 24, 91)):
        n = int((x1 - x0) / 8)
        for j in range(n): x = x0 + j * 8; B.box(F, x + .1, x + 7.9, -2.35, -2.27, 0, .95, [0x1b4f9c, 0x16707a, 0x2338a8][j % 3], back=True); B.text(F, AD[j % 5], x + 4, -2.27, .28, .42, 0xffffff, 1, .02, 7.2)
    a0, a1, m0, m1 = 24, 92, 53, 63  # g'arbiy tribuna, o'rtasida sharhlovchilar xonasi
    for x0, x1 in ((a0, m0), (m1, a1)):
        t, o = qator(B, A, x0, x1, -4, 7, lambda r, j: (G if j % 3 == 1 else U) if r < 3 else Y); B.box(A, x0, x1, o - .35, o, Y0, 6.6, BG, back=True); n = round((x1 - x0) / 5)
        for j in range(n + 1): x = min(max(x0 + j * (x1 - x0) / n, x0 + .1), x1 - .1); B.box(A, x - .09, x + .09, -4.35, -4.17, .5, 6.7, 0x2f8f7a, back=True); chiziq(B, A, x - .01, 5.9, x + .01, 6.7, .16, -5.4, -4.2, 0x2f8f7a)
        c0, c1 = x0 - (.4 if x0 == a0 else 0), x1 + (.4 if x1 == a1 else 0); B.quad(A(c0, -2.6, 7.0), A(c1, -2.6, 7.0), A(c1, o - .8, 6.7), A(c0, o - .8, 6.7), 0xb9a68c); B.quad(A(c1, -2.6, 6.75), A(c0, -2.6, 6.75), A(c0, o - .8, 6.6), A(c1, o - .8, 6.6), 0xcbb99a); B.box(A, c0, c1, -2.7, -2.5, 6.6, 7.45, 0xc9b48c, bot=True, back=True); B.box(A, c0, c1, -2.72, -2.46, 7.45, 7.55, 0x3f9bb8, back=True); B.box(A, c0, c1, o - .9, o - .7, 6.4, 6.9, 0xc9b48c, bot=True, back=True)
        W_ = Fr((A(x1, o - .35, 0).x, A(x1, o - .35, 0).z), (A(x0, o - .35, 0).x, A(x0, o - .35, 0).z)); [B.box(W_, 1 + j * 4.6, 1.5 + j * 4.6, 0, .14, Y0, 6.6, 0xcbb58e) for j in range(int((x1 - x0) / 4.6))]; [B.window(W_, 3.5 + j * 4.6, .03, 2.6, 1.5, 1.2, 0) for j in range(int((x1 - x0 - 3) / 4.6) + 1)]
    q = poly(A, m0, m1, -12.6, -3.6); base(B, q, 0x3a3d42, .4); [B.wall(F, .4, 2, dict(col=0xf3e6c8, fh=3.6, w=1.7, h=1.7, sill=1, gap=3.2, st=0)) for F in edges(q) if F.n[0] < .9]; F = A.sub(m0, -3.6, m1 - m0); L = F.l
    B.quad(F(0, 0, .4), F(L, 0, .4), F(L, 0, 7.6), F(0, 0, 7.6), 0xf3e6c8); [(B.box(F, x - 1.45, x + 1.45, 0, .08, 4.2, 6.6, 0xe9edf0), [B.box(F, x - 1.4, x + 1.4, .08, .1, 4.3 + k * .28, 4.32 + k * .28, 0xb9c0c6, 1) for k in range(8)], disk(B, F, x, 5.5, .62, .1, .14, [0x3f9bb8, 0x35a36a, 0x2f6fb8][j], part=1)) for j, x in enumerate((1.8, 5, 8.2))]
    B.box(F, -.3, L + .3, -.2, .3, 7.6, 8.9, 0x3a4048, bot=True); [B.box(F, -.3 + k * .5, -.27 + k * .5, .3, .32, 7.6, 8.9, 0x2a2f36, 1) for k in range(1, 21)]; B.text(F, 'SEMENTCHI', L / 2, .3, 7.95, .66, 0xffffff, 0, .06, 8); B.door(F, L / 2, .02, .4, 2.4, 2.5); B.box(F, L / 2 - 2.2, L / 2 + 2.2, 0, 1.2, 3.25, 3.4, 0x3a4048, bot=True); B.flat(q, 8.6, 0x8f8b84); B.box(F, -.3, L + .3, -9.3, -9.1, 7.6, 8.9, 0x3a4048, back=True); [B.box(F, x, x + .2, -9.2, 0, 7.6, 8.9, 0x3a4048, back=True) for x in (-.3, L + .1)]
    B.solid.append(poly(A, a0, a1, -13, -3.4))
    for F, x, o in ((A, 14, -4), (A, 101, -4), (E, -5, -6), (E, 111, -6)):  # projektor ustunlari
        q = F(x, o, 0); B.lathe(q.x, q.z, [(.42, Y0), (.34, 8), (.22, 22)], 0xc9cdd0, 8); g = F.sub(x - 1.6, o, 3.2); B.box(g, 0, 3.2, -.1, .1, 22, 25.2, 0x8f969b, back=True, bot=True); [B.box(g, .2 + a * .75, .72 + a * .75, .1, .3, 22.2 + c * .75, 22.75 + c * .75, 0xfff3cf, 2) for a in range(4) for c in range(4)]; B.solid.append(poly(F, x - .4, x + .4, o - .4, o + .4))
    for P in ((A, E, 0), (E, A, 0)):  # darvozalar (to'plar uchun)
        M = Fr((P[0](P[0].l, 0, 0).x, P[0](P[0].l, 0, 0).z), (P[1](0, 0, 0).x, P[1](0, 0, 0).z)); c = M.l / 2; [B.box(M, c + s * 3.66 - .06, c + s * 3.66 + .06, 2.08, 2.2, Y0, 2.5, 0xffffff, back=True) for s in (-1, 1)]; B.box(M, c - 3.72, c + 3.72, 2.08, 2.2, 2.44, 2.56, 0xffffff, back=True, bot=True)
        ln = lambda a, e, o0, o1: supa(B, poly(M, a, e, o0, o1), .035, 0xf4f6f0); ln(2, M.l - 2, 2.14, 2.26); ln(c - 20, c + 20, 18.48, 18.6); [ln(c + s * 20 - .06, c + s * 20 + .06, 2.2, 18.6) for s in (-1, 1)]; ln(2, 2.12, 2.2, 53.6); ln(M.l - 2.12, M.l - 2, 2.2, 53.6)
    c = (A(53.8, 0, 0) + E(55, 0, 0)) / 2; u = Fr((A(53.8, -2, 0).x + 4, A(53.8, 0, 0).z), (E(55, 0, 0).x - 2, E(55, 0, 0).z)); supa(B, poly(u, 0, u.l, -.06, .06), .036, 0xf4f6f0)
    for k in range(32): a, e = k / 32 * 6.28319, (k + 1) / 32 * 6.28319; B.quad(*(V((c.x + math.cos(t) * r, .037, c.z + math.sin(t) * r)) for t, r in ((e, 9.1), (e, 9.24), (a, 9.24), (a, 9.1))), 0xf4f6f0)
    s = Fr((c.x + 4, c.z + 57.5), (c.x - 4, c.z + 57.5)); [B.box(s, x, x + .2, -.1, .1, Y0, 6.6, 0x7a8086, back=True) for x in (1, 6.8)]; B.box(s, 0, 8, -.2, .2, 3.4, 7.4, 0x20242a, back=True, bot=True); B.text(s, 'SEMENTCHI 0 : 0 MEHMON', 4, .2, 5, .7, 0xffd34a, 2, .03, 7.4)
    B.toza = [[*(lambda q: (q.x, q.z))(E(53, 1, 0)), -E.n[0], -E.n[1], 58, 12, 0, 0], [*(lambda q: (q.x, q.z))(A(56, 1, 0)), -A.n[0], -A.n[1], 40, 16, 0, 0], [*(lambda q: (q.x, q.z))(E(53, 0, 0)), *E.n, 60, 82, 0, 0]]
def yozuv_yoy(B, F, t, cx, cy, r, h, col, o, span):  # yoy bo'ylab harflar
    n = len(t)
    for k, ch in enumerate(t): a = span * ((k + .5) / n - .5); B.text(lambda x, z, y: F(cx + math.cos(a) * x + math.sin(a) * y, z, cy - math.sin(a) * x + math.cos(a) * y), ch, 0, o, r, h, col, 0, .1)
def ustun(B, F, a, H, k=0xf2efe8): q = F(a, 0, 0); B.box(F, a - .42, a + .42, -.42, .42, Y0, .5, 0x8a6a58, back=True); B.box(F, a - .34, a + .34, -.34, .34, .5, 1.15, k, back=True); B.lathe(q.x, q.z, [(.3, 1.15), (.24, 1.35), (.21, H - .5), (.24, H - .45), (.34, H - .15), (.36, H)], k, 12, rib=.06); B.solid.append(poly(F, a - .4, a + .4, -.4, .4))
def bogdarvoza(B, b, i):  # Yoshlar bog'i darvozasi: to'rt oq ustun, o'rtada yozuvli ravoq
    X, Z = b['cx'], b['cz']; u = (.55, .835); F = Fr((X - u[0] * 7.4, Z - u[1] * 7.4), (X + u[0] * 7.4, Z + u[1] * 7.4)); c = F.l / 2; W, BR, H = 0xf4ecd8, 0xb98a54, 5.2; [ustun(B, F, c + a, H) for a in (-6.6, -3.1, 3.1, 6.6)]
    BK = Fr((F(F.l, 0, 0).x, F(F.l, 0, 0).z), F.A)
    for G in (F, BK):
        for s in (-1, 1): x0, x1 = sorted((c + s * 2.6, c + s * 7.4)); B.box(G, x0, x1, 0, .5, H, H + 1.05, W, bot=True); B.box(G, x0 - .1, x1 + .1, 0, .62, H + 1.05, H + 1.25, BR, bot=True); [B.box(G, x0 + q * .96, x0 + q * .96 + .02, .5, .505, H, H + 1.05, 0xd9cdb2, 1) for q in range(1, 5)]
        n = 18; P = lambda t, r, o: G(c - math.cos(t) * r, o, H + 1.2 + math.sin(t) * r); r0, r1 = 2.55, 3.75
        for j in range(n): a, e = j / n * math.pi, (j + 1) / n * math.pi; B.quad(P(a, r1, .4), P(a, r0, .4), P(e, r0, .4), P(e, r1, .4), W); B.quad(P(a, r1 + .16, .5), P(a, r1, .5), P(e, r1, .5), P(e, r1 + .16, .5), BR); B.quad(P(a, r1 + .16, .5), P(e, r1 + .16, .5), P(e, r1 + .16, 0), P(a, r1 + .16, 0), BR); B.quad(P(e, r0, .4), P(a, r0, .4), P(a, r0, 0), P(e, r0, 0), W)
        yozuv_yoy(B, G, 'YOSHLAR', c, H + 1.2, 2.85, .62, 0x2b3fb8, .4, 2.35); B.text(G, 'BOG‘I', c, .05, H + 1.35, .85, 0x2233a8, 0, .1, 3.2); B.box(G, c - 2.6, c + 2.6, -.02, .03, H + 1.22, H + 1.28, 0x8a8f94)
    for s in (-1, 1):  # sariq past panjara
        x0, x1 = sorted((c + s * 7.6, c + s * 15)); g = F.sub(x0, 0, x1 - x0); [B.box(g, x, x + .07, -.04, .04, Y0, 1.35, 0xd9c23a, 1, back=True) for x in [q * .35 for q in range(int(g.l / .35) + 1)]]; [B.box(g, 0, g.l, -.03, .03, h, h + .07, 0xd9c23a, back=True, bot=True) for h in (.35, 1.1)]; B.solid.append(poly(g, 0, g.l, -.1, .1))
    for a in (-9, 9): q = F(c + a, 4, 0); chiroq(B, q.x, q.z)
    q = F(c, -5, 0); B.toza = [[q.x, q.z, *F.n, 10, 26, 0, 0]]; b['p'] = poly(F, 0, F.l, -1, 0)
def charx(B, b, i):  # Yoshlar bog'idagi charxpalak: oq temir, qizil markaz, dumaloq rangli kabinalar
    X, Z = b['cx'], b['cz']; F = Fr((X - 8, Z), (X + 8, Z)); c, y, R, WT, RD = 8, 10.4, 8.2, 0xe9ebea, 0xc03a38; BK = Fr((X + 8, Z), (X - 8, Z)); n = 24
    for G in (F, BK):
        for o in (.75,):
            P = lambda k, r: (c + math.cos(k / n * 6.28319) * r, y + math.sin(k / n * 6.28319) * r); [chiziq(B, G, *P(k, r), *P(k + 1, r), .14, o - .1, o, RD if r > 8 else WT) for k in range(n) for r in (R, R * .55)]; [chiziq(B, G, *P(k, .5), *P(k, R), .1, o - .08, o, WT) for k in range(0, n, 2)]; [chiziq(B, G, *P(k, R * .55), *P(k + 1, R), .07, o - .06, o, WT, 1) for k in range(0, n, 2)]
        disk(B, G, c, y, 1.15, .5, 1.0, RD); disk(B, G, c, y, .4, 1.0, 1.35, WT)
        for s in (-1, 1): chiziq(B, G, c + s * 4.6, Y0, c + s * .3, y, .28, 1.15, 1.45, WT); chiziq(B, G, c + s * 2.9, 4.0, c + s * .1, 4.0 + .001, .16, 1.2, 1.4, WT)
        chiziq(B, G, c - 3.8, 2, c + 3.8, 2.001, .16, 1.2, 1.4, WT)
    for k in range(12):
        x, yy = c + math.cos(k / 12 * 6.28319) * R, y + math.sin(k / 12 * 6.28319) * R - .85; q = [0x3f8f6a, 0xe0b23a, 0xb8484a, 0xd9dfe0][k % 4]; disk(B, F, x, yy, .82, -.62, .62, q, mul(q, .85), 12); [B.box(G, (x if G is F else 16 - x) + e - .22, (x if G is F else 16 - x) + e + .22, .62, .65, yy + .05, yy + .5, 0x2a3036, 1) for G in (F, BK) for e in (-.32, .32)]
    B.box(F, c - 4.5, c + 4.5, -2.4, 2.4, Y0, .9, 0xb9b4a8, back=True); [B.box(F, x, x + .06, 2.3, 2.36, .9, 1.9, WT, 1, back=True) for x in [c - 4.5 + q * .5 for q in range(19)]]; B.box(F, c - 4.5, c + 4.5, 2.28, 2.38, 1.85, 1.92, WT, back=True); B.solid.append(poly(F, c - 4.8, c + 4.8, -2.5, 2.5)); q = F(c, -8, 0); B.toza = [[q.x, q.z, 0, 1, 9, 16, 0, 0]]
def ona(B, b, i):  # Xotira maydoni: bolasini bag'riga bosgan ona haykali, qora marmar supa, gullar
    X, Z = b['cx'], b['cz']; F = Fr((X - 4, Z), (X + 4, Z)); K, D = 0x5a4236, 0x46332a; q = F(4, 0, 0)
    B.box(F, 0, 8, -2.6, 2.6, Y0, .25, 0xb7a79b, back=True); B.box(F, 1.2, 6.8, -1.7, 1.7, .25, .75, 0x2a2b2e, back=True); B.box(F, 2.2, 5.8, -1.2, 1.2, .75, 1.35, 0x3a3b3f, back=True)
    S = lambda x, z, pr, k, sx=1, sz=1, seg=16: [B.quad(*[V((X + x + (v.x - X) * sx, v.y, Z + z + (v.z - Z) * sz)) for v in e[:4]], k, 0) for e in jon(X, Z, pr, seg)]
    S(0, 0, [(1.05, 1.35), (1.12, 1.7), (.98, 2.3), (.86, 2.7), (.7, 3.2), (.66, 3.7), (.5, 4.05), (.2, 4.25)], K, 1.15, .92); S(0, .05, [(.16, 4.1), (.36, 4.25), (.41, 4.6), (.34, 4.95), (.05, 5.12)], K, .95, 1.05); S(0, .2, [(.1, 4.25), (.25, 4.4), (.27, 4.65), (.18, 4.85), (.02, 4.92)], 0x7a5a48)
    S(.05, .62, [(.5, 1.9), (.52, 2.2), (.42, 2.7), (.36, 3.0), (.12, 3.12)], D, 1.1, .8); S(.1, .74, [(.08, 3.0), (.24, 3.12), (.26, 3.36), (.16, 3.55), (.02, 3.6)], 0x6b4f40)
    for s in (-1, 1): S(s * .62, .42, [(.12, 2.3), (.24, 2.45), (.23, 3.2), (.26, 3.6), (.1, 3.8)], K, 1, 1.2, 10); gul(B, X + s * 3.3, Z + 1.9, .5, .45, 9, .25); archa(B, X + s * 6.5, Z - 4.5, 8.5); archa(B, X + s * 10, Z - 2.5, 7)
    gul(B, X, Z + 2.1, 1.9, .35, 16, .25); B.solid.append(poly(F, 0, 8, -2.6, 2.6)); B.toza = [[X, Z - 3, 0, 1, 9, 14, 0, 0]]
def jon(x, z, pr, seg): B_ = Bino(); B_.lathe(x, z, pr, 0, seg); return B_.q
def stdarvoza(B, b, i):  # o'yingoh darvozasi: jigarrang to'sin, yashil-ko'k harflar, yoysimon temir panjara
    X, Z = b['cx'], b['cz']; u = (.395, .919); F = Fr((X - u[0] * 5, Z - u[1] * 5), (X + u[0] * 5, Z + u[1] * 5)); BR, T_ = 0xa5714a, 0x23a3a0
    F = F if F.n[0] < 0 else Fr((X + u[0] * 5, Z + u[1] * 5), (X - u[0] * 5, Z - u[1] * 5)); BK = Fr((F(10, 0, 0).x, F(10, 0, 0).z), F.A)
    [B.box(F, x - .16, x + .16, -.16, .16, Y0, 4.4, 0x6b4a34, back=True) for x in (.4, 9.6)]; B.box(F, -.1, 10.1, -.35, .35, 4.4, 6.3, BR, back=True, bot=True); B.box(F, -.2, 10.2, -.42, .42, 6.3, 6.4, 0x8a5c3a, back=True)
    for G in (F, BK): B.text(G, '“SEMENTCHI”', 5, .35, 5.25, .78, T_, 0, .16, 9.2); B.text(G, 'O‘YINGOHI', 5, .35, 4.6, .46, T_, 0, .14, 5)
    panj(B, F, .6, 5, .1, 2.6, .9, 0, 0x7a4e34, .27); panj(B, F, 5, 9.4, .1, 2.6, .9, 0, 0x7a4e34, .27); [B.box(F, x0, x1, -.12, .12, Y0, 2.3, 0xe3d3b0, back=True) for x0, x1 in ((-9, .2), (9.8, 19))]; B.solid += [poly(F, -9, 19, -.15, .15)]; q = F(5, -3, 0); B.toza = [[q.x, q.z, *F.n, 9, 12, 0, 0]]
def quvur(B, a, b, r, k, n=12):  # qiya yoki yotiq quvur: a dan b ga
    a, b = V(a), V(b); d = (b - a).normalized(); u = d.cross(V((0, 1, 0)) if abs(d.y) < .9 else V((1, 0, 0))).normalized(); w = u.cross(d); N = [u * math.cos(t / n * 6.28319) + w * math.sin(t / n * 6.28319) for t in range(n + 1)]
    for t in range(n):
        q = (a + N[t] * r, a + N[t + 1] * r, b + N[t + 1] * r, b + N[t] * r); m = (N[t], N[t + 1], N[t + 1], N[t]); s = (q[1] - q[0]).cross(q[2] - q[0]).dot(N[t]) > 0; B.quad(*(q if s else q[::-1]), k, 0, m if s else m[::-1])
def isitgich(B, X, Z, w, fl, fh, u, K=0x927e69):  # sement zavodining issiq minorasi: panjara karkas ichida siklonlar
    D, L_ = mul(K, .78), mul(K, 1.12); F = Fr((X - u[0] * w / 2 + u[1] * w / 2, Z - u[1] * w / 2 - u[0] * w / 2), (X + u[0] * w / 2 + u[1] * w / 2, Z + u[1] * w / 2 - u[0] * w / 2)); H = fl * fh; P = [(q.x, q.z) for q in (F(0, 0, 0), F(w, 0, 0), F(w, w, 0), F(0, w, 0))]
    E = [F, Fr(P[1], P[0]), Fr(P[1], P[2]), Fr(P[2], P[1]), Fr(P[2], P[3]), Fr(P[3], P[2]), Fr(P[3], P[0]), Fr(P[0], P[3])]
    for x, z in P: g = Fr((x - .5, z), (x + .5, z)); B.box(g, 0, 1, -.5, .5, Y0, H, K, back=True)
    for f in range(1, fl + 1): B.box(F, -1.1, w + 1.1, -1.1, w + 1.1, f * fh - .5, f * fh, D, back=True, bot=True); [B.box(G, -1, w + 1, 1.0, 1.06, f * fh + h, f * fh + h + .08, 0xb8a78e, 1, back=True) for G in E[::2] for h in (.55, 1.05)]
    for f in range(fl):
        for G in E: chiziq(B, G, .3, f * fh + .2, w - .3, (f + 1) * fh - .6, .35, -.1, .1, K, 1) if f % 2 else chiziq(B, G, .3, (f + 1) * fh - .6, w - .3, f * fh + .2, .35, -.1, .1, K, 1)
        if f:
            for a, o in (((.3, .3), (.72, .68)) if f % 2 else ((.7, .3), (.3, .7))): q = F(w * a, w * o, 0); y = f * fh; r = w * .21; B.lathe(q.x, q.z, [(.35, y), (.5, y + .8), (r, y + fh * .45), (r, y + fh * .85), (r * .4, y + fh * .95)], L_, 14)
    for x in (.25, .7): q = F(w * x, w / 2, 0); B.lathe(q.x, q.z, [(w * .2, H), (w * .2, H + 2.4), (w * .12, H + 3.4), (.3, H + 3.9)], L_, 14)
    r = 1.15; q = lambda y, o: F(-r - .6, w / 2, y) + V((-F.u[0] * o, 0, -F.u[1] * o)); quvur(B, q(Y0, 0), q(H + 1.5, 0), r, mul(K, .92)); p0 = q(H + 1.5, 0)  # yon tomondagi yo'g'on gaz quvuri
    for j in range(8): a, e = j / 8 * math.pi, (j + 1) / 8 * math.pi; c = F(-r - .6 + 2.6, w / 2, H + 1.5); T = lambda t: c + V((-F.u[0] * math.cos(t) * 2.6, math.sin(t) * 2.6, -F.u[1] * math.cos(t) * 2.6)); quvur(B, T(a), T(e), r, mul(K, .92))
    B.solid.append(poly(F, -2.5, w + 1, -1, w + 1))
def sement(B, b, i):  # Quvasoysement: ikki issiq minora, uchta uzun aylanma pech, filtr bunkeri, jigarrang mo'rilar
    K = 0x927e69; u = (.915, .403); isitgich(B, -785, -1262, 13, 6, 9.5, u); isitgich(B, -760, -1247, 9, 4, 8.5, u, 0x9c8a74)
    for (x0, z0, x1, z1), r in (((-1006, -1319, -872, -1260), 2.1), ((-936, -1327, -800, -1268), 2.3), ((-1006, -1302, -880, -1247), 1.8)):
        A, C = V((x0, 7.6, z0)), V((x1, 5.4, z1)); quvur(B, A, C, r, 0xa8957e, 16); g = Fr((x0, z0), (x1, z1)); d = (C - A).normalized()
        for t in (.12, .38, .64, .9): m = A.lerp(C, t); quvur(B, m - d * .5, m + d * .5, r + .45, 0x7d6d5c, 16); a = g.l * t; B.box(g, a - 1.4, a + 1.4, -r - .4, r + .4, Y0, m.y - r * .75, 0xa39a8c, back=True); B.solid.append(poly(g, a - 1.4, a + 1.4, -r - .4, r + .4))
        for q, s in ((A, -1), (C, 1)): e = g.l * (0 if s < 0 else 1); B.box(g, e - 3, e + 3, -4, 4, Y0, 12.5, K, back=True); B.solid.append(poly(g, e - 3, e + 3, -4, 4))
    g = Fr((-845, -1222), (-833, -1217)); L = g.l  # filtr bunkeri
    [B.box(g, x, x + .7, o, o + .7, Y0, 9, 0x7a7266, back=True) for x in (0, L - .7) for o in (0, 8.3)]; B.box(g, -.3, L + .3, -.3, 9.3, 13, 24, 0x857c6f, back=True, top=0x6b6459); [B.box(g, x, x + .15, 9.3, 9.5, 13, 24, 0x6f675b, 1) for x in [q * 1.2 for q in range(int(L / 1.2) + 1)]]
    for k in range(3): q = g((k + .5) * L / 3, 4.5, 0); B.lathe(q.x, q.z, [(.4, 7.5), (L / 6.2, 13)], 0x938979, 12)
    B.box(g, -.8, L + .8, -.8, 9.8, 24, 24.5, 0x5f584e, back=True, bot=True); B.solid.append(poly(g, 0, L, 0, 9)); a = g(0, 4.5, 21); quvur(B, a, a + V((-14, -19, -5)), 1, 0x938979)

def qishloq(B, b, i):  # chet mahallalardagi maktablar: raqami xaritadagi nomdan, suratlari borlari alohida
    import re; nm = b.get('nm') or ''; m = re.search(r'(\d+)-maktab', nm); n = int(m[1]) if m else 0; bosh_ = b.get('bosh'); t = f'{n}-MAKTAB' if n and bosh_ else None; qv = 'Quvasoy' in nm; p = b['p']; F = edge(b); c = F.l / 2
    if qv and n in (6, 8, 11):
        K = {6: dict(W=0xf0cf7a, PL=0xa8483f, rc=0xb9bcbd, sur=0xf7f2e2, kar=0xf7f2e2, w=1.7), 8: dict(W=0xf0e0b8, PL=0xb0a08a, rc=0xb9b4a8, bel=0xe6cf98, kar=0xe6cf98, w=1.7), 11: dict(W=0xf0c98a, PL=0x7d8286, rc=0xc3c0b8, bel=0xf7f2e6, w=1.9)}[n]; blok(B, p, None, 2, 3.3, .5, **K)
        if n == 8: portal(B, F, c, min(6, F.l - 1), 2.2, 3.2, 0xe8b93e, 0xe8b93e, t, 0x1d4fb8, 2, 3, sq=True)
        elif n == 6:
            portal(B, F, c, min(5.4, F.l - 1), 2.2, 3.2, 0xf7f2e2, 0x2f86c4, None, 0x1d4f8c, 2, 3, sq=True)
            if bosh_:
                G = F.sub(c - 3.2, 12, 6.4); BK = Fr((G(6.4, 0, 0).x, G(6.4, 0, 0).z), G.A); [B.box(G, x - .1, x + .1, -.1, .1, Y0, 4, 0xeef0ee, back=True) for x in (0, 6.4)]
                for g in (G, BK):
                    P = lambda t_, r: g(3.2 + math.sin(t_) * r, .12, -2.6 + math.cos(t_) * r)
                    for j in range(12): a, e = -.5 + j / 12, -.5 + (j + 1) / 12; B.quad(P(a, 6.6), P(e, 6.6), P(e, 7.9), P(a, 7.9), 0x1f7a52)
                    yozuv_yoy(B, g, '6-MAKTAB', 3.2, -2.6, 6.98, .6, 0xffffff, .12, .82)
                panj(B, F.sub(c - 3.2, 12, 3), 0, .02, .1, 2.2, 0, 0, 0xeef0ee) if 0 else None; [(B.box(G, a0, a1, -.12, .12, Y0, .55, 0xb5564c, back=True), [B.box(G, a0 + q * .3, a0 + q * .3 + .04, -.02, .02, .55, 2.1, 0xeef0ee, 1, back=True) for q in range(int((a1 - a0) / .3))]) for a0, a1 in ((-7, -.2), (6.6, 13.4))]
        else:
            w = min(11, F.l - .6); H = 4.6; B.box(F, c - w / 2, c + w / 2, 0, 3.4, Y0, .7, 0x8f9498); [B.box(F, c - w / 2, c + w / 2, 3.4, 3.4 + (4 - k) * .34, Y0 + k * .16, Y0 + (k + 1) * .16, 0x858a8e) for k in range(4)]
            B.box(F, c - w / 2, c + w / 2, 0, 4.4, H - .08, H + 1.35, 0xf6f7f6, bot=True); B.box(F, c - w / 2 - .1, c + w / 2 + .1, 0, 4.5, H - .2, H, 0x26292d, bot=True); [B.box(F, c - w / 2 + 1 + q * 1, c - w / 2 + 1.5 + q * 1, .4, 4, H - .22, H - .2, 0xe9e9e6, 1, bot=True) for q in range(int(w - 1))]; [B.box(F, c + s * (w / 2 - .4) - .25, c + s * (w / 2 - .4) + .25, 3.4, 3.9, .7, H, 0xf6f7f6, back=True) for s in (-1, 1)]; [B.door(F, c + a, .03, .7, 2, 2.5) for a in ((-2, 2) if w > 7 else (0,))]
            if t: B.text(F, t, c, 4.42, H + .28, .82, 0x1f3fb8, 0, .1, w - 2)
    else: school(B, b, i, t if F.l > 8 else None)
SKV, DAR = (826.5, 128), ((-1608, -297), (-.433, .901))
NOMLI = {3788: savdo('SKVER CITY', 0xe5d5c6, 0xd0202a, 2, 3.9, mode='devor', can=0x3a2f2c, hip=0xa58468, ov=1.1, fr=0x8a3a32, ww=2.6, wh=1.95, ls=.68, ty=6.93, kat='market', ban=-1, joyi=4, ex=skver_ex),
    1306: savdo('SAG PREMIUM', 0xf5f5f2, 0x1a5fae, 1, 6.2, big=4.4, st=7, stw=15, stc=0xdcbd74, bay=3.6, pw=1.5, ls=1.1, fr=0x3a4046, kat='gilam', ban=-1, joyi=0, ex=sag_ex),
    1299: savdo('SHERXON', 0xbfa98e, 0xd8232a, 1, 4.4, ln2='SAVDO MARKAZI', sc2=0xffd81c, can=0xc9bca6, st=2, ls=1.05, pl=0x6e6a66, kat='telefon', ban=-1, ex=sherxon_ex),
    1295: savdo('DORIXONA', 0xf7f7f5, 0xffffff, 2, 3.7, mode='band', bg=0x16224f, tr=0x16224f, hood=0x16224f, st=4, stc=0xa8695a, ls=.92, fr=0xe9ecef, ww=1.3, wh=2.1, kat='dori', ban=-1, ex=akmal_ex),
    2152: savdo('NEOM SCHOOL', 0xdccfb4, 0x2338a8, 3, 3.3, mode='devor', gl=0, st=3, ls=.85, hood=0xefe6d2, ex=neom_ex), 2154: savdo('FARGIS GILAMLARI', 0xf0ece4, 0xb8860b, 1, 4.6, big=3.4, st=3, kat='gilam'),
    3037: savdo('ZIYO-NUR', 0xc3b0dc, 0xf6e23a, 2, 3.5, mode='band', bg=0x5b3f98, tr=0x8d74bd, st=3, stc=0x9a84c4, ls=.72, ln2='O‘QUV MARKAZI', sc2=0x5b3f98), 3792: savdo('STOMATOLOGIYA', 0xf4f8f8, 0x0f8f9c, 2, 3.3, mode='devor', gl=0, hood=0x0f8f9c, st=3, ls=.62),
    3035: savdo('PRESTIGE INTERNATIONAL SCHOOL', 0xf6f3ea, 0x1b3f8f, 3, 3.4, mode='tom', gl=0, hood=0x1b3f8f, tr=0x1b3f8f, st=4, ls=.95), 3761: savdo('KOLIZEY GAME CLUB', 0x3a3d48, 0x35d0ff, 2, 3.3, mode='band', bg=0x16181f, st=2, ls=.55, fr=0x20232a),
    2297: savdo('HAMKORBANK', 0xf3f5f6, 0xffffff, 2, 3.8, mode='band', bg=0x0f6b4d, tr=0x0f6b4d, st=4, ls=.6, fr=0x8a9299, kat='idora', ban=-1), 2534: savdo('SAYOHAT SUPERMARKET', 0xf1ede4, 0xffffff, 1, 4.9, big=3.3, st=2, kat='market', ban=0, qop=2), 2530: savdo('UNIVERSAL BANK', 0xf2f4f7, 0xffffff, 2, 3.6, mode='band', bg=0x1b3c86, tr=0x1b3c86, st=3, ls=.55),
    3850: savdo('NAZIRABEGIM', 0xe9d3a8, 0x7a1a24, 1, 4.2, ln2='MILLIY TAOMLAR', hip=0x7a3a30, st=2, can=0x3a2f2c, kat='osh', qop=1, big=2.5), 1356: savdo('DON MARKAZI', 0xf0e3bd, 0x8a5a14, 1, 4.6, st=2, ls=.8, kat='oziq', qop=2, mode='tom'), 3778: savdo('OPTIMUM KIDS', 0xfde9a9, 0xe0487a, 2, 3.2, mode='devor', gl=0, hood=0x35a7d8, tr=0x35a7d8, hip=0xd8573f, st=2, ls=.62, ty=5.98, wh=1.7),
    4824: savdo('OILA MARKET', 0xf2ece0, 0xffffff, 1, 4.5, ln2='OZIQ-OVQAT', st=2, kat='market', qop=0), 4685: savdo('777 BALIQXONA', 0xdfeaf0, 0xffffff, 1, 4.4, st=2, kat='osh', ban=22, qop=1),
    3923: sohil, 5187: darvoza}
STYLE = {3950: itacademy, 3921: maysa(hokimlik, 6.4, 25.5, 17), 2852: oldi(madaniyat, 6.4, 13.4, 24, 0xd79a8a, 0xcf8f80, 0x8f8a86), 1353: masjid, 4020: cherkov, 1718: vokzal, 2389: bogcha,
    3034: idum, 2165: maktab('2-IDUM', 0), 4094: maktab('1-MAKTAB', 1), 3878: maktab90, 3515: maktab29, 390: maktab('4-MAKTAB', 0), 4687: maktab('24-MAKTAB', 4), 4093: sportm, 2189: bozor, 2163: bosh, 1918: bosh, 2763: bosh, 4403: maktab('TEXNIKUM', 1),
    3033: maktab(None, 4), 3087: maktab(None, 4), 3090: maktab(None, 4), 4095: maktab(None, 1), 4075: maktab(None, 1), 3882: maktab(None, 3), 1916: maktab(None, 0), 1917: maktab(None, 0), 2172: maktab(None, 0), 1905: maktab(None, 0), 381: maktab(None, 0),
    751: shifoxona, 742: poliklinika, 743: kasalxona('SHIFOXONA'), 758: kasalxona('SHIFOXONA'), 756: kasalxona(None), 746: kasalxona(None), 781: kasalxona(None), 783: kasalxona(None), 784: kasalxona(None), 794: kasalxona(None),
    3849: idora('SHAHAR ELEKTR TARMOG‘I', 0x1d5fa8), 4414: yakka('SHAXRIZODA', 0x8a1f4d, 8), 4637: yakka('WILDBERRIES', 0x8b1a9e, 9), **NOMLI}
# xaritada binosi yo'q narsalar: (yasovchi, x, z)
QOSH = {90001: (bogdarvoza, -321.6, -78.8), 90002: (charx, -297.5, -136.9), 90003: (ona, -446.2, -102.7), 90004: (stadion, -555, -729), 90005: (stdarvoza, -644.4, -771), 90006: (sement, -870, -1280)}
