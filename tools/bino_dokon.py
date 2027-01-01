# Do'kon oldi: atlasdagi (tools/dokon.py) vitrina, banner, afisha va oldiga terilgan mollar. bino.py ichida o'qiladi.
def rs(B, F, a, o, y, w, h, r):  # devordagi rasm: a - markaz, r - atlasdagi piksel (x0, y0, x1, y1)
    q = F(a, o, y); B.shop.append((q.x, q.y, q.z, F.u[0], F.u[1], w, h, r[0] / 2048, 1 - r[3] / 2048, r[2] / 2048, 1 - r[1] / 2048))
def rq(B, a, b, c, d, r): B.shop.append((*a, *b, *c, *d, r[0] / 2048, 1 - r[3] / 2048, r[2] / 2048, 1 - r[1] / 2048))  # qiya yuzadagi rasm
VT = ['oziq', 'ichimlik', 'dori', 'kiyim', 'telefon', 'xojalik', 'kafe', 'shirin', 'salon', 'gilam', 'gosht', 'idora']
def vitr(B, F, a, o, y, w, h, n, s=.5):  # vitrina; nisbatiga qarab rasmning bir qismi olinadi
    k = VT.index(n); W = min(337, 252 * w / h); x = k % 6 * 341 + 2 + (337 - W) * s; rs(B, F, a, o, y, w, h, (x, 930 + k // 6 * 256, x + W, 1182 + k // 6 * 256))
def lenta(B, F, a0, a1, o, y, h, k):  # uzun banner: ikki chetida rasm, o'rtasi cho'ziladi
    if k > 19: k -= 20; rs(B, F, (a0 + a1) / 2, o, y, a1 - a0, h, (k % 4 * 512 + 160, 641 + k // 4 * 96, k % 4 * 512 + 350, 735 + k // 4 * 96)); return 0  # rasmsiz banner
    x, z = k % 4 * 512, 641 + k // 4 * 96; p = min(h * 156 / 94, (a1 - a0) * .3); [rs(B, F, c, o, y, w, h, (x + u, z, x + v, z + 94)) for c, w, u, v in ((a0 + p / 2, p, 1, 157), ((a0 + a1) / 2, a1 - a0 - 2 * p, 157, 355), (a1 - p / 2, p, 355, 511))]; return p
def nomi(B, F, t, a, o, y, h, c, mw, sh=0x1a1410):  # banner ustidagi yozuv, soyasi bilan
    B.text(F, t, a + .035, o, y - .035, h, sh, 0, .006, mw); B.text(F, t, a, o + .01, y, h, c, 0, .02, mw)
def afisha(B, F, a, o, y, w, h, k): rs(B, F, a, o, y, w, h, (593 + k * 160, 1441, 751 + k * 160, 1695))
def qopla(B, F, a0, a1, o, y0, y1, k):  # devor qoplamasi: 0 siding, 1 mozaika g'isht, 2 tosh
    n = max(1, round((a1 - a0) / 2.4)); m = (a1 - a0) / n; r = max(1, round((y1 - y0) / 2.4)) if y1 - y0 > 3.4 else 1; e = (y1 - y0) / r
    for i in range(n):
        for j in range(r): rs(B, F, a0 + (i + .5) * m, o, y0 + j * e, m, e, (1281 + k * 256, 1951 - min(254, e * 106), 1281 + k * 256 + min(254, m * 106), 1951))
def muzlat(B, F, a, o, k, g=-.1):  # ichimlik muzlatkichi
    B.box(F, a - .38, a + .38, o, o + .66, g, g + 1.98, [0x1f4fb0, 0x1f8a3a, 0xc4201c][k], back=True); rs(B, F, a, o + .665, g + .02, .74, 1.94, (k * 112 + 1, 1441, k * 112 + 111, 1695))
def sandiq(B, F, a, o, g=-.1): B.box(F, a - .65, a + .65, o, o + .66, g, g + .86, 0xe23c6e, back=True, top=0xe9f0f4); rs(B, F, a, o + .665, g + .04, 1.28, .8, (337, 1441, 591, 1567)); B.box(F, a - .68, a + .68, o - .02, o + .68, g + .84, g + .9, 0xf2f4f5, back=True)
def suvlar(B, F, a, o, w=1.1, h=.85, g=-.1): B.box(F, a - w / 2, a + w / 2, o, o + .5, g, g + h, 0x9fc4d4, back=True, top=0xc8dce4); rs(B, F, a, o + .505, g, w, h, (337, 1569, 337 + min(254, 230 * w), 1569 + min(126, 148 * h)))
def yashiklar(B, F, a0, a1, o, g=-.1, old=None):  # qiya peshtaxtada ikki qator meva-sabzavot, narx taxtachalari bilan
    n = max(2, round((a1 - a0) / .56)); m = (a1 - a0) / n; s = random.randrange(8)
    for r in (0, 1):
        z0, z1, y0, y1 = o + .98 - r * .5, o + .5 - r * .5, g + .5 + r * .34, g + .66 + r * .34
        for i in range(n): k = (s + i * 3 + r * 5) % 8; x = a0 + i * m; rq(B, F(x + .02, z0, y0), F(x + m - .02, z0, y0), F(x + m - .02, z1, y1), F(x + .02, z1, y1), (k % 4 * 128 + 2, 1698 + k // 4 * 128, k % 4 * 128 + 126, 1822 + k // 4 * 128))
        B.box(F, a0, a1, z0, z0 + .03, y0 - .14, y0 + .05, 0xa9793f, 1)
        for i in range(n + 1): x = a0 + i * m; B.quad(F(x - .015, z0 + .01, y0 + .05), F(x + .015, z0 + .01, y0 + .05), F(x + .015, z1, y1 + .05), F(x - .015, z1, y1 + .05), 0x8a6030, 1)
        for i in range(r, n, 2): rs(B, F, a0 + (i + .5) * m, z0 + .035, y0 - .04, .24, .24, (1025 + (s + i) % 8 * 96, 1953, 1119 + (s + i) % 8 * 96, 2047))
    B.quad(F(a0, o + .5, g + .5), F(a0, o + .98, g + .5), F(a0, o + .98, g), F(a0, o + .5, g), 0x7a5a34, 1)
    if old is None: B.box(F, a0 + .02, a1 - .02, o + .1, o + .96, g, g + .36, 0x8a6438, 1, back=True)
    else: B.box(F, a0, a1, o + .1, o + .96, g, g + .36, 0xe9e6dc, 1, back=True); L = a1 - a0; q = max(1, round(L / 1.9)); [rs(B, F, a0 + (i + .5) * L / q, o + 1.0, g, L / q, .42, (513, 1697 + old % 2 * 128, 1023, 1823 + old % 2 * 128) if old < 2 else (1026, 1698, 1278, 1790)) for i in range(q)]
def soyabon(B, F, a, o, k, g=-.1):  # dumaloq soyabon
    q = F(a, o, 0); B.lathe(q.x, q.z, [(.03, g), (.03, 2.3)], 0xe9e9e6, 6, 1); n = 8; T = V((q.x, 2.62, q.z)); P = [V((q.x + math.cos(i / n * 6.2832) * 1.25, 2.14, q.z + math.sin(i / n * 6.2832) * 1.25)) for i in range(n + 1)]
    for i in range(n): c = k if i % 2 else 0xf4f1ea; B.quad(P[i + 1], P[i], T, None, c, 1); B.quad(P[i], P[i + 1], T, None, mul(c, .6), 1)
def taxta(B, F, a, o, k, g=-.1):  # yo'lakdagi reklama taxtasi
    for s in (1, -1): e = .24 * s; B.quad(*[(F(a - .3, o + e, g), F(a + .3, o + e, g), F(a + .3, o, g + 1.1), F(a - .3, o, g + 1.1)), (F(a + .3, o + e, g), F(a - .3, o + e, g), F(a - .3, o, g + 1.1), F(a + .3, o, g + 1.1))][s < 0], 0xf0eee8, 1)
    rq(B, F(a - .28, o + .25, g + .04), F(a + .28, o + .25, g + .04), F(a + .28, o + .02, g + 1.07), F(a - .28, o + .02, g + 1.07), (593 + k * 160, 1441, 751 + k * 160, 1695))
def gulchelak(B, F, a, o, c, g=-.1):
    q = F(a, o, 0); B.lathe(q.x, q.z, [(.13, g), (.17, g + .34)], 0x2f7a5a, 9, 1)
    for i in range(7): t, r = i * 2.4, .05 + .022 * i; B.lathe(q.x + math.cos(t) * r, q.z + math.sin(t) * r, [(.001, g + .5), (.075, g + .58 + .02 * (i % 3)), (.001, g + .66 + .02 * (i % 3))], c if i % 3 else 0xffffff, 5, 1)
def kafel(B, F, a, w, o, y):  # kafel yotqizilgan zina usti
    n = max(1, round(w / 2.6)); m = w / n; [rq(B, F(a - w / 2 + i * m, o, y), F(a - w / 2 + (i + 1) * m, o, y), F(a - w / 2 + (i + 1) * m, .02, y), F(a - w / 2 + i * m, .02, y), (1793, 1953, 1793 + min(254, m * 98), 1953 + min(94, o * 72))) for i in range(n)]
# tur: vitrinalar, banner raqami (-1 - bannersiz), afishalar, oldidagi mollar
KAT = {'oziq': (('oziq', 'ichimlik', 'oziq'), 0, (2, 0), 'msfy'), 'market': (('ichimlik', 'oziq', 'shirin'), 1, (2, 3), 'mmsfy'), 'uy': (('oziq', 'ichimlik'), 2, (2, 1), 'mfy'), 'dori': (('dori', 'dori'), 3, (6,), ''), 'kiyim': (('kiyim', 'kiyim'), 4, (0, 7), 't'), 'telefon': (('telefon', 'telefon'), 5, (1, 7), 't'), 'xojalik': (('xojalik', 'xojalik'), 6, (4,), 'c'), 'osh': (('kafe', 'kafe'), 7, (5,), 'mt'), 'choy': (('kafe', 'kafe'), 8, (5,), 't'), 'salon': (('salon', 'salon'), 9, (8,), 'g'), 'shirin': (('shirin', 'shirin'), 10, (3,), 's'), 'avto': (('xojalik', 'xojalik'), 11, (), 'c'), 'gilam': (('gilam', 'gilam'), 28, (0, 7), 't'), 'gosht': (('gosht', 'gosht'), 7, (), 's'), 'idora': (('idora', 'idora'), -1, (), ''), 'kitob': (('xojalik', 'telefon'), 2, (1,), 't')}
def mollar(B, F, L, band, T, af, joyi):  # do'kon oldiga terilgan mollar; band - zina egallagan oraliq, joyi - yo'lgacha masofa
    L_ = [(.25, band[0] - .15), (band[1] + .15, L - .25)]; deep = joyi > 2.2; random.shuffle(L_); T = list(T)
    for a0, a1 in L_:
        x = a0
        while T and a1 - x > .8:
            t = T.pop(0)
            if t == 'm': muzlat(B, F, x + .42, .12, random.randrange(3)); x += .9
            elif t == 's' and a1 - x > 1.4: sandiq(B, F, x + .7, .12); x += 1.5
            elif t == 'f' and a1 - x > 1.2: suvlar(B, F, x + .6, .1, 1.1, random.choice([.6, .85])); x += 1.25
            elif t == 'y' and a1 - x > 1.3 and joyi > 1.6: w = min(a1 - x, 2.9); yashiklar(B, F, x, x + w, .15); soyabon(B, F, x + w / 2, 1.3, random.choice([0xc4241d, 0x1d6fb5, 0x1f8a4c])) if deep and random.random() < .6 else None; x += w + .2
            elif t == 't' and joyi > 1.5: taxta(B, F, x + .4, 1.15 if deep else .7, af[0] if af else 1); x += .9
            elif t == 'g': [gulchelak(B, F, x + .2 + j * .42, .35, c) for j, c in enumerate((0xd22040, 0xf7a0c0))]; x += 1
            elif t == 'c':
                for j, c in enumerate((0x1f6fc0, 0xd22020, 0xf2b01c, 0x1f9a4a)):
                    if x + j * .5 + .5 < a1: q = F(x + .25 + j * .5, .4, 0); [B.lathe(q.x, q.z, [(.17, -.1 + .09 * i), (.22, .16 + .09 * i)], c, 10, 1) for i in range(4)]
                x += 2.1
def rasta(B, F, a0, a1, o, old=0, yoz=None, k=0x3a4046):  # bozor rastasi: tunuka soyabon, orqada tokcha, oldida mevalar; yoz - peshtoqdagi uzun banner
    for x in np_(a0, a1, 2.6): B.box(F, x - .04, x + .04, o + 1.66, o + 1.74, -.1, 2.62, 0xb9c0c6, 1, back=True); B.box(F, x - .04, x + .04, o, o + .08, -.1, 2.95, 0xb9c0c6, 1, back=True)
    P = [F(a0 - .2, o + 2.0, 2.58), F(a1 + .2, o + 2.0, 2.58), F(a1 + .2, o - .1, 3.0), F(a0 - .2, o - .1, 3.0)]; B.quad(*P, k); B.quad(*P[::-1], mul(k, .8)); n = max(2, round((a1 - a0) / .6))
    for i in range(n + 1): x = a0 - .18 + (a1 - a0 + .36) * i / n; B.quad(F(x - .03, o + 2.0, 2.61), F(x + .03, o + 2.0, 2.61), F(x + .03, o - .1, 3.03), F(x - .03, o - .1, 3.03), mul(k, 1.35), 1)
    B.quad(F(a0, o + .02, -.1), F(a1, o + .02, -.1), F(a1, o + .02, 2.9), F(a0, o + .02, 2.9), 0xd9dcd8); B.quad(F(a1, o, -.1), F(a0, o, -.1), F(a0, o, 2.9), F(a1, o, 2.9), 0xa8b0b4); q = max(1, round((a1 - a0) / 2.8)); m = (a1 - a0) / q; [vitr(B, F, a0 + (i + .5) * m, o + .04, .72, m - .06, 1.75, ['oziq', 'ichimlik', 'shirin', 'oziq'][(i + old) % 4], .5) for i in range(q)]
    yashiklar(B, F, a0 + .05, a1 - .05, o + .72, old=old)
    if yoz: B.box(F, a0 - .2, a1 + .2, o + 2.0, o + 2.06, 2.5, 3.2, k, bot=True, back=True); rs(B, F, (a0 + a1) / 2, o + 2.065, 2.52, a1 - a0 + .36, .66, (1, 1953, 1023, 2047))
    else: q = max(1, round((a1 - a0) / 1.6)); m = (a1 - a0 + .4) / q; [rs(B, F, a0 - .2 + (i + .5) * m, o + 2.01, 2.3, m, .32, (1026, 1698 + 60 * (old % 3), 1278, 1746 + 60 * (old % 3))) for i in range(q)]
def np_(a, b, d): n = max(1, round((b - a) / d)); return [a + .05 + (b - a - .1) * i / n for i in range(n + 1)]
def tur(n, k):  # nomidan do'kon turi
    for t, w in (('market', ('supermarket', 'market')), ('kiyim', ('brand', 'chevar', 'kiyim')), ('telefon', ('mobile', 'ishonch', 'kredit', 'savdo markazi', 'yengil savdo')), ('xojalik', ('tunikafon', 'akfa', 'quruvchi')), ('shirin', ('sladkiy',)), ('choy', ('chinni',)), ('gilam', ('mebel', 'gilam')), ('kitob', ('kitob',))):
        if any(q in n for q in w): return t
    return k
