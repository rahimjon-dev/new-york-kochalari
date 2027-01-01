# Kuzovni noldan yasaydi: yon chizig'i, tomi, oynalari, eshik va kamarlari har mashinaning haqiqiy o'lchamidan (korpus_r.py) olinadi.
# Yuza bitta silliq funksiya (f < 0 - ichkarida); undan to'r olinadi, oyna va choklar aniq shakl bo'yicha kesiladi.
# O'q: +z old, y tepa, x>0 yon (ikkinchi yoni ko'zgu), metr. Kerak: pip install scikit-image meshoptimizer
import numpy as np
from scipy.ndimage import map_coordinates, spline_filter
from skimage.measure import marching_cubes
import meshoptimizer as mo
from kuzov import Yuz, nrm, sm, lerp, zich, yum, ich, ofs, masofa, sath, doira, kes, soddala, QORA
from korpus_r import R as RR
SH, KR = 0x141c24, 0x17181b
smax = lambda a, b, k: np.maximum(a, b) + np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
smin = lambda a, b, k: -smax(-a, -b, k)
def egri(P, n=14):  # yopiq silliq chiziq (centripetal Catmull-Rom); takror nuqta - burchak
    P = np.array(P, float); o = []; m = len(P)
    for i in range(m):
        p = [P[(i + j) % m] for j in (-1, 0, 1, 2)]
        if np.allclose(p[1], p[2]): continue
        t = [0]
        for a, b in zip(p[:-1], p[1:]): t.append(t[-1] + max(np.linalg.norm(b - a) ** .5, 1e-4))
        u = np.linspace(t[1], t[2], n, endpoint=False)[:, None]; L = lambda a, b, ta, tb: (tb - u) / (tb - ta) * a + (u - ta) / (tb - ta) * b
        A = [L(p[j], p[j + 1], t[j], t[j + 1]) for j in range(3)]; B = [L(A[j], A[j + 1], t[j], t[j + 2]) for j in range(2)]; o.append(L(B[0], B[1], t[1], t[2]))
    return np.concatenate(o)
class Maydon:  # yopiq chiziqqacha ishorali masofa jadvali (ichi manfiy)
    def __init__(s, P, lo, hi, h=.0125):
        s.lo, s.h = np.array(lo), h; n = [int((b - a) / h) + 2 for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in (0, 1)], indexing='ij'), -1); D = np.empty(G.shape[:2])
        P = P[np.linalg.norm(P - np.roll(P, 1, 0), axis=1) > 1e-6]; A, B = P, np.roll(P, -1, 0); U = B - A; uu = (U * U).sum(1)
        for i in range(n[0]): q = G[i][:, None] - A; t = np.clip((q * U).sum(-1) / uu, 0, 1); D[i] = np.linalg.norm(q - t[..., None] * U, axis=-1).min(-1)
        s.F = spline_filter(np.where(ich(P, G), -D, D), 3); s.n = n
    def __call__(s, a, b): return map_coordinates(s.F, [np.clip((a - s.lo[0]) / s.h, 0, s.n[0] - 1), np.clip((b - s.lo[1]) / s.h, 0, s.n[1] - 1)], order=3, prefilter=False, mode='nearest')
itp = lambda q, v: np.interp(v, [p[0] for p in q], [p[1] for p in q])
def silliq(q, lo, hi, n=400, k=.05):  # siniq chiziqning silliq nusxasi (jadval)
    v = np.linspace(lo, hi, n); y = itp(sorted(q), v); m = max(1, int(k / (hi - lo) * n)); w = np.hanning(2 * m + 3); w /= w.sum(); y = np.convolve(np.pad(y, m + 1, mode='edge'), w, 'valid'); return lambda a: np.interp(a, v, y)

class Korpus:
    def __init__(s, K):
        s.K = K; L, W = K['L'] / 2, K['W'] / 2; s.L, s.W = L, W; s.wf, s.wr, s.r = K['wf'], K['wr'], K['r']; s.R = s.r + K.get('kam', .05)
        s.low = Maydon(egri(K['low']), (-L - .5, 0), (L + .5, 1.9)); s.gh = Maydon(egri(K['gh']), (-L - .5, .5), (L + .5, 2.0))
        c, d, e, g = K.get('old', (.62, .30, .90, .40)); a, b, p, q = K.get('orq', (.70, .24, .93, .36))  # rejadagi burchaklar: (ulush, orqaga), (ulush, orqaga)
        s.plan = Maydon(egri([(0, L + .02), (c * W * .6, L - d * .12), (c * W, L - d * .38), (e * W, L - g), (W + .035, L - g - .5), (W + .10, L - g - .9), (W + .10, -L + q + .8), (W + .035, -L + q + .45), (p * W, -L + q), (a * W, -L + b * .4), (a * W * .6, -L + b * .1), (0, -L - .02), (-W, -L - .02), (-W, L + .02)]), (-.1, -L - .5), (W + .5, L + .5))
        s.belt = silliq(K['belt'], -L, L, k=.12); s.b0 = float(s.belt(0)); s.yon = silliq(K.get('yon', [(.15, .945), (.24, .968), (.36, .984), (.5, .996), (.62, 1), (.74, .992), (.86, .972), (.98, .94), (1.3, .86)]), 0, 1.9, k=.07); s.qir = [(silliq(q, -L, L, k=.1), h, w, a, b) for q, h, w, a, b in K.get('qir', [])]
        s.xb, s.tum, s.bow = K.get('xb', W * .935), K['tum'], K.get('bow', .10)
    def yonx(s, y, z):  # pastki kuzov yarim eni
        y1 = y - (s.belt(z) - s.b0) * sm(.45, .85, y); x = s.W * s.yon(y1) - s.K.get('inc', 0)
        for l, h, w, a, b in s.qir: d = y - l(z); x = x + h * np.where(d > 0, np.exp(-d / w), np.exp(d / (w * 1.6))) * sm(a - .12, a + .12, z) * sm(b + .12, b - .12, z)
        fl = s.K.get('fl', .012)
        for c in (s.wf, s.wr): d = np.hypot(z - c, y - s.r) - s.R; x = x + fl * np.exp(-(d / .06) ** 2) * sm(.9, .7, y)
        return x
    def f(s, P):
        x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; K = s.K; u = x / s.W; cf, cr = K.get('cf', .15), K.get('cr', .10); t = sm(-.6, .6, z); ez = lerp(-cr, cf, t) * u * u * sm(.25, 1.1, np.abs(z)); a = s.low(z + ez, y + K.get('cu', .035) * u * u); b = x - s.yonx(y, z)
        lo = smax(smax(a, b, K.get('ks', .06)), s.plan(x, z), .08); v = x / .66; wf, wr = K.get('ws', (.16, .10)); g = s.gh(z + lerp(-wr, wf, sm(-.7, .3, z)) * v * v, y + K.get('cr2', .045) * v * v); h = y - s.belt(z)
        h0 = np.maximum(h, -.03); xs = s.xb - s.tum * h0 - s.bow * np.maximum(h, 0) ** 2 - K.get('ptap', .035) * ((z - K.get('zm', -.2)) / 1.2) ** 2; gh = np.maximum(smax(g, (x - xs) / np.hypot(1, s.tum + .05), K.get('kg', .06)), -.10 - h); F = smin(lo, gh, K.get('kb', .035))
        for c in (s.wf, s.wr): d = np.hypot(z - c, y - s.r) - s.R; F = smax(F, -smax(d, s.W - .30 - x, .02), .014)
        return F
    def g(s, P, e=1.5e-3): return nrm(np.stack([s.f(P + np.eye(3)[i] * e) - s.f(P - np.eye(3)[i] * e) for i in range(3)], -1))
    def nur(s, O, D, T, n=70):  # O + D*t bo'yicha birinchi tashqi yuza
        O, D = np.broadcast_arrays(O, D); t = np.zeros(O.shape[:-1]); d = np.full(t.shape, T / n); a = np.zeros(t.shape); hit = np.zeros(t.shape, bool)
        for i in range(n + 1):
            v = s.f(O + D * (i * T / n)); new = (v < 0) & ~hit; a[new] = max(i - 1, 0) * T / n; hit |= new
            if hit.all(): break
        b = a + T / n
        for _ in range(14): m = (a + b) / 2; v = s.f(O + D * m[..., None]) < 0; b = np.where(v, m, b); a = np.where(v, a, m)
        return O + D * a[..., None], hit
    def tor(s, h=.026):
        L, W = s.L, s.W; n = (int((W + .12) / h), int((s.K['H'] + .1) / h), int((2 * L + .16) / h)); o = np.array([0, .08, -L - .08]); G = np.stack(np.meshgrid(*[o[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1); F = np.stack([s.f(G[i]) for i in range(n[0])]); V, T, *_ = marching_cubes(F, 0, spacing=(h,) * 3); V += o
        m0 = V[:, 0] < 1e-6
        for _ in range(4): N = s.g(V); d = s.f(V); e = N * np.clip(d, -.02, .02)[:, None]; e[m0, 0] = 0; V = V - e * .9
        N = s.g(V); fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        if ((fn * N[T].mean(1)).sum(1) > 0).mean() < .5: T = T[:, ::-1]
        N[m0, 0] = 0; N = nrm(N); soddala(V[:3][None], N[:3][None])  # meshopt imzosi
        src = np.ascontiguousarray(T.ravel(), np.uint32); dst = np.zeros(len(src), np.uint32); k = mo.simplify_with_attributes(dst, src, np.ascontiguousarray(V, np.float32), np.ascontiguousarray(N, np.float32), np.array([.035] * 3, np.float32), target_index_count=3 * 7000, target_error=.0011, options=mo.SIMPLIFY_LOCK_BORDER); T = dst[:k].reshape(-1, 3); return V[T], N[T]

class Yamoq(Yuz):
    """Kuzovdagi bo'lak: (d, y) -> 3D. tur: yon (d=10-z, balandlik), old/orqa (d=x, balandlik), ust (d=x, 10-z)"""
    def __init__(s, k, tur): s.k, s.tur, s.out, s.R, s.S = k, tur, {q: [] for q in ('paint', 'trim', 'chrome', 'glass', 'glow')}, np.ones(3), k.K
    def at(s, q, off=0):
        q = np.asarray(q, float); a, b = q[..., 0], q[..., 1]; o = np.zeros_like(a); k = s.k
        if s.tur == 'yon': O, D, T = np.stack([o + k.W + .12, b, 10 - a], -1), np.array([-1., 0, 0]), .75
        elif s.tur == 'old': O, D, T = np.stack([a, b, o + k.L + .05], -1), np.array([0, 0, -1.]), k.L + .6
        elif s.tur == 'orqa': O, D, T = np.stack([-a, b, o - k.L - .05], -1), np.array([0, 0, 1.]), k.L + .6
        else: O, D, T = np.stack([a, o + k.K['H'] + .05, 10 - b], -1), np.array([0, -1., 0]), 1.2
        P, _ = k.nur(O, D, T, 110 if T > 1 else 60); n = k.g(P); return P + n * np.asarray(off, float)[..., None], n
    def oyna(s, P, ch=.013, rang=SH, dep=.007):  # rezina hoshiya + shisha
        s.tasma('trim', KR, ofs(P, ch), .0004, ofs(P, ch * .7), .0032); s.tasma('trim', KR, ofs(P, ch * .7), .0032, ofs(P, -.004), .0028); s.tasma('trim', KR, ofs(P, -.004), .0028, ofs(P, -.007), -dep - .002); s.tek('glass', rang, sath(ofs(P, -.005), s=.05), -dep)

def ell(c, r, n=(2.6, 2.6), res=(20, 14), kes=None):  # yumaloq quti
    a, b = np.meshgrid(np.linspace(-np.pi, np.pi, res[0] + 1), np.linspace(-np.pi / 2, np.pi / 2, res[1] + 1), indexing='ij'); p = lambda v, e: np.sign(v) * np.abs(v) ** (2 / e)
    P = np.stack([p(np.cos(b), n[1]) * p(np.sin(a), n[0]), p(np.sin(b), n[1]), p(np.cos(b), n[1]) * p(np.cos(a), n[0])], -1); N = np.stack([np.sign(P[..., i]) * np.abs(P[..., i]) ** (n[0] - 1) / r[i] for i in range(3)], -1); P = P * r + c; N = nrm(N); A, B, C, D = [(P[i:len(P) - 1 + i, j:P.shape[1] - 1 + j].reshape(-1, 3), N[i:len(P) - 1 + i, j:P.shape[1] - 1 + j].reshape(-1, 3)) for i, j in ((0, 0), (1, 0), (1, 1), (0, 1))]
    T = np.concatenate([np.stack([A[0], B[0], C[0]], 1), np.stack([A[0], C[0], D[0]], 1)]); M = np.concatenate([np.stack([A[1], B[1], C[1]], 1), np.stack([A[1], C[1], D[1]], 1)]); fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); k = np.linalg.norm(fn, axis=1) > 1e-9; T, M, fn = T[k], M[k], fn[k]; g = (fn * M.mean(1)).sum(1) < 0; T[g] = T[g][:, ::-1]; M[g] = M[g][:, ::-1]; return T, M

def kozgu(c, r):  # yon ko'zgu qutisi: burchaklari yumaloq to'rtburchak, tashqi uchi torayib orqaga ketadi
    T, M = ell(np.zeros(3), (1, 1, 1), (3.3, 3.3), (28, 18)); u, v, w = T[..., 0], T[..., 1], T[..., 2]; T = np.stack([u * r[0], (v * (1 - .2 * u) - .06 * u * (v < 0)) * r[1] + .05 * r[1] * u, w * r[2] * np.where(w > 0, 1 - .22 * u, 1) - .16 * r[2] * u], -1) + c; return T, nrm(M / r)
def yasa(ID, S, ichki):
    K = RR[ID]; k = Korpus(K); P, N = k.tor(); out = {q: [] for q in ('paint', 'trim', 'chrome', 'glass', 'glow')}; Y, O, Q, U = [Yamoq(k, t) for t in ('yon', 'old', 'orqa', 'ust')]; W, L = k.W, k.L
    d10 = lambda q: np.stack([10 - np.array(q, float)[:, 0], np.array(q, float)[:, 1]], 1)
    def tek_yon(P): a = P - P.mean(0); s = (P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]).sum(); return P if s > 0 else P[::-1]
    yo = [tek_yon(zich(yum(d10(q), r), .025)) for q, r in K['oyna']]
    # old va orqa oyna: balandlik bo'yicha tomon chetidan ustun qalinligicha ichkarida
    def oy(y0, y1, sg, kn, eg, rr):
        o = []
        for y in np.linspace(y0, y1, 9):
            zz = np.linspace(-L, L, 900); m = k.gh(zz, np.full(900, y)) < 0; z = zz[m].max() if sg > 0 else zz[m].min(); h = y - k.belt(z); xs = k.xb - k.tum * h - k.bow * max(h, 0) ** 2 - K.get('ptap', .035) * ((z - K.get('zm', -.2)) / 1.2) ** 2; o.append((xs - lerp(kn[0], kn[1], (y - y0) / (y1 - y0)), y))
        t = np.linspace(0, 1, 9)[1:-1]; a, b = o[0], o[-1]; lo = [(a[0] * u, a[1] - eg[0] * (1 - u * u)) for u in np.linspace(0, 1, 9)[:-1]]; hi = [(b[0] * u, b[1] + eg[1] * (1 - u * u)) for u in np.linspace(1, 0, 9)[1:]]; return zich(yum(np.array(lo + o + hi), rr), .025)
    qz = k.tor()[0]; qz = qz.reshape(-1, 3); gz = [q for q in K['gh'] if q[0] < 0]; y0q, kq = K['oq'][0], K['oq'][3][0]
    for _ in range(3): zb = np.interp(y0q - kq, *zip(*sorted((q[1], q[0]) for q in gz if q[1] > .97 * K['belt'][0][1]))); m = (qz[:, 2] < zb - .12) & (np.abs(qz[:, 0]) < .5); y0q = max(y0q, qz[m, 1].max() + kq + .03) if m.any() else y0q  # oyna bagaj qopqog'idan yuqorida boshlansin
    print('  orqa oyna', K['oq'][0], '->', round(float(y0q), 3))
    ol, oq = oy(*K['ow'][:2], 1, *K['ow'][2:]), oy(y0q, K['oq'][1], -1, *K['oq'][2:])
    in_y = lambda A, p: ich(A, np.stack([10 - p[..., 2], p[..., 1]], -1)) & (p[..., 0] > .3) & (p[..., 1] > .8)
    def bad(p):
        d, zt = np.stack([np.abs(p[..., 0]), p[..., 1]], -1), K.get('zt', -.3); b = ich(ofs(ol, -.002), d) & (p[..., 2] > zt) | ich(ofs(oq, -.002), d) & (p[..., 2] < zt)
        for A in yo: b |= in_y(ofs(A, -.002), p)
        return b
    # g'ildirak xonasi va tagi - qora
    ce = P.mean(1); ich_ = np.zeros(len(P), bool)
    for c in (k.wf, k.wr): ich_ |= (np.hypot(P[..., 2] - c, P[..., 1] - k.r).max(1) < k.R + .0035) & (ce[:, 0] > W - .34)
    m = np.array([-1, 1, 1]); iki = lambda part, c, A, B: out[part].append((c, False, np.concatenate([A, (A * m)[:, ::-1]]), np.concatenate([B, (B * m)[:, ::-1]])))
    iki('trim', 0x101113, P[ich_], N[ich_]); P, N = P[~ich_], N[~ich_]; yt = min(p[1] for p in K['low']) + .02
    class _: yaqin = staticmethod(lambda c: np.zeros(len(c), bool))
    (_a, _b, P, N), = kes([(0xffffff, False, P, N)], bad, _, 'paint'); Z = K.get('clad')
    A = kes([(0xffffff, False, P, N)], lambda p: p[..., 1] < yt, _, 'paint')[0]; B = kes([(0xffffff, False, P, N)], lambda p: p[..., 1] >= yt, _, 'paint')[0]; iki('trim', 0x101113, *B[2:]); P, N = A[2:]
    if Z:  # qora plastik: kamar atrofi va ostona
        dst = lambda p: np.minimum(np.hypot(p[..., 2] - k.wf, p[..., 1] - k.r), np.hypot(p[..., 2] - k.wr, p[..., 1] - k.r)) - k.R; cl = lambda p: ((dst(p) < Z[0]) | (p[..., 1] < itp(Z[1], p[..., 2]))) & (p[..., 0] > W * .55)
        A = kes([(0xffffff, False, P, N)], cl, _, 'paint')[0]; B = kes([(0xffffff, False, P, N)], lambda p: ~cl(p), _, 'paint')[0]; iki('trim', 0x232528, *B[2:]); P, N = A[2:]
    iki('paint', 0xffffff, P, N)
    for A in yo: Y.oyna(A, K.get('rez', .013))
    O.oyna(ol, .016); Q.oyna(oq, .016)
    for q, c, off in K.get('qora', []): Y.panel('trim', c, tek_yon(zich(yum(d10(q), .008), .03)), off)  # oynalar orasidagi qora ustun va h.k.
    for part, c, q, off in K.get('bez', []): Y.panel(part, c, tek_yon(zich(yum(d10(q), .01), .03)), off)
    for q in K['chok']: Y.chiziq(d10(q), .0065, .0012)
    for w, c, part, q, off in K.get('tas', []): Y.chiziq(d10(q), w, off, c, part)
    for q, w in K.get('ust', []): U.chiziq([(a, 10 - z) for a, z in q], w, .0014)
    for q in K.get('kapot', []): U.chiziq([(a, 10 - z) for a, z in q], .0065, .0012)
    if K.get('kov'): z0, z1, x1, e = K['kov']; a = np.linspace(0, 1, 9); U.panel('trim', KR, tek_yon(zich(np.array([(x1 * u, 10 - z1 + e * u * u) for u in a] + [(x1 * u, 10 - z0 + (e + .02) * u * u) for u in a[::-1]]), .03)), .003)
    for zc in (k.wf, k.wr):  # kamar labi: silliq halqa
        a = np.radians(np.linspace(-14, 194, 76)); z, y = zc + np.cos(a) * k.R, k.r + np.sin(a) * k.R; a = a[y > yt + .012]; ca, sa = np.cos(a), np.sin(a); q = lambda r, o: Y.at(np.stack([10 - zc - ca * r, k.r + sa * r], 1), np.full(len(a), o))[0]
        A, B = q(k.R + .032, .0006), q(k.R + .012, .0036); C = B.copy(); C[:, 1:] = np.stack([k.r + sa * (k.R + .001), zc + ca * (k.R + .001)], 1); E = C - [.05, 0, 0]; cl = ('trim', 0x232528) if Z else ('paint', 0xffffff)
        for (p, c), U0, U1, no in ((cl, A, B, None), (cl, B, C, None), (('trim', 0x17181a), C, E, 1)):
            T = np.concatenate([np.stack([U0[:-1], U0[1:], U1[1:]], 1), np.stack([U0[:-1], U1[1:], U1[:-1]], 1)]); rd = np.stack([np.zeros(len(a) - 1), -(sa[1:] + sa[:-1]), -(ca[1:] + ca[:-1])], 1); w = nrm(rd) if no else np.tile([1., 0, 0], (len(a) - 1, 1)); w = np.concatenate([w, w]); f = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); g = (f * w).sum(1) < 0; T[g] = T[g][:, ::-1]; iki(p, c, T, np.repeat(nrm(np.where(g[:, None], -f, f))[:, None], 3, 1))
    # artgichlar
    yb = K['ow'][0]
    for a, b in (((.52, yb + .02), (-.02, yb + .055)), ((-.06, yb + .015), (-.58, yb + .035))):
        L_ = np.array([(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + .03 * np.sin(np.pi * t) * .6) for t in np.linspace(0, 1, 14)]); sgn = 1; s = Yamoq(k, 'old'); s.qosh = lambda part, c, P, N, mir=True, s=s: s.out[part].append((c, False, P, N)); s.chiziq(L_, .016, .012, 0x0e0f11); out['trim'] += s.out['trim']
    juft = lambda part, c, T, M, i=False: out[part].append((c, i, np.concatenate([T, (T * m)[:, ::-1]]), np.concatenate([M, (M * m)[:, ::-1]])))
    # yon ko'zgu
    kz, ky, kr, kc = K['koz']; x0 = Y.at(np.array([[10 - kz, ky - .03]]))[0][0, 0]; c = np.array([x0 + kr[0] + .055, ky + .02, kz]); kr = np.array(kr) * [1.06, 1.16, .9]; T, M = kozgu(c, kr); f = T[..., 2].mean(1) < kz - kr[2] * .55; juft('paint' if kc is None else 'trim', kc or 0xffffff, T[~f], M[~f]); juft('trim', KR, T[f], M[f]); T, M = kozgu(c - [0, 0, kr[2] * .66], np.array(kr) * [.88, .82, .42]); juft('chrome', 0xaeb3b8, T, M); T, M = ell(np.array([x0 + .035, ky - .045, kz + .015]), (.075, .022, .045)); juft('trim', KR, T, M)
    # eshik tutqichlari
    for z, y in K['tut']:
        x0 = Y.at(np.array([[10 - z, y]]))[0][0, 0]; tr = K.get('tutq'); p = doira(0, 0, 1, 22) * [.078, .024] + [10 - z, y - .004]; Y.panel('trim', 0x24262a, p, .0006); T, M = ell(np.array([x0 + .013, y + .004, z]), (.015, .0125, .092), (3, 3), (12, 8)); juft('trim' if tr else 'chrome' if K.get('tutx') else 'paint', tr or (0xc9ced3 if K.get('tutx') else 0xffffff), T, M)
    if K.get('yonch'): z, y = K['yonch']; Y.panel('trim', 0xff8a10, np.array([10 - z, y]) + doira(0, 0, 1, 18) * [.034, .015], .004)
    if K.get('rels'):  # tom relsi
        z0, z1, x1, c = K['rels']; n = 26; zz = np.linspace(z0, z1, n); p, nn = U.at(np.stack([np.full(n, x1), 10 - zz], 1)); h = .042 * np.sin(np.pi * np.linspace(0, 1, n)) ** .35; p[:, 1] += h
        a = np.linspace(0, 2 * np.pi, 9); ci = np.stack([np.cos(a) * .015, np.sin(a) * .013], 1); G = p[:, None] + np.concatenate([ci, np.zeros((9, 1))], 1)[None]; NN = np.broadcast_to(nrm(np.concatenate([ci, np.zeros((9, 1))], 1))[None], G.shape); i, j = [v.ravel() for v in np.meshgrid(range(n - 1), range(8), indexing='ij')]; T = np.concatenate([np.stack([G[i, j], G[i + 1, j], G[i + 1, j + 1]], 1), np.stack([G[i, j], G[i + 1, j + 1], G[i, j + 1]], 1)]); M = np.concatenate([np.stack([NN[i, j], NN[i + 1, j], NN[i + 1, j + 1]], 1), np.stack([NN[i, j], NN[i + 1, j + 1], NN[i, j + 1]], 1)]); fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); g = (fn * M.mean(1)).sum(1) < 0; T[g] = T[g][:, ::-1]; M[g] = M[g][:, ::-1]; juft('chrome' if c > 0x808080 else 'trim', c, T, M)
        for z in (z0, (z0 + z1) / 2, z1): q = U.at(np.array([[x1, 10 - z]]))[0][0]; T, M = ell(q + [0, .016, 0], (.017, .03, .05), res=(10, 8)); juft('trim', KR, T, M)
    if K.get('spoil'): z, y, x1, a, b = K['spoil']; T, M = ell(np.array([0, y, z]), (x1, a, b), (5, 2.4), (28, 10)); out['paint'].append((0xffffff, False, T, M))
    if K.get('ant'): z, h, sg = K['ant']; p = U.at(np.array([[.0, 10 - z]]))[0][0]; n = 6; T, M = ell(p + [0, h / 2 if not sg else .02, -h * .25 if not sg else 0], (.004, h / 2, .004) if not sg else (.022, .035, .075), res=(8, 8)); out['trim'].append((KR, False, T, M))
    for s in (Y, O, Q, U):
        for q, v in s.out.items(): out[q] += v
    # salon: eski asosdan olingan o'rindiq va panel, yangi kuzovdan tashqariga chiqqanlari olib tashlanadi
    for q, v in ichki.items():
        for c, i, A, B in v:
            if not len(A): continue
            w = k.f(A.reshape(-1, 3)).reshape(-1, 3).max(1) < -.012; w &= A[..., 1].min(1) > .2
            for z in (k.wf, k.wr): w &= ~((np.hypot(A[..., 2] - z, A[..., 1] - k.r).min(1) < k.R + .02) & (np.abs(A[..., 0]).max(1) > W - .34))
            out[q].append((c, True, A[w], B[w]))
    return out
