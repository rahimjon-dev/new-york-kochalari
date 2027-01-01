# HDRI (4K EXR, teng burchakli panorama) -> osmon/botish.hdr (1K, Radiance RGBE) + 4K detal qatlami (JPEG, past nusxaga nisbati)
# ishlatish: python -I tools/osmon.py belfast_sunset_puresky_4k.exr osmon/botish
import sys, numpy as np, OpenEXR
from PIL import Image
with OpenEXR.File(sys.argv[1]) as e:
    a = np.maximum(np.nan_to_num(e.parts[0].channels['RGBA'].pixels[..., :3].astype('f4')), 1e-4)
H, W = a.shape[:2]; h, w = 512, 1024; k = W // w
lo = a.reshape(h, k, w, k, 3).mean((1, 3))
g = lo[250:256].mean((0, 1)) * .3
for y in range(h // 2, h): t = min(1, (y - h // 2) / 10); lo[y] = lo[h // 2 - 1] * (1 - t) + g * t

def rgbe(x):
    m = x.max(-1); f, e = np.frexp(m); s = np.where(m > 1e-32, f * 256 / np.maximum(m, 1e-32), 0)
    return np.dstack([np.minimum(255, (x * s[..., None])), (e + 128)]).astype('u1')
q = rgbe(lo); out = bytearray(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n' % (h, w))
for r in q:
    out += bytes([2, 2, w >> 8, w & 255])
    for c in range(4):
        d = r[:, c].tobytes(); i = 0
        while i < w:
            n = 1
            while i + n < w and n < 127 and d[i + n] == d[i]: n += 1
            if n > 3: out += bytes([128 + n, d[i]]); i += n; continue
            j = i
            while j < w and j - i < 128 and not (j + 3 < w and d[j] == d[j + 1] == d[j + 2] == d[j + 3]): j += 1
            out += bytes([j - i]) + d[i:j]; i = j
open(sys.argv[2] + '.hdr', 'wb').write(out)
# yozilgan qiymatning o'zidan bilinear kattalashtirib, farqi olinadi: birga ko'paytirilsa asl 4K chiqadi
lq = (q[..., :3].astype('f4') + .5) * np.ldexp(1., q[..., 3].astype(int) - 136)[..., None]
def up(W2, H2):
    x = (np.arange(W2) + .5) * w / W2 - .5; y = np.clip((np.arange(H2 // 2) + .5) * h / H2 - .5, 0, None)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[None, :, None]; fy = (y - y0)[:, None, None]
    r = lambda yy: lq[yy][:, x0 % w] * (1 - fx) + lq[yy][:, (x0 + 1) % w] * fx
    return r(y0) * (1 - fy) + r(np.minimum(y0 + 1, h - 1)) * fy
for W2, n, qv in ((4096, '', 88), (2048, '-k', 84)):
    b = a if W2 == W else a.reshape(H // 2, 2, W // 2, 2, 3).mean((1, 3)); v = .5 + np.log2(b[:len(b) // 2] / up(W2, W2 // 2)) / 3
    Image.fromarray((np.clip(v, 0, 1) * 255 + .5).astype('u1')).save(sys.argv[2] + n + '.jpg', quality=qv, optimize=True, progressive=True)
