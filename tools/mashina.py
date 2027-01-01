# Ochiq (CC BY) 3D modellarni o'yin bo'laklariga o'giradi: paint, trim, chrome, glass, glow, wheel + yengil nusxa.
# Kerak: pip install bpy (Blender modul sifatida). Ishlatish: python tools/mashina.py <id> <glb papkasi> <chiqish papkasi>
import bpy, sys, os, json, struct, colorsys
import numpy as np
ID, SRC, OUT = sys.argv[1:4]
G = lambda u: os.path.join(SRC, u + '.glb')
D = 'drop'
def lamp(c, y1, zf, zr): return lambda p: D if p[1] < y1 and (p[2] > zf or p[2] < zr) else c

# tex ranglari: (r,g,b 0..1, nuqta) -> (bo'lak, rang)
# q - rasm rangi, p - joyi (m), t - uv, k - bo'lakning uchburchak soni (eng kattasi kuzov qobig'i)
def nexia_body(q, p, t, k):
    r, g, b = q; l = (r + g + b) / 3; x, y, z = abs(p[0]), p[1], p[2]; B = ('trim', 0x1d1f22); W = ('paint', 0xffffff)
    if k == 240 and z > 2: return ('chrome', 0xb9bec3) if l > .5 else B
    if k in (294, 226, 186, 198): return ('trim', 0x3d4046)
    if k < 4000: return W if k == 42 and z < 0 else B
    if .152 < t[0] < .202 and .78 < 1 - t[1] < .875: return ('glow', 0xb40d0a) if y > .745 else ('glow', 0xd86a10) if y > .7 else ('glow', 0xd8d4cc) if x < .56 else ('glow', 0xb40d0a)
    if y < .24 or (y < .57 and x < .66): return B
    if -1.5 < z < 1.6 and y < .86: return W
    if y > .68 and y < .86: return W
    return W if (b > g - .012 or r > g + .035) and l < .5 and y > .56 else B
def nexia_glass(q, p, t, k):
    if p[1] < .85 and p[2] > 1.6: return ('trim', 0xe07a10) if abs(p[0]) > .69 else ('chrome', 0xe8edf2)
    return ('glass', 0x141c24)
def jiguli_body(q, p, t, k):
    r, g, b = q; l = (r + g + b) / 3; s = colorsys.rgb_to_hsv(r, g, b)[1]
    if l < .13 and s < .4: return ('trim', 0x141517)
    if s > .28: return ('paint', 0xffffff)
    return ('chrome', 0xc9ced3)
def jiguli_det(q, p, t, k):
    if (t[0] < .075 and .14 < 1 - t[1] < .52) or (.55 < t[0] < .625 and 1 - t[1] < .39): return D  # rus raqami
    r, g, b = q; l = (r + g + b) / 3; h, s, v = colorsys.rgb_to_hsv(r, g, b)
    if .622 < t[0] < .832 and .315 < 1 - t[1] < .425: return ('glow', 0xc4110c) if 1 - t[1] < .367 else ('chrome', 0xdfe2e4) if t[0] < .725 else ('glow', 0xe87a08)
    if .08 < t[0] < .3 and .4 < 1 - t[1] < .52: return ('chrome', 0xe8edf2)
    if v > .42 and s > .75 and r > g * 1.6: return ('glow', 0xd3120c if h < .04 or h > .95 else 0xff8a00)
    if l > .93: return ('chrome', 0xe8edf2)
    if l > .36 and s < .25: return ('chrome', 0xc0c5ca)
    return ('trim', 0x1b1c1f)

C = {
 'malibu': dict(L=4.93, f=[dict(u='55aa80115ee04aa79c802f3baf454326', ax='-y', wheel=lambda n: 'wheel' in n, mat={
    'malibupaint': ('paint', 0xffffff), 'malibuchrome': ('chrome', 0xc9ced3), 'malibu_blackmetal': ('trim', 0x0d0e10), 'malibured': ('trim', 0xa80f0a), 'malibu_rim': ('trim', 0x6d7278),
    'material': ('chrome', 0xe8edf2), 'malibuorange': ('trim', 0xff8a00), 'tled': ('glow', 0xc81410), 'malibuleather': ('trim', 0x2b2a2a), 'malibuglass': ('glass', 0x141c24), 'white': ('chrome', 0xaeb3b8), 'malibutyre': ('trim', 0x1c1c1f)},
    fix=lambda part, c, p: D if part == 'glass' and p[1] < .93 and abs(p[2]) > 1.7 else ('trim', 0x0d0e10) if part == 'chrome' and abs(p[0]) > .5 and ((-.5 < p[2] < .05 and .99 < p[1] < 1.33) or (p[2] < -.72 and .985 < p[1] < 1.3)) else (part, c))], keep={'malibuchrome': .8, 'malibu_blackmetal': .7}, in_=['malibuleather'], lite=(3000, 3200, 300, 260)),
 'damas': dict(L=3.48, f=[dict(u='70f8556e4b3840e7b975f0e000b54757', ax='-x', wheel=lambda n: False, mat={
    '.001': ('w', 0x1c1c1f), 'material': ('chrome', 0xdfe4e8), 'material_2': ('glow', 0xb80f0a), 'material_3': ('paint', 0xffffff), 'material_4': ('trim', 0x2b2c2f), 'material_5': ('glass', 0x141c24), 'material_6': ('trim', 0x4a4c50),
    'material_7': ('trim', 0x232528), 'material_8': ('trim', 0x9a9ea3), 'material_9': ('glow', 0xff8a00), 'material_10': ('trim', 0x2a2c2f), 'material_11': D, 'material_12': ('glow', 0xc81410), 'material_13': ('chrome', 0xdfe4e8), 'material_14': ('trim', 0x1d1f22), 'material_15': ('w?', 0x2c2f33)},
    fix=lambda part, c, p: (part, c))], keep={'material_4': .12, 'material_7': .45, 'material_15': .3, 'material_6': .6}, in_=['material_4', 'material_6'], lite=(1800, 1300, 240, 160)),
 'nexia1': dict(L=4.48, f=[dict(u='90006f59fd594d2b95f1469f651491f1', ax='-y', wheel=lambda n: n.startswith('Tire'), skip=lambda n: n.startswith('Disk'), mat={'Body': nexia_body, 'Glass': nexia_glass, 'Wheel': ('wtex', 0)},
    fix=lambda part, c, p: (part, c))],
    keep={}, in_=[], lite=(3000, 2600, 260, 300)),
 'jiguli': dict(L=4.15, f=[dict(u='91270dab9d1a47c7ba7ffaaf8c8b0beb', ax='-y', wheel=lambda n: False, mat={'CarBody': jiguli_body, 'Details': jiguli_det, 'Details_Transparent': jiguli_det, 'Interior': ('trim', 0x2f2a27), 'Windows': ('glass', 0x141c24), 'Bottom': ('w?', 0x1b1c1f)},
    fix=lambda part, c, p: (part, c))], keep={}, in_=['Interior'], lite=(1900, 1700, 168, 160)),
}
# toza asoslar: kuzov.py ularni haqiqiy mashina o'lchamiga keltirib, old va orqasini qayta yasaydi
def goblin(q, p, t, k):  # yaltirash xaritasi: yashil - bo'yoq
    r, g, b = q; x, y, z = abs(p[0]), p[1], p[2]
    if g > r * 1.35 and g > b * 1.6: return ('paint', 0xffffff)
    if r > g * 1.35: return ('glow', 0xb80f0c) if z < -1.6 and y > .5 else ('trim', 0x7a1512)
    return ('chrome', 0xaab0b6) if (r + g + b) / 3 > .75 else ('trim', 0x15161a)
def solar(q, p, t, k):
    l = sum(q) / 3; return ('trim', 0x15171a) if l < .22 else ('paint', 0xffffff)
ASOS = {
 'sedan': dict(f=[dict(u='7fd6e15785fa4aa9bfd6e31eb7c97ba6', ax='-x', wheel=lambda n: n.startswith('wheels'), mat={'solar_body': ('paint', 0xffffff), 'solar_bottom': ('trim', 0x17181b), 'solar_glass': ('glass', 0x141c24), 'solar_glass_rim': ('trim', 0x101114), '07_-_Default': ('chrome', 0xb9bec3), 'solar_headlights': ('chrome', 0xc9ced3), 'solar_void': ('trim', 0x2c2b2b), 'solar_tier': ('trim', 0x1c1c1f)},
    fix=lambda part, c, p: ('paint', 0xffffff) if part in ('trim', 'chrome') and p[2] < -.4 * C['L'] and p[1] > .15 * C['L'] else (part, c))], keep={}, in_=['solar_void']),
 'mazda': dict(f=[dict(u='87208c2766804afea1466d9253d8a2f3', ax='-y', wheel=lambda n: '.Whl' in n, mat={'Clearcoat': ('paint', 0xffffff), 'Windows': ('glass', 0x141c24), 'Chrome': ('chrome', 0xc9ced3), 'Chrome_Red': ('chrome', 0xc9ced3), 'Alloy': ('chrome', 0xaeb3b8), 'Tires': ('trim', 0x1c1c1f), 'Side_Mirrors': ('chrome', 0xaeb3b8), '*': ('trim', 0x101114)},
    fix=lambda part, c, p: (part, c))], keep={}, in_=[]),
 'xetch': dict(f=[dict(u='055ff8a21b8d4d279debca089e2fafcd', ax='-x', wheel=lambda n: n.startswith('wheel'), mat={'MODERNHATCH_body': solar, 'GLASS': ('glass', 0x141c24), 'MODERNHATCH_INTERIOR': ('trim', 0x242426)},
    fix=lambda part, c, p: (part, c))], keep={}, in_=['MODERNHATCH_INTERIOR']),
 'kross': dict(f=[dict(u='7674a3bd168a451daf73fc0a33d39589', ax='-y', wheel=lambda n: '_wheel_' in n and 'driving' not in n, mat={'varnish': ('paint', 0xffffff), 'glass': ('glass', 0x141c24), 'chrome': ('chrome', 0xc9ced3), 'metal': ('chrome', 0xaeb3b8), 'metal_dark': ('trim', 0x4a4d52), 'sits_leather': ('trim', 0x2b2a2a), 'interior': ('trim', 0x3a3836), 'panel': ('trim', 0x1c1d20), 'mirror_left': ('chrome', 0xaeb3b8), 'mirror_right': ('chrome', 0xaeb3b8), 'blinker_lamps': ('trim', 0xff8a00), '*': ('trim', 0x1b1c1f)},
    fix=lambda part, c, p: (part, c))], keep={}, in_=['sits_leather', 'interior', 'panel']),
}
C['sport'] = dict(L=4.55, f=[dict(u='0a20e49ad5774d778567cb5c3f345786', ax='y', tash=['car_shadow'], im={'car_body': 'Image_4'}, skip=lambda n: n.startswith(('clearcoat', 'car_brake')), wheel=lambda n: 'wheel' in n, mat={'car_body': goblin, 'car_tire': ('trim', 0x1a1a1c), 'car_glass': ('glass', 0x141c24)},
    fix=lambda part, c, p: (part, c) if part != 'glass' or abs(p[2]) < 1.65 else ('glow', 0xb80f0c) if p[2] < 0 else ('chrome', 0xe8edf2))], keep={}, in_=[], lite=(3400, 2600, 260, 300))
YANGI = {'nexia': 'sedan', 'gentra': 'sedan', 'cobalt': 'sedan', 'nexia3': 'sedan', 'granta': 'sedan', 'onix': 'sedan', 'spark': 'xetch', 'matiz': 'xetch', 'tracker': 'kross', 'byd': 'kross', 'captiva': 'kross'}
if ID in YANGI or ID == 'nexia':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True; import kuzov; C = dict(ASOS[YANGI[ID]], L=kuzov.OL[ID]['L'], lite=(3000, 2600, 260, 300))
else: kuzov = None; C = C[ID]

def pix(img, cache={}):
    if img.name not in cache:
        w, h = img.size; a = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(a); cache[img.name] = a.reshape(h, w, 4)
    return cache[img.name]
def blur(a, k=2):  # mayda zang va iflos nuqtalarni tekislaydi
    a = a[..., :3]; return sum(np.roll(np.roll(a, i, 0), j, 1) for i in range(-k, k + 1) for j in range(-k, k + 1)) / (2 * k + 1) ** 2
def basetex(m):
    b = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None); q = b.inputs['Base Color'].links[0].from_node if b and b.inputs['Base Color'].is_linked else None
    while q and q.type != 'TEX_IMAGE': q = next((l.from_node for i in q.inputs for l in i.links), None)
    return q.image if q else None
def tris(o, ratio):
    """uchburchaklar: P (n,3,3), N (n,3,3), UV (n,3,2) - dunyo koordinatalarida"""
    if ratio and ratio < 1:
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = ratio
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = bpy.data.meshes.new_from_object(e)
    else: me = o.data
    me.calc_loop_triangles(); n = len(me.loop_triangles); vi = np.empty(n * 3, np.int32); li = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get('vertices', vi); me.loop_triangles.foreach_get('loops', li)
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); no = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', no)
    W = np.array(o.matrix_world); R = W[:3, :3]; P = co.reshape(-1, 3) @ R.T + W[:3, 3]; N = no.reshape(-1, 3) @ np.linalg.inv(R); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    uv = np.zeros((len(me.loops), 2), np.float32)
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv', uv.ravel()); q = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', q); uv = q.reshape(-1, 2)
    return P[vi].reshape(-1, 3, 3), N[li].reshape(-1, 3, 3), uv[li].reshape(-1, 3, 2)
AX = {'y': lambda v: np.stack([-v[..., 0], v[..., 2], v[..., 1]], -1), '-y': lambda v: np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1), '-x': lambda v: np.stack([-v[..., 1], v[..., 2], -v[..., 0]], -1), 'x': lambda v: np.stack([v[..., 1], v[..., 2], v[..., 0]], -1)}

def smooth(P, ang=38):
    """burchagi kichik yonma-yon yuzalarga silliq normal"""
    fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); un = fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12)
    _, inv = np.unique(np.round(P.reshape(-1, 3) * 2e4).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel(); order = np.argsort(inv, kind='stable'); st = np.flatnonzero(np.r_[True, np.diff(inv[order]) > 0, True]); N = np.zeros((len(inv), 3)); ca = np.cos(np.radians(ang))
    for a, b in zip(st[:-1], st[1:]):
        c = order[a:b]; f = c // 3; M = (un[f] @ un[f].T) > ca; N[c] = M @ fn[f]
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; return N.reshape(-1, 3, 3)

def comps(P):
    _, inv = np.unique(np.round(P.reshape(-1, 3) * 5e3).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel().reshape(-1, 3); par = np.arange(inv.max() + 1)
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in inv: ra, rb, rc = find(a), find(b), find(c); par[rb] = ra; par[find(rc)] = ra
    return np.array([find(a) for a in inv[:, 0]])

T = []  # (bo'lak, rang, ichki, P, N)
for k, F in enumerate(C['f']):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=G(F['u'])); bpy.context.view_layer.update(); ax = AX[F['ax']]; raw = []
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH' or not o.data.polygons: continue
        m = o.data.materials[0]
        if m.name in F.get('tash', []): continue
        P, N, UV = tris(o, C['keep'].get(m.name)); raw.append((o.name, m, ax(P), ax(N), UV))
    A = np.concatenate([r[2].reshape(-1, 3) for r in raw]); lo, hi = A.min(0), A.max(0); s = C['L'] / (hi[2] - lo[2]); off = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); print(F['u'][:6], 'masshtab', round(float(s), 4), "o'lcham", np.round((hi - lo) * s, 3))
    for name, m, P, N, UV in raw:
        if F.get('only') and not any(m.name.startswith(q) for q in F['only']): continue
        if F.get('skip') and F['skip'](name): continue
        P = (P - off) * s; r = F['mat'].get(m.name, F['mat'].get('*', D)); inner = any(m.name.startswith(q) for q in C['in_'])
        if r == D: continue
        ce = P.mean(1); cls = [None] * len(P)
        if callable(r):
            im = blur(pix(bpy.data.images[F['im'][m.name]] if m.name in F.get('im', {}) else basetex(m))); h, w = im.shape[:2]; smp = lambda q: im[(q[:, 1] % 1 * h).astype(int) % h, (q[:, 0] % 1 * w).astype(int) % w, :3]; PP, NN, CC = [], [], []; cc = comps(P); KK = np.bincount(cc)[cc]
            for lev in range(6):  # rang chegarasi uchburchak ichidan o'tsa, uni to'rtga bo'ladi
                S = []
                for a in ([1/3, 1/3, 1/3], [.8, .1, .1], [.1, .8, .1], [.1, .1, .8], [.45, .45, .1], [.1, .45, .45], [.45, .1, .45]): a = np.array(a); u = np.einsum('i,nij->nj', a, UV); q = smp(u); e = np.einsum('i,nij->nj', a, P); S.append([r(tuple(q[i]), e[i], u[i], KK[i]) for i in range(len(P))])
                ed = np.linalg.norm(P - np.roll(P, 1, 1), axis=2).max(1); sets = [{z[i] for z in S} for i in range(len(P))]; lam = np.array([any(c != D and (c[0] == 'glow' or c[1] == 0xe07a10) for c in z) for z in sets]); mix = np.array([len(z) > 1 for z in sets]) & (ed > np.where(lam, .007, .03)) & (lev < np.where(lam, 5, 3))
                PP.append(P[~mix]); NN.append(N[~mix]); CC += [max({z[i] for z in S}, key=[z[i] for z in S].count) for i in np.flatnonzero(~mix)]
                if not mix.any(): break
                four = lambda A: np.concatenate([np.stack(t, 1) for t in (lambda a, b, c: ((a, (a + b) / 2, (a + c) / 2), ((a + b) / 2, b, (b + c) / 2), ((a + c) / 2, (b + c) / 2, c), ((a + b) / 2, (b + c) / 2, (a + c) / 2)))(A[:, 0], A[:, 1], A[:, 2])]); P, N, UV, KK = four(P[mix]), four(N[mix]), four(UV[mix]), np.tile(KK[mix], 4)
            P, N, cls = np.concatenate(PP), np.concatenate(NN), CC; N = N / (np.linalg.norm(N, axis=2, keepdims=True) + 1e-9); ce = P.mean(1)
        else: cls = [r] * len(P)
        cls = [D if c == D else (c if c[0].startswith('w') else F['fix'](c[0], c[1], ce[i])) for i, c in enumerate(cls)]
        if F['wheel'](name): cls = [D if c == D else ('wheel', c[1]) if c[0] != 'wtex' else ('wheel', 0) for c in cls]
        for key in set(c for c in cls if c != D): i = np.array([c == key for c in cls]); T.append([key[0], key[1], inner, P[i], N[i]])

# g'ildiraklar: 'w' - aniq g'ildirak, 'w?' - g'ildirak doirasi ichida bo'lsa g'ildirak, aks holda kuzov
W = [t for t in T if t[0] in ('wheel', 'w')]
if not W: W = [t for t in T if t[0] == 'w?']
AW = np.concatenate([t[3] for t in W]); cid = comps(AW); tyre = []
for c in np.unique(cid):
    q = AW[cid == c].reshape(-1, 3); a, b = q.min(0), q.max(0); d = b - a
    if .4 < d[1] < .8 and abs(d[1] - d[2]) < .03 and a[1] < .05 and d[0] < .4: tyre.append(((a + b) / 2, d))
fr = [t for t in tyre if t[0][2] > 0]; re = [t for t in tyre if t[0][2] < 0]; wf = float(np.mean([t[0][2] for t in fr])); wr = float(np.mean([t[0][2] for t in re])); rad = float(np.mean([t[1][1] / 2 for t in tyre])); xf = float(np.mean([abs(t[0][0]) for t in fr])); xr = float(np.mean([abs(t[0][0]) for t in re])); hw = float(max(t[1][0] for t in tyre)) / 2
print("g'ildirak", len(tyre), 'wf %.3f wr %.3f r %.3f x %.3f/%.3f yarim en %.3f' % (wf, wr, rad, xf, xr, hw))
def rul(x, y, z):  # modelda rul bo'lmasa
    a, b = np.meshgrid(np.linspace(0, 2 * np.pi, 37), np.linspace(0, 2 * np.pi, 9), indexing='ij'); q = lambda i, j: np.stack([(.185 + .014 * np.cos(b[i, j])) * np.cos(a[i, j]), (.185 + .014 * np.cos(b[i, j])) * np.sin(a[i, j]), .014 * np.sin(b[i, j])], -1)
    I, J = np.meshgrid(range(36), range(8), indexing='ij'); I, J = I.ravel(), J.ravel(); A = np.concatenate([np.stack([q(I, J), q(I + 1, J), q(I + 1, J + 1)], 1), np.stack([q(I, J), q(I + 1, J + 1), q(I, J + 1)], 1)])
    bx = lambda w, h, d: np.array([[[X * w, Y * h, Z * d] for X, Y, Z in t] for t in [((-1, -1, -1), (1, -1, -1), (1, 1, -1)), ((-1, -1, -1), (1, 1, -1), (-1, 1, -1)), ((-1, -1, 1), (1, 1, 1), (1, -1, 1)), ((-1, -1, 1), (-1, 1, 1), (1, 1, 1)), ((-1, 1, -1), (1, 1, -1), (1, 1, 1)), ((-1, 1, -1), (1, 1, 1), (-1, 1, 1))]]); A = np.concatenate([A, bx(.18, .02, .008), bx(.05, .05, .015)])
    c, s = np.cos(.4), np.sin(.4); A = A @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]]) + np.array([x, y, z]); return A, smooth(A)
KR = {'nexia1': .705, 'nexia': .705, 'jiguli': .66}.get(ID)
out = {k: [] for k in ('paint', 'trim', 'chrome', 'glass', 'glow', 'wheel')}
for part, c, inner, P, N in T:
    ce = P.mean(1); near = np.zeros(len(P), bool); L4 = np.zeros(len(P), bool)
    for z, x in ((wf, xf), (wr, xr)): 
        for q in (1, -1):
            k = (np.hypot(P[..., 2] - z, P[..., 1] - rad).max(1) < rad * 1.02) & (np.abs(P[..., 0] - q * x).max(1) < hw + .035); near |= k
            if z == wf and q == 1: L4 = k
    if part in ('wheel', 'w') or (part == 'w?' and near.any()):
        i = L4; Q = P[i] - np.array([xf, rad, wf]); col = c
        if len(Q):
            if ID in ('nexia1', 'jiguli', 'nexia'):  # rasmli g'ildirak: disk ichkarida kumushrang, shina qora
                R = np.hypot(Q[..., 1], Q[..., 2]).max(1); RR = np.hypot(Q[..., 1], Q[..., 2]); 
                for k, cc in ((R > rad * KR, 0x1c1c1f), (R <= rad * KR, 0x969ca3)): out['wheel'].append((cc, False, Q[k], N[i][k]))
            else: out['wheel'].append(({('damas', 'w?'): 0x9298a0}.get((ID, part), col), False, Q, N[i]))
        if part == 'w?': out['trim'].append((c, inner, P[~near], N[~near]))
    elif part == 'w?': out['trim'].append((c, inner, P, N))
    else: out[part].append((c, inner, P, N))

if kuzov: wf, wr, rad, xf, xr = kuzov.yasa(ID, out, wf, wr, rad, xf, xr, YANGI.get(ID, 'nexia1'))
# yuzasi teskari qaragan uchburchaklar: tashqariga qaysi tomoni ochiqligini nurlar bilan tekshiradi
from mathutils.bvhtree import BVHTree
from mathutils import Vector
AP = np.concatenate([l[2] for k, v in out.items() if k != 'wheel' for l in v] + ([] )); tree = BVHTree.FromPolygons([tuple(v) for v in AP.reshape(-1, 3).tolist()], [(i, i + 1, i + 2) for i in range(0, len(AP) * 3, 3)]); rs = np.random.RandomState(1); dirs = rs.normal(size=(7, 3)); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True); flips = 0
def orient(P, N, tr):
    global flips
    fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12; ce = P.mean(1); bad = np.zeros(len(P), bool); hid = np.zeros(len(P), bool)
    for i in range(len(P)):
        n, c, sc = fn[i], ce[i], [0, 0]
        for k, sg in enumerate((1, -1)):
            for d in dirs:
                v = sg * n + d * .75; v /= np.linalg.norm(v)
                if v[1] < -.25: v[1] = abs(v[1])
                if tr.ray_cast(Vector(c + sg * n * .0015), Vector(v), 8)[0] is None: sc[k] += 1
        bad[i] = sc[1] > sc[0] + 1; hid[i] = max(sc) == 0
    flips += int(bad.sum()); P = P.copy(); N = N.copy(); P[bad] = P[bad][:, ::-1]; fn[bad] *= -1; N[bad] = N[bad][:, ::-1]
    w = (N * fn[:, None]).sum(2) < 0; N[w] *= -1; HID[P.tobytes()] = hid; return P, N
HID = {}
for k in ('paint', 'trim', 'chrome', 'glow'): out[k] = [(c, i, *(orient(P, N, tree) if not i else (P, N))) for c, i, P, N in out[k]]
W1 = [l for l in out['wheel'] if len(l[2])]; WP = np.concatenate([l[2] for l in W1]); wt = BVHTree.FromPolygons([tuple(v) for v in WP.reshape(-1, 3).tolist()], [(i, i + 1, i + 2) for i in range(0, len(WP) * 3, 3)]); out['wheel'] = [(c, i, *orient(P, N, wt)) for c, i, P, N in W1]; print('teskari', flips)
if kuzov:
    for N1 in kuzov.yuzlar(ID, out):
        for k, v in N1.items(): out.setdefault(k, []).extend(v)
    if ID in YANGI:  # ortiqcha mayda uchburchaklar birlashtiriladi (xato 0.5 mm dan kam)
        for k in ('paint', 'trim', 'chrome', 'glass'):
            R = []
            for c, i, P, N in out[k]:
                h = np.ones(len(P), bool) if i else HID.get(P.tobytes(), np.zeros(len(P), bool))
                for w, g in ((~h, False), (h, True)):
                    if w.any():
                        A, B = kuzov.soddala(P[w], N[w], .0025 if i else .0008 if g else .0005)
                        if g and not i: HID[A.tobytes()] = np.ones(len(A), bool)
                        R.append((c, i, A, B))
            print('  ixcham', k, sum(len(l[2]) for l in out[k]), '->', sum(len(l[2]) for l in R)); out[k] = R
# faralar oynasi: tik qirrali (rifli) shisha
def flute(L):
    R = []
    for c, inner, P, N in L:
        if c != 0xe8edf2 or not len(P): R.append((c, inner, P, N)); continue
        for _ in range(5):
            big = np.linalg.norm(P - np.roll(P, 1, 1), axis=2).max(1) > .006
            if not big.any(): break
            f = lambda a, b, c: ((a, (a + b) / 2, (a + c) / 2), ((a + b) / 2, b, (b + c) / 2), ((a + c) / 2, (b + c) / 2, c), ((a + b) / 2, (b + c) / 2, (a + c) / 2)); q = lambda A: np.concatenate([np.stack(t, 1) for t in f(A[:, 0], A[:, 1], A[:, 2])]); P, N = np.concatenate([P[~big], q(P[big])]), np.concatenate([N[~big], q(N[big])])
        N = N.copy(); N[..., 0] += .4 * np.sin(P[..., 0] * 300); N /= np.linalg.norm(N, axis=2, keepdims=True); R.append((c, inner, P, N))
    return R
if ID == 'jiguli': out['trim'].append((0x141517, True, *rul(.36, .9, .5)))
SC = 6.0  # metr -> int16
def pack(parts, meta):
    pal, bufs, head = [], [], {}
    for name, L in parts.items():
        L = [l for l in L if len(l[2])]
        if not L: continue
        P = np.concatenate([l[2].reshape(-1, 3) for l in L]); N = np.concatenate([l[3].reshape(-1, 3) for l in L]); ci = []
        for l in L:
            if l[0] not in pal: pal.append(l[0])
            ci.append(np.full(len(l[2]) * 3, pal.index(l[0])))
        q = np.concatenate([np.round(P / SC * 32767).astype(np.int32), np.round(N * 127).astype(np.int32), np.concatenate(ci)[:, None]], 1); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel().reshape(-1, 3)
        inv = inv[(inv[:, 0] != inv[:, 1]) & (inv[:, 1] != inv[:, 2]) & (inv[:, 0] != inv[:, 2])]
        # yaqin uchburchaklar yonma-yon tursin: siqilishi va keshi yaxshi
        head[name] = [len(u), len(inv) * 3]; bufs += [u[:, :3].astype('<i2').tobytes(), inv.astype('<u2' if len(u) < 65536 else '<u4').tobytes(), u[:, 3:6].astype(np.int8).tobytes(), u[:, 6].astype(np.uint8).tobytes()]
        while sum(map(len, bufs)) % 4: bufs.append(b'\0')
    h = json.dumps(dict(p=head, k=pal, s=SC, **meta), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); return struct.pack('<I', len(h)) + h + b''.join(bufs)
meta = dict(wf=round(wf, 3), wr=round(wr, 3), r=round(rad, 3), xf=round(xf, 3), xr=round(xr, 3))
os.makedirs(OUT, exist_ok=True); b = pack(dict(out, chrome=flute(out['chrome'])), meta); open(f'{OUT}/{ID}.bin', 'wb').write(b); print('hi', len(b) // 1024, 'KB', {k: sum(len(l[2]) for l in v) for k, v in out.items()})

# yengil nusxa: salon tashlanadi, har bo'lak alohida soddalashtiriladi
lite = {}
for (name, lim) in zip(('paint', 'trim', 'glass', 'glow'), C['lite']):
    L = [l for l in out[name] if not l[1]] + (out['chrome'] if name == 'trim' else []); n = sum(len(l[2]) for l in L); res = []
    if not n: continue
    P = np.concatenate([l[2] for l in L]); ci = np.concatenate([np.full(len(l[2]), i) for i, l in enumerate(L)]); vis = ~np.concatenate([HID.get(l[2].tobytes(), np.zeros(len(l[2]), bool)) for l in L])
    if kuzov and name in ('trim', 'glass'):  # oyna atrofidagi qora hoshiya qoladi, aks holda teshik ko'rinadi
        G = np.concatenate([l[2] for l in out['glass']]).reshape(-1, 3); gt = BVHTree.FromPolygons([tuple(v) for v in G.tolist()], [(i, i + 1, i + 2) for i in range(0, len(G), 3)]); yon = np.array([any(gt.find_nearest(Vector(c), .03)[0] is not None for c in t) for t in np.concatenate([P, P.mean(1, keepdims=True)], 1).tolist()]); vis |= yon; yon = yon[vis]
    P, ci = P[vis], ci[vis]
    if name == 'trim':
        k = (np.abs(P[..., 0]).max(1) > .3) | (np.abs(P[..., 2]).max(1) > C['L'] / 2 - .5)
        if kuzov: k |= yon | (P[..., 1].min(1) > 1.3)
        P, ci = P[k], ci[k]
    if kuzov or ID == 'sport':  # yig'ma kuzov: Blender usuli choklarni yirtadi, meshoptimizer yirtmaydi (pip install meshoptimizer)
        import meshoptimizer as mo
        def yengil(P, ci, lim, err, opt):
            q = np.concatenate([np.round(P.reshape(-1, 3), 3), np.repeat(ci, 3)[:, None]], 1); v, inv = np.unique(q, axis=0, return_inverse=True); t = inv.ravel().reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
            if not len(t): return np.zeros((0, 3, 3)), np.zeros(0, int)
            src = np.ascontiguousarray(t.ravel(), np.uint32); dst = np.zeros(len(src), np.uint32); n = mo.simplify(dst, src, np.ascontiguousarray(v[:, :3], np.float32), target_index_count=min(max(lim, 0) * 3, len(src)), target_error=err, options=opt); t = dst[:n].reshape(-1, 3); return v[:, :3][t], v[t[:, 0], 3].astype(int)
        h = yon[k] if kuzov and name == 'trim' else np.zeros(len(P), bool); a = yengil(P[h], ci[h], 0, *((.0011, 0) if ID in YANGI else (.0015, mo.SIMPLIFY_LOCK_BORDER))); b = yengil(P[~h], ci[~h], lim - len(a[0]), .012, mo.SIMPLIFY_PRUNE)
        print('  yengil', name, len(P), '->', len(a[0]), '+', len(b[0])); P = np.concatenate([a[0], b[0]]); mi = np.concatenate([a[1], b[1]]); N = smooth(P, 50)
    else:
        v, inv = np.unique(np.round(P.reshape(-1, 3), 4), axis=0, return_inverse=True); me = bpy.data.meshes.new('l'); me.from_pydata(v.tolist(), [], inv.ravel().reshape(-1, 3).tolist()); me.validate()
        for i in range(len(L)): me.materials.append(bpy.data.materials.new(str(i)))
        if len(me.polygons) == len(ci): me.polygons.foreach_set('material_index', ci.astype(np.int32))
        else: print('  diqqat:', name, len(me.polygons), len(ci)); key = {tuple(sorted(t)): c for t, c in zip(inv.ravel().reshape(-1, 3).tolist(), ci)}; me.polygons.foreach_set('material_index', np.array([key[tuple(sorted(p.vertices))] for p in me.polygons], np.int32))
        o = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(o)
        if len(P) > lim: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = lim / len(P)
        bpy.context.view_layer.update(); e = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.calc_loop_triangles(); co = np.array([x.co[:] for x in e.vertices]); t = np.array([x.vertices[:] for x in e.loop_triangles]); mi = np.array([x.material_index for x in e.loop_triangles]); P = co[t]; N = smooth(P, 50)
    lite[name] = [(L[i][0], False, P[mi == i], N[mi == i]) for i in range(len(L)) if (mi == i).any()]
b = pack(lite, meta); open(f'{OUT}/{ID}-l.bin', 'wb').write(b); print('lite', len(b) // 1024, 'KB', {k: sum(len(l[2]) for l in v) for k, v in lite.items()})
