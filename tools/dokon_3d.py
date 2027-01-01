# Do'kon vitrinalari va banner rasmlari uchun mollar: hammasi shu yerda yasaladi va Blender Cycles'da chiziladi (surat ko'chirilmagan).
# Ishlatish: python tools/dokon_3d.py chiqish_papkasi [nom,nom]   -> keyin tools/dokon.py atlasga yig'adi
import bpy, sys, math, random, os
OUT = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None; R = random.Random(1); P = math.pi
MT = {}
def lin(h): return tuple(((h >> s & 255) / 255) ** 2.2 for s in (16, 8, 0)) + (1,)
def mat(c, r=.45, m=0, tr=0, em=0):
    k = (c, r, m, tr, em)
    if k not in MT:
        a = bpy.data.materials.new('m'); a.use_nodes = True; b = a.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Transmission Weight'].default_value = tr
        if em: b.inputs['Emission Color'].default_value = lin(c); b.inputs['Emission Strength'].default_value = em
        MT[k] = a
    return MT[k]
def obj(v, f, m, smooth=False, bev=0):
    me = bpy.data.meshes.new('o'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
# o'qlar: x o'ngga, y ichkariga, z tepaga
def box(x, y, z, w, d, h, c, r=.5, bev=.004, rz=0, em=0, m=0):
    a, b = math.cos(rz), math.sin(rz); V = [(x + a * i * w / 2 - b * j * d / 2, y + b * i * w / 2 + a * j * d / 2, z + k * h) for k in (0, 1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return obj(V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c if not isinstance(c, int) else mat(c, r, m, 0, em), bev=min(bev, w / 3, d / 3, h / 3))
def lathe(x, y, z, pr, c, n=20, r=.35, tr=0, m=0, ax=None):
    V = [(math.cos(i / n * 2 * P) * a, math.sin(i / n * 2 * P) * a, b) for a, b in pr for i in range(n)]
    if ax: V = [ax(*v) for v in V]
    V = [(x + a, y + b, z + e) for a, b, e in V]; F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(pr) - 1) for i in range(n)]; return obj(V, F + [tuple(range((len(pr) - 1) * n, len(pr) * n)), tuple(range(n))[::-1]], mat(c, r, m, tr), True)
def ball(x, y, z, r, c, ro=.35, sq=1, n=16): return lathe(x, y, z, [(r * math.sin(k / 10 * P) + 1e-4, -r * sq * math.cos(k / 10 * P)) for k in range(11)], c, n, ro)
def shisha(x, y, z, h, c, q=None, lab=None):  # ichimlik idishi, qopqoq va yorliq
    r = h * .135; lathe(x, y, z, [(r * .9, 0), (r, h * .04), (r, h * .55), (r * .92, h * .66), (r * .36, h * .88), (r * .34, h * .93)], c, 16, .12); lathe(x, y, z, [(r * .42, h * .92), (r * .42, h)], q or 0xd22020, 12); lathe(x, y, z, [(r * 1.02, h * .25), (r * 1.02, h * .5)], lab or 0xf0f0f0, 16)
def banka(x, y, z, r, h, c, lab, top=0xc9a040): lathe(x, y, z, [(r * .95, 0), (r, h * .05), (r, h * .84), (r * .85, h * .9)], c, 16, .15); lathe(x, y, z, [(r * .9, h * .88), (r * .9, h)], top, 16, .3, 0, .6); lathe(x, y, z, [(r * 1.015, h * .25), (r * 1.015, h * .65)], lab, 16)
def quti(x, y, z, w, h, c, d=.12): box(x, y, z, w, d, h, c); k = R.choice([0xffffff, 0xf7d23a, 0xe43a2a, 0x2a62c0]); box(x, y - d / 2, z + h * .3, w * .8, .004, h * .34, k, bev=0)
def qop(x, y, z, w, h, c): o = box(x, y, z, w, .1, h, c, .25, .035); box(x, y - .05, z + h * .35, w * .6, .01, h * .3, R.choice([0xffffff, 0xf7d23a, 0x1d5fa8]), bev=0); return o
BR = [0xd22020, 0x1f6fc0, 0x1f9a4a, 0xf2b01c, 0xe86a1a, 0x7a2a9a, 0xf2efe6, 0x8a4a22, 0x22a0a8, 0xd8437a]
def tokcha(x0, x1, y, zs, d=.35, c=0xe8e6e0):
    for z in zs: box((x0 + x1) / 2, y + d / 2, z - .03, x1 - x0, d, .03, c)
    for x in (x0, x1): box(x, y + d / 2, 0, .03, d, zs[-1] + .5, c)
def qator(x0, x1, y, z, h, fn):  # tokchadagi mollar: har turi bir nechtadan
    x = x0 + .06
    while x < x1 - .06: x += fn(x, y, z, h)
def oziq(x, y, z, h):
    t = R.randrange(4); k = R.randint(3, 6); c, e = R.choice(BR), R.choice(BR)
    if t == 0: w = .085; [shisha(x + i * w, y + j * .1, z, h * R.uniform(.8, .9), R.choice([c]), e) for i in range(k) for j in (0, 1)]
    elif t == 1: w = .1; [banka(x + i * w, y, z, .045, h * .5, c, e) for i in range(k)]; [banka(x + i * w, y, z + h * .5, .045, h * .45, c, e) for i in range(k)]
    elif t == 2: w = R.uniform(.12, .2); [quti(x + i * w, y, z, w * .94, h * R.choice([.8, .8, .7]), c) for i in range(k // 2 + 1)]; k = k // 2 + 1
    else: w = .17; [qop(x + i * w, y, z, w * .96, h * .78, c) for i in range(k // 2 + 1)]; k = k // 2 + 1
    return k * w + .03
def dori(x, y, z, h):
    w = R.uniform(.07, .13); k = R.randint(3, 5); c = R.choice([0xffffff, 0xf4f8f6, 0xdff0ea, 0xe6eef8]); e = R.choice([0x1c8a5c, 0x1f6fc0, 0xd23a3a, 0xf0902a, 0x28a0b0]); H = h * R.uniform(.35, .75)
    for i in range(k):
        for j in range(int(h * .9 / H) or 1): box(x + i * w, y, z + j * H, w * .95, .08, H * .97, c); box(x + i * w, y - .041, z + j * H + H * .1, w * .8, .003, H * .35, e, bev=0)
    return k * w + .02
def xona(w=3.4, h=2.3, dev=0xf0ece2, pol=0xb9a88c, d=2.2, sh=0xf6f4ee):
    obj([(-w, d, 0), (w, d, 0), (w, d, h + 1), (-w, d, h + 1)], [(0, 1, 2, 3)], mat(dev, .8)); obj([(-w, -1, 0), (w, -1, 0), (w, d, 0), (-w, d, 0)], [(0, 1, 2, 3)], mat(pol, .3)); obj([(-w, -1, h), (w, -1, h), (w, d, h), (-w, d, h)], [(3, 2, 1, 0)], mat(sh, .9))
    for s in (-1, 1): obj([(s * w / 2 * 1.1, -1, 0), (s * w / 2 * 1.1, d, 0), (s * w / 2 * 1.1, d, h), (s * w / 2 * 1.1, -1, h)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], mat(dev, .8))
    for x in (-1, 0, 1): box(x * w * .3, .6, h - .05, .9, .16, .03, mat(0xfff4dd, .5, 0, 0, 7), bev=0)
def peshtaxta(y, c, ust=0xe9e4da, w=3.4, h=.95): box(0, y, 0, w, .5, h, c); box(0, y - .02, h, w, .58, .04, ust)
def meva(x, y, z, c, r=.05, n=4, m=3, q=2):
    for l in range(q):
        for i in range(n - l):
            for j in range(m - l): ball(x + (i - (n - l - 1) / 2) * r * 2 + R.uniform(-.008, .008), y + (j - (m - l - 1) / 2) * r * 2, z + r + l * r * 1.5, r * R.uniform(.92, 1.05), c, .3)
def yashik(x, y, z, w=.5, d=.36, h=.14, c=0xa9793f): box(x, y, z, w, d, .02, c); [box(x, y + s * d / 2, z + k * h / 2, w, .016, h * .42, c) for s in (-1, 1) for k in (0, 1)]; [box(x + s * w / 2, y, z, .016, d, h, c) for s in (-1, 1)]
def banan(x, y, z, a=0):
    for k in range(5):
        V = []; n = 8
        for i in range(9):
            t = (i / 8 - .5) * 1.9; r = .024 * (1 - abs(i / 8 - .5) ** 3 * 5); cx, cz = math.sin(t) * .13, -math.cos(t) * .13 + .13
            for j in range(n): q = j / n * 2 * P; V.append((x + (cx + math.sin(t) * math.cos(q) * r) * math.cos(a) + k * .03 * math.sin(a), y + k * .042 + math.sin(q) * r, z + .03 + cz - math.cos(t) * math.cos(q) * r + .01 * k))
        obj(V, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(8) for j in range(n)], mat(0xf2c81c, .4), True)
def ananas(x, y, z):
    lathe(x, y, z, [(.05, 0), (.085, .04), (.095, .12), (.08, .2), (.03, .235)], 0xc98a2a, 14, .7)
    for l in range(5):
        for j in range(9): a = j / 9 * 2 * P + l * .35; r = [.072, .092, .097, .09, .07][l]; ball(x + math.cos(a) * r, y + math.sin(a) * r, z + .03 + l * .042, .018, 0xb8741e, .7, 1, 8)
    for j in range(11): a = j * 2.4; b = .03 + .006 * j; obj([(x + math.cos(a + 1.5) * .02, y + math.sin(a + 1.5) * .02, z + .22), (x - math.cos(a + 1.5) * .02, y - math.sin(a + 1.5) * .02, z + .22), (x + math.cos(a) * (.14 - b), y + math.sin(a) * (.14 - b), z + .3 + j * .012)], [(0, 1, 2)], mat(0x3f7a34, .5))
def non(x, y, z, r=.13, t=0, tk=0):  # patir non, tk - tik turadi
    f = (lambda a, b, e: (a, -e, b)) if tk else None; lathe(x, y, z, [(r * .5, 0), (r * .95, .01), (r, .03), (r * .9, .058), (r * .62, .05), (r * .5, .028), (.001, .024)], 0xd9943f, 28, .45, ax=f); [lathe(x + math.cos(a) * r * .3 * q, y - .03 if tk else y + math.sin(a) * r * .3 * q, z + math.sin(a) * r * .3 * q if tk else z + .027, [(.006, 0), (.004, .005)], 0x3a2414, 6, ax=f) for q in (.5, 1) for a in [i / 8 * 2 * P for i in range(8)]]
def somsa(x, y, z, a=0, r=.085): V = [(math.cos(a + i * 2 * P / 3) * r, math.sin(a + i * 2 * P / 3) * r) for i in range(3)]; o = obj([(x + p, y + q, z) for p, q in V] + [(x + p * .55, y + q * .55, z + .06) for p, q in V], [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], mat(0xc97a2c, .4), bev=.03); [ball(x + R.uniform(-.03, .03), y + R.uniform(-.03, .03), z + .061, .004, 0x1c1410, .5, 1, 6) for _ in range(9)]
def tort(x, y, z, r, c, k): lathe(x, y, z, [(r * 1.15, 0), (r * 1.15, .01)], 0xf2f2f0, 28); lathe(x, y, z + .01, [(r, 0), (r, r * .95), (r * .95, r)], c, 28, .5); [ball(x + math.cos(a) * r * .78, y + math.sin(a) * r * .78, z + r + .02, r * .14, k, .3, 1.1, 10) for a in [i / 9 * 2 * P for i in range(9)]]; lathe(x, y, z + .01, [(r * 1.02, r * .1), (r * 1.02, r * .25)], k, 28)
def choynak(x, y, z, s=1, c=0x1c3f9a):
    lathe(x, y, z, [(.06 * s, 0), (.1 * s, .03 * s), (.115 * s, .08 * s), (.09 * s, .135 * s), (.045 * s, .15 * s), (.05 * s, .158 * s), (.02 * s, .18 * s), (.016 * s, .195 * s), (.002, .205 * s)], 0xf6f6f4, 24, .1); lathe(x, y, z, [(.1165 * s, .06 * s), (.116 * s, .1 * s)], c, 24, .1)
    V = []; [V.extend([(x + (.1 + .075 * i / 6) * s, y + math.cos(j / 8 * 2 * P) * .015 * s, z + (.07 + .09 * (i / 6) ** 1.5 + math.sin(j / 8 * 2 * P) * .015) * s) for j in range(8)]) for i in range(7)]; obj(V, [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for i in range(6) for j in range(8)], mat(0xf6f6f4, .1), True)
def piyola(x, y, z, s=1, c=0x1c3f9a): lathe(x, y, z, [(.025 * s, 0), (.03 * s, .01 * s), (.055 * s, .05 * s), (.053 * s, .05 * s), (.03 * s, .03 * s)], 0xf6f6f4, 20, .1); lathe(x, y, z, [(.047 * s, .03 * s), (.0555 * s, .048 * s)], c, 20, .1)
def gosht(x, y, z, h, s=1):  # osilgan go'sht
    lathe(x, y, z, [(.03, 0), (.1 * s, h * .1), (.14 * s, h * .3), (.11 * s, h * .5), (.12 * s, h * .7), (.05 * s, h * .92), (.015, h)], 0xa8302a, 14, .35, ax=lambda a, b, e: (a + .02 * math.sin(e * 9), b * .6, e))
    for k in range(5): a = -1.9 + k * .32; lathe(x, y, z, [(.012, h * .12), (.02, h * .3), (.012, h * .6)], 0xf0d8c8, 6, .5, ax=lambda p, q, e, a=a: (p + math.cos(a) * .125 * s * math.sin(min(1, e / h * 1.5) * P * .7), q + math.sin(a) * .082 * s, e))
    lathe(x, y, z + h, [(.006, 0), (.006, .25)], 0xc0c4c8, 6, .2, 0, 1)
def koylak(x, y, z, c, s=1, L=.62):  # ilgichdagi kiyim
    w = .24 * s; V = [(-w * .32, 0), (-w * .95, -.06), (-w * 1.35, -.3), (-w * 1.05, -.34), (-w * .8, -.17), (-w * .85, -L), (w * .85, -L), (w * .8, -.17), (w * 1.05, -.34), (w * 1.35, -.3), (w * .95, -.06), (w * .32, 0), (0, -.07)]
    n = len(V); obj([(x + a, y - .03, z + b) for a, b in V] + [(x + a, y + .03, z + b) for a, b in V], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], mat(c, .85)); lathe(x, y, z - .02, [(.004, 0), (.004, .12)], 0x9aa0a6, 6, .2, 0, 1)
def maneken(x, y, c, e, h=1.5): lathe(x, y, 0, [(.16, 0), (.16, .02), (.015, .03), (.015, h * .45)], 0xb9bec4, 16, .2, 0, 1); lathe(x, y, h * .3, [(.2, 0), (.15, h * .22), (.1, h * .36), (.14, h * .48), (.17, h * .53), (.06, h * .6), (.045, h * .64)], c, 20, .8, ax=lambda a, b, q: (a, b * .7, q)); ball(x, y, h * 1.02, .085, e, .4, 1.25)
def chelak(x, y, z, r, h, c, lab=None): lathe(x, y, z, [(r * .82, 0), (r, h), (r * 1.04, h), (r * 1.04, h * 1.03)], c, 24, .35); lab and lathe(x, y, z, [(r * .9, h * .25), (r * .985, h * .75)], lab, 24, .5)
def asbob(x, y, z, t, c):
    if t == 0: box(x, y, z, .035, .035, .34, 0xb0783a, rz=0); box(x, y, z + .32, .16, .05, .055, 0x8a9096, .25, m=1)  # bolg'a
    elif t == 1: box(x, y, z, .05, .05, .2, c, bev=.02); box(x - .05, y, z + .2, .22, .07, .09, c, bev=.03); lathe(x - .16, y, z + .245, [(.02, 0), (.008, .1), (.008, .2)], 0x8a9096, 10, .2, 0, 1, ax=lambda a, b, e: (-e, b, a))  # drel
    else: box(x, y, z, .06, .02, .14, c, bev=.015); obj([(x - .03, y, z + .13), (x + .03, y, z + .13), (x + .08, y, z + .5), (x - .08, y, z + .5)], [(0, 1, 2, 3)], mat(0xb9c0c6, .2, 1))  # arra
def telefon(x, y, z, c, s=1, a=0): box(x, y, z, .085 * s, .012, .175 * s, 0x15181c, .2, .012, a); box(x - .0075 * math.sin(-a), y - .0075, z + .012 * s, .07 * s, .002, .15 * s, mat(c, .3, 0, 0, .7), bev=0, rz=a); [box(x - .0092 * math.sin(-a) + (i - 1) * .019 * s * math.cos(a), y - .0092 + (i - 1) * .019 * s * math.sin(a), z + (.03 + .024 * j) * s, .012 * s, .002, .013 * s, [0xffffff, 0x2a2a3a, 0xf2b01c, 0xe04a3a][(i + j) % 4], bev=0, rz=a) for i in range(3) for j in range(4)]
def stolstul(x, y, c=0xf2efe8, k=0x5a3422):
    lathe(x, y, 0, [(.22, 0), (.22, .02), (.03, .04), (.03, .7)], 0x3a3f45, 16); lathe(x, y, .7, [(.42, 0), (.42, .035)], c, 28, .3); choynak(x, y, .735, .8); [piyola(x + .2 * s, y - .08, .735) for s in (-1, 1)]
    for s in (-1, 1): X = x + s * .62; box(X, y, .42, .36, .36, .04, k); box(X + s * .17, y, .46, .03, .34, .5, k); [box(X + a * .15, y + b * .15, 0, .03, .03, .42, k) for a in (-1, 1) for b in (-1, 1)]
def gilam(x, y, z, w, h, c, e): box(x, y, z, w, .02, h, c, .95, .002); box(x, y - .011, z + h * .06, w * .84, .004, h * .88, e, .95, 0); box(x, y - .014, z + h * .1, w * .72, .004, h * .8, c, .95, 0); [lathe(x, y - .016, z + h * (.3 + .2 * k), [(w * .2, 0), (w * .2, .004)], q, 4, .95, ax=lambda a, b, l: (a, -l, b * 1.25)) for k, q in enumerate((e, 0xe9d9a8, e))]
def gul(x, y, z, c, h=.5):
    chelak(x, y, z, .09, .22, 0x2f7a5a)
    for k in range(12): a, r = k * 2.4, .02 + .012 * k; ball(x + math.cos(a) * r, y + math.sin(a) * r, z + h - r * .6, .035, c if k % 3 else 0xffffff, .5, .8, 10); lathe(x + math.cos(a) * r, y + math.sin(a) * r, z + .2, [(.005, 0), (.005, h - .25)], 0x3a7a34, 5)
# ---- vitrinalar (4 : 3) ----
def v_oziq():
    xona(dev=0xf4f1e8); tokcha(-1.75, 1.75, 1.7, [.35, .8, 1.25, 1.7]); [qator(-1.72, 1.72, 1.75, z, .36, oziq) for z in (.35, .8, 1.25, 1.7)]; peshtaxta(.55, 0xc4401d, w=1.9); box(.9, .5, .98, .3, .3, .2, 0xe9e9e6); [meva(-.75 + i * .42, .5, 1, c) for i, c in enumerate((0xd8322f, 0xf2a12e, 0x8fbe3c))]
def v_ichimlik():
    xona(dev=0xeaf2f6); tokcha(-1.75, 1.75, 1.3, [.1, .58, 1.06, 1.54], c=0xf2f4f5); K = [(0x3a1408, 0xd22020), (0xe8781a, 0xe8781a), (0xbfe6f2, 0x1f6fc0), (0x8ac83a, 0x1f8a3a), (0xf2d23a, 0xd89a10), (0xd23a5a, 0xa81e42)]
    for z in (.1, .58, 1.06, 1.54):
        x = -1.68
        while x < 1.68: c, e = R.choice(K); [shisha(x + i * .115, 1.37, z, .41, c, e, R.choice([e, 0xffffff])) for i in range(4) if x + i * .115 < 1.72]; x += .47
def v_dori(): xona(dev=0xf4faf7, pol=0xd6dcd8); tokcha(-1.75, 1.75, 1.5, [.3, .62, .94, 1.26, 1.58, 1.9], c=0xf8fbfa); [qator(-1.7, 1.7, 1.56, z, .27, dori) for z in (.3, .62, .94, 1.26, 1.58, 1.9)]; peshtaxta(.5, 0xf4f8f6, 0xbfe0d2, 2.4); box(0, .24, .3, 2.2, .01, .3, 0x1c8a5c, bev=0); [dori(x, .45, .99, .22) for x in (-.9, -.2, .5)]
def v_kiyim():
    xona(dev=0xece7de, pol=0xc9b594); C = [0x1d3557, 0xa83232, 0xf2efe8, 0x2f6b4f, 0xe0b040, 0x6a4a8a, 0x3a3f45, 0xd87a8a, 0x8fb4c8]
    for z in (1.0, 1.95): lathe(-1.8, 1.7, z, [(.014, 0), (.014, 3.6)], 0xb9bec4, 8, .2, 0, 1, ax=lambda a, b, e: (e, b, a)); [koylak(-1.55 + i * .345, 1.68, z - .06, R.choice(C), .6, .55) for i in range(10)]
    maneken(-.95, .45, 0xa83232, 0xe8cdb0); maneken(.0, .6, 0x1d3557, 0xe8cdb0, 1.6); maneken(.95, .45, 0xe0b040, 0xe8cdb0)
def v_telefon():
    xona(dev=0xf6f8fa, pol=0xcfd4d8); [telefon(-1.5 + i * .25, 2.1, z, R.choice([0x3a8ee8, 0xe85a8a, 0x4ac88a, 0xf2a03a, 0x8a6af0]), 1.15) for i in range(13) for z in (1.15, 1.5, 1.85)]; peshtaxta(.9, 0xffffff, 0x9fc4dc, 3); box(0, .64, .15, 2.9, .01, .5, mat(0x1f6fd0, .4, 0, 0, .6), bev=0); [telefon(-1.25 + i * .28, .8, .99, R.choice([0x3a8ee8, 0xe85a8a, 0xf2a03a]), 1, .1) for i in range(10)]
def v_xojalik():
    xona(dev=0xe9e6de, pol=0x9a948a); [asbob(-1.5 + i * .3, 2.1, 1.5, i % 3, R.choice([0xe86a1a, 0x1f6fc0, 0xf2b01c, 0xd22020])) for i in range(11)]; tokcha(-1.75, 1.75, 1.4, [.45, .95], c=0x8a9096)
    for z in (.45, .95): [chelak(-1.55 + i * .28, 1.55, z, .12, .28, R.choice([0xf2f2ee, 0xe9e6da]), R.choice([0x1f6fc0, 0xd22020, 0x1f9a4a, 0xf2b01c])) for i in range(12)]
    for i, c in enumerate((0xd22020, 0x1f6fc0, 0x1f9a4a, 0xf2b01c, 0xe0558a)): [chelak(-1.2 + i * .6, .35, .09 * j, .2, .24, c) for j in range(4)]
def v_kafe(): xona(dev=0xd9b888, pol=0x8a5a3a, sh=0xe9dcc4); [box(x, 2.15, 1.1, .7, .03, .5, c) for x, c in ((-1.1, 0x7a2a1c), (0, 0x3a6a5a), (1.1, 0x7a2a1c))]; [stolstul(x, y) for x, y in ((-.95, .5), (.95, .5), (0, 1.5))]; [(ball(x, .8, 1.9, .13, mat_em(0xffc870)), lathe(x, .8, 2, [(.006, 0), (.006, .3)], 0x2a2a2a, 6)) for x in (-.95, 0, .95)]
def mat_em(c): return c
def v_shirin():
    xona(dev=0xf8eef0); peshtaxta(.5, 0xf2d0da, w=3.4, h=.55); [tort(-1.3 + i * .44, .45, .6, .15, c, k) for i, (c, k) in enumerate(((0xfff4ea, 0xd22030), (0x5a2f1c, 0xf2e6d0), (0xf7c4d4, 0xd22060), (0xfff8e0, 0xf2a01c), (0x5a2f1c, 0xd22030), (0xd8eef2, 0x3a8ec0), (0xfff4ea, 0x7a3a8a)))]; tokcha(-1.75, 1.75, 1.6, [1.1, 1.55]); [non(-1.5 + i * .34, 1.75, z + .15, .14, tk=1) for i in range(10) for z in (1.1, 1.55)]
def v_salon(): xona(dev=0xf6ecee, pol=0xd8c8c0); [(box(x, 2.12, .95, .7, .03, 1.0, 0xd0a860, m=1, r=.25), box(x, 2.1, 1, .6, .02, .9, mat(0xdfe9ee, .04, 1)), box(x, 1.95, .8, .8, .3, .05, 0xf8f4f2), box(x, 1.1, .45, .5, .5, .12, 0x2a2226, bev=.05), box(x, .88, .5, .48, .1, .6, 0x2a2226, bev=.04), lathe(x, 1.1, 0, [(.22, 0), (.22, .03), (.04, .05), (.04, .45)], 0xb9bec4, 16, .2, 0, 1)) for x in (-1.05, 0, 1.05)]
def v_gilam(): xona(dev=0xe6ddcc); [gilam(-1.3 + i * .88, 2.05 - .05 * (i % 2), .25, .8, 1.85, c, e) for i, (c, e) in enumerate(((0x7a1c20, 0xd8b46a), (0x1f3a5a, 0xc9a468), (0x8a5a2a, 0xf0e0b8), (0x6a1a2c, 0xe0c080)))]; [lathe(-1.35 + i * .26, .5 + .1 * (i % 2), 0, [(.1, 0), (.1, 1.0 + .25 * (i % 3)), (.02, 1.0 + .25 * (i % 3))], c, 16, .95) for i, c in enumerate((0x8a2a24, 0xc9b08a, 0x2f4a6a, 0x6a3a2a, 0xb8943a, 0x7a2030, 0x9a8a70, 0x3a5a4a))]
def v_gosht(): xona(dev=0xf4f4f2, pol=0xc4c0b8); [gosht(-1.35 + i * .38, 1.2, .95, .85, R.uniform(.9, 1.2)) for i in range(8)]; peshtaxta(.45, 0xffffff, 0xd6e4ea, 3.4, .75); [box(-1.2 + i * .48, .4, .8, .4, .3, .09, c, .35, .04) for i, c in enumerate((0xb0302a, 0xc8524a, 0xe6b0a0, 0x9a2420, 0xc04038, 0xe8c0b0))]
def v_idora(): xona(dev=0xe9ecee, pol=0xc4c8ca); box(0, 1.5, 0, 1.6, .6, .78, 0x8a6a48); box(.35, 1.45, .8, .5, .04, .32, 0x22282e); [box(x, 2.1, .2, .6, .3, 1.7, 0xd9dde0) for x in (-1.3, 1.3)]; [box(-1.75 + i * .1, .1, 0, .07, .02, 2.3, 0xf2eee4, .9) for i in range(7)]; [box(1.15 + i * .1, .1, 0, .07, .02, 2.3, 0xf2eee4, .9) for i in range(7)]
VIT = dict(oziq=v_oziq, ichimlik=v_ichimlik, dori=v_dori, kiyim=v_kiyim, telefon=v_telefon, xojalik=v_xojalik, kafe=v_kafe, shirin=v_shirin, salon=v_salon, gilam=v_gilam, gosht=v_gosht, idora=v_idora)
# ---- banner uchun mollar to'plami (foni shaffof, 4 : 3) ----
def b_meva(): ananas(-.32, .1, 0); banan(.02, .05, .1, 0); [ball(x, y, .065, .065, c, .3) for x, y, c in ((-.15, -.05, 0xd8322f), (-.02, -.12, 0xf28a1c), (.14, -.1, 0xd8322f), (.27, -.02, 0x8fbe3c), (-.28, -.1, 0xf28a1c), (.38, .05, 0xf28a1c))]; [ball(.3 + .035 * (k % 4) - .01 * (k // 4), -.14 + .03 * (k // 8), .025 + .035 * (k // 4 % 2), .024, 0x5a2a6a, .25) for k in range(12)]; lathe(.33, .16, 0, [(.05, 0), (.13, .05), (.15, .13), (.12, .21), (.02, .25)], 0x2f7a34, 20, .35)
def b_sabzavot(): [lathe(-.36 + i * .07, -.05, .03, [(.002, 0), (.02, .05), (.032, .2), (.02, .23)], 0xe8701a, 12, .5, ax=lambda a, b, e: (b, e - .1, a)) for i in range(4)]; [ball(x, -.08, .06, .06, 0xd22a20, .2) for x in (-.02, .1)]; ball(.3, .05, .13, .13, 0x8fc05a, .7); [lathe(-.1 + .14 * i, .12, 0, [(.03, 0), (.045, .06), (.05, .2), (.02, .25)], c, 12, .2) for i, c in enumerate((0x1c3a1c, 0x3a1a4a, 0xe8c02a))]; [ball(.16 + .09 * i, -.13, .04, .045, 0xc09058, .8, .85) for i in range(4)]; [ball(-.3 + .1 * i, .1, .06, .055, 0xd89a5a, .35, .9) for i in range(2)]
def b_ichimlik(): [shisha(-.33 + i * .135, .02 * (i % 2), 0, .42 - .03 * (i % 2), c, e, l) for i, (c, e, l) in enumerate(((0x3a1408, 0xd22020, 0xd22020), (0xe8781a, 0xe8781a, 0xffffff), (0xbfe6f2, 0x1f6fc0, 0x1f6fc0), (0x8ac83a, 0x1f8a3a, 0xf7e23a), (0xf2c02a, 0xd89a10, 0xffffff), (0xd23a5a, 0xa81e42, 0xffffff)))]
def b_oziq(): b_ichimlik_2(); qop(.0, .1, 0, .2, .32, 0xd22020); qop(.19, .08, 0, .17, .28, 0xf2b01c); quti(.37, .08, 0, .14, .3, 0x1f6fc0); [banka(-.02 + .13 * i, -.1, 0, .05, .14, c, 0xffffff) for i, c in enumerate((0xc43a1c, 0xe8b03a, 0x6a8a2a))]
def b_ichimlik_2(): shisha(-.36, .05, 0, .42, 0x3a1408, 0xd22020, 0xd22020); shisha(-.23, .05, 0, .42, 0xf2d060, 0xe0b020, 0xf7f0d0)
def b_gosht(): box(-.2, 0, 0, .34, .24, .12, 0xa8302a, .3, .05); box(-.2, -.02, .1, .32, .2, .035, 0xf0d0c0, .5, .015); [lathe(.08 + .1 * i, 0, 0, [(.045, 0), (.06, .08), (.03, .2), (.018, .26), (.026, .3)], 0xd88a6a, 14, .35, ax=lambda a, b, e: (a + e * .25, b, e)) for i in range(4)]; lathe(-.05, -.14, 0, [(.07, 0), (.07, .05)], 0xb83a30, 20, .35)
def b_dori(): box(-.28, .05, 0, .16, .08, .28, 0xffffff); box(-.28, .008, .06, .12, .004, .12, 0x1c8a5c, bev=0); box(-.1, .08, 0, .15, .08, .2, 0xe6f0fa); box(-.1, .038, .05, .12, .004, .07, 0x1f6fc0, bev=0); lathe(.1, .05, 0, [(.06, 0), (.06, .2), (.03, .24), (.035, .3)], 0x8a4a1c, 18, .12); lathe(.1, .05, 0, [(.061, .05), (.061, .15)], 0xffffff, 18); [lathe(.22 + .05 * (i % 3), -.06 + .05 * (i // 3), .018, [(.001, -.05), (.014, -.04), (.018, -.02), (.018, .02), (.014, .04), (.001, .05)], c, 12, .15, ax=lambda a, b, e: (e, b, a)) for i, c in enumerate((0xd22020, 0xf2f2f2, 0x1f6fc0, 0xf2b01c, 0xf2f2f2, 0xd22020))]
def b_kiyim(): [koylak(-.3 + i * .3, .03 * i, .5, c, .62, .46) for i, c in enumerate((0x1d4f8c, 0xd23a3a, 0xf2efe8))]
def b_xojalik(): chelak(-.3, .05, 0, .11, .22, 0x1f6fc0); chelak(-.1, .1, 0, .11, .22, 0xd22020); chelak(.1, .08, 0, .1, .2, 0xf2f2ee, 0x1f9a4a); asbob(.3, 0, 0, 1, 0xe86a1a); asbob(.42, .06, 0, 0, 0); [lathe(-.2 + .1 * i, -.12, .0, [(.04, 0), (.04, .02)], 0x8a9096, 6, .25, 0, 1) for i in range(3)]
def b_telefon(): [telefon(-.3 + i * .2, .03 * abs(i - 1.5), 0, c, 2.1, (i - 1.5) * .18) for i, c in enumerate((0x3a8ee8, 0xe85a8a, 0x4ac88a, 0xf2a03a))]
def b_shirin(): tort(-.2, 0, 0, .17, 0xfff4ea, 0xd22030); tort(.18, .05, 0, .14, 0x5a2f1c, 0xf2e6d0); [lathe(.05 + .09 * i, -.16, 0, [(.03, 0), (.042, .05), (.045, .06), (.03, .09), (.002, .11)], c, 14, .5) for i, c in enumerate((0xf7a8c0, 0xfff0d0, 0x8ac8d8, 0xe07a4a))]
def b_choy(): choynak(-.12, 0, 0, 1.6); piyola(.18, -.05, 0, 1.5); piyola(.33, .05, 0, 1.5); non(.28, .18, 0, .13)
def b_somsa(): [somsa(-.3 + .17 * i, -.05 + .06 * (i % 2), 0, i * .6) for i in range(5)]; non(.3, .15, .0, .16); choynak(-.25, .2, 0, 1.1); [somsa(-.18 + .17 * i, .02, .06, i) for i in range(3)]
def b_osh(): lathe(0, 0, 0, [(.2, 0), (.36, .03), (.38, .045), (.36, .045), (.2, .02)], 0xf4f4f0, 36, .1); [lathe(R.gauss(0, .1), R.gauss(0, .09), .03 + .1 * math.exp(-k / 260), [(.001, -.016), (.006, 0), (.001, .016)], R.choice([0xe8a83a, 0xe0b85a, 0xd88a2a, 0xe86a1a]), 6, .4, ax=(lambda q: lambda a, b, e: (e * math.cos(q) + a * math.sin(q), e * math.sin(q) - a * math.cos(q), b))(R.uniform(0, 6))) for k in range(520)]; [box(R.uniform(-.1, .1), R.uniform(-.1, .05), .12, .06, .05, .04, 0x6a3018, .5, .012) for _ in range(7)]
def b_kabob(): [(lathe(-.38, -.1 + .09 * i, .05 + .02 * i, [(.005, 0), (.005, .8)], 0xb9c0c6, 6, .2, 0, 1, ax=lambda a, b, e: (e, b, a)), [box(-.24 + .1 * k, -.1 + .09 * i, .02 + .02 * i, .085, .07, .06, 0xe8c8a0 if k % 3 == 2 else 0x7a3416, .4, .02) for k in range(6)]) for i in range(4)]
def b_gul(): [gul(-.3 + .2 * i, .02 * (i % 2), 0, c, .46) for i, c in enumerate((0xd22040, 0xf7a0c0, 0xf2c02a, 0xd22040))]
def b_kitob(): [box(-.2, 0, .04 * i, .34 - .02 * (i % 2), .24, .037, c, rz=.08 * (i % 3)) for i, c in enumerate((0x1f6fc0, 0xd22020, 0x1f9a4a, 0xf2b01c, 0x7a2a9a))]; lathe(.14, 0, 0, [(.06, 0), (.065, .14)], 0x2f8fd8, 20); [lathe(.14 + .03 * math.cos(i), .03 * math.sin(i), .05, [(.008, 0), (.008, .2), (.001, .23)], c, 6, ax=lambda a, b, e, i=i: (a + e * .12 * math.cos(i), b + e * .12 * math.sin(i), e)) for i, c in enumerate((0xd22020, 0xf2b01c, 0x1f9a4a, 0x1f6fc0, 0x222222))]; ball(.35, 0, .1, .1, 0x3a8ec8, .3)
def b_avto(): lathe(-.2, 0, .2, [(.1, -.06), (.19, -.065), (.2, -.03), (.2, .03), (.19, .065), (.1, .06)], 0x1a1b1d, 36, .7, ax=lambda a, b, e: (a, e, b)); lathe(-.2, 0, .2, [(.01, .05), (.12, .05), (.12, -.07), (.03, -.05)], 0xc4cad0, 10, .2, 0, 1, ax=lambda a, b, e: (a, e, b)); box(.12, 0, 0, .2, .15, .17, 0x22262a); box(.12, -.076, .04, .17, .003, .08, 0xd22020, bev=0); lathe(.34, 0, 0, [(.07, 0), (.07, .2), (.03, .25), (.03, .28)], 0xe0a01c, 18, .25)
def b_gozal(): [lathe(-.3 + .13 * i, .04 * (i % 2), 0, [(.04, 0), (.04, .18 + .03 * i), (.02, .2 + .03 * i), (.022, .26 + .03 * i)], c, 18, .15) for i, c in enumerate((0xe0558a, 0xf2d0da, 0x9a3f8f, 0xd0a860))]; lathe(.28, -.02, 0, [(.02, 0), (.02, .1), (.017, .1), (.017, .15), (.004, .17)], 0xc41e3a, 14, .25); lathe(.38, 0, 0, [(.07, 0), (.07, .03)], 0x2a2226, 24, .2)
BAN = {k[2:]: v for k, v in list(globals().items()) if k.startswith('b_') and not k.endswith('_2')}
def tepa_(c, r, f=.5):  # yashikdagi mollarning tepadan ko'rinishi (kvadrat)
    def g(): box(0, 0, -.3, 1.2, 1.2, .1, 0x5a4020); n = int(.56 / r) + 1; [ball(i * r * 1.9 + (j % 2) * r * .95 + R.uniform(-.1, .1) * r, j * r * 1.7 + R.uniform(-.1, .1) * r, R.uniform(-.3, .3) * r, r * R.uniform(.9, 1.06), c if R.random() < .85 else mulc(c), f) for i in range(-n, n + 1) for j in range(-n, n + 1)]
    return g
def mulc(c): return sum(min(255, int((c >> s & 255) * k)) << s for s, k in ((16, 1.1), (8, .8), (0, .8)))
TEP = dict(olma=tepa_(0xc8281f, .1, .3), apelsin=tepa_(0xf08a1c, .1, .45), pomidor=tepa_(0xd8301c, .085, .2), kartoshka=tepa_(0xc09a62, .09, .8), limon=tepa_(0xf2cf2a, .08, .4), karam=tepa_(0x9cc46a, .2, .7), piyoz=tepa_(0xc88a4a, .08, .35), uzum=tepa_(0x6a3a5a, .045, .25))
def chiz(nom, fn, w, h, turi):
    bpy.ops.wm.read_factory_settings(use_empty=True); MT.clear(); R.seed(sum(map(ord, nom))); S = bpy.context.scene; fn(); W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.9, .95, 1, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .35 if turi == 'v' else .8
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam
    def nur(x, y, z, e, s, tx=0, ty=0, tz=0): import mathutils; l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = s; o = bpy.data.objects.new('l', l); o.location = (x, y, z); o.rotation_euler = (mathutils.Vector((tx, ty, tz)) - o.location).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    import mathutils
    if turi == 'v': cam.location = (0, -4.2, 1.45); cam.rotation_euler = (P / 2 - .07, 0, 0); cam.data.lens = 36 * 5 / 3.1; nur(0, .1, 2.2, 45, 2.4, 0, 1.2, .8); nur(0, -3, 2.6, 60, 2.5, 0, 1, 1)
    elif turi == 'b': cam.location = (0, -1.9, .75); cam.rotation_euler = (mathutils.Vector((0, 0, .18)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 36 * 1.9 / 1.02; nur(-1.2, -1.5, 1.8, 42, 1); nur(1.5, -1, 1, 16, 1); S.render.film_transparent = True
    else: cam.location = (0, 0, 3); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1; nur(-1, -1, 2, 50, 1)
    S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('NTH', 1)); S.render.resolution_x, S.render.resolution_y = w, h; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.render.filepath = f'{OUT}/{turi}_{nom}.png'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    L = [(k, f, 440, 330, 'v') for k, f in VIT.items()] + [(k, f, 320, 240, 'b') for k, f in BAN.items()] + [(k, f, 128, 128, 't') for k, f in TEP.items()]; q, n = map(int, os.environ.get('BOL', '0/1').split('/'))
    for a in [a for a in L if not ONLY or a[4] + '_' + a[0] in ONLY][q::n]: chiz(*a)
