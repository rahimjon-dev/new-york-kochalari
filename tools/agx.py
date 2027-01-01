# rang.js dagi AgX egri chizigʻini Blender’ning haqiqiy «AgX + Medium High Contrast» natijasi bilan solishtiradi.
# Ishlatish: pip install numpy opencolorio; python tools/agx.py <blender>/datafiles/colormanagement/config.ocio
import re, sys, pathlib, numpy as np, PyOpenColorIO as ocio
js = (pathlib.Path(__file__).parent.parent / 'rang.js').read_text()
g = js[js.index('vec3 v=max('):js.index('return min(')]
F = r'(\d*\.\d+|\d+)'
mats = [np.array([float(x) for x in m.split(',')]).reshape(3, 3).T for m in re.findall(r'mat3\(([^)]*)\)', g)]
a, b, m = [float(x) for x in re.search(rf'v/\(v\+{F}\),vec3\({F}\)\)\*{F}', g).groups()]
def oyin(x):
    v = np.maximum(x @ mats[0].T, 0); v = np.maximum(((v / (v + a)) ** b * m) @ mats[1].T, 0)
    c = np.clip(v ** 2.2, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def blender(x):
    p = ocio.LegacyViewingPipeline(); p.setDisplayViewTransform(ocio.DisplayViewTransform(src='Linear Rec.709', display='sRGB', view='AgX'))
    p.setLooksOverrideEnabled(True); p.setLooksOverride('AgX - Medium High Contrast'); c = ocio.Config.CreateFromFile(sys.argv[1])
    y = x.astype(np.float32).copy(); p.getProcessor(c, c.getCurrentContext()).getDefaultCPUProcessor().applyRGB(y); return y
r = np.random.default_rng(7); X = .18 * 2 ** r.uniform(-7, 5, (5000, 1)) * r.dirichlet([2, 2, 2], 5000) * 3
d = np.abs(oyin(X) - blender(X)); print('oʻrtacha farq %.4f, 95%% %.4f, eng katta %.3f' % (d.mean(), np.quantile(d, .95), d.max()))
