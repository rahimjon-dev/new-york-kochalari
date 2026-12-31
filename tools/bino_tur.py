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
def hokimlik(B, b, i):
    p = b['p']; W = 0xf6f1e4; fl = 4; fh = 3.35; y = .6; H = y + fl * fh; base(B, p, 0x8d8578, .6); body(B, p, y, fl, dict(col=W, fh=fh, w=1.75, h=2.05, sill=.75, gap=3.1, st=0, hood=0xe4d9bd, dep=.2), 0xfffaf0, 0xe4d9bd)
    for F in edges(p): naqsh(B, F, 0, F.l, .1, H - .05, .75)
    cornice(B, p, H + 1.3, 0xfffaf0, .6, .6); B.flat(p, H + 1.2, 0x8f8b84); parapet(B, p, H + 1.3, .5, 0xf6f1e4)
    F = edge(b); c = F.l / 2; w = min(18, F.l - 6); G = F; hs = Y0 + 5 * .16; d = 4.6
    B.box(G, c - w / 2, c + w / 2, 0, d, Y0, hs, 0xcfc7b7); [B.box(G, c - w / 2 - .0, c + w / 2, d, d + (4 - k) * .36, Y0 + k * .16, Y0 + (k + 1) * .16, 0xc6beae) for k in range(4)]
    top = y + 3 * fh - .3
    for j in range(6):
        a = c - w / 2 + .8 + j * (w - 1.6) / 5; q = G(a, d - .8, 0); B.lathe(q.x, q.z, [(.62, hs), (.62, hs + .3), (.52, hs + .38), (.46, hs + .5), (.4, top - .9), (.46, top - .8), (.5, top - .55), (.64, top - .4), (.66, top)], 0xfffaf0, 18)
    B.box(G, c - w / 2, c + w / 2, 0, d, top, top + 1.5, 0xfffaf0, bot=True); naqsh(B, G.sub(c - w / 2, d, w), 0, w, .05, top + .1, .5); B.box(G, c - w / 2 - .3, c + w / 2 + .3, 0, d + .3, top + 1.5, top + 1.8, 0xe4d9bd, bot=True)
    B.text(G, 'QUVASOY SHAHAR HOKIMLIGI', c, d + .0, top + .72, .62, 0x7a5a14, 0, .1, w - 1.2)
    for a in (-4.2, 0, 4.2): B.door(G, c + a, .02, hs, 2.4, 2.9, 0x6b4a2a)
    B.flag(G, c + w / 2 + 3, 7, 12); q = G(c, .5, 0); B.lathe(q.x, q.z, [(.05, H + 1.8), (.04, H + 6)], 0xd5d8da, 6); FF = G.sub(c, .5, 5); B.quad(FF(.05, 0, H + 4.7), FF(1.9, .1, H + 4.7), FF(1.9, .1, H + 5.9), FF(.05, 0, H + 5.9), 0x0099b5, 1); B.quad(FF(1.9, .1, H + 4.7), FF(.05, 0, H + 4.7), FF(.05, 0, H + 5.9), FF(1.9, .1, H + 5.9), 0x0099b5, 1)
    for k in (-1, 1): B.bench(G, c + k * (w / 2 + 1.6), 2)
def madaniyat(B, b, i):
    p = b['p']; W = 0xf1e9d8; H = 12.5; base(B, p, 0x8d8578, .7); n = len(p); fi = b['fi']
    for k, F in enumerate(edges(p)):
        if k == fi: # shisha old tomon
            B.quad(F(0, 0, .7), F(3, 0, .7), F(3, 0, H), F(0, 0, H), W); B.quad(F(F.l - 3, 0, .7), F(F.l, 0, .7), F(F.l, 0, H), F(F.l - 3, 0, H), W); m = round((F.l - 6) / 4.2); w = (F.l - 6) / m
            B.quad(F(3, 0, H - 2.2), F(F.l - 3, 0, H - 2.2), F(F.l - 3, 0, H), F(3, 0, H), W)
            for j in range(m):
                for (y0, h) in ((.7, 4.6), (5.5, 4.7)): B.window(F, 3 + (j + .5) * w, -.1, y0, w, h, 3)
                B.box(F, 3 + j * w - .09, 3 + j * w + .09, -.1, .12, .7, H - 2.2, 0xe8e2d2)
            B.box(F, 3, F.l - 3, -.1, .16, 5.25, 5.55, 0xe8e2d2)
        else:
            B.wall(F, .7, 3, dict(col=W, fh=(H - .7) / 3, w=1.5, h=2.2, sill=1.1, gap=5.6, st=0)); pilasters(B, F, .7, H - .6, max(1, round((F.l - .8) / 5.6)), 0xfaf5e8, .7, .28, 0xd9cdb2)
    cornice(B, p, H + .9, 0xfaf5e8, .7, .9); B.flat(p, H + .8, 0x9b9a96); parapet(B, p, H + .9, .7, W)
    F = edge(b); L = F.l; G = F; d = 6.5; hs = Y0 + 6 * .16; B.box(G, 1, L - 1, 0, d, Y0, hs, 0xcfc7b7); [B.box(G, 1, L - 1, d, d + (5 - k) * .38, Y0 + k * .16, Y0 + (k + 1) * .16, 0xc6beae) for k in range(5)]
    N = 11; top = 10.4
    for j in range(N): # baland uchli ravoqli peshayvon
        w = (L - 4) / N; a = 2 + j * w; B.arch(G, a, a + w, a + w / 2, w - 1.1, 6.6, 9.2, hs, top, d - .4, .9, 0xfaf5e8, 0xe6dcc6)
        q = 0
    B.box(G, 2, L - 2, d - 1.3, d - .4, top, top + 2.1, 0xfaf5e8, bot=True, back=True); naqsh(B, G.sub(2, d - .4, L - 4), 0, L - 4, .06, top + .12, .62); B.box(G, 1.6, L - 1.6, 0, d + .1, top + 2.1, top + 2.45, 0xd9cdb2, bot=True)
    B.text(G, 'MADANIYAT MARKAZI', L / 2, d - .4, top + .98, .95, 0x7a1a14, 0, .14, L - 14)
    for a in range(-3, 4): B.door(G, L / 2 + a * 4.2, .05, hs, 2.6, 2.9)
    f, R = rects(p); a0, a1, o0, o1 = R[0]; ca, co = (a0 + a1) / 2, (o0 + o1) / 2; T = 21  # sahna minorasi va zal tomi
    g = f.sub(ca - 15, co - 9, 30); B.box(g, 0, 30, 0, 18, H, T, 0xe7dcc6, back=True); B.box(g, -.4, 30.4, -.4, 18.4, T, T + .6, 0xd9cdb2, back=True, bot=True)
    for k in range(1, 10): B.box(g, k * 3 - .15, k * 3 + .15, 18, 18.25, H + 1, T - .4, 0xfaf5e8); B.box(g, k * 3 - .15, k * 3 + .15, -.25, 0, H + 1, T - .4, 0xfaf5e8, back=True)
    for k in (-1, 1): B.flag(G, L / 2 + k * (L / 2 - 3), d + 6, 10); B.bench(G, L / 2 + k * 12, d + 5)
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
    f, R = rects(p); a0, a1, o0, o1 = R[0]; ca, co = (a0 + a1) / 2, (o0 + o1) / 2; q = f(ca, co, 0); dome(B, q.x, q.z, 7.2, H + .5, TQ, 48, .035, .46, W, 1.5, 12)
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
    q = F(a, o, y); B.shop.append((q.x, q.y, q.z, F.u[0], F.u[1], w, h, (k * 128 + r[0]) / 2048, 1 - r[3] / 256, (k * 128 + r[2]) / 2048, 1 - r[1] / 256))
def sbay(B, F, a, w, k, H, big=False, door=1): # bitta do'kon old tomoni
    fr = random.choice([0xe9e9e6, 0x3a3f45, 0x6b4a2a, 0x8a9299]); d = .22; dw = 1.05 if door else 0; l, r = a - w / 2 + .32, a + w / 2 - .32; t = 2.75; b = .5; W = B.sw
    B.box(F, a - w / 2, l, -d, 0, .3, t, W); B.box(F, r, a + w / 2, -d, 0, .3, t, W); x = l + dw + (.12 if door else 0)
    B.quad(F(x, 0, .3), F(r, 0, .3), F(r, 0, b), F(x, 0, b), W); B.quad(F(x, 0, b), F(r, 0, b), F(r, -d, b), F(x, -d, b), 0xcfc9bd)
    shopq(B, F, (x + r) / 2, -d, b, r - x, t - b, k, (8, 96, 78, 230)); n = max(1, round((r - x) / 1.25))
    for j in range(n + 1): q = x + (r - x) * j / n; B.box(F, max(x, q - .035), min(r, q + .035), -d, -d + .07, b, t, fr)
    B.box(F, x, r, -d, -d + .07, t - .07, t, fr); B.box(F, x, r, -d, -d + .07, b, b + .07, fr); B.box(F, x, r, -d, -d + .05, t - .62, t - .57, fr, 1)
    if door:
        shopq(B, F, l + dw / 2, -d, .06, dw, t - .06, k, (87, 98, 119, 254)); [B.box(F, q, q + .09, -d, -d + .09, .04, t, fr) for q in (l, l + dw - .09)]; B.box(F, l, l + dw, -d, -d + .09, 2.2, 2.28, fr); B.box(F, l, l + dw, -d, -d + .08, .04, .3, fr); B.box(F, l + dw - .2, l + dw - .16, -d + .08, -d + .15, .95, 1.35, 0xd9dde0, 1, back=True)
        B.box(F, l + dw, l + dw + .12, -d, 0, .3, t, W); B.box(F, l - .15, l + dw + .15, -.2, .75, Y0, .04, 0xb9b4a8); B.box(F, l - .15, l + dw + .15, .75, 1.1, Y0, -.04, 0xaaa598)
    sh = min(.95, H - t - .25); sw = min(w - .3, sh * 5.2); y = t + .12; B.box(F, a - sw / 2 - .06, a + sw / 2 + .06, 0, .2, y - .06, y + sh + .06, mul(SG[k], .6), bot=True); shopq(B, F, a, .206, y, sw, sh, k, (3, 22, 125, 78))
    for q in (-.3, .3): B.box(F, a + q * sw - .02, a + q * sw + .02, .2, .62, y + sh + .1, y + sh + .13, 0x3a3f45, 1, bot=True, back=True); B.box(F, a + q * sw - .09, a + q * sw + .09, .52, .7, y + sh + .02, y + sh + .13, 0x3a3f45, 1, bot=True, back=True)
    g = random.random()
    if g < .5: # yo'l-yo'l soyabon
        c = SG[k]; N = max(4, round(w / .45)); y1, y2, o = t + .08, t - .32, 1.45
        for j in range(N):
            q, z = a - w / 2 + .15 + j * (w - .3) / N, a - w / 2 + .15 + (j + 1) * (w - .3) / N; cc = c if j % 2 == 0 else 0xf4f1ea
            B.quad(F(q, o, y2), F(z, o, y2), F(z, .02, y1), F(q, .02, y1), cc, 1); B.quad(F(z, o, y2), F(q, o, y2), F(q, .02, y1), F(z, .02, y1), mul(cc, .6), 1); B.quad(F(q, o, y2 - .2), F(z, o, y2 - .2), F(z, o, y2), F(q, o, y2), cc, 1); B.quad(F(z, o, y2 - .2), F(q, o, y2 - .2), F(q, o, y2), F(z, o, y2), mul(cc, .6), 1)
    if k in (0, 12, 15) and random.random() < .75: # yashiklarda meva-sabzavot
        for j in range(3):
            q = r - .7 - j * .78; 
            if q < x + .3: break
            B.box(F, q - .34, q + .34, .25, .85, Y0, .42, 0xa9793f, 1); B.box(F, q - .34, q + .34, .25, .85, .42, .5, 0xa9793f, 1, top=random.choice([0xd8412f, 0xf0932b, 0x6fa52e, 0xe8c52e, 0x7a3a8a]))
            for u in range(3):
                for v in range(2): m = F(q - .2 + u * .2, .4 + v * .27, 0); B.lathe(m.x, m.z, [(.1, .48), (.07, .57), (.01, .6)], random.choice([0xd8412f, 0xf0932b, 0x6fa52e, 0xe8c52e]), 5, 1)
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
def savdo(name, W=0xf2ede2, sc=0x1d4f8c, fl=1, fh=3.6, ln2=None, sc2=None, mode='tom', bg=None, tr=None, pl=0x8a857b, st=2, stw=None, stc=0xb9b4a8, can=None, hip=None, ov=.6, gl=1, ww=1.7, wh=1.9, hood=None, bay=2.6, big=0, fr=0x5a636b, ls=.9, ex=None, dc=0xf2f2ee, y0=None, pw=.34, ty=None):
    def f(B, b, i):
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
                if j == mid: B.box(F, x - w / 2, x + w / 2, -.2, -.16, y, y + g0, 0x24303a); B.door(F, x, -.12, y, min(w, 2.1), min(2.5, g0 - .1), dc); continue
                B.box(F, x - w / 2, x + w / 2, -.16, 0, y, y + .45, mul(W, .93)); B.window(F, x, -.12, y + .45, w, g0 - .45, 3)
                for q in range(1 + max(1, round(w / 1.1))): t = x - w / 2 + (w - .07) * q / max(1, round(w / 1.1)); B.box(F, t, t + .07, -.12, -.05, y + .45, y + g0, fr)
                B.box(F, x - w / 2, x + w / 2, -.12, -.05, y + g0 - .62, y + g0 - .56, fr, 1)
        if fl > 1: B.ring(p, [(0, y + fh - .12), (.09, y + fh - .06), (.09, y + fh + .06), (0, y + fh + .12)], tr_)
        F = F0; L = F.l; c = L / 2
        if hip: cornice(B, p, H + .25, tr_, .35, .4); B.hips(p, H + .3, .4, ov, hip, mul(hip, .6)); top = H + .3
        else: cornice(B, p, H + .3, tr_, .3, .4); B.flat(p, H + .22, 0x8f8b84); parapet(B, p, H + .3, .65, W); top = H + 1.02
        w = min(stw or L * .6, L - .6)
        for k in range(st): B.box(F, c - w / 2 - (st - 1 - k) * .12, c + w / 2 + (st - 1 - k) * .12, 0, 1.3 + (st - 1 - k) * .34, Y0 + k * .16, Y0 + (k + 1) * .16, mul(stc, 1 - .07 * (k % 2)))
        if can: B.box(F, .1, L - .1, 0, 1.7, y + g0 + .06, y + g0 + .2, can, bot=True); B.box(F, .1, L - .1, 1.66, 1.74, y + g0 - .1, y + g0 + .24, mul(can, .85), bot=True, back=True)
        h = ls
        if mode == 'tom': B.box(F, max(.4, c - L * .4), min(L - .4, c + L * .4), -.32, -.27, top + .3, top + .35, 0x6a7078, back=True); [B.box(F, x, x + .06, -.34, -.28, top - .2, top + .3 + h, 0x6a7078, back=True) for x in (c - L * .36, c, c + L * .36)]; B.text(F, name, c, -.26, top + .36, h, sc, 0, .18, L - 1.2)
        elif mode == 'band': yb = y + (fh - .62 if fl > 1 else fh - .75); B.box(F, .05, L - .05, 0, .24, yb, yb + h + .36, bg or mul(sc, .4), bot=True); B.text(F, name, c, .24, yb + .19, h, sc, 0, .08, L - 1)
        else: B.text(F, name, c, .06, y + ty if ty is not None else y + (fl - 1) * fh - .44 if fl > 1 else H - h - .5, h, sc, 0, .14, L - 1.2)
        if ln2: B.text(F, ln2, c, .06 if mode != 'band' else .1, (H - .75 if mode == 'tom' else H - h - 1.02 if fl == 1 else y + fh - 1.0 - .02 if mode != 'band' else H - .72) , h * .5, sc2 or sc, 0, .1, L - 1.5)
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
def oldi(fn, o0, o1, w):  # katta bino oldidagi tosh maydoncha, gulzorlar va chiroqlar
    def f(B, b, i):
        fn(B, b, i); F = edge(b); c = F.l / 2; R = lambda a0, a1, p0, p1, y, k: supa(B, [(q.x, q.z) for q in (F(c + a0, p0, 0), F(c + a1, p0, 0), F(c + a1, p1, 0), F(c + a0, p1, 0))], y, k)
        R(-w, w, o0, o1, .03, 0xc4b9a6); R(-3.2, 3.2, o0, o1, .045, 0xdcd3c1); m = (o0 + o1) / 2; h = (o1 - o0) / 2 - 1.2
        for a in range(1, int(w * 2 / 3)): x = -w + a * 3; abs(x) > 3.2 and R(x - .04, x + .04, o0, o1, .036, 0xa99d8a)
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
        B.box(G, 7.9, 34.1, 0, 1.55, H, H + .4, T_, bot=True); B.box(G, 8.3, 33.7, 0, 1.25, H + .4, H + 2.1, W); B.box(G, 7.9, 34.1, 0, 1.6, H + 2.1, H + 2.45, T_, bot=True); naqsh(B, G, 8.4, 33.6, 1.26, H - .95, .7) if 0 else None
        B.text(G, 'QUVASOY SHAHRI', 21, 1.25, H + .72, 1.05, 0x1257a6, 0, .16, 20); [B.box(G, x, x + .9, 0, 1.1, H + 2.45, H + 3.1, W) for x in [8.6 + 1.76 * k for k in range(15)]]
        for x0, x1 in ((-.2, 8.3), (33.7, 42.2)): B.box(G, x0, x1, 0, 1.45, 6.4, 6.8, T_, bot=True); B.box(G, x0 + .2, x1 - .2, 0, 1.2, 6.8, 7.3, W)
SKV, DAR = (826.5, 128), ((-1608, -297), (-.433, .901))
NOMLI = {3788: savdo('SKVER CITY', 0xe5d5c6, 0xd0202a, 2, 3.9, mode='devor', can=0x3a2f2c, hip=0xa58468, ov=1.1, fr=0x8a3a32, ww=2.6, wh=1.95, ls=.68, ty=6.93, ex=skver_ex),
    1306: savdo('SAG PREMIUM', 0xf5f5f2, 0x1a5fae, 1, 6.2, big=4.4, st=7, stw=15, stc=0xdcbd74, bay=3.6, pw=1.5, ls=1.1, fr=0x3a4046, ex=sag_ex),
    1299: savdo('SHERXON', 0xbfa98e, 0xd8232a, 1, 4.4, ln2='SAVDO MARKAZI', sc2=0xffd81c, can=0xc9bca6, st=2, ls=1.05, pl=0x6e6a66, ex=sherxon_ex),
    1295: savdo('DORIXONA', 0xf7f7f5, 0xffffff, 2, 3.7, mode='band', bg=0x16224f, tr=0x16224f, hood=0x16224f, st=4, stc=0xa8695a, ls=.92, fr=0xe9ecef, ww=1.3, wh=2.1, ex=akmal_ex),
    2152: savdo('NEOM SCHOOL', 0xdccfb4, 0x2338a8, 3, 3.3, mode='devor', gl=0, st=3, ls=.85, hood=0xefe6d2, ex=neom_ex), 2154: savdo('FARGIS GILAMLARI', 0xf0ece4, 0xb8860b, 1, 4.6, big=3.4, mode='band', bg=0x4a1420, ls=.7, st=3),
    3037: savdo('ZIYO-NUR', 0xc3b0dc, 0xf6e23a, 2, 3.5, mode='band', bg=0x5b3f98, tr=0x8d74bd, st=3, stc=0x9a84c4, ls=.72, ln2='O‘QUV MARKAZI', sc2=0x5b3f98), 3792: savdo('STOMATOLOGIYA', 0xf4f8f8, 0x0f8f9c, 2, 3.3, mode='devor', gl=0, hood=0x0f8f9c, st=3, ls=.62),
    3035: savdo('PRESTIGE INTERNATIONAL SCHOOL', 0xf6f3ea, 0x1b3f8f, 3, 3.4, mode='tom', gl=0, hood=0x1b3f8f, tr=0x1b3f8f, st=4, ls=.95), 3761: savdo('KOLIZEY GAME CLUB', 0x3a3d48, 0x35d0ff, 2, 3.3, mode='band', bg=0x16181f, st=2, ls=.55, fr=0x20232a),
    2297: savdo('HAMKORBANK', 0xf3f5f6, 0xffffff, 2, 3.8, mode='band', bg=0x0f6b4d, tr=0x0f6b4d, st=4, ls=.6, fr=0x8a9299), 2534: savdo('SAYOHAT SUPERMARKET', 0xf1ede4, 0xffffff, 1, 4.8, mode='band', bg=0x1f8a3f, big=3.3, st=2, ls=.8), 2530: savdo('UNIVERSAL BANK', 0xf2f4f7, 0xffffff, 2, 3.6, mode='band', bg=0x1b3c86, tr=0x1b3c86, st=3, ls=.55),
    3850: savdo('NAZIRABEGIM', 0xe9d3a8, 0x7a1a24, 1, 4.2, ln2='MILLIY TAOMLAR', hip=0x7a3a30, st=2, ls=.6, mode='devor', big=2.5), 1356: savdo('DON MARKAZI', 0xf0e3bd, 0x8a5a14, 1, 4.6, st=2, ls=.8, ln2='QUVASOY'), 3778: savdo('OPTIMUM KIDS', 0xfde9a9, 0xe0487a, 2, 3.2, mode='devor', gl=0, hood=0x35a7d8, tr=0x35a7d8, hip=0xd8573f, st=2, ls=.62, ty=5.98, wh=1.7),
    4824: savdo('OILA MARKET', 0xf2ece0, 0xffffff, 1, 4.4, mode='band', bg=0xc4401d, st=2, ls=.7), 4685: savdo('777 BALIQXONA', 0xdfeaf0, 0xffffff, 1, 4.2, mode='band', bg=0x14649c, st=2, ls=.6),
    3923: sohil, 5187: darvoza}
STYLE = {3950: itacademy, 3921: oldi(hokimlik, 6.2, 25.5, 15), 2852: oldi(madaniyat, 8.6, 13.4, 15), 1353: masjid, 4020: cherkov, 1718: vokzal, 2389: bogcha,
    3034: maktab('1-IDUM', 4), 2165: maktab('2-MAKTAB', 0), 4094: maktab('1-MAKTAB', 1), 3878: maktab('90-MAKTAB', 3), 3515: maktab('29-MAKTAB', 2), 390: maktab('4-MAKTAB', 0), 4687: maktab('24-MAKTAB', 4), 4093: maktab('SPORT MAKTABI', 2, 2), 4403: maktab('TEXNIKUM', 1),
    3033: maktab(None, 4), 3087: maktab(None, 4), 3090: maktab(None, 4), 4095: maktab(None, 1), 4075: maktab(None, 1), 3882: maktab(None, 3), 1916: maktab(None, 0), 1917: maktab(None, 0), 2172: maktab(None, 0), 1905: maktab(None, 0), 381: maktab(None, 0),
    751: kasalxona('SHAHAR KASALXONASI'), 743: kasalxona('POLIKLINIKA'), 758: kasalxona('SHIFOXONA'), 742: kasalxona('SHIFOXONA'), 756: kasalxona(None), 746: kasalxona(None), 781: kasalxona(None), 783: kasalxona(None), 784: kasalxona(None), 794: kasalxona(None),
    3849: idora('SHAHAR ELEKTR TARMOG‘I', 0x1d5fa8), 4414: yakka('SHAXRIZODA', 0x8a1f4d, 8), 4637: yakka('WILDBERRIES', 0x8b1a9e, 9), **NOMLI}
