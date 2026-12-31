import re,json,urllib.request as u,os,numpy as np,math,concurrent.futures as cf
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
import rasterio
from rasterio.warp import reproject,Resampling,transform
from rasterio.windows import from_bounds
from PIL import Image
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
def ls(p):
    r=u.urlopen(B+f'?list-type=2&prefix={p}&delimiter=/',timeout=30).read().decode(); return re.findall(r'<Prefix>([^<]+)</Prefix>',r)[1:]
sc=[]
for y in(2025,2026):
    for m in(6,7,8,9): sc+=ls(f'sentinel-s2-l2a-cogs/42/T/YK/{y}/{m}/')
LON,LAT=71.9880,40.2935; MX=111320*math.cos(math.radians(LAT)); MY=111050
def cc(p):
    try: d=json.load(u.urlopen(B+p+p.split('/')[-2]+'.json',timeout=30))['properties']; return d['eo:cloud_cover'],p
    except Exception as e: return 999,p
with cf.ThreadPoolExecutor(12) as ex: L=sorted(ex.map(cc,sc))
print(len(sc),L[:8])
# o'yin koordinatalari: x sharq, z janub; 5 m qadam (10 m asl), bir necha sana medianasi
X0,X1,Z0,Z1=-2200,2700,-1800,2000; S=5; W=(X1-X0)//S; H=(Z1-Z0)//S
xs=X0+(np.arange(W)+.5)*S; zs=Z0+(np.arange(H)+.5)*S; gx,gz=np.meshgrid(xs,zs); lon=LON+gx/MX; lat=LAT-gz/MY
def get(a):
    c,p=a
    try:
        with rasterio.open(B+p+'TCI.tif') as r:
            ex,ny=transform('EPSG:4326',r.crs,lon.ravel().tolist(),lat.ravel().tolist()); ex=np.array(ex);ny=np.array(ny)
            w=from_bounds(ex.min()-50,ny.min()-50,ex.max()+50,ny.max()+50,r.transform).round_offsets().round_lengths(); d=r.read(window=w).astype(float); t=r.window_transform(w)
            c=(ex-t.c)/t.a-.5; q=(ny-t.f)/t.e-.5; i=np.clip(np.floor(q).astype(int),0,d.shape[1]-2); j=np.clip(np.floor(c).astype(int),0,d.shape[2]-2); fy=q-i; fx=c-j
            o=(d[:,i,j]*(1-fy)*(1-fx)+d[:,i+1,j]*fy*(1-fx)+d[:,i,j+1]*(1-fy)*fx+d[:,i+1,j+1]*fy*fx).reshape(3,H,W); return o if (o.min(0)>0).mean()>.98 else None
    except Exception as e: print(p,e)
with cf.ThreadPoolExecutor(8) as ex: A=[a for a in ex.map(get,L[:14]) if a is not None]
print(len(A)); M=np.median(np.stack(A),0); np.save('med.npy',M.astype(np.uint8)); Image.fromarray(M.transpose(1,2,0).astype(np.uint8)).save('sat.png'); print(M.reshape(3,-1).mean(1),W,H)
