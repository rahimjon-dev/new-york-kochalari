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
def itacademy(B, b, i):
    p = b['p']; W, D, CY = 0xf3f5f7, 0x2a3440, 0x19b7e6; fl = 3; fh = 3.9; y = .5; H = y + fl * fh; base(B, p, 0x4a525b, .5); fi = b['fi']; n = len(p)
    for k, F in enumerate(edges(p)):
        L = F.l
        if k == fi: # shisha fasad
            m = round((L - 5) / 1.9); w = (L - 5) / m; B.quad(F(0, 0, y), F(2.5, 0, y), F(2.5, 0, H), F(0, 0, H), W); B.quad(F(L - 2.5, 0, y), F(L, 0, y), F(L, 0, H), F(L - 2.5, 0, H), W); c = L / 2
            for f in range(fl):
                for j in range(m): 
                    if f == 0 and abs(2.5 + (j + .5) * w - c) < 2.2: B.quad(F(2.5 + j * w, -.12, y), F(2.5 + (j + 1) * w, -.12, y), F(2.5 + (j + 1) * w, -.12, y + fh), F(2.5 + j * w, -.12, y + fh), 0x24303a); continue
                    B.window(F, 2.5 + (j + .5) * w, -.12, y + f * fh, w, fh, 3)
                B.box(F, 2.5, L - 2.5, -.12, .06, y + f * fh - .14, y + f * fh + .14, D)
            for j in range(m + 1): B.box(F, 2.5 + j * w - .045, 2.5 + j * w + .045, -.12, .1, y, H, D)
            # oq ramka va yorug' chiziqlar
            for a0, a1, y0, y1 in ((0, 2.5, y, H + 1.6), (L - 2.5, L, y, H + 1.6), (2.5, L - 2.5, H, H + 1.6)): B.box(F, a0, a1, 0, 1.1, y0, y1, W, bot=True, back=y0 > 5)
            for a in (2.5, L - 2.5): B.box(F, a - (.07 if a > 5 else 0), a + (0 if a > 5 else .07), 1.1, 1.14, y, H + .07, CY, 2)
            B.box(F, 2.5, L - 2.5, 1.1, 1.14, H, H + .07, CY, 2)
        else:
            B.wall(F, y, fl, dict(col=W, fh=fh, w=2.9, h=1.9, sill=1.05, gap=3.7, st=3, dep=.2, sc=0x4a525b)); N = max(1, round((F.l - .8) / 3.7))
            for f in range(1, fl): B.box(F, 0, F.l, 0, .035, y + f * fh - .03, y + f * fh + .03, 0xb9c2ca, 1)
            for j in range(1, N): B.box(F, j * F.l / N - .02, j * F.l / N + .02, 0, .03, y, H, 0xb9c2ca, 1)
            for j in (0, N - 1): B.ac(F, (j + .5) * F.l / N + 1.3, y + fh * .02 + .3)
            B.box(F, 0, F.l, 0, .05, H - .5, H - .34, CY)
    B.flat(p, H + .1, 0x8a8f94); parapet(B, p, H, 1.1, W, 0x4a525b); F = edge(b); c = F.l / 2; hs = Y0 + .48
    B.box(F, c - 3.6, c + 3.6, 0, 3, Y0, hs, 0xb9bec2); [B.box(F, c - 3.6, c + 3.6, 3, 3 + (2 - k) * .36, Y0 + k * .16, Y0 + (k + 1) * .16, 0xaab0b5) for k in range(2)]
    B.box(F, c - 3.3, c + 3.3, 0, 2.8, 3.5, 3.72, D, bot=True); B.box(F, c - 3.3, c + 3.3, 2.8, 2.86, 3.55, 3.66, CY, 2); [B.box(F, a - .06, a + .06, 2.5, 2.62, hs, 3.5, D, back=True) for a in (c - 3.1, c + 3.1)]
    B.door(F, c - 1.1, -.06, hs, 1.9, 2.7, 0xd5dade); B.door(F, c + 1.1, -.06, hs, 1.9, 2.7, 0xd5dade)
    B.text(F, 'IT ACADEMY', c, 1.1, H + .3, 1.0, 0x0b6fb8, 0, .22, F.l - 6); B.text(F, 'QUVASOY', c, 2.86, 3.78, .42, 0x0b6fb8, 0, .1, 5); G = F
    B.text(G, '</>', 1.25, 1.1, H - 1.1, .75, CY, 2, .1, 1.9); B.text(G, '01', 1.25, 1.1, H - 2.4, .6, 0x4a525b, 0, .06, 1.6); B.text(G, 'AI', G.l - 1.25, 1.1, H - 1.1, .75, CY, 2, .1, 1.6); B.text(G, 'WEB', G.l - 1.25, 1.1, H - 2.4, .5, 0x4a525b, 0, .06, 1.9)
    f, R = rects(p); r = R[0]
    for k in range(4): a = r[0] + 4 + k * 5; B.box(f, a, a + 2.2, (r[2] + r[3]) / 2 - .8, (r[2] + r[3]) / 2 + .8, H + .1, H + 1.7, 0xc9ced3, back=True); B.box(f, a + .3, a + 1.9, (r[2] + r[3]) / 2 - .6, (r[2] + r[3]) / 2 + .6, H + 1.7, H + 1.8, 0x4a525b)
    for k in range(-3, 4): B.box(F, c + 8 + k * .8 - .02, c + 8 + k * .8 + .02, 1.6, 2.6, Y0, .75, 0x8f979d, 1, back=True)
    for k in (-1, 1): B.box(F, c + k * 6.6 - 1.4, c + k * 6.6 + 1.4, 2.2, 3.2, Y0, .5, 0xd5d8da, back=True); B.box(F, c + k * 6.6 - 1.28, c + k * 6.6 + 1.28, 2.32, 3.08, .5, .9, 0x4d7a34, back=True); B.bench(F, c + k * 9.4, 2.4)
    B.flag(F, c - 11.5, 6, 9)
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
STYLE = {3950: itacademy, 3921: hokimlik, 2852: madaniyat, 1353: masjid, 4020: cherkov, 1718: vokzal, 2389: bogcha,
    3034: maktab('1-IDUM', 4), 2165: maktab('2-MAKTAB', 0), 4094: maktab('1-MAKTAB', 1), 3878: maktab('90-MAKTAB', 3), 3515: maktab('29-MAKTAB', 2), 390: maktab('4-MAKTAB', 0), 4687: maktab('24-MAKTAB', 4), 4093: maktab('SPORT MAKTABI', 2, 2), 4403: maktab('TEXNIKUM', 1),
    3033: maktab(None, 4), 3087: maktab(None, 4), 3090: maktab(None, 4), 4095: maktab(None, 1), 4075: maktab(None, 1), 3882: maktab(None, 3), 1916: maktab(None, 0), 1917: maktab(None, 0), 2172: maktab(None, 0), 1905: maktab(None, 0), 381: maktab(None, 0),
    751: kasalxona('SHAHAR KASALXONASI'), 743: kasalxona('POLIKLINIKA'), 758: kasalxona('SHIFOXONA'), 742: kasalxona('SHIFOXONA'), 756: kasalxona(None), 746: kasalxona(None), 781: kasalxona(None), 783: kasalxona(None), 784: kasalxona(None), 794: kasalxona(None),
    3849: idora('SHAHAR ELEKTR TARMOG‘I', 0x1d5fa8), 4414: yakka('SHAXRIZODA', 0x8a1f4d, 8), 4637: yakka('WILDBERRIES', 0x8b1a9e, 9)}
