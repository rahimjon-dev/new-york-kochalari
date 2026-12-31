# Daraxt balandligi xaritasi (Meta/WRI Canopy Height Map v2, CC BY 4.0): o'yin hududini c2.npz ga yuklaydi
import rasterio,math,numpy as np
from rasterio.merge import merge
from PIL import Image
LON,LAT=71.9880,40.2935;MX=111320*math.cos(math.radians(LAT));MY=111050
def mer(x,z): lon=LON+x/MX;lat=LAT-z/MY;return lon*111319.49079327358,math.log(math.tan(math.pi/4+math.radians(lat)/2))*6378137
a=mer(-2150,1950);b=mer(2650,-1750);z=10;S=set()
def qk(X,Y):
    n=2**z;W=20037508.342789244;x=int((X+W)/2/W*n);y=int((W-Y)/2/W*n);return ''.join(str(((x>>i)&1)+2*((y>>i)&1)) for i in range(z-1,-1,-1))
for X in(a[0],b[0]):
    for Y in(a[1],b[1]): S.add(qk(X,Y))
print(S);B='/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/'
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
    ds=[rasterio.open(B+s+'.tif') for s in S];print(ds[0].res,ds[0].dtypes,ds[0].nodata,ds[0].units);d,t=merge(ds,bounds=(a[0],a[1],b[0],b[1]))
d=d[0];print(d.shape,np.percentile(d,[5,50,75,90,99,100]),list(t)[:6]);np.savez_compressed('c2',d=d,t=np.array(list(t)[:6]))
