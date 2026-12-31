import numpy as np,math,urllib.request as u,io,concurrent.futures as cf,json
from PIL import Image
LON,LAT=71.9880,40.2935; Re=6371000*1.17 # refraksiya bilan
C={}
def tile(k):
    z,x,y=k
    for a in range(3):
        try: d=np.asarray(Image.open(io.BytesIO(u.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read())).convert('RGB')).astype(float); return k,d[...,0]*256+d[...,1]+d[...,2]/256-32768
        except Exception as e: er=e
    print(k,er); return k,np.zeros((256,256))
NA=1440; az=np.arange(NA)/NA*2*math.pi # 0=shimol, soat mili
def ring(z,r): 
    la=LAT+r*np.cos(az)/111050; lo=LON+r*np.sin(az)/(111320*np.cos(np.radians(la))); n=2**z; X=(lo+180)/360*n; Y=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n; return X,Y
R=[(r,13 if r<4000 else 11 if r<20000 else 9) for r in np.geomspace(1500,170000,330)]
need=set()
for r,z in R:
    X,Y=ring(z,r); need|=set(zip([z]*NA,X.astype(int).tolist(),Y.astype(int).tolist()))
need.add((13,*[int(v[0]) for v in ring(13,0.01)])); print(len(need))
with cf.ThreadPoolExecutor(32) as ex: C=dict(ex.map(tile,need))
def h(z,X,Y): return np.array([C[(z,int(x),int(y))][int((y%1)*256),int((x%1)*256)] for x,y in zip(X,Y)])
X,Y=ring(13,0.01); h0=h(13,X[:1],Y[:1])[0]; print('balandlik',h0)
bands=[(1500,7000),(7000,28000),(28000,170000)]; out=[]; top=[]
for a,b in bands:
    A=np.full(NA,-1.); E=np.zeros(NA)
    for r,z in R:
        if not a<=r<b: continue
        e=h(z,*ring(z,r)); g=np.arctan2(e-h0-2-r*r/2/Re,r); m=g>A; A[m]=g[m]; E[m]=e[m]
    out.append(A); top.append(E); print(a,b,'max grad',np.degrees(A).max(),'az',np.degrees(az[A.argmax()]),'h',E.max(), [round(float(np.degrees(A[int(k*NA/8)])),2) for k in range(8)])
np.save('hor.npy',np.array(out)); np.save('hort.npy',np.array(top))
