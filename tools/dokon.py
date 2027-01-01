# Do'kon atlasi: vitrina, rasmli banner, muzlatkich, afisha, meva yashigi, devor qoplamasi. Mollar tools/dokon_3d.py da chizilgan.
# Ishlatish: python tools/dokon.py rasmlar_papkasi shriftlar_papkasi bino/   (Pillow, numpy). Joylashuvi bino_dokon.py dagi AT bilan bir xil.
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
SRC, FNT, OUT = sys.argv[1:4]; R = random.Random(7); N = 2048; A = Image.new('RGB', (N, N), (140, 132, 120)); E = Image.new('RGB', (N, N))
im = lambda n: Image.open(f'{SRC}/{n}.png').convert('RGBA')
def font(n, s, w=None):
    f = ImageFont.truetype(f'{FNT}/{n}.ttf', s)
    if w: f.set_variation_by_axes([w])
    return f
def grad(w, h, a, b, ver=1):
    t = np.linspace(0, 1, h if ver else w)[:, None]; g = np.array(a) * (1 - t) + np.array(b) * t; g = np.broadcast_to(g[:, None] if ver else g[None], (h, w, 3)); return Image.fromarray(g.astype('u1'))
rgb = lambda h: (h >> 16 & 255, h >> 8 & 255, h & 255); mul = lambda c, k: tuple(max(0, min(255, int(v * k))) for v in c)
def matn(d, x, y, t, mx, mh, f, fill, out=None, ow=3, w=None, anc='mm', sh=None):
    s = mh
    while s > 6:
        F = font(f, s, w); b = d.textbbox((0, 0), t, font=F, stroke_width=ow if out else 0)
        if b[2] - b[0] <= mx and b[3] - b[1] <= mh: break
        s -= 1
    if sh: d.text((x + 3, y + 3), t, font=F, fill=sh, anchor=anc, stroke_width=ow if out else 0, stroke_fill=sh)
    d.text((x, y), t, font=F, fill=fill, anchor=anc, stroke_width=ow if out else 0, stroke_fill=out); return s
def crop(i): b = i.getbbox(); return i.crop(b)
def qoy(D, i, x, y, h, soya=1):  # mahsulot to'plami, past markazi (x, y)
    i = crop(i); w = round(i.width * h / i.height); i = i.resize((w, round(h)), 1)
    if soya: s = Image.new('RGBA', D.size); q = Image.new('RGBA', i.size, (0, 0, 0, 120)); q.putalpha(i.getchannel('A').point(lambda v: v * .5)); s.paste(q, (round(x - w / 2) + 4, round(y - h) + 4), q); D.paste(s.filter(ImageFilter.GaussianBlur(4)), (0, 0), s.filter(ImageFilter.GaussianBlur(4)))
    D.paste(i, (round(x - w / 2), round(y - h)), i); return w
def nur(w, h, c, k=12, cx=.5, cy=.6, a=46):  # bannerdagi nurli fon
    g = Image.new('RGB', (w, h), c); o = Image.new('L', (w, h)); d = ImageDraw.Draw(o); X, Y = w * cx, h * cy; r = w + h
    for i in range(k): t = i / k * 2 * math.pi; d.polygon([(X, Y), (X + r * math.cos(t), Y + r * math.sin(t)), (X + r * math.cos(t + math.pi / k), Y + r * math.sin(t + math.pi / k))], fill=a)
    g.paste(mul(c, 1.5), (0, 0), o); return Image.blend(g, grad(w, h, mul(c, 1.25), mul(c, .6)), .45)
def put(i, x, y, em=0, t=(1, 1, 1)):
    A.paste(i.convert('RGB'), (x, y))
    if em: a = np.asarray(i.convert('RGB'), 'f') * em * np.array(t); E.paste(Image.fromarray(a.clip(0, 255).astype('u1')), (x, y))
# ---- bannerlar ----
B16 = [('OZIQ-OVQAT', 0x1f8a3f, ('oziq', 'meva'), 0xffffff, 0x0d4a1e, 'RussoOne-Regular'), ('DORIXONA', 0x0c8f6a, ('dori', 'dori'), 0xffffff, 0x06543e, 'RussoOne-Regular'), ('SOMSA', 0xc4401d, ('somsa', 'choy'), 0xffe24a, 0x6a1408, 'AlfaSlabOne-Regular'), ('ISSIQ NON', 0x8a4b1f, ('somsa', 'somsa'), 0xffe7b0, 0x3a1a08, 'Lobster-Regular'),
       ('Choyxona', 0x1d4f8c, ('choy', 'somsa'), 0xffffff, 0x0c2850, 'Lobster-Regular'), ('SARTAROSHXONA', 0x3a2a5e, ('gozal', 'gozal'), 0xffffff, 0x1a1030, 'Oswald'), ('GO‘SHT DO‘KONI', 0xa81e22, ('gosht', 'gosht'), 0xffffff, 0x4a080a, 'RussoOne-Regular'), ('TELEFON SERVIS', 0x1565c0, ('telefon', 'telefon'), 0xffffff, 0x08305e, 'RussoOne-Regular'),
       ('OSH MARKAZI', 0xb3151b, ('osh', 'kabob'), 0xffe14a, 0x4a0508, 'AlfaSlabOne-Regular'), ('KIYIM-KECHAK', 0x2b2b33, ('kiyim', 'kiyim'), 0xffd76a, 0x0a0a0c, 'Oswald'), ('Gullar', 0xc2407c, ('gul', 'gul'), 0xffffff, 0x6a1840, 'Pacifico-Regular'), ('QURILISH MOLLARI', 0xe0a400, ('xojalik', 'xojalik'), 0xc41e1e, 0xffffff, 'RussoOne-Regular'),
       ('MEVA-SABZAVOT', 0x4d9a1f, ('meva', 'sabzavot'), 0xffffff, 0x1f4a0a, 'AlfaSlabOne-Regular'), ('AVTO QISMLAR', 0x26323e, ('avto', 'avto'), 0xffd23d, 0x0a0f14, 'RussoOne-Regular'), ('KANSTOVAR', 0xe0691a, ('kitob', 'kitob'), 0xffffff, 0x7a2c04, 'RussoOne-Regular'), ('MINI MARKET', 0xd22a22, ('ichimlik', 'oziq'), 0xffffff, 0x5e0a08, 'RussoOne-Regular')]
def banner(t, c, m, fg, ol, f, w=512, h=96):
    D = nur(w, h, rgb(c), 14, .5, .9); d = ImageDraw.Draw(D); d.rectangle((0, h - 7, w, h), fill=mul(rgb(c), .55)); d.rectangle((0, h - 9, w, h - 8), fill=(255, 255, 255)); i, j = im('b_' + m[0]), im('b_' + m[1]); u, v = (min(h * .8, 148 * q.height / q.width) for q in (crop(i), crop(j))); g = [crop(q).width * r / crop(q).height for q, r in ((i, u), (j, v))]; a = qoy(D, i, 6 + g[0] / 2, h - 5, u); b = qoy(D, j, w - 6 - g[1] / 2, h - 5, v)
    if t: matn(ImageDraw.Draw(D), (a + w - b) / 2, h * .47, t, w - a - b - 34, 58, f, rgb(fg), rgb(ol), 4, 700 if f == 'Oswald' else None, sh=mul(rgb(c), .4))
    return D
for k, q in enumerate(B16): D = banner(*q); put(D, k % 4 * 512, 256 + k // 4 * 96, .55)
# nomli joylar uchun: o'rtasi bo'sh (nomi 3D harf bilan yoziladi)
B12 = [(0x1f8a3f, ('oziq', 'meva')), (0xc4401d, ('ichimlik', 'oziq')), (0x1d5fa8, ('ichimlik', 'sabzavot')), (0x0c8f6a, ('dori', 'dori')), (0x2b2b33, ('kiyim', 'kiyim')), (0x1565c0, ('telefon', 'telefon')), (0xd89a00, ('xojalik', 'xojalik')), (0xb3151b, ('osh', 'kabob')), (0x7a3a1c, ('choy', 'somsa')), (0xc2407c, ('gozal', 'gul')), (0xb0507a, ('shirin', 'shirin')), (0x26323e, ('avto', 'avto'))]
for k, (c, m) in enumerate(B12): put(banner('', c, m, 0, 0, ''), k % 4 * 512, 640 + k // 4 * 96, .55)
# ---- vitrinalar: ichkari ko'rinishi ustiga oynadagi aks ----
VT = ['oziq', 'ichimlik', 'dori', 'kiyim', 'telefon', 'xojalik', 'kafe', 'shirin', 'salon', 'gilam', 'gosht', 'idora']
def oyna(n, w, h, k=.1):
    V = im('v_' + n).convert('RGB'); s = max(w / V.width, h / V.height); V = V.resize((math.ceil(V.width * s), math.ceil(V.height * s)), 1); x = (V.width - w) // 2; V = V.crop((x, V.height - h, x + w, V.height)); em = V; V = ImageEnhance.Brightness(V).enhance(.84); o = Image.new('L', (w, h)); d = ImageDraw.Draw(o)
    for a, b, q in ((.1, .22, 70), (.27, .31, 50), (.66, .84, 60)): d.polygon([(w * a, 0), (w * b, 0), (w * (b - .28), h), (w * (a - .28), h)], fill=q)
    V = Image.blend(V, grad(w, h, (168, 190, 208), (84, 92, 98)), k); V.paste((205, 220, 232), (0, 0), o.filter(ImageFilter.GaussianBlur(5))); return V, em
for k, n in enumerate(VT): V, e = oyna(n, 341, 256); x, y = k % 6 * 341, 928 + k // 6 * 256; A.paste(V, (x, y)); E.paste(ImageEnhance.Brightness(e).enhance(.95), (x, y))
# ---- eski 16 katak (binosi oddiy qolgan do'konlar uchun): yozuv, vitrina, eshik ----
MOS = ['oziq', 'dori', 'kafe', 'shirin', 'kafe', 'salon', 'gosht', 'telefon', 'kafe', 'kiyim', 'salon', 'xojalik', 'oziq', 'xojalik', 'kiyim', 'ichimlik']
for k in range(16):
    x = k * 128; D = Image.new('RGB', (128, 256), [(216, 207, 189), (203, 183, 154), (230, 225, 214), (191, 174, 152)][k % 4]); V, e = oyna(MOS[k], 112, 134); M = Image.new('RGB', (128, 256)); b = A.crop((k % 4 * 512, 256 + k // 4 * 96, k % 4 * 512 + 512, 352 + k // 4 * 96)).resize((122, 30), 1); D.paste(b, (3, 42)); M.paste(ImageEnhance.Brightness(b).enhance(.6), (3, 42)); d = ImageDraw.Draw(D)
    D.paste(V, (8, 96)); M.paste(e, (8, 96)); D.paste(V.resize((34, 158), 1, (40, 0, 74, 134)), (86, 96)); [d.rectangle(q, outline=(232, 232, 228), width=2) for q in ((7, 95, 46, 231), (46, 95, 84, 231), (85, 95, 121, 255))]; A.paste(D, (x, 0)); E.paste(M, (x, 0))
# ---- muzlatkichlar ----
for k, (c, t) in enumerate(((0x1f4fb0, 'SOVUQ'), (0x1f8a3a, 'SUVLAR'), (0xc4201c, 'MUZDEK'))):
    V = im('v_ichimlik').convert('RGB').resize((512, 384), 1); w = 112; D = Image.new('RGB', (w, 256), rgb(c)); d = ImageDraw.Draw(D); q = V.crop((20 + k * 130, 50, 20 + k * 130 + 130, 290)).resize((96, 196), 1); D.paste(ImageEnhance.Brightness(q).enhance(.95), (8, 42)); d.rectangle((8, 42, 103, 237), outline=(34, 38, 44), width=3); d.rectangle((54, 42, 57, 237), fill=(34, 38, 44)); matn(d, 56, 21, t, 96, 26, 'RussoOne-Regular', (255, 255, 255)); d.rectangle((0, 243, w, 256), fill=(30, 32, 36)); [d.line((8, 246 + j * 3, 104, 246 + j * 3), fill=(80, 84, 90)) for j in range(3)]; put(D, k * 112, 1440, .7)
# ---- muzqaymoq sandig'i, suv g'aramlari ----
D = nur(256, 128, (226, 60, 110), 16, .8, .9); qoy(D, im('b_shirin'), 62, 122, 74); matn(ImageDraw.Draw(D), 170, 48, 'Muzqaymoq', 150, 50, 'Pacifico-Regular', (255, 255, 255), (150, 20, 60), 3); ImageDraw.Draw(D).rectangle((0, 0, 255, 9), fill=(238, 240, 242)); put(D, 336, 1440, .25)
V = im('v_ichimlik').convert('RGB').resize((512, 384), 1); D = Image.new('RGB', (256, 128)); d = ImageDraw.Draw(D)
for i in range(4):
    for j in range(4): x = (i * 97 + j * 61) % 320 + 20; y = 52 + 72 * ((i + j) % 4); D.paste(V.crop((x, y, x + 80, y + 66)).resize((64, 32), 1), (i * 64, j * 32)); d.rectangle((i * 64, j * 32, i * 64 + 63, j * 32 + 31), outline=(235, 240, 244), width=1)
put(D, 336, 1568, .12)
# ---- afishalar ----
AF = [('SKIDKA', '-50%', 0xe8c51c, 0xc4201c, 'kiyim'), ('YANGI', 'MAHSULOT', 0x1f6fc0, 0xffffff, 'telefon'), ('ARZON', 'NARXLAR', 0xc4201c, 0xffe24a, 'oziq'), ('SHIRINLIK', 'VA TORTLAR', 0xe887a8, 0xffffff, 'shirin'), ('ASBOB', 'USKUNA', 0xf0f0ec, 0xc4201c, 'xojalik'), ('MILLIY', 'TAOMLAR', 0x6a1a14, 0xffd76a, 'osh'), ('DORI', 'DARMON', 0xf4faf7, 0x0c8f6a, 'dori'), ('KREDIT', '0%', 0xf2b01c, 0x1d2a5a, 'telefon'), ('GO‘ZALLIK', 'SALONI', 0x3a1f3a, 0xf2c8d8, 'gozal')]
for k, (a, b, c, f, m) in enumerate(AF):
    D = nur(160, 256, rgb(c), 10, .5, .7); d = ImageDraw.Draw(D); matn(d, 80, 34, a, 144, 44, 'RussoOne-Regular', rgb(f)); matn(d, 80, 82, b, 144, 54, 'RussoOne-Regular', rgb(f)); qoy(D, im('b_' + m), 80, 226, min(110, 146 * crop(im('b_' + m)).height / crop(im('b_' + m)).width)); ImageDraw.Draw(D).rectangle((0, 234, 160, 256), fill=mul(rgb(f), .9)); put(D, 592 + k * 160, 1440, .4)
# ---- yashik ustidagi mevalar ----
for k, n in enumerate(['olma', 'apelsin', 'pomidor', 'kartoshka', 'limon', 'karam', 'piyoz', 'uzum']): put(im('t_' + n).resize((128, 128)), k % 4 * 128, 1696 + k // 4 * 128, .1)
# ---- rasta old tomoni ----
for k, L in enumerate((('meva', 'sabzavot', 'meva'), ('oziq', 'meva', 'ichimlik'))):
    D = nur(512, 128, [(70, 140, 40), (36, 110, 170)][k], 22, .5, 1.2); [qoy(D, im('b_' + n), 86 + j * 170, 122, min(104, 160 * crop(im('b_' + n)).height / crop(im('b_' + n)).width)) for j, n in enumerate(L)]; put(D, 512, 1696 + k * 128, .12)
# ---- atlas mato (ikat) ----
q = np.zeros((256, 256, 3), 'u1'); C = np.array([(200, 30, 50), (250, 246, 238), (28, 78, 170), (246, 190, 40), (250, 246, 238), (30, 140, 90)]); y, x = np.mgrid[0:256, 0:256]; u = np.abs((x % 64) - 32); tish = (np.random.default_rng(3).random(256) * 9)[x]; v = (y + u * 1.5 + tish + (x // 64 % 2) * 40) % 128; q[:] = C[(v / 128 * 6).astype(int) % 6]; put(Image.fromarray(q).filter(ImageFilter.GaussianBlur(.7)), 1024, 1696, .1)
# ---- devor qoplamalari ----
D = Image.new('RGB', (256, 256), (216, 205, 178)); d = ImageDraw.Draw(D)
for j in range(16): d.rectangle((0, j * 16, 255, j * 16 + 14), fill=mul((222, 211, 184), .98 + .04 * (j % 2))); d.line((0, j * 16 + 15, 255, j * 16 + 15), fill=(150, 140, 118)); d.line((0, j * 16, 255, j * 16), fill=(238, 230, 208))
put(D, 1280, 1696, .03)
D = Image.new('RGB', (256, 256), (96, 88, 78)); d = ImageDraw.Draw(D)
for j in range(32):
    for i in range(-1, 9): c = R.choice([(226, 222, 212), (196, 160, 112), (120, 84, 56), (64, 54, 48), (214, 200, 176), (168, 126, 84)]); X = i * 32 + j % 2 * 16; d.rectangle((X, j * 8, X + 30, j * 8 + 6), fill=mul(c, R.uniform(.88, 1.06)))
put(D, 1536, 1696, .03)
D = Image.new('RGB', (256, 256), (178, 164, 136)); d = ImageDraw.Draw(D)
for j in range(6):
    for i in range(-1, 5): X = i * 64 + j % 2 * 32; c = mul((226, 211, 178), R.uniform(.92, 1.05)); d.rectangle((X + 1, j * 43 + 1, X + 62, j * 43 + 41), fill=c); [d.point((X + R.randrange(2, 62), j * 43 + R.randrange(2, 41)), fill=mul(c, R.uniform(.82, .95))) for _ in range(90)]
put(D, 1792, 1696, .03)
# ---- uzun banner, narx taxtachalari, kafel ----
D = nur(1024, 96, (48, 60, 150), 30, .5, .5); qoy(D, im('b_meva'), 70, 92, 80); qoy(D, im('b_oziq'), 954, 92, 80); matn(ImageDraw.Draw(D), 512, 46, 'ARZONLASHTIRILGAN YARMARKA', 740, 60, 'RussoOne-Regular', (255, 255, 255), (20, 24, 80), 3); put(D, 0, 1952, .4)
for k, (a, b) in enumerate((('SABZI', '3 000'), ('OLMA', '9 000'), ('PIYOZ', '2 500'), ('BANAN', '18 000'), ('KARTOSHKA', '4 000'), ('LIMON', '15 000'), ('POMIDOR', '12 000'), ('SHAKAR', '11 000'))): D = Image.new('RGB', (96, 96), (250, 250, 246)); d = ImageDraw.Draw(D); d.rectangle((2, 2, 93, 93), outline=(196, 32, 28), width=4); matn(d, 48, 28, a, 80, 26, 'Oswald', (30, 30, 34), w=700); matn(d, 48, 64, b, 82, 36, 'Oswald', (196, 32, 28), w=700); put(D, 1024 + k * 96, 1952, .15)
D = Image.new('RGB', (256, 96), (120, 92, 72)); d = ImageDraw.Draw(D); [d.rectangle((i * 24 + 1, j * 24 + 1, i * 24 + 22, j * 24 + 22), fill=mul([(184, 110, 78), (206, 176, 138), (150, 84, 60)][(i * 2 + j * 3 + R.randrange(2)) % 3], R.uniform(.9, 1.06))) for i in range(11) for j in range(4)]; put(D, 1792, 1952, .03)
A.save(f'{OUT}/dokon.webp', quality=86, method=6); E.resize((1024, 1024), 1).save(f'{OUT}/dokon-e.webp', quality=70, method=6)
