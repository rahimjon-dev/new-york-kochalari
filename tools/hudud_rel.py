# Relyef (Terrarium z13) va Sentinel-2 surati, butun hudud
import numpy as np,math,urllib.request as u,io,concurrent.futures as cf,os
from PIL import Image
from scipy import ndimage as nd
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR');import rasterio
from rasterio.warp import transform
from rasterio.windows import from_bounds
LON,LAT=71.9880,40.2935;MX=111320*math.cos(math.radians(LAT));MY=111050
Z=13;n=2**Z
def tp(x,z): lo=LON+x/MX;la=np.radians(LAT-z/MY);return (lo+180)/360*n,(1-np.arcsinh(np.tan(la))/math.pi)/2*n
def tile(k):
    for a in range(3):
        try: d=np.asarray(Image.open(io.BytesIO(u.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png',timeout=30).read())).convert('RGB')).astype(float);return k,d[...,0]*256+d[...,1]+d[...,2]/256-32768
        except Exception as e: er=e
    raise er
A0,A1,B0,B1=-21000,13500,-16500,11500
a,b=tp(np.array([A0,A1]),np.array([B0,B1]));ks=[(x,y) for x in range(int(a[0]),int(a[1])+1) for y in range(int(b[0]),int(b[1])+1)]
with cf.ThreadPoolExecutor(24) as ex:T=dict(ex.map(tile,ks))
x0=min(k[0] for k in ks);y0=min(k[1] for k in ks);big=np.block([[T[(x,y)] for x in range(x0,max(k[0] for k in ks)+1)] for y in range(y0,max(k[1] for k in ks)+1)]);np.savez('elev.npz',b=nd.gaussian_filter(big,1).astype('f4'),o=[x0,y0]);print('relyef',big.shape,big.min(),big.max(),flush=True)
SC='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/42/T/YK/'
P=['2025/7/S2B_42TYK_20250704_0_L2A','2025/9/S2C_42TYK_20250904_0_L2A','2026/6/S2B_42TYK_20260616_0_L2A']
def grid(X0,Z0,S,w,h,ov):
    xs=X0+(np.arange(w)+.5)*S;zs=Z0+(np.arange(h)+.5)*S;A,B=np.meshgrid(xs,zs);lo=LON+A/MX;la=LAT-B/MY;L=[]
    for p in P:
        with rasterio.open(SC+p+'/TCI.tif') as r:
            a,b=transform('EPSG:4326',r.crs,lo.ravel().tolist(),la.ravel().tolist());a=np.array(a);b=np.array(b);wi=from_bounds(max(a.min()-50,r.bounds.left),max(b.min()-50,r.bounds.bottom),min(a.max()+50,r.bounds.right),min(b.max()+50,r.bounds.top),r.transform).round_offsets().round_lengths();o=(3,int(wi.height//ov),int(wi.width//ov));d=r.read(window=wi,out_shape=o).astype('f4');t=r.window_transform(wi)
            m=np.stack([nd.map_coordinates(q,[(b-t.f)/t.e/ov-.5,(a-t.c)/t.a/ov-.5],order=1,mode='nearest').reshape(h,w) for q in d]);print(p,r.bounds,(m.max(0)>0).mean(),flush=True);m[:,m.max(0)<=0]=np.nan;L.append(m)
    return np.nan_to_num(np.nanmedian(np.stack(L),0),nan=120)
np.save('s10.npy',grid(-13200,-8600,10,1860,1200,1).astype('u1'));print('10 m')
np.save('s20.npy',grid(A0,B0,20,(A1-A0)//20,(B1-B0)//20,2).astype('u1'));print('20 m')
