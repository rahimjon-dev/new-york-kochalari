# Toza asos kuzovni haqiqiy mashina o'lchamiga keltiradi va old/orqa qismini (fara, panjara, bamper, chiroq) yangidan yasaydi.
# mashina.py chaqiradi. O'q: +z old, y tepa, metr. O'lchamlar: olcham.json (d - markazdan yuza bo'ylab masofa, y - balandlik).
import json, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt
OL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'olcham.json')))
import korpus_r
for _k, _r in korpus_r.R.items(): OL[_k].update({q: _r[q] for q in ('L', 'W', 'H', 'r', 'wf', 'wr')}, yangi=1)
QORA, SHISHA = 0x0f1013, 0xe6ecf1
nrm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
lerp = lambda a, b, t: a + (b - a) * t
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def kr2(T): u, v = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; return u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]
def bvh(P): return BVHTree.FromPolygons([tuple(v) for v in P.reshape(-1, 3).tolist()], [(i, i + 1, i + 2) for i in range(0, len(P) * 3, 3)])

# ---------------------------------------------------------------- o'lchamga keltirish
MOS = {  # asoslarning belgilari, uzunlik ulushida: oldingi oyna pasti/tepasi, orqa oyna tepasi/pasti, yon oyna pasti (z, y) ikki nuqta
 'sedan': (.275, .083, -.199, -.388, (.158, .211), (-.24, .247)), 'mazda': (.214, .051, -.265, -.393, (.128, .211), (-.25, .242)), 'xetch': (.26, .117, -.413, -.474, (.168, .224), (-.286, .253)),
 'kross': (.214, .077, -.388, -.485, (.112, .24), (-.306, .277)), 'vagon': (.26, .097, -.398, -.444, (.153, .227), (-.235, .244)), 'nexia1': (.205, .06, -.228, -.357, (.112, .195), (-.223, .2))}
def belgi(out, asos, L):
    """asosdagi belgilar: oyna chetlari (z), usti va kamar chizig'i"""
    al = np.concatenate([l[2] for k in ('paint', 'glass') for l in out[k] if not l[1]]).reshape(-1, 3); tr = bvh(np.concatenate([l[2] for k in ('paint', 'glass', 'trim', 'chrome') for l in out[k] if not l[1]]))
    def top(z):
        h = tr.ray_cast(Vector((.012, 4, z)), Vector((0, -1, 0))); return h[0].y if h[0] else np.nan
    c, w, r, d, a, b = MOS[asos]; k = (b[1] - a[1]) / (b[0] - a[0]); T = [top(z) for z in np.linspace(r * L, w * L, 40)]
    return dict(cowl=c * L, wt=w * L, rt=r * L, deck=d * L, top=top, belt=lambda z: a[1] * L + k * (z - a[0] * L), H=np.nanmax(T), W=2 * np.percentile(np.abs(al[(al[:, 1] > .5) & (al[:, 1] < .8), 0]), 99.5))

def mos(out, S, wf, wr, rad, xf, xr, asos, W0=None):
    """asos -> S o'lchami. Pastda g'ildirak kamari, tepada oynalar bo'yicha cho'ziladi"""
    b = belgi(out, asos, S['L']); L = S['L'] / 2; print('  asos: ' + ' '.join(f'{k} {b[k]:.2f}' for k in ('cowl', 'wt', 'rt', 'deck', 'H', 'W')), 'kamar %.2f' % b['belt'](0)); kx = S['W'] / (W0 or b['W']); kr = S['r'] / rad; a, A = rad + .06, S['r'] + .055
    zl = ([-L, wr - a, wr, wr + a, wf - a, wf, wf + a, L], [-L, S['wr'] - A, S['wr'], S['wr'] + A, S['wf'] - A, S['wf'], S['wf'] + A, L]); zu = ([-L, b['deck'], b['rt'], b['wt'], b['cowl'], L], [-L, S['deck'] + .03, S['rt'], S['wt'], S['cowl'], L])
    F, R = [b['cowl'] + (L - b['cowl']) * t for t in (.42, .8)], [b['deck'] - (L + b['deck']) * t for t in (.5, .9)]
    z0 = np.array([-L, *R[::-1], b['deck'], b['rt'], (b['rt'] + b['wt']) / 2, b['wt'], b['cowl'], *F, L]); y0 = np.array([b['top'](z) if abs(z) < L - .03 else np.nan for z in z0]); f = lambda q, z: np.interp(z, *zip(*q)); z1 = np.interp(z0, *zu); y1 = np.array([max(f(S['top'], z), f(S['roof'], z) if S['deck'] <= z <= S['cowl'] else 0) for z in z1])
    y1[5] = S['H']; m = np.isnan(y0); m[[0, -1]] = False; y0[m] = np.interp(z0[m], z0[~m & ~np.isnan(y0)], y0[~m & ~np.isnan(y0)]); y0[0], y0[-1] = y0[1] - .02, y0[-2] - .03; y1[0], y1[-1] = y1[1] - .02, y1[-2] - .03; dk = np.clip(y1 / y0, .86, 1.16)
    if S.get('hatch'): dk[:4] = dk[4]; y0[:4] = y0[4]
    print('  ust nisbati', np.round(dk, 2)); kz = z0
    def g(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; bt = b['belt'](z); t = sm(rad * 1.7, bt + .02, y); Z = lerp(np.interp(z, *zl), np.interp(z, *zu), t); tp = np.interp(z, kz, y0); TP = tp * np.interp(z, kz, dk); BT = np.minimum(f(S['sh'], Z), TP - .03); bt = np.minimum(bt, tp - .03); ya, YA = rad * 2.06, S['r'] * 2.06
        BT = np.maximum(BT, YA + .05); bt = np.maximum(bt, ya + .05); Y = np.where(y < ya, y * kr, np.where(y < bt, YA + (y - ya) / (bt - ya) * (BT - YA), BT + (y - bt) * np.clip((TP - BT) / np.maximum(tp - bt, .03), .6, 1.7)))
        return np.stack([x * kx, np.maximum(Y, .165), Z], -1)
    def warp(P, N):
        Q = g(P); e = 2e-3; J = np.stack([(g(P + np.eye(3)[i] * e) - Q) / e for i in range(3)], -1); return Q, nrm(np.einsum('...ij,...j->...i', np.linalg.inv(J + np.eye(3) * 1e-4).swapaxes(-1, -2), N))
    for k in out:
        if k != 'wheel': out[k] = [(c, i, *warp(P, N)) for c, i, P, N in out[k]]
    return S['wf'], S['wr'], S['r'], float(xf * kx), float(xr * kx)

# ---------------------------------------------------------------- 2D shakllar (d, y)
val = lambda q, d: np.full(np.shape(d), float(q)) if isinstance(q, (int, float)) else np.interp(d, [p[0] for p in q], [p[1] for p in q])
def zich(P, s):  # yopiq chiziqni s qadamda bo'ladi
    o = []
    for a, b in zip(P, np.roll(P, -1, 0)): n = max(1, int(np.ceil(np.linalg.norm(b - a) / s))); o += [a + (b - a) * i / n for i in range(n)]
    return np.array(o)
def yum(P, r=.012, mid=True):  # burchaklarini yumaloqlaydi (d=0 dagilar qoladi)
    o = []; n = len(P)
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]; u, v = a - b, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if lu < 1e-6 or lv < 1e-6: continue
        if (mid and b[0] < .002) or np.dot(u, v) / lu / lv < -.985: o.append(b); continue
        q = min(r, lu * .45, lv * .45); p0, p1 = b + u / lu * q, b + v / lv * q; o += [lerp(lerp(p0, b, t), lerp(b, p1, t), t) for t in (0, .25, .5, .75, 1)]
    return np.array(o)
def shakl(f, r=.012, s=.018):
    a, b = f.get('a', 0), f['b']; ds = sorted({a, b, *[p[0] for k in ('lo', 'hi') if not isinstance(f[k], (int, float)) for p in f[k] if a <= p[0] <= b]}); lo = [(d, float(val(f['lo'], d))) for d in ds]; hi = [(d, float(val(f['hi'], d))) for d in ds[::-1]]
    P = np.array(lo + hi); P = P[np.linalg.norm(P - np.roll(P, 1, 0), axis=1) > 1e-4]; return zich(yum(P, r), s)
def doira(d, y, r, n=28): a = np.linspace(0, 2 * np.pi, n, endpoint=False); return np.stack([d + r * np.cos(a), y + r * np.sin(a)], 1)
def ich(P, q):  # nuqtalar shakl ichidami
    x, y = q[..., 0], q[..., 1]; c = np.zeros(x.shape, bool)
    for (ax, ay), (bx, by) in zip(P, np.roll(P, -1, 0)):
        if ay != by: c ^= ((ay > y) != (by > y)) & (x < (bx - ax) * (y - ay) / (by - ay) + ax)
    return c
def ofs(P, e):  # soat miliga teskari shaklni e ga kengaytiradi
    t = nrm(np.roll(P, -1, 0) - np.roll(P, 1, 0)); Q = P + np.stack([t[:, 1], -t[:, 0]], 1) * e; m = P[:, 0] < .002
    if m.any(): y = P[m, 1]; h = np.ptp(y); Q[m] = np.stack([P[m, 0], y + e * ((2 * (y - y.min()) / h - 1) if h > 1e-6 else 0)], 1)
    return Q
def masofa(P, q):
    A, B = P, np.roll(P, -1, 0); k = ~((A[:, 0] < .002) & (B[:, 0] < .002)); A, B = A[k], B[k]; u = B - A; t = np.clip(((q[..., None, :] - A) * u).sum(-1) / ((u * u).sum(-1) + 1e-12), 0, 1); return np.linalg.norm(q[..., None, :] - A - t[..., None] * u, axis=-1).min(-1)
def sath(P, teshik=(), s=.03, chiz=()):  # shakl ichini uchburchaklar bilan to'ldiradi
    lo, hi = P.min(0), P.max(0); gx, gy = np.meshgrid(np.arange(lo[0] + s / 2, hi[0], s), np.arange(lo[1] + s / 2, hi[1], s)); gx[::2] += s / 4; G = np.stack([gx.ravel(), gy.ravel()], 1); L = [P, *teshik, *chiz]; ok = ich(P, G) if len(G) else np.zeros(0, bool)
    for q in teshik: ok &= ~ich(q, G)
    if ok.any():
        for q in L: ok[ok] &= masofa(q, G[ok]) > s * .45
    V, E = [], []
    for q in L: n = len(V); V += q.tolist(); E += [(n + i, n + (i + 1) % len(q)) for i in range(len(q))]
    V += G[ok].tolist(); v, _, F, *_ = delaunay_2d_cdt([Vector(p) for p in V], E, [], 0, 1e-6); v = np.array([p[:] for p in v]); F = np.array(F); c = v[F].mean(1); k = ich(P, c)
    for q in teshik: k &= ~ich(q, c)
    T = v[F[k]]; a = kr2(T); T[a < 0] = T[a < 0][:, ::-1]; return T[np.abs(a) > 1e-9]

def masofa_ch(P, m, q):  # faqat tanlangan nuqtali kesmalargacha masofa
    A, B = P, np.roll(P, -1, 0); k = m & np.roll(m, -1) & ~((A[:, 0] < .002) & (B[:, 0] < .002)); A, B = A[k], B[k]; u = B - A; t = np.clip(((q[..., None, :] - A) * u).sum(-1) / ((u * u).sum(-1) + 1e-12), 0, 1); return np.linalg.norm(q[..., None, :] - A - t[..., None] * u, axis=-1).min(-1)

# ---------------------------------------------------------------- old/orqa yuza
class Yuz:
    """old qism yuzasi: (d, y) -> 3D. orqa uchun mashina 180 gradus aylantirilgan holda ishlaydi"""
    def __init__(s, out, S, f, reg, prof):
        s.f, s.out, s.S = f, {k: [] for k in ('paint', 'trim', 'chrome', 'glass', 'glow')}, S; s.l = S['L'] / 2; s.zc = s.l - .95; s.R = np.array([f, 1, f]); sh = [l[2] * s.R for k in ('paint', 'trim', 'chrome', 'glass', 'glow') for l in out[k] if not l[1]]; tr = bvh(np.concatenate(sh)); tur = np.concatenate([np.full(len(l[2]), k) for k, p in enumerate(('paint', 'trim', 'chrome', 'glass', 'glow')) for l in out[p] if not l[1]])
        th = np.radians(np.arange(0, 112, 1.5)); ys = np.arange(.16, reg['ymax'] + .1, .015); raw = np.full((len(ys), len(th)), np.nan); kim = np.zeros(raw.shape, int)
        for i, y in enumerate(ys):
            for j, t in enumerate(th):
                q = []
                for g in (1, -1):
                    v = Vector((np.sin(t) * g, 0, np.cos(t))); h = tr.ray_cast(Vector((v.x * 2.6, y, s.zc + v.z * 2.6)), -v, 2.2)
                    if h[0]: q.append((2.6 - h[3], tur[h[2]]))
                if q: raw[i, j], kim[i, j] = max(q)
        s.th, s.ys, s.raw = th, ys, raw; TH, Y = np.meshgrid(th, ys); X0, Z0 = np.sin(TH) * raw, s.zc + np.cos(TH) * raw; top = val(reg['top'], np.abs(np.nan_to_num(X0)) * 1.12)
        ok = ~np.isnan(raw) & (Y < top + .015) & (Y > reg['bot'] - .01) & (Z0 > np.where(Y > reg['arch'], reg['zmin'] - .55, reg['zmin'] - .1)); u, w = TH / th[-1], (Y - ys[0]) / (ys[-1] - ys[0]) * 2 - 1; B = np.stack([np.cos(2 * i * np.arccos(np.clip(u, -1, 1))) * np.cos(j * np.arccos(np.clip(w, -1, 1))) for i in range(7) for j in range(5)], -1); W = ok.astype(float)
        for _ in range(12):  # chuqurliklar (panjara, fara) hisobga olinmaydi, tashqi yuzaga tekislanadi
            k = W > 0; A = B[k] * W[k][:, None]; c = np.linalg.solve(A.T @ A + 1e-3 * np.eye(B.shape[-1]), A.T @ (raw[k] * W[k])); r = B @ c; e = np.nan_to_num(raw - r, nan=-1); W = ok * np.where(((kim == 1) | (kim == 2)) & (not S.get('tr1')), np.where(e < -.006, .04, np.where(e > .02, .4, 1.)), np.where(e < -.05, .15, 1.))
        fit = np.clip(r, np.nanpercentile(raw[ok], 1) - .02, np.nanpercentile(raw[ok], 99.5) + .02)
        def yoy(r):  # yuzani d (yoy uzunligi) bo'yicha jadvalga o'tkazadi
            X, Z = np.sin(TH) * r, s.zc + np.cos(TH) * r; d = np.concatenate([np.zeros((len(ys), 1)), np.cumsum(np.hypot(np.diff(X, axis=1), np.diff(Z, axis=1)), 1)], 1); s.ds = np.arange(0, 1.6, .01); s.X = np.array([np.interp(s.ds, d[i], X[i]) for i in range(len(ys))]); s.Z = np.array([np.interp(s.ds, d[i], Z[i]) for i in range(len(ys))]); s.Rr = np.array([np.interp(s.ds, d[i], r[i]) for i in range(len(ys))]); return d
        d = yoy(fit); s.chegara(reg, ys); C = s.cheg; q2 = np.stack([d, Y], -1); inn = ich(C, q2); up = (C[:, 1] > reg['bot'] + .02); near = ~np.isnan(raw) & (np.abs(raw - fit) < np.where(inn, .12, .4)) & ~(((kim == 1) | (kim == 2)) & (raw < fit - .012) & (not S.get('tr1'))); D = masofa_ch(C, up, q2); q = np.where(inn, sm(.11, .012, D), 1.) * near
        for _ in range(3): q = (q + np.roll(q, 1, 0) + np.roll(q, -1, 0)) / 3 * near  # keskin o'tish bo'lmasin
        q = np.where(~inn | (D < .014), near, q); r = fit + np.where(near, raw - fit, 0) * q; r = r + .003 + val(prof, Y) * sm(.01, .1, D) * inn; yoy(r); s.chegara(reg, ys)
    def chegara(s, reg, ys):  # (d, y) chegara: pastda g'ildirak kamari, tepada fara oxiri
        dz = [float(np.interp(-reg['zmin'], -s.Z[i], s.ds)) for i in range(len(ys))]; s.dz = (ys, np.array(dz)); s.reg = reg; ya = reg['arch']
        side = [(float(np.clip(np.interp(y, ys, dz), .78, 1.5)), y) for y in np.linspace(reg['bot'], ya, 8)]; e = reg['d1']; dt = np.linspace(e, 0, 40); s.cheg = zich(yum(np.array([(0, reg['bot'])] + side + [(max(e, side[-1][0]), ya + .02), *[(d, float(val(reg['top'], d))) for d in dt]]), .03), .02)
    def at(s, q, off=0):
        q = np.asarray(q, float); d, y = q[..., 0], q[..., 1]
        def P(d, y):
            a = np.clip(np.abs(d) / .01, 0, len(s.ds) - 1.001); b = np.clip((y - s.ys[0]) / .015, 0, len(s.ys) - 1.001); i, j = a.astype(int), b.astype(int); u, v = a - i, b - j; g = lambda M: (M[j, i] * (1 - u) + M[j, i + 1] * u) * (1 - v) + (M[j + 1, i] * (1 - u) + M[j + 1, i + 1] * u) * v; return np.stack([g(s.X) * np.where(d < 0, -1, 1), y, g(s.Z)], -1)
        e = .012; n = nrm(np.cross(P(d + e, y) - P(d - e, y), P(d, y + e) - P(d, y - e))); return P(d, y) + n * np.asarray(off, float)[..., None], n
    def qosh(s, part, c, P, N, mir=True):
        if not len(P): return
        if mir: M = np.array([-1, 1, 1]); P, N = np.concatenate([P, (P * M)[:, ::-1]]), np.concatenate([N, (N * M)[:, ::-1]])
        s.out[part].append((c, False, P * s.R, N * s.R))
    def tek(s, part, c, T, off=0, nf=None):  # (d,y) uchburchaklarini yuzaga qo'yadi; off son yoki f(q)
        o = off(T) if callable(off) else np.full(T.shape[:2], float(off)); P, N = s.at(T, o)
        if callable(off):
            e = .004; gd = (off(T + [e, 0]) - off(T - [e, 0])) / 2 / e; gy = (off(T + [0, e]) - off(T - [0, e])) / 2 / e; tx = nrm(s.at(T + [e, 0])[0] - s.at(T - [e, 0])[0]); ty = nrm(s.at(T + [0, e])[0] - s.at(T - [0, e])[0]); N = nrm(N - tx * gd[..., None] - ty * gy[..., None])
        s.qosh(part, c, P, N)
    def tasma(s, part, c, A, oa, B, ob, tek=None):  # ikki yopiq chiziq orasidagi devor (A tashqi/oldin, B keyingi)
        a, b = s.at(A, np.full(len(A), oa))[0], s.at(B, np.full(len(B), ob))[0]; k = ~((A[:, 0] < .002) & (np.roll(A, -1, 0)[:, 0] < .002)); a1, b1 = np.roll(a, -1, 0), np.roll(b, -1, 0); P = np.concatenate([np.stack([a, a1, b1], 1)[k], np.stack([a, b1, b], 1)[k]]); fn = nrm(np.cross(a1 - a, b - a)); vn = nrm(fn + np.roll(fn, 1, 0)); w = np.where((fn * np.roll(fn, 1, 0)).sum(1, keepdims=True) > .7, vn, fn); w1 = np.roll(w, -1, 0); s.qosh(part, c, P, np.concatenate([np.stack([w, w1, w1], 1)[k], np.stack([w, w1, w], 1)[k]]))
    def chuqur(s, P, dep=.03, dev=QORA, tag=QORA, qp='trim', lab=True):  # teshik devori va tubi
        if lab: s.tasma('paint', 0xffffff, P, 0, ofs(P, -.004), -.005)
        I = ofs(P, -.004); s.tasma(qp, dev, I, -.005, ofs(P, -.006), -dep); s.tek(qp, tag, sath(ofs(P, -.006), s=.05), -dep)
    def hoshiya(s, P, w, c=0xc9ced3, h=.007, part='chrome'): s.tasma(part, c, ofs(P, w * .45), -.002, ofs(P, w * .3), h); s.tasma(part, c, ofs(P, w * .3), h, ofs(P, -w * .35), h * .8); s.tasma(part, c, ofs(P, -w * .35), h * .8, ofs(P, -w * .55), -.012)
    def panel(s, part, c, P, off=.008, sh=.03): Q = ofs(P, -.003); s.tasma(part, c, P, -.002, Q, off); s.tek(part, c, sath(Q, s=sh), off)
    def chiziq(s, L, w=.005, off=.0028, c=QORA, part='trim'):  # yuza ustidagi chok
        L = np.array(L, float); o = []
        for a, b in zip(L[:-1], L[1:]): n = max(1, int(np.linalg.norm(b - a) / .025)); o += [a + (b - a) * i / n for i in range(n)]
        L = np.array(o + [L[-1]]); t = nrm(np.gradient(L, axis=0)); m = np.stack([-t[:, 1], t[:, 0]], 1) * w / 2; A, B = L + m, L - m; T = np.concatenate([np.stack([A[:-1], B[:-1], B[1:]], 1), np.stack([A[:-1], B[1:], A[1:]], 1)]); a = kr2(T); T[a < 0] = T[a < 0][:, ::-1]; s.tek(part, c, T, off)
    def reja(s, f, P):  # panjara ichidagi yotiq (sl) va tik (sv) chiziqlar, to'r (mesh)
        a, b = f.get('a', 0), f['b']; ds = np.arange(a + (.004 if a else 0), b, .025); ds = np.append(ds, b - .004)
        if f.get('sl'):
            n, t, *cr = f['sl']; part, c = ('chrome', 0xc4c9ce) if cr and cr[0] else ('trim', 0x26282c)
            for k in range(1, n + 1):
                y = val(f['lo'], ds) + (val(f['hi'], ds) - val(f['lo'], ds)) * k / (n + 1); ok = (val(f['hi'], ds) - val(f['lo'], ds)) > t * 2 * (n + 1) * .5; d, y = ds[ok], y[ok]
                if len(d) < 2: continue
                R = [np.stack([d, y + o * t], 1) for o in (-.5, -.35, .35, .5)]; O = (-.026, -.006, -.004, -.026)
                for i in range(3): A, na = s.at(R[i], np.full(len(d), O[i])); B, nb = s.at(R[i + 1], np.full(len(d), O[i + 1])); T = np.concatenate([np.stack([A[:-1], A[1:], B[1:]], 1), np.stack([A[:-1], B[1:], B[:-1]], 1)]); fn = nrm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])); s.qosh(part, c, T, np.repeat(fn[:, None], 3, 1))
        def yol(p, q, w, off, c, part):  # to'g'ri tasma, shakl ichida qolgan qismi
            n = max(2, int(np.linalg.norm(q - p) / .012)); L = p + (q - p) * np.linspace(0, 1, n + 1)[:, None]; k = ich(P, L) & (L[:, 0] >= 0); i = 0
            while i < n:
                if not k[i]: i += 1; continue
                j = i
                while j < n and k[j + 1]: j += 1
                if j > i: s.chiziq([L[i], L[j]], w, off, c, part)
                i = j + 1
        lo, hi = P.min(0), P.max(0)
        if f.get('sv'):
            for x in np.linspace(0, b, f['sv'] + 1)[1:-1]: yol(np.array([x, lo[1]]), np.array([x, hi[1]]), .01, -.012, 0x26282c if not (f.get('sl') and len(f['sl']) > 2 and f['sl'][2]) else 0xc4c9ce, 'trim')
        if f.get('mesh'):
            h = hi[1] - lo[1]
            for g in (1, -1):
                for x in np.arange(lo[0] - h * 1.4, hi[0] + h * 1.4, .034): yol(np.array([x, lo[1]]), np.array([x + g * h * 1.3, hi[1]]), .0065, -.012 - .001 * g, 0x3a3d42, 'trim')
    def aylana(s, d, y, prof, part, c, n=26, up=0):  # yuzaga tik o'q atrofida aylantirilgan shakl: prof [(radius, off)]
        o, nn = s.at(np.array([d, y])); nn = nrm(nn * np.array([.55, .5, 1])); u = nrm(np.cross([0, 1, 0], nn)); v = np.cross(nn, u); a = np.linspace(0, 2 * np.pi, n + 1); ci = u * np.cos(a)[:, None] + v * np.sin(a)[:, None]; pr = np.array(prof, float); Q = [o + ci * r + nn * h for r, h in pr]; t = np.gradient(pr, axis=0); no = [nrm(ci * h + nn * -r) for r, h in t]
        for i in range(len(pr) - 1):
            A, B, na, nb = Q[i], Q[i + 1], no[i], no[i + 1]; T = np.concatenate([np.stack([A[:-1], A[1:], B[1:]], 1), np.stack([A[:-1], B[1:], B[:-1]], 1)]); N = np.concatenate([np.stack([na[:-1], na[1:], nb[1:]], 1), np.stack([na[:-1], nb[1:], nb[:-1]], 1)]); fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); g = (fn * nn).sum(1) + 1e-3 * (fn * (T.mean(1) - o)).sum(1) < 0; k = np.linalg.norm(fn, axis=1) > 1e-10; T[g] = T[g][:, ::-1]; N[g] = N[g][:, ::-1]; fn = nrm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])); w = (N * fn[:, None]).sum(2) < 0; N[w] *= -1; s.qosh(part, c, T[k], N[k], d > .001)
    def belgi(s, y, w, h, tur):  # zavod belgisi
        if tur == 1:
            P = np.array([(0, -h), (.36 * w, -h), (.36 * w, -.42 * h), (w, -.42 * h), (.8 * w, .42 * h), (.36 * w, .42 * h), (.36 * w, h), (0, h)]) + [0, y]; P = zich(P, .012); s.panel('chrome', 0xd9dde0, ofs(P, .005), .012); s.panel('chrome', 0xc58a1c, P, .016)
        else:
            a = np.linspace(-np.pi / 2, np.pi / 2, 20); P = np.stack([np.maximum(np.cos(a) * w, 0), y + np.sin(a) * h], 1); s.panel('chrome', 0xd9dde0, P, .012); s.panel('trim', 0x1d2733 if w < .05 else 0x20242a, ofs(P, -.006), .0125); Q = zich(np.array([(0, y - h * .5), (w * .35, y - h * .1), (w * .6, y + h * .45), (w * .4, y + h * .45), (0, y - h * .1)]), .02); s.panel('chrome', 0xd9dde0, Q, .015)

def kes(L, bad, s, part):
    """chegaradagi uchburchaklarni maydalab, keraksizini olib tashlaydi"""
    o = []
    for c, inner, P, N in L:
        if not len(P): continue
        if inner: o.append((c, inner, P, N)); continue
        PP, NN = [], []
        for lev in range(9):
            B = np.stack([bad(P[:, i]) for i in range(3)] + [bad(P.mean(1))] + [bad((P[:, i] + P[:, i - 1]) / 2) for i in range(3)], 1); al, an = B.all(1), B.any(1); ed = np.linalg.norm(P - np.roll(P, 1, 1), axis=2).max(1); mix = (an & ~al | (~an & (ed > .16) & s.yaqin(P.mean(1)))) & (ed > .012) & (lev < 8); keep = ~al & ~mix & ~B[:, 3]; PP.append(P[keep]); NN.append(N[keep])
            if not mix.any(): break
            four = lambda A: np.concatenate([np.stack(t, 1) for t in (lambda a, b, c: ((a, (a + b) / 2, (a + c) / 2), ((a + b) / 2, b, (b + c) / 2), ((a + c) / 2, (b + c) / 2, c), ((a + b) / 2, (b + c) / 2, (a + c) / 2)))(A[:, 0], A[:, 1], A[:, 2])]); P, N = four(P[mix]), four(N[mix])
        P, N = np.concatenate(PP), np.concatenate(NN); o.append((c, inner, P, N / (np.linalg.norm(N, axis=2, keepdims=True) + 1e-9)))
    return o

def soddala(P, N, err=.0005):  # shaklni buzmasdan ortiqcha uchburchaklarni olib tashlaydi
    import ctypes, meshoptimizer as mo
    if len(P) < 60: return P, N
    from meshoptimizer._loader import lib; z, p = ctypes.c_size_t, ctypes.c_void_p; lib.meshopt_simplifyWithAttributes.argtypes = [p, p, z, p, z, z, p, z, p, z, p, z, ctypes.c_float, ctypes.c_uint, p]; lib.meshopt_simplifyWithAttributes.restype = z
    A = np.concatenate([np.round(P.reshape(-1, 3) * 2e4), np.round(N.reshape(-1, 3) * 12)], 1).astype(np.int64); _, i, j = np.unique(A, axis=0, return_index=True, return_inverse=True); j = j.ravel(); T = j.reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; V, M = P.reshape(-1, 3)[i], N.reshape(-1, 3)[i]
    s = np.ascontiguousarray(T.ravel(), np.uint32); d = np.zeros(len(s), np.uint32); n = mo.simplify_with_attributes(d, s, np.ascontiguousarray(V, np.float32), np.ascontiguousarray(M, np.float32), np.array([.06] * 3, np.float32), target_index_count=0, target_error=float(err / np.ptp(V, 0).max()), options=0); T = d[:n].reshape(-1, 3); return V[T], M[T]

def tomon(out, S, f, reg, prof, fn):
    """bitta tomonni (f=1 old, -1 orqa) yangilaydi"""
    s = Yuz(out, S, f, reg, prof); th, ys = s.th, s.ys
    def koor(P):  # nuqta -> (d, y, yuzadan chuqurlik)
        Q = P * s.R; x, y, z = np.abs(Q[..., 0]), Q[..., 1], Q[..., 2]; j = np.clip(((y - ys[0]) / .015).round().astype(int), 0, len(ys) - 1); t = np.arctan2(x, z - s.zc); r = np.hypot(x, z - s.zc); A, Rr = np.arctan2(s.X, s.Z - s.zc), np.hypot(s.X, s.Z - s.zc); d = np.empty(x.shape); R = np.empty(x.shape)
        for k in np.unique(j): m = j == k; a = np.maximum.accumulate(A[k] + np.arange(len(s.ds)) * 1e-7); d[m] = np.interp(t[m], a, s.ds, right=9); R[m] = np.interp(t[m], a, Rr[k])
        return np.stack([d, y], -1), R - r
    C = ofs(s.cheg, -.013)
    def bad(P):
        q, dep = koor(P); z = P[..., 2] * f; q[..., 1] = np.maximum(q[..., 1], reg['bot'] + .004); return (ich(C, q) & (dep < .3) & (z > s.l - .95) & ((z > reg['zmin'] - .005) | (P[..., 1] > reg['arch']))) | ((P[..., 1] < reg['bot'] + .012) & (z > reg['zmin'] - .03))
    s.yaqin = lambda c: (c[:, 2] * f > s.l - .95) & (c[:, 1] < reg['ymax'] + .1)
    for k in s.out: out[k] = kes(out[k], bad, s, k)
    # yangi chegaradan tashqarida qolgan eski chiroq va bezaklar kuzov rangiga o'tadi
    zq = reg.get('eski', .75)
    for k in ('glass', 'glow', 'chrome', 'trim') if not S.get('yangi') else ():
        R = []
        for c, inner, P, N in out[k]:
            if not len(P): continue
            ce = P.mean(1); m = np.zeros(len(P), bool) if inner else (ce[:, 2] * f > s.l - zq) & (ce[:, 1] > reg.get('ey', .5)) & (ce[:, 1] < reg['ymax'] + .05)
            if m.any(): q, dep = koor(ce); m &= (dep < .014) & (P[..., 1].max(1) < reg['ymax'] + (-.01 if k == 'glass' else .12)); dl = (ce[:, 2] * f > s.l - zq) & (ce[:, 1] > .4) & (ce[:, 1] < reg['ymax'] + .02) & (dep >= .014) & (dep < .25) & (k != 'trim') & (P[..., 1].max(1) < reg['ymax'] + .05); out['paint'].append((0xffffff, False, P[m], N[m])); m |= dl
            R.append((c, inner, P[~m], N[~m]))
        out[k] = R
    s.ark = None; H = fn(s); T = sath(s.cheg, H, chiz=[s.ark[0]] if s.ark else ()); m = ich(s.ark[0], T.mean(1)) if s.ark else np.zeros(len(T), bool); s.tek('paint', 0xffffff, T[~m])
    if m.any(): s.tek('trim', s.ark[1], T[m])
    s.tasma('paint', 0xffffff, s.cheg, 0, ofs(s.cheg, -.001), -.012); e = s.cheg[(s.cheg[:, 1] > reg['arch'] + .03)]; e = e[(e[:, 0] > .002) | (e[:, 1] >= e[e[:, 0] < .03][:, 1].max() - .001)]; s.chiziq(e, .0045, .0012); d = np.linspace(0, s.cheg[s.cheg[:, 1] < reg['bot'] + .02][:, 0].max() - .01, 30); A = np.stack([d, np.full(30, reg['bot'])], 1); a = s.at(A)[0]; b = a * [.88, 1, 1] + [0, .03, -.3]; T = np.concatenate([np.stack([a[:-1], b[:-1], b[1:]], 1), np.stack([a[:-1], b[1:], a[1:]], 1)]); s.qosh('trim', QORA, T, np.tile([0., -1, 0], (len(T), 3, 1)))
    return s.out

# ---------------------------------------------------------------- old tomon
def old(S, ex):
    F = S['yuz']; L = F['lamp']
    def fn(s):
        H = []; P = shakl(L, .014 if not L.get('P') or len(L['lo']) < 12 else .001); H.append(P); dk = L.get('dk') or L.get('led'); s.chuqur(P, .055, 0x1a1c20 if dk else 0xc2c7cc, 0x15171a if dk else 0x9aa0a6); led = L.get('led')
        if not dk: s.tek('trim', 0xa9afb6, sath(ofs(P, -.006), s=.02), lambda q: -.05 + .042 * (1 - sm(0, .075, masofa(P, q))))
        for d, y, r in L.get('P', []):
            s.aylana(d, y, [(r * 1.12, -.05), (r * 1.1, -.014), (r * .98, -.011), (r * .9, -.02), (r * .62, -.042)], 'chrome', 0xd5dade); s.aylana(d, y, [(r * .66, -.04), (r * .66, -.03), (r * .5, -.02), (r * .28, -.0145), (r * .001, -.013)], 'chrome', 0xf2f6f8); s.aylana(d, y, [(r * .76, -.036), (r * .72, -.027), (r * .64, -.029)], 'trim', 0x202226)
        if L.get('am'): a, b, lo, hi = L['am']; Q = shakl(dict(a=a, b=b, lo=lo, hi=hi), .008); s.tek('trim', 0xff8a10, sath(Q), -.022); s.tasma('trim', 0xd06a08, Q, -.022, Q, -.05)
        if led:
            a, b = L['a'] + .02, L['b'] - .05; ds = np.linspace(a, b, 24); s.chiziq(np.stack([ds, val(L['lo'], ds) + .013], 1), .012, -.012, 0xf4f8ff, 'glow')
        s.tasma('trim', 0x17181b, P, .0005, ofs(P, -.006), -.006)
        for g in F['g']:
            P = shakl(g, .012); k = g.get('k')
            if g.get('ark'): s.ark = (P, k); continue
            if g.get('m') or g.get('puff') or (k and not g.get('sl') and g.get('off')): s.panel({'c': 'chrome', 'g': 'glow'}.get(g.get('m'), 'trim'), k or 0xc9ced3, P, g.get('off', .008)); H.append(P); continue
            H.append(P); s.chuqur(P, .035); s.reja(g, P)
            if g.get('fr'): s.hoshiya(P, g['fr'] * 1.3, 0x17181b if g.get('dk') else 0xc9ced3, .007, 'trim' if g.get('dk') else 'chrome')
        for d, y, r, R in F.get('fog', []):
            inh = any(ich(h, np.array([[d, y]]))[0] for h in H)
            if not inh: Q = doira(d, y, max(R, r * 1.2)); H.append(Q); s.chuqur(Q, .03)
            s.aylana(d, y, [(r * 1.2, -.03), (r * 1.18, -.004), (r * 1.02, -.003), (r * .95, -.012)], 'chrome', 0xb9bfc5); s.aylana(d, y, [(r, -.014), (r * .6, -.006), (.0005, -.003)], 'chrome', 0xe9eef2)
        if F.get('badge'): s.belgi(*F['badge'])
        if any((g.get('mesh') or g.get('sl', [0])[0] > 4) and ich(shakl(g), np.array([[.01, S['fpl'] + e]]))[0] for g in F['g'] for e in (-.04, 0, .04)): s.panel('trim', 0x17181b, shakl(dict(b=.275, lo=S['fpl'] - .062, hi=S['fpl'] + .062), .01), .004)
        if ex.get('old'): ex['old'](s, H)
        # nakatlar ustiga tushgan teshiklar takror kesilmasin
        U = []
        for h in sorted(H, key=lambda h: -np.prod(np.ptp(h, axis=0))):
            if not any(ich(u, h.mean(0)[None])[0] for u in U): U.append(h)
        return U
    return fn

# ---------------------------------------------------------------- orqa tomon: ch - chiroq bo'laklari [rang, shakl], q - bamper pastki qora qismi, yuk - yukxona choki
Q3, SA, OQ = 0xb80f0c, 0xf07a10, 0xdfe3e6
def orqa(S, B):
    def fn(s):
        H = []; P = shakl(B['ch'], B.get('rr', .02)); H.append(P); s.chuqur(P, .03, 0x2a0a0a, 0x4a0d0c)
        for c, g in B['bo']:
            G = shakl(dict(B['ch'], **g), .008) if 'r' not in g else doira(g['d'], g['y'], g['r']); G = ofs(G, -.0025); T = sath(G, s=.022); part = 'chrome'; kc = {Q3: 0x7d0b0a, SA: 0xd86a08}.get(c, c); dm = lambda q, G=G: -.004 + .016 * sm(0, .05, masofa(G, q)); s.tek(part, kc, T, dm); s.tasma(part, kc, G, -.004, ofs(G, -.0005), -.02)
            if c in (Q3, SA) and np.ptp(G, axis=0).min() > .045 and not B.get('do'): I = ofs(G, -.014); s.tek('glow', c, sath(I, s=.022), lambda q, dm=dm: dm(q) + .0025)
        for d, y, r, c in B.get('do', []): s.aylana(d, y, [(r * 1.08, .008), (r * 1.05, .017), (r * .93, .018), (r * .9, .014)], 'chrome', 0xc9ced3); s.aylana(d, y, [(r * .9, .013), (r * .6, .021), (.0005, .024)], 'glow' if c in (Q3, SA) else 'chrome', c)
        if B.get('q'): s.ark = (shakl(B['q'], .02), 0x1b1c1f)
        if B.get('pl'): x, y0, y1 = B['pl']; G = shakl(dict(b=x, lo=y0, hi=y1), .02); H.append(G); s.chuqur(G, .012, 0xffffff, 0xffffff, 'paint')
        if B.get('cr'): x, y0, y1 = B['cr']; G = shakl(dict(b=x, lo=y0, hi=y1), .006); H.append(G); s.panel(*(B.get('crc') or ('chrome', 0xc9ced3)), G, .012)
        for q in B.get('yuk', []): s.chiziq(q)
        for a, b, y0, y1 in B.get('nur', []): G = shakl(dict(a=a, b=b, lo=y0, hi=y1), .006); H.append(G); s.panel('glow', 0xa80f0a, G, .005)
        if B.get('kum'): x, y0, y1 = B['kum']; G = shakl(dict(b=x, lo=y0, hi=y1), .02); H.append(G); s.panel('chrome', 0xaeb4ba, G, .01)
        for d, y, r in B.get('tr', []): s.aylana(d, y, [(r * .8, -.05), (r * .84, .03), (r, .034), (r * 1.02, .02), (r, -.05)], 'chrome', 0xaeb3b8); s.aylana(d, y, [(r * .84, -.01), (.0005, -.01)], 'trim', 0x08080a)
        if B.get('nom'): s.belgi(*B['nom'])
        return [h for i, h in enumerate(H) if not any(ich(u, h.mean(0)[None] + [[.002, 0]])[0] for j, u in enumerate(H) if j != i and np.prod(np.ptp(u, axis=0)) > np.prod(np.ptp(h, axis=0)))]
    return fn

# ---------------------------------------------------------------- g'ildirak: shina, disk, kegaylar
def gildirak(r, w, tur='ten', kr=.68):
    """x tashqariga. tur: ten (5 juft kegay), besh, yetti, disk (qopqoqli)"""
    o = []
    def ayl(pr, c, n=48, sil=True):
        a = np.linspace(0, 2 * np.pi, n + 1); pr = np.array(pr, float); t = np.gradient(pr, axis=0) if sil else None; Q = [np.stack([np.full(n + 1, x), np.cos(a) * q, np.sin(a) * q], 1) for x, q in pr]; T, N = [], []
        for i in range(len(pr) - 1):
            A, B = Q[i], Q[i + 1]; tt = np.concatenate([np.stack([A[:-1], A[1:], B[1:]], 1), np.stack([A[:-1], B[1:], B[:-1]], 1)]); ci = lambda k, aa: nrm(np.stack([np.full(len(aa), -t[k][1]), np.cos(aa) * t[k][0], np.sin(aa) * t[k][0]], 1)); m0, m1 = ci(i, a), ci(i + 1, a); nn = np.concatenate([np.stack([m0[:-1], m0[1:], m1[1:]], 1), np.stack([m0[:-1], m1[1:], m1[:-1]], 1)]); T.append(tt); N.append(nn)
        T, N = np.concatenate(T), np.concatenate(N); fn = nrm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])); k = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) > 1e-10; g = (fn * N.mean(1)).sum(1) < 0; T[g] = T[g][:, ::-1]; N[g] = N[g][:, ::-1]; o.append((c, False, T[k], N[k]))
    h = w / 2; R = r * kr; K, M, D = 0x1a1a1c, 0xb4b9be, 0x6d7278
    pr = [(-h, R), (-h * 1.02, r * .84), (-h * .9, r * .96), (-h * .72, r)]
    for x in (-.4, 0, .4): pr += [(x * h - .006, r), (x * h - .005, r - .007), (x * h + .005, r - .007), (x * h + .006, r)]
    ayl(pr + [(h * .72, r), (h * .9, r * .96), (h * 1.03, r * .84), (h * 1.0, R * 1.03), (h * .9, R)], K)
    ayl([(h * .92, R * 1.02), (h * .97, R), (h * .9, R * .95), (h * .3, R * .9), (-h * .8, R * .9)], M); ayl([(-h * .15, R * .88), (-h * .15, .02)], 0x1f2124); ayl([(-h * .02, R * .66), (0, R * .64), (0, .05), (-.005, .03)], 0x5c6166)
    def quti(P0, P1, w0, w1, x0, x1, th, c):  # kegay: ichkaridan tashqariga torayadi
        a, b = np.array(P0), np.array(P1); u = nrm(b - a); v = np.array([-u[1], u[0]]); sec = []
        for t in np.linspace(0, 1, 5):
            p = a + (b - a) * t; q = lerp(w0, w1, t) / 2; x = lerp(x0, x1, t) + .012 * np.sin(np.pi * t); sec.append(np.array([[x - th, *(p - v * q)], [x - .006, *(p - v * q)], [x, *(p - v * q * .7)], [x, *(p + v * q * .7)], [x - .006, *(p + v * q)], [x - th, *(p + v * q)]]))
        T = []
        for A, B in zip(sec[:-1], sec[1:]):
            for i in range(5): T += [(A[i], B[i], B[i + 1]), (A[i], B[i + 1], A[i + 1])]
        T = np.array(T); m = T.mean(1); ax = np.stack([np.full(len(T), x0 - th), m[:, 1], m[:, 2]], 1); fn = nrm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])); mid = np.array([(x0 + x1) / 2 - th * .6, *((a + b) / 2)]); proj = np.stack([np.full(len(T), mid[0]), *(a + ((m[:, 1:] - a) @ u)[:, None] * u).T], 1); g = (fn * (m - proj)).sum(1) < 0; T[g] = T[g][:, ::-1]; fn[g] *= -1; o.append((c, False, T, np.repeat(fn[:, None], 3, 1)))
    P = lambda a, q: (np.cos(a) * q, np.sin(a) * q)
    if tur == 'disk':
        ayl([(h * .93, R * .96), (h * 1.0, R * .88), (h * .86, R * .6), (h * .9, R * .3), (h * .98, R * .16), (h * 1.0, .001)], 0xa9afb5)
        for i in range(10): a = i * np.pi / 5; quti(P(a, R * .52), P(a, R * .82), R * .07, R * .12, h * .885, h * .985, .002, 0x24262a)
    else:
        n, g = {'ten': (5, .2), 'besh': (5, 0), 'yetti': (7, 0), 'olti': (6, .13)}[tur]
        for i in range(n):
            a = i * 2 * np.pi / n + np.pi / 2
            for q in ((-g, g) if g else (0,)): quti(P(a + q * 1.5, R * .2), P(a + q, R * .95), R * (.13 if g else .3), R * (.12 if g else .24), h * .72, h * .9, .03, M)
        ayl([(h * .5, R * .3), (h * .76, R * .27), (h * .8, R * .2), (h * .78, .001)], M); ayl([(h * .79, R * .11), (h * .82, R * .1), (h * .82, .001)], 0x3a3e43)
        for i in range(5): a = (i + .5) * 2 * np.pi / 5 + np.pi / 2; quti(P(a, R * .165), P(a, R * .235), R * .06, R * .06, h * .74, h * .74, .001, 0x33363b)
    return o

# ---------------------------------------------------------------- mashinalar
def _reg(S, top, d1, **k): F = S['yuz']['lamp'] if S.get('yuz') else 0; r = dict(top=top, d1=d1, bot=.215, zmin=S['wf'] + S['r'] + .075, arch=S['r'] * 2 + .07); r.update(k); r['ymax'] = max(p[1] for p in top); return r
def _regb(S, top, d1, **k): r = dict(top=top, d1=d1, bot=.24, zmin=-S['wr'] + S['r'] + .075, arch=S['r'] * 2 + .07); r.update(k); r['ymax'] = max(p[1] for p in top); return r
PR = [(.2, -.02), (.26, .0), (.4, .012), (.56, .014), (.62, .002), (1.2, 0)]  # bamper labi
ORQA = {
 'gentra': dict(ch=dict(a=.42, b=1.12, lo=[[.42, .83], [.6, .765], [1.12, .79]], hi=[[.42, .945], [.75, .97], [1.12, .945]]), bo=[(Q3, dict(b=1.12, a=.7, lo=[[.7, .77], [1.12, .79]])), (Q3, dict(a=.42, b=.695, lo=[[.42, .88], [.695, .875]])), (OQ, dict(a=.42, b=.56, lo=[[.42, .83], [.56, .785]], hi=.87)), (SA, dict(a=.565, b=.695, lo=[[.56, .78], [.7, .772]], hi=.868))],
    pl=(.36, .715, .86), cr=(.38, .872, .9), yuk=[[(0, .69), (.52, .69), (.6, .735), (.66, .765)]], q=dict(b=.62, lo=.24, hi=[[0, .33], [.5, .33], [.62, .27]]), nur=[(.62, .82, .42, .445)], tr=[(.52, .27, .028)], nom=(.965, .07, .022, 1)),
 'cobalt': dict(ch=dict(a=.6, b=1.1, lo=[[.6, .77], [.68, .72], [1.1, .77]], hi=[[.6, .97], [.75, 1.03], [1.1, 1.01]]), bo=[(Q3, dict(lo=.885)), (SA, dict(b=.86, lo=[[.6, .78], [.68, .73], [.86, .74]], hi=.88)), (OQ, dict(a=.865, lo=[[.86, .74], [1.1, .77]], hi=.88))],
    pl=(.34, .74, .88), cr=(.36, .9, .93), yuk=[[(0, .7), (.5, .7), (.6, .78)], [(.6, .97), (.62, 1.05)]], q=dict(b=.6, lo=.24, hi=[[0, .35], [.45, .35], [.6, .27]]), nur=[(.68, .86, .4, .425)], tr=[(.5, .27, .026)], nom=(1.0, .07, .022, 1)),
 'nexia': dict(ch=dict(a=.4, b=1.1, lo=[[.4, .7], [.5, .665], [1.1, .7]], hi=[[.4, .84], [.6, .88], [1.1, .875]]), bo=[(Q3, {})], do=[(.58, .765, .062, OQ), (.78, .77, .068, Q3)],
    pl=(.33, .68, .83), cr=(.37, .845, .872), yuk=[[(0, .64), (.55, .64), (.62, .67)]], q=dict(b=.7, lo=.24, hi=[[0, .3], [.6, .3], [.7, .27]]), nur=[(.62, .84, .42, .445)], tr=[(.5, .26, .025)], nom=(.925, .045, .03, 2)),
 'nexia3': dict(ch=dict(a=.6, b=1.08, lo=[[.6, .82], [.7, .765], [1.08, .81]], hi=[[.6, .97], [.72, 1.03], [1.08, 1.01]]), bo=[(Q3, {})], do=[(.76, .955, .052, Q3), (.75, .845, .045, OQ)],
    pl=(.33, .74, .88), cr=(.36, .895, .922), yuk=[[(0, .7), (.48, .7), (.6, .8)]], q=dict(b=.6, lo=.24, hi=[[0, .34], [.45, .34], [.6, .27]]), nur=[(.62, .82, .4, .425)], tr=[(.5, .27, .025)], nom=(1.0, .07, .022, 1)),
 'granta': dict(ch=dict(a=.58, b=1.08, lo=[[.58, .8], [.66, .73], [1.08, .76]], hi=[[.58, .92], [.7, 1.0], [1.08, .99]]), bo=[(Q3, dict(lo=.91)), (OQ, dict(b=.8, lo=[[.58, .8], [.66, .735], [.8, .74]], hi=.905)), (Q3, dict(a=.805, lo=[[.8, .74], [1.08, .76]], hi=.905))],
    pl=(.34, .72, .87), cr=(.4, .885, .915), yuk=[[(0, .68), (.5, .68), (.6, .77)]], q=dict(b=.75, lo=.24, hi=[[0, .36], [.55, .36], [.75, .27]]), nur=[(.62, .82, .42, .445)], tr=[(.5, .27, .025)], nom=(.975, .06, .034, 2)),
 'onix': dict(ch=dict(a=.44, b=1.14, lo=[[.44, .85], [.62, .815], [1.14, .84]], hi=[[.44, .905], [.7, .955], [1.14, .965]]), bo=[(Q3, dict(a=.68, lo=[[.68, .82], [1.14, .84]])), (Q3, dict(b=.675, lo=.89)), (OQ, dict(b=.675, lo=[[.44, .85], [.62, .82], [.675, .818]], hi=.886))],
    pl=(.33, .72, .85), yuk=[[(0, .69), (.5, .69), (.62, .8)]], q=dict(b=.78, lo=.24, hi=[[0, .4], [.6, .4], [.78, .3]]), nur=[(.62, .84, .44, .465)], tr=[(.52, .27, .03)], nom=(.93, .085, .027, 1)),
 'spark': dict(ch=dict(a=.56, b=1.02, lo=[[.56, .86], [.64, .8], [1.02, .86]], hi=[[.56, .98], [.7, 1.06], [1.02, 1.05]]), bo=[(Q3, {})], do=[(.7, .98, .055, Q3), (.71, .87, .048, OQ)],
    pl=(.32, .55, .7), cr=(.34, .715, .74), yuk=[[(0, .5), (.5, .5), (.58, .62), (.57, .85)]], q=dict(b=.6, lo=.24, hi=[[0, .37], [.45, .37], [.6, .28]]), nur=[(.58, .76, .4, .425)], tr=[], nom=(.86, .075, .024, 1)),
 'matiz': dict(ch=dict(a=.56, b=.8, lo=[[.56, .72], [.6, .68], [.76, .68], [.8, .72]], hi=[[.56, .96], [.6, 1.0], [.76, 1.0], [.8, .96]]), rr=.06, bo=[(Q3, {})], do=[(.68, .915, .068, Q3), (.68, .77, .062, SA)],
    pl=(.3, .56, .7), cr=(.31, .712, .728), yuk=[[(0, .48), (.44, .48), (.52, .6), (.53, .9)]], q=dict(b=.5, lo=.24, hi=[[0, .33], [.4, .33], [.5, .27]]), nur=[(.55, .72, .38, .4)], tr=[], nom=(.84, .036, .018, 2)),
 'tracker': dict(ch=dict(a=.5, b=1.16, lo=[[.5, .93], [.7, .87], [1.16, .91]], hi=[[.5, .99], [.75, 1.04], [1.16, 1.06]]), bo=[(Q3, dict(a=.7, lo=[[.7, .875], [1.16, .91]])), (Q3, dict(b=.695, lo=.965)), (OQ, dict(b=.695, lo=[[.5, .93], [.695, .875]], hi=.96))],
    pl=(.34, .73, .88), yuk=[[(0, .66), (.58, .66), (.68, .78), (.69, .87)]], q=dict(b=1.16, lo=.24, hi=[[0, .56], [.7, .56], [1.16, .5]]), nur=[(.62, .86, .575, .605)], kum=(.46, .3, .42), tr=[], nom=(.985, .09, .029, 1)),
 'captiva': dict(ch=dict(a=.62, b=1.14, lo=[[.62, .92], [.72, .84], [1.14, .9]], hi=[[.62, 1.1], [.74, 1.18], [1.14, 1.17]]), bo=[(Q3, dict(lo=1.04)), (OQ, dict(b=.88, lo=.975, hi=1.035)), (SA, dict(a=.885, lo=.975, hi=1.035)), (Q3, dict(hi=.97))],
    pl=(.36, .82, .97), cr=(.4, .98, 1.0), yuk=[[(0, .7), (.58, .7), (.68, .8)]], q=dict(b=1.16, lo=.24, hi=[[0, .5], [.7, .5], [1.16, .44]]), nur=[(.66, .88, .52, .55)], kum=(.44, .3, .4), tr=[(.56, .3, .036)], nom=(1.04, .085, .026, 1)),
 'byd': dict(ch=dict(a=0, b=1.18, lo=[[0, .97], [.55, .96], [.8, .92], [1.18, .95]], hi=[[0, 1.01], [.55, 1.015], [.8, 1.04], [1.18, 1.05]]), bo=[(Q3, {})],
    pl=(.36, .62, .77), yuk=[[(0, .56), (.55, .56), (.66, .7), (.7, .92)]], q=dict(b=1.16, lo=.24, hi=[[0, .48], [.7, .48], [1.16, .42]]), nur=[(.62, .9, .5, .53)], kum=(.5, .29, .37), tr=[], nom=(.89, .12, .02, 2)),
}
TOP = {  # yangi old/orqa qism yuqori chegarasi (d, y) va yon chegarasi
 'gentra': ([[0, .8], [.45, .81], [.7, .85], [1.25, .87]], 1.24, [[0, 1.02], [.6, 1.02], [1.2, 1.0]], 1.18), 'cobalt': ([[0, .86], [.4, .865], [.7, .925], [1.2, .95]], 1.2, [[0, 1.08], [.6, 1.09], [1.2, 1.06]], 1.16),
 'nexia': ([[0, .82], [.5, .825], [1.1, .83]], 1.13, [[0, .96], [1.1, .93]], 1.15), 'nexia3': ([[0, .88], [.4, .89], [.7, .935], [1.2, .965]], 1.17, [[0, 1.07], [.6, 1.08], [1.2, 1.05]], 1.14),
 'granta': ([[0, .825], [.5, .835], [.8, .885], [1.2, .915]], 1.2, [[0, 1.05], [.6, 1.05], [1.2, 1.03]], 1.14), 'onix': ([[0, .83], [.5, .84], [.8, .865], [1.3, .92]], 1.26, [[0, 1.05], [.6, 1.03], [1.2, 1.01]], 1.2),
 'spark': ([[0, .83], [.35, .84], [.7, .95], [1.25, .99]], 1.27, [[0, .98], [.45, 1.0], [.6, 1.1], [1.1, 1.09]], 1.08), 'matiz': ([[0, .83], [.5, .86], [1.0, .88]], .98, [[0, .96], [.45, .97], [.6, 1.04], [1.0, 1.04]], .95),
 'tracker': ([[0, .95], [.5, .96], [.8, .985], [1.25, 1.02]], 1.24, [[0, 1.07], [.6, 1.08], [1.2, 1.09]], 1.21), 'captiva': ([[0, .965], [.4, .975], [.7, 1.0], [1.2, 1.045]], 1.24, [[0, 1.11], [.5, 1.12], [.62, 1.2], [1.2, 1.21]], 1.21),
 'byd': ([[0, .93], [.6, .935], [1.35, .985]], 1.34, [[0, 1.08], [1.2, 1.09]], 1.23),
}
YER = {'captiva': (dict(bot=.24), dict(bot=.285)), 'byd': (dict(bot=.23), dict(bot=.24))}  # bamper pastki cheti
GIL = {'gentra': 'ten', 'cobalt': 'ten', 'nexia': 'ten', 'nexia3': 'disk', 'granta': 'yetti', 'onix': 'ten', 'spark': 'ten', 'matiz': 'disk', 'tracker': 'besh', 'captiva': 'olti', 'byd': 'yetti'}
def yasa(ID, out, wf, wr, rad, xf, xr, asos, W0=None):
    S = OL[ID]; q = mos(out, S, wf, wr, rad, xf, xr, asos, W0)
    import korpus; K = korpus.RR[ID]; new = korpus.yasa(ID, S, {k: [l for l in v if l[1]] for k, v in out.items() if k != 'wheel'}); out.update(new); return K['wf'], K['wr'], K['r'], K['W'] / 2 - .115, K['W'] / 2 - .115
def yuzlar(ID, out):
    S = OL[ID]; a, da, b, db = TOP[ID]; new = [tomon(out, S, 1, _reg(S, a, da, **YER.get(ID, [{}, {}])[0]), PR, old(S, {})), tomon(out, dict(S, tr1=ID == 'nexia'), -1, _regb(S, b, db, **YER.get(ID, [{}, {}])[1]), [(.2, -.02), (.3, 0), (1.3, 0)], orqa(S, ORQA[ID]))]
    out['wheel'] = gildirak(S['r'], .2 if S['r'] < .33 else .225, GIL[ID], .7 if S['r'] > .34 else .68)
    return new
