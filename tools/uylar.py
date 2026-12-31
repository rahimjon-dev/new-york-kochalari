# Hovli uylari, omborlar, devor va darvozalar: Blender (bpy) da yasalgan "cho'ziladigan" modellar -> bino/uylar.bin
# Har nuqta ikki qismdan iborat: binoning yarim o'lchamiga nisbat (tx, ty, tz) va metrdagi siljish. Shu sabab bitta model
# xaritadagi istalgan bo'y-enga cho'ziladi, deraza va eshiklar esa buzilmaydi.   Ishlatish: python tools/uylar.py bino/uylar.bin
import sys, json, math, struct, random
import bpy
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
OUT = sys.argv[1]; Y0 = -.12
W, R, G, F, X = 1, 2, 3, 4, 0  # devor rangi, tom rangi, oyna, rom rangi, o'z rangi
lin = lambda c: tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 255 / 12.92 for v in ((c >> 16) & 255, (c >> 8) & 255, c & 255))
WH = 0xffffff
class Uy:
    def __init__(s, hl, H, hw): s.d = (hl, H, hw); s.q = []; s.g = 0
    # nuqta: x=(tx,ox[,hip]), y=(ty,oy[,tr]), z=(tz,oz)
    def P(s, x, y, z): hl, H, hw = s.d; return V((x[0] * hl + x[1] + (x[2] * hw if len(x) > 2 else 0), y[0] * H + y[1] + (y[2] * hw if len(y) > 2 else 0), z[0] * hw + z[1]))
    def quad(s, a, b, c, d, col=WH, slot=X, gid=0):
        p = [s.P(*v) for v in (a, b, c, d)]; n = (p[1] - p[0]).cross(p[2] - p[0])
        if n.length < 1e-7: n = (p[2] - p[0]).cross(p[3] - p[0])
        if n.length < 1e-7: return
        s.q.append(((a, b, c, d), p, n.normalized(), lin(col), slot, gid))
    def box(s, x0, x1, y0, y1, z0, z1, col=WH, slot=X, bot=False, faces='fblrt'):
        q = s.quad
        if 'f' in faces: q((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), col, slot)
        if 'b' in faces: q((x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0), col, slot)
        if 'r' in faces: q((x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1), col, slot)
        if 'l' in faces: q((x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0), col, slot)
        if 't' in faces: q((x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0), col, slot)
        if bot or 'd' in faces: q((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), col, slot)
add = lambda a, o: (a[0], a[1] + o, *a[2:])
class Yuz:  # devor yuzi: (a, y, o) -> (x, y, z); a = (t, siljish) devor bo'ylab, o tashqariga
    def __init__(s, U, side, off=0): s.U = U; s.k = side; s.off = off
    def p(s, a, y, o):
        o += s.off; k = s.k
        if k == 'f': return (a, y, (1, o))
        if k == 'b': return ((-a[0], -a[1]), y, (-1, -o))
        if k == 'r': return ((1, o), y, (-a[0], -a[1]))
        return ((-1, -o), y, a)
    def quad(s, a0, a1, y0, y1, o, col=WH, slot=X, gid=0): s.U.quad(s.p(a0, y0, o), s.p(a1, y0, o), s.p(a1, y1, o), s.p(a0, y1, o), col, slot, gid)
    def box(s, a0, a1, y0, y1, o0, o1, col=WH, slot=X, bot=True, back=False, top=True, sides=True):
        q, p = s.U.quad, s.p; s.quad(a0, a1, y0, y1, o1, col, slot)
        if sides: q(p(a1, y0, o1), p(a1, y0, o0), p(a1, y1, o0), p(a1, y1, o1), col, slot); q(p(a0, y0, o0), p(a0, y0, o1), p(a0, y1, o1), p(a0, y1, o0), col, slot)
        if top: q(p(a0, y1, o1), p(a1, y1, o1), p(a1, y1, o0), p(a0, y1, o0), col, slot)
        if bot: q(p(a0, y0, o0), p(a1, y0, o0), p(a1, y0, o1), p(a0, y0, o1), col, slot)
        if back: q(p(a1, y0, o0), p(a0, y0, o0), p(a0, y1, o0), p(a1, y1, o0), col, slot)
    # teshiklar bilan devor: op = [(t, en, past, yuqori, tur)]
    def wall(s, op, y0, y1, lod, dep=.15, st=0, surr=None, col=WH, slot=W, e0=(-1, 0), e1=(1, 0)):
        if lod: 
            s.quad(e0, e1, y0, y1, 0, col, slot)
            for t, w, b, h, k in op: s.flat(t, w, b, h, k, surr)
            return
        x = e0
        for t, w, b, h, k in sorted(op):
            l, r = (t, -w / 2), (t, w / 2); q, p = s.U.quad, s.p
            s.quad(x, l, y0, y1, 0, col, slot); s.quad(l, r, y0, b, 0, col, slot) if k != 'd' else None; s.quad(l, r, h, y1, 0, col, slot); x = r
            q(p(l, b, 0), p(l, b, -dep), p(l, h, -dep), p(l, h, 0), col, slot); q(p(r, b, -dep), p(r, b, 0), p(r, h, 0), p(r, h, -dep), col, slot); q(p(l, h, -dep), p(r, h, -dep), p(r, h, 0), p(l, h, 0), col, slot)
            if k != 'd': q(p(l, b, 0), p(r, b, 0), p(r, b, -dep), p(l, b, -dep), col, slot)
            (s.eshik if k == 'd' else s.oyna)(t, w, b, h, -dep, st, k)
            if surr:
                c, sl = surr; s.box((t, -w / 2 - .13), (t, -w / 2), add(b, -.02), add(h, .13), 0, .045, c, sl, bot=False); s.box((t, w / 2), (t, w / 2 + .13), add(b, -.02), add(h, .13), 0, .045, c, sl, bot=False); s.box((t, -w / 2), (t, w / 2), h, add(h, .13), 0, .045, c, sl)
        s.quad(x, e1, y0, y1, 0, col, slot)
    def flat(s, t, w, b, h, k, surr=None):
        if surr: s.quad((t, -w / 2 - .13), (t, w / 2 + .13), add(b, -.02) if k != 'd' else b, add(h, .13), .02, *surr)
        if k == 'd': s.quad((t, -w / 2), (t, w / 2), b, h, .035, 0x8a6a4c, X); return
        s.quad((t, -w / 2), (t, w / 2), b, h, .035, WH, F); s.U.g += 1; f = .07
        s.quad((t, -w / 2 + f), (t, -f / 2), add(b, f), add(h, -f), .05, 0x33414d, G, s.U.g); s.quad((t, f / 2), (t, w / 2 - f), add(b, f), add(h, -f), .05, 0x33414d, G, s.U.g)
    def oyna(s, t, w, b, h, o, st, k):  # rom, o'rta tavaqa, fortochka, tokcha
        s.U.g += 1; f = .065; s.quad((t, -w / 2), (t, w / 2), b, h, o + .012, 0x33414d, G, s.U.g); B = lambda a0, a1, y0, y1, d=.06: s.box((t, a0), (t, a1), y0, y1, o, o + d, WH, F, bot=False, top=False)
        s.box((t, -w / 2), (t, w / 2), b, add(b, f), o, o + .06, WH, F, bot=False, sides=False); s.quad((t, -w / 2), (t, w / 2), add(h, -f), h, o + .06, WH, F); B(-w / 2, -w / 2 + f, b, h); B(w / 2 - f, w / 2, b, h)
        if w > .95: B(-f * .6, f * .6, b, h, .055)
        if k == 'w' and w > .7: s.box((t, -w / 2), (t, w / 2), add(h, -.42), add(h, -.42 + f * .8), o, o + .05, WH, F, sides=False)
        s.box((t, -w / 2 - .07), (t, w / 2 + .07), add(b, -.055), b, -.02, .085, 0xdcdad2)
        if k == 'w': c = random.choice((0xe9e3d3, 0xd8c7a8, 0xe5d2cf)); [s.quad((t, a), (t, a + w * .2), add(b, .1), add(h, -.08), o + .002, c) for a in ()]
    def eshik(s, t, w, b, h, o, st, k):
        c = (0x7a4a2a, 0x5e3a24, 0xe9e8e3, 0x35608a)[st % 4]; s.quad((t, -w / 2), (t, w / 2), b, h, o + .02, c)
        for a in ((-w / 2, -.03), (.03, w / 2)) if w > 1.1 else ((-w / 2, w / 2),):
            for y0, y1 in ((.14, .9), (1.02, 1.85)): s.box((t, a[0] + .09), (t, a[1] - .09), add(b, y0), add(b, y1), o + .02, o + .05, c)
        s.box((t, -w / 2), (t, w / 2), add(h, -.32), add(h, -.27), o, o + .06, c); s.box((t, w * .06 + .03), (t, w * .06 + .06), add(b, .92), add(b, 1.12), o + .03, o + .1, 0xc9b26a)
E_ = lambda t, o=0: (t, o)
def tom(U, sl, ov, hip, lod, fas=0x6b5a4a, y=(1, 0), zf=0, slot=R, gabw=True, ridge=True):  # nishabli tom; zf: old tomonga qo'shimcha chiqish (ayvon)
    ty, oy = y; e = oy - ov * sl; A = lambda sx, sz: (sx, sx * ov); q = U.quad; k = 0
    f0, f1, b0, b1 = (((-1, -ov), (ty, e), (1, ov)), ((1, ov), (ty, e), (1, ov)), ((-1, -ov), (ty, e), (-1, -ov)), ((1, ov), (ty, e), (-1, -ov)))
    if hip: r0, r1 = ((-1, 0, 1), (ty, oy, sl), (0, 0)), ((1, 0, -1), (ty, oy, sl), (0, 0))
    else: r0, r1 = ((-1, -ov), (ty, oy, sl), (0, 0)), ((1, ov), (ty, oy, sl), (0, 0))
    q(f0, f1, r1, r0, WH, slot); q(b1, b0, r0, r1, WH, slot)
    if hip: q(f1, b1, r1, r1, WH, slot); q(b0, f0, r0, r0, WH, slot)
    else:
        for s in (1, -1): # uchburchak peshtoq
            a, b, c = ((s, 0), (ty, oy), (s, 0)), ((s, 0), (ty, oy), (-s, 0)), ((s, 0), (ty, oy, sl), (0, 0)); q(a, b, c, c, WH, W if gabw else X)
            if lod < 2: # tom osti (orqa yuz) va peshtoq taxtasi
                x = (s, s * ov); d = lambda v: (v[0], add(v[1], -.17), v[2]); p, r, m = (x, (ty, e), (s, s * ov)), (x, (ty, e), (-s, -s * ov)), (x, (ty, oy, sl), (0, 0)); q(d(p), d(m), m, p, fas); q(d(m), d(r), r, m, fas)
                xi = (s, 0); q((x, (ty, e - .02), (s, s * ov)), (xi, (ty, e - .02), (s, s * ov)), (xi, (ty, oy - .02, sl), (0, 0)), (x, (ty, oy - .02, sl), (0, 0)), fas); q((xi, (ty, e - .02), (-s, -s * ov)), (x, (ty, e - .02), (-s, -s * ov)), (x, (ty, oy - .02, sl), (0, 0)), (xi, (ty, oy - .02, sl), (0, 0)), fas)
    if lod > 1: return
    dn = lambda v: (v[0], add(v[1], -.17), v[2])
    for a, b in ((f0, f1), (b1, b0)) + (((f1, b1), (b0, f0)) if hip else ()): q(dn(a), dn(b), b, a, fas)
    y2 = (ty, e - .17); i = .03  # karniz osti
    q(((-1, -ov), y2, (1, 0)), ((1, ov), y2, (1, 0)), ((1, ov), y2, (1, ov)), ((-1, -ov), y2, (1, ov)), fas); q(((1, ov), y2, (-1, 0)), ((-1, -ov), y2, (-1, 0)), ((-1, -ov), y2, (-1, -ov)), ((1, ov), y2, (-1, -ov)), fas)
    if hip:
        for s in (1, -1): q(((s, 0 if s > 0 else -ov), y2, (-1, 0)), ((s, ov if s > 0 else 0), y2, (-1, 0)), ((s, ov if s > 0 else 0), y2, (1, 0)), ((s, 0 if s > 0 else -ov), y2, (1, 0)), fas)
    if lod == 0 and ridge: # konyok
        for sg in (1, -1): a = lambda v, z, h: (v[0], add(v[1], h), (0, z)); p = [a(r0, sg * .17, -.17 * sl + .05), a(r1, sg * .17, -.17 * sl + .05), a(r1, 0, .075), a(r0, 0, .075)]; q(*(p if sg > 0 else (p[1], p[0], p[3], p[2])), 0xd5d5d2, slot)
        for z, y3 in ((1, 1), (-1, 1)): # tarnov
            o = z * (ov + .05); c = 0xd9dcdc; x0, x1 = (-1, -ov), (1, ov); q(*(((x0, (ty, e - .13), (z, o + z * .05)), (x1, (ty, e - .13), (z, o + z * .05)), (x1, (ty, e - .02), (z, o + z * .05)), (x0, (ty, e - .02), (z, o + z * .05))) if z > 0 else ((x1, (ty, e - .13), (z, o + z * .05)), (x0, (ty, e - .13), (z, o + z * .05)), (x0, (ty, e - .02), (z, o + z * .05)), (x1, (ty, e - .02), (z, o + z * .05)))), c)
        x = (1, -.12); U.box(add(x, 0), add(x, .09), (0, .1), (1, -.25), (1, .04), (1, .13), 0xd9dcdc, faces='flr')
def sokol(U, h, col, o=.06, lod=0):
    if lod: return
    for k in 'fbrl': Yuz(U, k).box((-1, -o), (1, o), (0, Y0), (0, h), 0, o, col, bot=False, sides=False)
ts = lambda n: [-1 + (2 * i + 1) / n for i in range(n)]
def uy(st, n, lod):  # hovli uyi. st: 0 oq suvoqli, ayvonli; 1 g'ishtli; 2 yangi (karnizli, to'rt nishabli tom)
    U = Uy(max(2.2, n * 1.55), 3.1, 3.4 if n > 1 else 2.4); s2 = random.Random(st * 10 + n); w = (1.25, 1.2, 1.45)[st]; b, h = (0, .95), (0, (2.4, 2.35, 2.5)[st]); d = n // 2
    if lod == 2: 
        for k in 'fbrl': Yuz(U, k).quad((-1, 0), (1, 0), (0, Y0), (1, 0), 0, WH, W)
        tom(U, .5, .45, st != 1, 2); return U
    surr = (None, (0xf1eee6, X), (0xf6f4ee, X))[st]; op = [(t, w, b, h, 'w') if i != d else (t, 1.0 if n < 4 else 1.35, (0, .12), (0, 2.3), 'd') for i, t in enumerate(ts(n))] if n > 1 else [(-.42, .9, (0, .12), (0, 2.15), 'd'), (.42, 1.0, b, (0, 2.2), 'w')]
    Yuz(U, 'f').wall(op, (0, Y0), (1, 0), lod, st=st, surr=surr); Yuz(U, 'b').wall([(t, 1.0, (0, 1.25), (0, 2.3), 'h') for t in ts(max(1, n - 1))], (0, Y0), (1, 0), lod, surr=surr)
    for k in 'rl': Yuz(U, k).wall([(0, 1.1, b, (0, 2.3), 'w')] if n > 2 and (k == 'r' or st == 2) else [], (0, Y0), (1, 0), lod, surr=surr)
    if st == 0:
        tom(U, .48, .5, True, lod); sokol(U, .3, 0x9b958a, .05, lod)
        if n > 2: # ayvon: yog'och ustunlar
            f = Yuz(U, 'f'); f.box((-1, .1), (1, -.1), (0, Y0), (0, .1), 0, 1.75, 0xa9a498, bot=False); y1 = (1, -.42)
            if not lod:
                for t in [-1 + 2 * i / (n - 1) for i in range(n)]:
                    o = .16 * (-1 if t > .99 else 1 if t < -.99 else 0); c = 0x8a5a34; f.box((t, o - .075), (t, o + .075), (0, .1), y1, 1.5, 1.65, c, bot=False, back=True); f.box((t, o - .13), (t, o + .13), (0, .1), (0, .42), 1.45, 1.7, 0x6f4526, bot=False, back=True); f.box((t, o - .28), (t, o + .28), add(y1, -.14), y1, 1.5, 1.65, 0x6f4526, back=True)
            f.box((-1, 0), (1, 0), y1, add(y1, .17), 1.47, 1.68, 0x7a4d2c, back=True); a, b_ = (-1, -.3), (1, .3); Q = U.quad; ye, yi = (1, -.2), (1, .1)
            Q(f.p(a, ye, 1.95), f.p(b_, ye, 1.95), f.p(b_, yi, .2), f.p(a, yi, .2), WH, R); Q(f.p(b_, add(ye, -.03), 1.95), f.p(a, add(ye, -.03), 1.95), f.p(a, add(yi, -.03), .2), f.p(b_, add(yi, -.03), .2), 0xb58a5c); f.quad(a, b_, add(ye, -.14), ye, 1.95, 0x6b5a4a)
    elif st == 1:
        tom(U, .52, .42, False, lod); sokol(U, .42, 0x8d877c, .06, lod)
        if not lod:
            for k in 'rl': y = Yuz(U, k); y.box((0, -.3), (0, .3), (1, .35), (1, .85), 0, .04, 0xf1eee6); y.quad((0, -.22), (0, .22), (1, .42), (1, .78), .045, 0x3a3f42)
            f = Yuz(U, 'f'); t = op[d if n > 1 else 0][0]; f.box((t, -.85), (t, .85), (0, 2.5), (0, 2.58), 0, 1.0, WH, R); f.box((t, -.8), (t, .8), (0, Y0), (0, .1), 0, .8, 0xa9a498, bot=False)
            for a in (-.75, .7): f.box((t, a), (t, a + .05), (0, .1), (0, 2.5), .9, .95, 0x4a4d50, back=True, bot=False)
            for i in (-1, 1): f.box((i, -.26 if i > 0 else -.02), (i, .02 if i > 0 else .26), (0, .42), (1, -.25), 0, .035, 0xd8c3ae, W, bot=False)
    else:
        tom(U, .56, .5, True, lod, 0xe9e6dd); sokol(U, .55, 0x8a7f73, .07, lod)
        for k in 'fbrl':
            y = Yuz(U, k)
            for a, b_, o in ((-.62, -.5, .06), (-.5, -.36, .11), (-.36, -.27, .17)) if not lod else ((-.6, -.27, .1),): y.box((-1, -o), (1, o), (1, a), (1, b_), 0, o, 0xf6f4ee, sides=False)
            if not lod:
                for i in (-1, 1): y.box((i, -.34 if i > 0 else -.05), (i, .05 if i > 0 else .34), (0, .55), (1, -.62), 0, .05, 0xf1ede2, bot=False)
        if n > 1:
            f = Yuz(U, 'f'); t = op[d][0]; f.box((t, -1.35), (t, 1.35), (0, Y0), (0, .12), 0, 1.7, 0xbdb7aa, bot=False); f.box((t, -1.4), (t, 1.4), (0, 2.62), (0, 2.9), 0, 1.75, 0xf6f4ee)
            if not lod:
                for a in (-1.15, 1.15): 
                    for r0, y0, y1 in ((.19, .12, .4), (.13, .4, 2.35), (.2, 2.35, 2.62)):
                        for i in range(8): 
                            a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4; c = lambda q, y: f.p((t, a + math.cos(q) * r0), (0, y), 1.45 + math.sin(q) * r0); U.quad(c(a1, y0), c(a0, y0), c(a0, y1), c(a1, y1), 0xf6f4ee)
    if not lod and n > 1: # konditsioner va mo'ri
        b_ = Yuz(U, 'b'); t = ts(max(1, n - 1))[0]; b_.box((t, .75), (t, 1.5), (0, 1.7), (0, 2.2), .1, .36, 0xe9e9e6); b_.quad((t, .82), (t, 1.24), (0, 1.76), (0, 2.14), .365, 0x6f7376)
        U.box((.45, -.22), (.45, .22), (1, 0, .3), (1, .55, .5), (0, .3), (0, .72), 0xa8573c)
    return U
def qasr(n, lod):  # ikki qavatli uy
    U = Uy(n * 1.6, 6.4, 4.4); w = 1.45; H1 = 3.15
    if lod == 2:
        for k in 'fbrl': Yuz(U, k).quad((-1, 0), (1, 0), (0, Y0), (1, 0), 0, WH, W)
        tom(U, .55, .55, True, 2); return U
    d = n // 2; sr = (0xf6f4ee, X)
    for k in 'fbrl':
        y = Yuz(U, k); m = n if k in 'fb' else 2
        o1 = [(t, w if k in 'fb' else 1.2, (0, .95), (0, 2.45), 'w') if not (k == 'f' and i == d) else (t, 1.5, (0, .15), (0, 2.45), 'd') for i, t in enumerate(ts(m))]; o2 = [(t, w if k in 'fb' else 1.2, (0, H1 + .85), (0, H1 + 2.4), 'w') for t in ts(m)]
        y.wall(o1, (0, Y0), (0, H1), lod, st=2, surr=sr); y.wall(o2, (0, H1), (1, 0), lod, st=2, surr=sr); y.box((-1, -.09), (1, .09), (0, H1 - .1), (0, H1 + .12), 0, .09, 0xf6f4ee, sides=False)
        for a, b_, o in ((-.62, -.48, .07), (-.48, -.3, .15)): y.box((-1, -o), (1, o), (1, a), (1, b_), 0, o, 0xf6f4ee, sides=False)
    tom(U, .55, .55, True, lod, 0xe9e6dd); sokol(U, .6, 0x8a7f73, .07, lod); f = Yuz(U, 'f'); t = ts(n)[d]
    f.box((t, -1.7), (t, 1.7), (0, Y0), (0, .15), 0, 1.9, 0xbdb7aa, bot=False); f.box((t, -1.75), (t, 1.75), (0, H1 - .28), (0, H1 + .05), 0, 1.95, 0xf6f4ee)
    if not lod:
        for a in (-1.4, 1.4):
            for i in range(10): a0, a1 = i * math.pi / 5, (i + 1) * math.pi / 5; c = lambda q, y: f.p((t, a + math.cos(q) * .16), (0, y), 1.6 + math.sin(q) * .16); U.quad(c(a1, .15), c(a0, .15), c(a0, H1 - .28), c(a1, H1 - .28), 0xf6f4ee)
        for i in range(17): f.box((t, -1.65 + i * .205), (t, -1.61 + i * .205), (0, H1 + .05), (0, H1 + .95), 1.8, 1.84, 0x33373a, back=True, bot=False)
        f.box((t, -1.7), (t, 1.7), (0, H1 + .95), (0, H1 + 1.01), 1.76, 1.88, 0x33373a, back=True)
        U.box((.45, -.25), (.45, .25), (1, 0, .3), (1, .6, .52), (0, .3), (0, .75), 0xa8573c)
    return U
def ombor1(k, lod):  # hovlidagi mol-xona (0) va garaj (1)
    U = Uy(2.6, 2.4, 1.9)
    for f in 'fbrl':
        op = [] if lod == 2 or f != 'f' else [(-.45, .9, (0, 0), (0, 1.9), 'd'), (.5, .6, (0, 1.2), (0, 1.75), 'h')] if k == 0 else [(0, 2.5, (0, 0), (0, 2.1), 'g')]
        y = Yuz(U, f)
        if k == 1 and op: y.wall([], (0, Y0), (1, .1), lod); y.box((0, -1.25), (0, 1.25), (0, Y0), (0, 2.1), 0, .05, WH, R, bot=False); [y.box((0, a), (0, a + 1.1), (0, .15), (0, 1.95), .05, .075, 0xd0d0d0, R) for a in (-1.18, .08)] if not lod else 0
        else: y.wall(op, (0, Y0), (1, .1), lod, .1, st=1)
    ov = .3; a, b, c, d = ((-1, -ov), (1, .1), (1, ov)), ((1, ov), (1, .1), (1, ov)), ((1, ov), (1, .38), (-1, -ov)), ((-1, -ov), (1, .38), (-1, -ov)); U.quad(a, b, c, d, WH, R)
    if lod < 2:
        dn = lambda v: (v[0], add(v[1], -.12), v[2]); e = 0x6b5a4a
        for p, q in ((a, b), (b, c), (c, d), (d, a)): U.quad(dn(p), dn(q), q, p, e)
        U.quad(dn(d), dn(c), dn(b), dn(a), e)
    return U
def angar(n, lod):  # sex, ombor
    U = Uy(n * 2.6, 5.5, 7); sl = .2
    for k in 'fbrl':
        y = Yuz(U, k); y.quad((-1, 0), (1, 0), (0, Y0), (1, 0), 0, WH, W)
        if lod < 2:
            y.box((-1, -.05), (1, .05), (0, Y0), (0, .7), 0, .05, 0x8d8a83, bot=False, sides=False)
            if k in 'fb':
                for i, t in enumerate(ts(n)):
                    U.g += 1; y.quad((t, -1.7), (t, 1.7), (1, -1.75), (1, -.7), .03, WH, F); y.quad((t, -1.6), (t, 1.6), (1, -1.65), (1, -.8), .045, 0x4a5a66, G, U.g)
                    if not lod: [y.box((t, a - .04), (t, a + .04), (1, -1.7), (1, -.75), .03, .08, WH, F, bot=False, top=False) for a in (-.55, .55)]; y.box((t - 1 / n, -.13), (t - 1 / n, .13), (0, Y0), (1, 0), 0, .12, 0xc9ccca, W, bot=False)
                if k == 'f': t = ts(n)[n // 2]; y.box((t, -2), (t, 2), (0, Y0), (0, 3.4), .05, .12, WH, R); [y.box((t, -2 + i * .5), (t, -1.94 + i * .5), (0, .1), (0, 3.3), .12, .15, 0xb0b0b0, R, bot=False) for i in range(9)] if not lod else 0
            else: y.box((0, -2), (0, 2), (0, Y0), (0, 3.8), 0, .1, WH, R)
    tom(U, sl, .35, False, lod, 0x9aa0a2, ridge=False); return U
def jamoat(n, fl, lod):  # idora, klub, poliklinika kabi bino
    U = Uy(n * 1.6, fl * 3.3 + .2, 5.5); w = 1.5
    if lod == 2:
        for k in 'fbrl': Yuz(U, k).quad((-1, 0), (1, 0), (0, Y0), (1, 0), 0, WH, W)
        tom(U, .3, .5, True, 2); return U
    d = n // 2
    for k in 'fbrl':
        y = Yuz(U, k); m = n if k in 'fb' else 3
        for q in range(fl):
            b = q * 3.3; y.wall([(t, w, (0, b + .95), (0, b + 2.6), 'w') if not (k == 'f' and i == d and q == 0) else (t, 1.7, (0, .2), (0, 2.6), 'd') for i, t in enumerate(ts(m))], (0, Y0 if q == 0 else b), (0, b + 3.3) if q < fl - 1 else (1, 0), lod, st=2)
        y.box((-1, -.15), (1, .15), (1, -.45), (1, -.12), 0, .15, 0xf6f4ee, sides=False); y.box((-1, -.05), (1, .05), (0, Y0), (0, .55), 0, .05, 0x8a8378, bot=False, sides=False)
    tom(U, .3, .5, True, lod, 0xe9e6dd); f = Yuz(U, 'f'); t = ts(n)[d]; f.box((t, -2.2), (t, 2.2), (0, Y0), (0, .2), 0, 2.2, 0xbdb7aa, bot=False); f.box((t, -2.3), (t, 2.3), (0, 2.85), (0, 3.2), 0, 2.3, 0xf6f4ee)
    if not lod:
        for a in (-1.95, 1.75): f.box((t, a), (t, a + .2), (0, .2), (0, 2.85), 1.95, 2.15, 0xf6f4ee, back=True, bot=False)
    return U
def devor(k, lod):  # hovli devori bo'lagi: 0 suvoq, 1 suvoq + gaz quvuri, 2 g'isht ustunli, 3 profnastil
    U = Uy(4, 2.2, .1); x0, x1 = (-1, 0), (1, 0); a, b = (-1, -.1), (1, .1)
    if k == 3: U.box(x0, x1, (0, Y0), (0, .3), (-1, 0), (1, 0), 0xa39d92); U.box(x0, x1, (0, .3), (1, 0), (-.4, 0), (.4, 0), WH, R)
    else: U.box(x0, x1, (0, Y0), (1, 0), (-1, 0), (1, 0), WH, W)
    if lod: return U
    if k != 3:
        U.box(x0, x1, (0, Y0), (0, .32), (-1, -.04), (1, .04), 0x8d877c); U.box(x0, x1, (1, 0), (1, .07), (-1, -.09), (1, .09), 0x9a968c, faces='fbtd'); U.box(x0, x1, (1, .07), (1, .13), (-1, -.02), (1, .02), 0x8a867c)
    if k == 2:
        for t, o in ((-1, .18), (0, 0), (1, -.18)): U.box((t, o - .19), (t, o + .19), (0, Y0), (1, .12), (-1, -.09), (1, .09), 0xb9775a); U.box((t, o - .24), (t, o + .24), (1, .12), (1, .2), (-1, -.14), (1, .14), 0x8a867c, faces='fblrtd')
        for t in (-.5, .5): 
            for z in (1, -1): y = Yuz(U, 'f' if z > 0 else 'b'); y.box((t, -.9), (t, .9), (0, .55), (1, -.25), 0, .03, 0xe8e8e8, W)
    if k == 3: 
        for t, o in ((-1, .06), (0, 0), (1, -.06)): U.box((t, o - .04), (t, o + .04), (0, .3), (1, .05), (-1, -.03), (-.4, 0), 0x4a4d50)
    if k == 1:
        c = 0xe3b52a; U.box(x0, x1, (0, 3.02), (0, 3.1), (0, -.04), (0, .04), c, bot=True)
        for t, o in ((-1, .3), (.3, 0)): U.box((t, o - .03), (t, o + .03), (1, .1), (0, 3.02), (0, -.03), (0, .03), c, faces='fblr')
    return U
def darvoza(k, lod):  # 0 naqshli temir darvoza, 1 baland peshtoqli, 2 oddiy
    U = Uy(1, 1, 1); q = lambda a: (0, a); hw, H = (1.7, 1.85, 1.6)[k], (2.35, 2.6, 2.1)[k]; pc = (0xd9cfbb, 0xb9775a, 0xcfc8ba)[k]; B = lambda x0, x1, y0, y1, z0, z1, c=WH, s=X, **o: U.box(q(x0), q(x1), q(y0), q(y1), q(z0), q(z1), c, s, **o)
    for s in (-1, 1): x = s * (hw + .2); B(x - .2, x + .2, Y0, H + .3, -.2, .2, pc); B(x - .26, x + .26, H + .3, H + .4, -.26, .26, 0x8a867c, bot=True)
    B(-hw, hw, Y0 + .06, H, -.05, .05, WH, R)
    if k < 2: B(-hw - .1, hw + .1, H, H + .22, -.16, .16, pc, bot=True)
    if k == 1: # ikki nishabli soyabon
        for s in (1, -1): p = [((0, -hw - .55), q(H + .36), q(s * .75)), ((0, hw + .55), q(H + .36), q(s * .75)), ((0, hw + .55), q(H + .74), q(0)), ((0, -hw - .55), q(H + .74), q(0))]; p = p if s > 0 else [p[1], p[0], p[3], p[2]]; U.quad(*p, 0xc9c9c9, R); U.quad(*[(v[0], add(v[1], -.05), v[2]) for v in (p[1], p[0], p[3], p[2])], 0x6b5a4a)
    if lod: return U
    for z in (1, -1):
        y = lambda x0, x1, y0, y1, d, c, s=R: B(x0, x1, y0, y1, *((.05, .05 + d) if z > 0 else (-.05 - d, -.05)), c, s, bot=True)
        for s in (-1, 1):
            a, b = sorted((s * .05, s * (hw - .06)))
            for y0, y1 in ((.12, .95), (1.08, H - .1)): y(a, b, y0, y0 + .06, .035, 0xe8e8e8); y(a, b, y1 - .06, y1, .035, 0xe8e8e8); y(a, a + .06, y0, y1, .035, 0xe8e8e8); y(b - .06, b, y0, y1, .035, 0xe8e8e8)
            c = (a + b) / 2
            for r in ((.36, .3) if k != 2 else ()): # naqsh: romb
                for cy in (.53, (1.08 + H - .1) / 2):
                    p = [(c - r * 1.2, cy), (c, cy - r), (c + r * 1.2, cy), (c, cy + r)]; p = p if z > 0 else p[::-1]; U.quad(*[(q(x), q(y_), q(z * (.075 if r == .36 else .085))) for x, y_ in p], 0xd9b54a if r == .36 else WH, X if r == .36 else R)
        y(-.03, .03, Y0 + .06, H, .05, 0xd9b54a, X); y(.12, .2, 1.0, 1.05, .09, 0xc9ced3, X)
    return U
def simyog(lod):
    U = Uy(1, 1, 1); q = lambda a: (0, a); B = lambda x0, x1, y0, y1, z0, z1, c: U.box(q(x0), q(x1), q(y0), q(y1), q(z0), q(z1), c, X, bot=True)
    for y0, y1, r0, r1 in ((Y0, 8.2, .16, .1),):
        for i in range(8): a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4; c = lambda a, r, y: (q(math.cos(a) * r), q(y), q(math.sin(a) * r)); U.quad(c(a1, r0, y0), c(a0, r0, y0), c(a0, r1, y1), c(a1, r1, y1), 0xb3aea4)
    if not lod: B(-.85, .85, 7.55, 7.65, -.05, .05, 0x8d8a82); [B(x - .05, x + .05, 7.65, 7.83, -.05, .05, 0xe8e6e0) for x in (-.75, 0, .75)]
    return U
# ---- soyalanish va yozish ----
def ao(U):
    T = BVHTree.FromPolygons([v for q in U.q for v in q[1]], [t for i in range(len(U.q)) for t in ((i * 4, i * 4 + 1, i * 4 + 2), (i * 4, i * 4 + 2, i * 4 + 3))]); D = []
    for i in range(26): z = (i + .5) / 26; r = math.sqrt(1 - z * z * .9); t = i * 2.39996; D.append((r * math.cos(t), r * math.sin(t), z))
    S = []
    for v, p, n, c, sl, g in U.q:
        m = sum(p, V()) / 4; r = []
        for q in p:
            L = (m - q).length; o = q.lerp(m, min(.45, (.5 if L > 2 else .05) / max(.05, L))) + n * .015; t = n.orthogonal().normalized(); b = n.cross(t); h = 0
            for x, y, z in D:
                d = (t * x + b * y + n * z).normalized(); e = T.ray_cast(o, d, 1.8)[3]
                if d.y < -.02: g_ = (o.y - Y0) / -d.y; e = min(e, g_) if e is not None else (g_ if 0 <= g_ < 1.8 else None)
                if e is not None: h += 1 - e / 1.8
            r.append(1 - h / 26 * .62)
        S.append(r)
    return S
NS = (1, 2, 3, 4, 6, 8); L = []
for st in range(3):
    for n in NS: L.append((f'u{st}{n}', lambda l, st=st, n=n: uy(st, n, l)))
for n in (3, 4, 6): L.append((f'q{n}', lambda l, n=n: qasr(n, l)))
for k in (0, 1): L.append((f'o{k}', lambda l, k=k: ombor1(k, l)))
for n in (3, 6, 10): L.append((f'a{n}', lambda l, n=n: angar(n, l)))
for n in (5, 9): L.append((f'j{n}', lambda l, n=n: jamoat(n, 1, l))); L.append((f'J{n}', lambda l, n=n: jamoat(n, 2, l)))
for k in range(4): L.append((f'd{k}', lambda l, k=k: devor(k, l)))
for k in range(3): L.append((f'g{k}', lambda l, k=k: darvoza(k, l)))
L.append(('s', simyog)); H = []; body = b''; tot = 0
for nm, f in L:
    for lod in range(2 if nm[0] in 'dgs' else 3):
        random.seed(3); U = f(lod); S = ao(U); vb = b''; ib = []; nv = 0
        for (v, p, n, c, sl, g), s in zip(U.q, S):
            tri = (p[2] - p[3]).length < 1e-6; k = 3 if tri else 4
            for (x, y, z), a in list(zip(v, s))[:k]:
                r = lambda q: max(-32767, min(32767, round(q * 500))); hip = x[2] if len(x) > 2 else 0; tr = y[2] if len(y) > 2 else 0
                vb += struct.pack('<4h4b4b4B', r(x[1]), r(y[1]), r(z[1]), sl + 8 * (int(hip) + 1) + 64 * (g % 255), round(x[0] * 127), round(y[0] * 127), round(z[0] * 127), round(tr * 127), round(n.x * 127), round(n.y * 127), round(n.z * 127), 0, *(round(min(1, q * a) ** (1 / 2.2) * 255) for q in c), 255)
            ib += [nv, nv + 1, nv + 2] + ([] if tri else [nv, nv + 2, nv + 3]); nv += k
        H.append([nm, lod, len(body), nv, len(ib)]); body += vb + struct.pack(f'<{len(ib)}H', *ib); body += b'\0' * (-len(body) % 4); tot += len(U.q)
    print(nm, [h[4] // 3 for h in H if h[0] == nm], flush=True)
j = json.dumps(H, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(OUT, 'wb').write(struct.pack('<I', len(j)) + j + body); print('jami', len(body) // 1024, 'KB', tot, 'quad')
