# Daraxt balandligi (Meta/WRI CHM v2, CC BY 4.0), butun hudud: hd_chm.npy (uint8, 0.25 m birlik emas - metr*8)
import rasterio,math,numpy as np
from rasterio.windows import from_bounds
LON,LAT=71.9880,40.2935;MX=111320*math.cos(math.radians(LAT));MY=111050
def mer(x,z): lon=LON+x/MX;lat=LAT-z/MY;return lon*111319.49079327358,math.log(math.tan(math.pi/4+math.radians(lat)/2))*6378137
a=mer(-13100,4900);b=mer(5300,-8500);z=10;n=2**z;W=20037508.342789244
tx=lambda X:int((X+W)/2/W*n);ty=lambda Y:int((W-Y)/2/W*n);S=[(x,y) for x in range(tx(a[0]),tx(b[0])+1) for y in range(ty(b[1]),ty(a[1])+1)]
qk=lambda x,y:''.join(str(((x>>i)&1)+2*((y>>i)&1)) for i in range(z-1,-1,-1))
B='/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/'
out=None
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MULTIPLEX='YES',GDAL_NUM_THREADS='ALL_CPUS',GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES'):
    for x,y in S:
        with rasterio.open(B+qk(x,y)+'.tif') as d:
            r=d.res[0]
            if out is None: w=int(round((b[0]-a[0])/r));h=int(round((b[1]-a[1])/r));out=np.zeros((h,w),'u1');print(d.res,d.dtypes,w,h,S,flush=True)
            l=max(a[0],d.bounds.left);R=min(b[0],d.bounds.right);t=min(b[1],d.bounds.top);bo=max(a[1],d.bounds.bottom)
            if l>=R or bo>=t: continue
            o0=int(round((l-d.bounds.left)/r));o1=int(round((R-d.bounds.left)/r));q0=int(round((d.bounds.top-t)/r));q1=int(round((d.bounds.top-bo)/r));C=int(round((l-a[0])/r));
            for q in range(q0,q1,2048):
                m=d.read(1,window=((q,min(q1,q+2048)),(o0,o1))).astype('f4');m=np.nan_to_num(m);J=int(round((b[1]-t)/r))+q-q0;m=np.clip(m*8,0,255).astype('u1');hh=min(m.shape[0],h-J);ww=min(m.shape[1],w-C)
                if hh>0: out[J:J+hh,C:C+ww]=m[:hh,:ww]
            print(x,y,out.mean(),flush=True)
np.save('hd_chm.npy',out);np.save('hd_t.npy',np.array([r,0,a[0],0,-r,b[1]]))
