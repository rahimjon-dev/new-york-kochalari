# Nomi ma'lum do'kon, choyxona, bank, zapravka va idoralar (bino.py ichida o'qiladi). Ro'yxat: tools/joylar.json {"qv": {bino raqami: [nom, tur, yo'lgacha masofa]}, "hd": {...}}
TURI = [('savdo markazi', 'SAVDO MARKAZI'), ('o‘quv markazi', 'O‘QUV MARKAZI'), ('ingliz tili markazi', 'INGLIZ TILI'), ('go‘zallik saloni', 'GO‘ZALLIK SALONI'), ('sartaroshxonasi', 'SARTAROSHXONA'), ('kompyuter klubi', 'KOMPYUTER KLUBI'), ('metan zapravkasi', 'METAN'), ('propan zapravkasi', 'PROPAN'), ('zapravkasi', 'AYOQSH'), ('kredit do‘koni', 'KREDIT SAVDO'), ('optom do‘koni', 'OPTOM'), ('gilam yuvish', 'GILAM YUVISH'), ('mini market', 'MINI MARKET'), ('jome masjidi', 'JOME MASJIDI'), ('masjidi', 'MASJID'), ('do‘koni', 'DO‘KON'), ('magazini', 'MAGAZIN'), ('dorixonasi', 'DORIXONA'), ('choyxonasi', 'CHOYXONA'), ('choyxona', 'CHOYXONA'), ('to‘yxonasi', 'TO‘YXONA'), ('restorani', 'RESTORAN'), ('oshxonasi', 'OSHXONA'), ('baliqxonasi', 'BALIQXONA'), ('chevarxonasi', 'CHEVARXONA'), ('klinikasi', 'KLINIKA'), ('avtomoyka', 'AVTOMOYKA'), ('avtomaktabi', 'AVTOMAKTAB'), ('bog‘chasi', 'BOG‘CHA'), ('kafesi', 'KAFE'), ('saloni', 'SALON'), ('supermarket', 'SUPERMARKET'), ('market', 'MARKET'), ('mebel', 'MEBEL'), ('ofisi', 'OFIS'), ('binosi', 'ROM VA ESHIK')]
def nomla(n):
    n = n.split(',')[0]
    for a, t in TURI:
        if n.lower().endswith(' ' + a): return n[:-len(a) - 1].replace(' bekati', '').upper(), t
    return n.upper(), None
def stol(B, F, x, o, k=0xf4f2ec):  # ko'chadagi stol va o'rindiqlar
    m = F(x, o, 0); B.lathe(m.x, m.z, [(.05, Y0), (.05, .62), (.55, .63), (.55, .68)], 0xe9e9e6, 10, 1); B.cap(m.x, m.z, .55, .68, k, 10, 1)
    for s in (-1, 1): B.box(F, x + s * .85 - .2, x + s * .85 + .2, o - .2, o + .2, .3, .35, 0x5a3422, 1, back=True, bot=True); B.box(F, x + s * 1.05 - .02, x + s * 1.05 + .02, o - .2, o + .2, .3, .85, 0x5a3422, 1, back=True)
def sori(B, F, x, o, k=0x8a3324):  # choyxona so'risi: panjarali yog'och supa, ko'rpacha, past stol va soyabon tom
    w = 1.25; Y = 0x7a5233
    for a in (-1, 1):
        for b_ in (-1, 1): B.box(F, x + a * w - .05, x + a * w + .05, o + b_ * w - .05, o + b_ * w + .05, Y0, 2.35, Y, back=True)
    B.box(F, x - w, x + w, o - w, o + w, .4, .5, Y, back=True, bot=True); B.box(F, x - w + .1, x + w - .1, o - w + .1, o + w - .1, .5, .6, k, back=True); B.box(F, x - .5, x + .5, o - .5, o + .5, .84, .9, 0xc79a5e, 1, back=True, bot=True)
    for a in (-1, 1): B.box(F, x + a * w - .03, x + a * w + .03, o - w, o + w, .82, .9, Y, 1, back=True, bot=True)
    B.box(F, x - w, x + w, o - w - .03, o - w + .03, .82, .9, Y, 1, back=True, bot=True); B.hip(F, x - w, x + w, o - w, o + w, 2.4, .42, .25, 0x9b3f2e, 0x5a3a28)
def xoch(B, F, x, o0, y, r, k): B.box(F, x - r * .34, x + r * .34, o0, o0 + .12, y - r, y + r, k, 1, bot=True); B.box(F, x - r, x + r, o0, o0 + .13, y - r * .34, y + r * .34, k, 1, bot=True)
def kolonka(B, F, x, o, k):  # yoqilg'i quyish ustuni
    B.box(F, x - .7, x + .7, o - .45, o + .45, Y0, .14, 0xb9b4a8, back=True); B.box(F, x - .38, x + .38, o - .24, o + .24, .14, 1.75, 0xf3f4f4, back=True); B.box(F, x - .4, x + .4, o - .26, o + .26, 1.45, 1.8, k, back=True)
    for s in (-1, 1): F_ = F; B.box(F, x - .24, x + .24, o + s * .25 - .01, o + s * .25 + .01, 1.02, 1.36, 0x20262c, 1, back=True); B.box(F, x + s * .39 - .03, x + s * .39 + .03, o - .1, o + .1, .7, 1.3, 0x2a2f34, 1, back=True, bot=True)
def ayoqsh(n, t, i, st):  # zapravka: soyabon, ustunlar, kolonkalar va narx taxtasi
    k = {'METAN': 0x1f6fb5, 'PROPAN': 0xe07a1c}.get(t, [0xc4241d, 0x1f8a4c, 0x1d4f9c][i % 3])
    def ex(B, b, F, L, y, H, top):
        o1 = max(3.6, min(7.5, st + 1.2)); w = max(8.5, min(13, L + 3)); a0, a1 = L / 2 - w / 2, L / 2 + w / 2; h = 4.35
        for x in (a0 + 1.1, a1 - 1.1): B.box(F, x - .16, x + .16, o1 * .62 - .16, o1 * .62 + .16, Y0, h, 0xe9ebec, back=True); B.box(F, x - .34, x + .34, o1 * .62 - .34, o1 * .62 + .34, Y0, .55, k, back=True)
        B.box(F, a0, a1, .3, o1, h, h + .85, 0xf4f5f5, back=True, bot=True); B.box(F, a0 - .02, a1 + .02, .28, o1 + .02, h + .1, h + .38, k, back=True); [B.box(F, x - .5, x + .5, o1 * .5 - .3, o1 * .5 + .3, h - .03, h, 0xfff6df, 2, bot=True) for x in (L / 2 - w * .28, L / 2 + w * .28)]
        B.text(F, n, L / 2, o1 + .02, h + .42, .36, k, 0, .05, w - 1.5)
        if o1 > 4: [kolonka(B, F, L / 2 + s * w * .2, o1 * .62, k) for s in (-1, 1)]
        x = a1 + .9; o = max(1, o1 - .7); B.box(F, x - .62, x + .62, o - .12, o + .12, .6, 4.6, 0xf4f5f5, back=True, bot=True); B.box(F, x - .64, x + .64, o - .14, o + .14, 3.6, 4.6, k, back=True); B.text(F, t, x, o + .14, 3.95, .26, 0xffffff, 1, .02, 1.05); [B.box(F, x - .45, x + .45, o + .12, o + .14, .95 + j * .62, 1.38 + j * .62, 0x20262c, 1) for j in range(4)]; [B.box(F, x + s * .4 - .06, x + s * .4 + .06, o - .06, o + .06, Y0, .6, 0x8a9096, back=True) for s in (-1, 1)]
        B.toza = (B.toza or []) + [(*(lambda q: (q.x, q.z))(F(L / 2, 0, 0)), *F.n, w / 2 + 2, o1 + 1, w / 2 + 2, o1 + 1)]
    return savdo('MINI MARKET', 0xf2f4f4, k, 1, 3.5, ex=ex, bay=2.8, ls=.3, st=1, kat='market', joyi=.5)
def eshiklar(k):  # avtoservis: ko'tariladigan darvozalar
    def ex(B, b, F, L, y, H, top):
        n = max(1, int((L - .6) / 3.6)); m = L / n
        for j in range(n):
            c = (j + .5) * m; w = min(2.9, m - .5); B.box(F, c - w / 2 - .1, c + w / 2 + .1, .02, .1, Y0, 2.75, 0x5a6066); [B.box(F, c - w / 2, c + w / 2, .1, .13 + .02 * (q % 2), Y0 + q * .34, Y0 + (q + 1) * .34 - .02, k) for q in range(8)]
    return ex
def masjid2(n):  # mahalla masjidi: yashil-ko'k gumbaz, bitta minora, ravoqli ayvon
    def f(B, b, i):
        p = b['p']; W = 0xf4efe2; H = 5.4; base(B, p, 0xb9b09c, .5); body(B, p, .5, 1, dict(col=W, fh=H - .5, w=1.3, h=2.6, sill=1, gap=2.9, st=0, dep=.2), 0xfaf6ea, TQ); [naqsh(B, F, 0, F.l, .12, H - .75, .62, 0xeaf3f2) for F in edges(p) if F.l > 3]
        cornice(B, p, H + .4, 0xfaf6ea, .4, .5); B.flat(p, H + .35, 0x9b9a96); f_, R = rects(p); a0, a1, o0, o1 = R[0]; q = f_((a0 + a1) / 2, (o0 + o1) / 2, 0); r = min(a1 - a0, o1 - o0) * .33; dome(B, q.x, q.z, r, H + .35, [0x2f9e8f, 0x3a9fc4, 0x2f8f5c][i % 3], 28, .03, .55, W, .7, 8)
        F = edge(b); L = F.l; w = min(4.6, L - .6); c = L / 2; T = 6.9; G = F.sub(c - w / 2, 1.5, w); B.arch(G, 0, w, w / 2, w * .56, 3.1, 4.6, Y0 + .3, T, 0, 1.3, W, 0x1f8f9e, 0xeaf3f2, 10); [B.box(F, c + s * w / 2 - (.01 if s > 0 else 0), c + s * w / 2 + (0 if s > 0 else .01), 0, 1.5, Y0, T, W, back=True) for s in (-1, 1)]; B.box(F, c - w / 2, c + w / 2, 0, 1.49, T - .3, T, W, back=True); B.box(G, -.15, w + .15, -1.5, .15, T, T + .3, TQ, back=True, bot=True); B.box(G, .2, w - .2, .0, .06, T - .85, T - .15, 0x1257a6, 1, bot=True); naqsh(B, G, .2, w - .2, .06, T - 1.45, .5, 0xeaf3f2)
        B.box(F, c - w / 2, c + w / 2, 0, 2.2, Y0, Y0 + .3, 0xcfc7b7); B.door(G, w / 2, -1.24, Y0 + .3, min(1.8, w * .5), 2.6, 0x6b4a2a, 0x3a2716); B.text(G, n, w / 2, .06, T - .68, .36, 0xffe9a8, 0, .04, w - .6); q = F(L + 1.5, .6, 0); minora(B, q.x, q.z, 13, .72); B.solid.append([(q.x - .9, q.z - .9), (q.x + .9, q.z - .9), (q.x + .9, q.z + .9), (q.x - .9, q.z + .9)])
    return f
def bozorcha(n):  # kichik bozor: yopiq rasta binosi va oldida rangli soyabonli rastalar
    def ex(B, b, F, L, y, H, top):
        w = (L - 3.4) / 2; [rasta(B, F, *((.1, w) if s < 0 else (L - w, L - .1)), 2.4 + r * 5.2, r + (s > 0), None, [0x2a5f9a, 0x8a2a24, 0x2f6b4a][(r + (s > 0)) % 3]) for s in (-1, 1) for r in range(2)]
        for x in (L * .25, L * .75): rs(B, F, x, .07, H - 1.25, min(4.6, L * .36), min(4.6, L * .36) / 5.33, (1 if x < L / 2 else 1025, 545 if x < L / 2 else 449, 511 if x < L / 2 else 1535, 639 if x < L / 2 else 543))
        B.toza = (B.toza or []) + [(*(lambda q: (q.x, q.z))(F(L / 2, 0, 0)), *F.n, L / 2, 11, L / 2, 11)]
    return savdo(n, 0xf0e8d6, 0x1f7a4d, 1, 4.9, mode='tom', can=0x2f8f5c, big=3, ls=1.05, ex=ex, kat='uy', qop=2, joyi=0)
def qora_(B, F, L, y, H, k): B.box(F, .02, L - .02, 0, .08, H - .95, H - .05, k, bot=True); [B.box(F, x - .02, x + .02, .08, .1, H - .95, H - .05, mul(k, 1.5), 1) for x in np_(.1, L - .1, .5)]
def joy(n, k, st, a):  # nom, tur, yo'lgacha masofa, maydon -> yasovchi
    N, t = nomla(n); s = sum(map(ord, n)); pick = lambda l: l[s % len(l)]; low = n.lower(); keng = st > 4.5; F2 = lambda B, F, L, o: [stol(B, F, x, o) for x in ([L * .22, L * .78] if L > 7 else [L * .2])]
    if k in ('azs', 'metan'): return ayoqsh(N, t or 'AYOQSH', s, st)
    if k == 'mosque': return masjid2(N)
    if k == 'market': return bozorcha(n.upper())
    if k == 'idora': return idora(N if t is None else N + ' ' + t, pick([0x1d5fa8, 0x2f7a5a, 0x7a3b2c, 0x3f5f8e]))
    if k == 'bank':
        W, c, bg = {'TBC BANK': (0xf2f6f8, 0xffffff, 0x18a5d6), 'AGROBANK': (0xf2f4ee, 0xffffff, 0x1f7a3a), 'XALQ BANKI': (0xf2f4f7, 0xffffff, 0x1c4fa0), 'MILLIY BANK': (0xeef1f5, 0xffffff, 0x1a3a6e)}.get(N, (0xf4f3ee, 0xffffff, 0xb0341f))
        return savdo(N, W, c, 2, 3.5, mode='band', bg=bg, tr=bg, st=3, ls=.58, fr=0x6b7580, kat='idora', qop=2 if s % 2 else None, ex=lambda B, b, F, L, y, H, top: poster(B, F, .62, y + .7, .7, 1.5, bg, 'ATM') if L > 7 else None)
    if k == 'post': bg = 0x1b55a5 if s % 2 else 0x7a2f9a if 'uzum' in low else 0x1b55a5; return savdo(N, 0xf4f2ea, 0xffffff, 1, 4, mode='band', bg=bg, tr=bg, st=2, ls=.55, kat='idora', ex=lambda B, b, F, L, y, H, top: B.box(F, .5, 1, .02, .3, y + .9, y + 1.6, 0xf2b81c, back=True, bot=True))
    if k == 'hospital': c = pick([0x0f8f9c, 0x1f8f6a, 0x2f6fb5]); return savdo(N, 0xf6f9f9, c, 2 if a > 110 else 1, 3.6 if a > 110 else 4.6, ln2=t, mode='devor', gl=0 if a > 110 else 1, hood=c, st=3, ls=.6, tr=c, ex=lambda B, b, F, L, y, H, top: xoch(B, F, .85, .05, y + 2.0, .42, 0xc9302c))
    if k == 'apteka': return savdo(N, 0xf7f9f7, 0xffffff, 1, 4.4, ln2='DORIXONA', tr=0x1c8a4c, st=2, kat='dori', joyi=st, fr=0xf2f4f4, ex=lambda B, b, F, L, y, H, top: (B.box(F, L - .5, L - .42, 0, .9, H - 1.9, H - 1.0, 0x1c8a4c, 1, bot=True, back=True), xoch(B, F, L - .46, .95, H - 1.45, .42, 0x25c060)))
    if k in ('choyxona', 'taom', 'toyxona'):
        if k == 'toyxona': return savdo(N, 0xf5ecd8, 0xb8860b, 2, 4.7, ln2=t, sc2=0x7a4a14, mode='devor', can=0xc9a24a, tr=0xd9b45a, st=4, ls=.95, fr=0x8a6a2a, ex=lambda B, b, F, L, y, H, top: [B.lathe(*(lambda q: (q.x, q.z))(F(x, 1.45, 0)), [(.22, Y0), (.22, .4), (.16, .5), (.15, y + 2.8)], 0xfaf6ea, 10) for x in (L * .2, L * .4, L * .6, L * .8)])
        if k == 'choyxona': return savdo(N, pick([0xe8d5b0, 0xd9b48a, 0xefe2c4]), 0x6b2f14, 1, 5, ln2=t, sc2=0x8a4a1c, mode='devor', can=0x7a5233, hip=pick([0x8a3a2a, 0x6a4a34, 0x3e6a50]), st=2, ls=.7, fr=0x6b4a2a, kat='choy', qop=pick([1, 2, 0]), joyi=0, ex=lambda B, b, F, L, y, H, top: [sori(B, F, x, 3.4) for x in ((1.5, L - 1.5) if L > 7 else (1.5,))] if st > 5 else F2(B, F, L, 2.6) if keng else None)
        W, c, cn = pick([(0xf4ead6, 0xd8232a, 0x2c3036), (0xf2e6da, 0xd8232a, 0x3a2f2c), (0xfaf3e2, 0xd8641c, 0x2c3036), (0xe9d3b8, 0xd8232a, 0x5a1a20)]); G = lambda B, b, F, L, y, H, top: F2(B, F, L, 2.7) if keng else None
        if s % 5 < 3: return savdo(N, W, c, 1, 4.1, ln2=None, mode='tom', can=cn, tr=cn, st=2, ls=.95, fr=0x2c2622, kat='osh', qop=1, joyi=0 if keng else st, ex=lambda B, b, F, L, y, H, top: (qora_(B, F, L, y, H, cn), G(B, b, F, L, y, H, top), t and B.text(F, t, L / 2, .1, H - .62, .36, 0xffe24a, 0, .03, L - 2)))  # Karvon uslubi: mozaika g'isht, qora peshtoq, tomda qizil harflar
        return savdo(N, W, 0xffffff, 1, 4.8, ln2=t, can=cn, st=2, fr=0x3a2f2c, hip=pick([None, 0x8a3a2a, None]), kat='osh', qop=pick([0, 2]), joyi=0 if keng else st, ex=G)
    if k == 'salon': return savdo(N, 0xfaf1f3, 0xffffff, 1, 4.3, ln2=t, tr=pick([0xd0438a, 0x9a3f8f, 0xc2527a]), st=2, fr=0xe9e2e4, kat='salon', qop=pick([0, None]), joyi=st)
    if k == 'oyin': c = pick([0x35d0ff, 0x7cff5a, 0xff5ac4]); return savdo(N, 0x3a3d48, c, 1, 4.2, ln2=None, mode='band', bg=0x16181f, tr=0x16181f, st=2, ls=.6, fr=0x20232a, ex=lambda B, b, F, L, y, H, top: (B.box(F, .1, L - .1, .24, .28, H - .82, H - .77, c, 2), poster(B, F, .6, y + .8, .9, 1.5, 0x5a4fb0, 'PLAY')))
    if k == 'kindergarten':
        R = [0xe2574c, 0xf0b429, 0x3fa66b, 0x3a86c8, 0x9457b0]
        def ex(B, b, F, L, y, H, top): [disk(B, F, x + .4, y + .5, .26, .02, .08, R[j % 5], None, 10) for j, x in enumerate(q * .95 for q in range(int((L - .4) / .95))) if abs(x + .4 - L / 2) > 1.3]
        return savdo(N, pick([0xfde9a9, 0xfbe3c4, 0xd9ecf5]), pick(R), 2 if a > 120 else 1, 3.3 if a > 120 else 4.7, ln2=t, sc2=R[3], mode='devor', gl=0, hood=R[(s + 1) % 5], tr=R[(s + 3) % 5], hip=0xd8573f, st=2, ls=.6)
    if k == 'avto': c = pick([0xb0341f, 0x1d5fa8, 0x3a4046]); return savdo(N, 0xe6e8e8, 0xffffff, 1, 4.3, mode='band', bg=c, tr=c, st=0, ls=.6, kat='avto' if 'zapchas' in low else 'idora' if 'avtomaktab' in low else None, joyi=st, gl=1 if 'zapchas' in low or 'avtomaktab' in low else 0, ex=None if 'zapchas' in low or 'avtomaktab' in low else eshiklar(mul(c, 1.3)))
    if k == 'boshqa' and 'gilam' in low: return savdo(N, 0xf0ece4, 0xffffff, 1, 4.5, ln2=t, st=1, kat='gilam', qop=0, joyi=st, fr=0x4a2f22)
    if k == 'boshqa' and ('markaz' in low or 'academy' in low): c = pick([0x1d4f9c, 0x1f7a4d, 0x7a3f9a, 0xc25a1c]); return savdo(N, 0xf4f3ee, 0xffffff, 2, 3.4, ln2=None, mode='band', bg=c, tr=c, st=3, ls=.55, ex=lambda B, b, F, L, y, H, top: B.text(F, t or 'O‘QUV MARKAZI', L / 2, .08, H - .62, .36, c, 0, .05, L - 1.5))
    W, c, bg = pick([(0xf2ece0, 0xffffff, 0xc4401d), (0xf4f2ea, 0xffffff, 0x1d5fa8), (0xf6efda, 0xffffff, 0x1f7a4d), (0xeef0f2, 0xf6d21c, 0x2a2f36), (0xf7ede6, 0xffffff, 0x8a1f4d), (0xf4eee0, 0xffffff, 0x0f7f86)]); two = a > 170; X = pick([0, 1, 2]); kt = tur(low, 'oziq'); qp = pick([0, 2, None, 0, 1]); CK = pick([0x3a4046, 0x6a2a22, 0x2f4f6a])
    if X == 0 or two: return savdo(N, W, 0xffffff, 2 if two else 1, 3.9 if two else 4.5, ln2=t, tr=CK, st=2, kat=kt, qop=qp, joyi=st, fr=pick([0x4a2f22, 0x3a4046, 0xe9ecee]))
    if X == 1: return savdo(N, W, pick([0xd8232a, 0xd8641c]), 1, 4.3, mode='tom', can=CK, st=2, ls=.85, kat=kt, qop=qp if qp is not None else 1, joyi=st, fr=0x4a2f22, ex=lambda B, b, F, L, y, H, top: [afisha(B, F, x, .02, y + 2.98, .78, 1.25, KAT[kt][2][j % len(KAT[kt][2])]) for j, x in enumerate(np_(.6, L - .6, 2.4)) if KAT[kt][2]] and None)
    return savdo(N, W, 0xffffff, 1, 4.9, ln2=t, can=CK, hip=pick([0x9b3f2e, 0x35608a, 0x3e6a50, 0x8f918f]), st=2, kat=kt, qop=qp, joyi=st, fr=0x4a2f22)
