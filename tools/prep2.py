import numpy as np,json,math,urllib.request as u,io,concurrent.futures as cf,os
from PIL import Image,ImageDraw
from scipy import ndimage as nd
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'); import rasterio
from rasterio.warp import transform
from rasterio.windows import from_bounds
Q=json.load(open('qv.json')); LON,LAT=71.9880,40.2935; MX=111320*math.cos(math.radians(LAT)); MY=111050
# ---- relyef (Terrarium z13 ~ 15 m)
Z=13; n=2**Z; T={}
def tp(x,z): lo=LON+x/MX; la=np.radians(LAT-z/MY); return (lo+180)/360*n,(1-np.arcsinh(np.tan(la))/math.pi)/2*n
def tile(k):
    for a in range(3):
        try: d=np.asarray(Image.open(io.BytesIO(u.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{k[0]}/{k[1]}.png',timeout=30).read())).convert('RGB')).astype(float); return k,d[...,0]*256+d[...,1]+d[...,2]/256-32768
        except Exception as e: er=e
    raise er
R=8000; a,b=tp(np.array([-R,R]),np.array([-R,R])); ks=[(x,y) for x in range(int(a[0]),int(a[1])+1) for y in range(int(b[0]),int(b[1])+1)]
with cf.ThreadPoolExecutor(24) as ex: T=dict(ex.map(tile,ks))
x0=min(k[0] for k in ks); y0=min(k[1] for k in ks); big=np.block([[T[(x,y)] for x in range(x0,max(k[0] for k in ks)+1)] for y in range(y0,max(k[1] for k in ks)+1)]); big=nd.gaussian_filter(big,1)
def elev(x,z): X,Y=tp(x,z); return nd.map_coordinates(big,[(Y-y0)*256-.5,(X-x0)*256-.5],order=1,mode='nearest')
# shahar tekisligi: yo'llar bo'yicha kvadratik sirt
P=np.array([p for c,l in Q['E'] for p in l]); e=elev(P[:,0],P[:,1]); f=lambda x,z:np.stack([np.ones_like(x),x/1e3,z/1e3,(x/1e3)**2,(z/1e3)**2,x*z/1e6],-1); w=np.ones(len(P))
for _ in range(8): c=np.linalg.lstsq(f(P[:,0],P[:,1])*w[:,None],e*w,rcond=None)[0]; r=e-f(P[:,0],P[:,1])@c; w=np.where(r>0,1/(1+(r/6)**2),1)
print('yo‘l balandligi',e.min(),e.max(),'qoldiq',np.percentile(r,[1,10,50,90,99]))
lin=c.copy()
def base(x,z): X=np.clip(x,-2300,2800); Zz=np.clip(z,-1900,2100); return f(X,Zz)@c
# qurilgan joylargacha masofa (10 m katak)
X0,X1,Z0,Z1=-2240,2760,-1840,2040; S=10; W=(X1-X0)//S; H=(Z1-Z0)//S; im=Image.new('L',(W,H)); d=ImageDraw.Draw(im); t=lambda l:[((x-X0)/S,(z-Z0)/S) for x,z in l]
for c0,l in Q['E']: d.line(t(l),255,2)
for q in Q['B']: d.polygon(t(q['p']),255,255)
for l in Q['rail']+[v for _,v in Q['river']]+Q['F']: d.line(t(l),255,1)
for l in Q['ind']+Q['sch']: d.polygon(t(l),255,255)
D=nd.distance_transform_edt(np.asarray(im)==0)*S
def hill(x,z):
    h=np.maximum(0,elev(x,z)-base(x,z)-1.5); ix=(x-X0)/S-.5; iz=(z-Z0)/S-.5; o=(x<X0)|(x>X1)|(z<Z0)|(z>Z1); dd=nd.map_coordinates(D,[iz,ix],order=1,mode='nearest'); k=np.clip((dd-58)/170,0,1); k=np.maximum(k*k*(3-2*k),0); lim=np.maximum(0,dd-58)*.55
    ex=np.maximum(np.maximum(X0-x,x-X1),np.maximum(Z0-z,z-Z1)); far=np.clip(ex/900,0,1); far=far*far*(3-2*far); return np.where(o,h*np.maximum(k,far),np.minimum(h*k,lim))
G=40; gx=np.arange(X0,X1+1,G); gz=np.arange(Z0,Z1+1,G); A,B=np.meshgrid(gx,gz); hi=hill(A.astype(float),B.astype(float)); print('ichki',hi.shape,hi.max(),(hi>1).mean())
O=200; N=7400; ox=np.arange(X0-O*24,X1+O*24+1,O); oz=np.arange(Z0-O*26,Z1+O*26+1,O); 
print('tashqi',len(ox),len(oz),ox[0],ox[-1],oz[0],oz[-1])
A,B=np.meshgrid(ox,oz); ho=hill(A.astype(float),B.astype(float)); print(ho.max())
# ---- ufq: 7 km dan narisi
ha=np.load('hor.npy'); ht=np.load('hort.npy'); 
ang=np.clip(np.degrees(ha[1:]),0,None)
hor=[[int(min(255,v/6*255)) for v in ang[k]] for k in(0,1)]; tops=[[int(min(255,v/5600*255)) for v in ht[k+1]] for k in(0,1)]
# ---- yer rangi (ichki 5 m)
M=np.load('med.npy').astype(float); mx0,mz0,ms=-2200,-1800,5; Hh,Ww=M.shape[1:]
im=Image.new('L',(Ww,Hh)); d=ImageDraw.Draw(im); t=lambda l:[((x-mx0)/ms,(z-mz0)/ms) for x,z in l]
for q in Q['B']: d.polygon(t(q['p']),255,255)
for c0,l in Q['E']: d.line(t(l),255,max(1,int(Q['W'][c0]/ms+1)))
ok=(~nd.binary_dilation(np.asarray(im)>0,iterations=1)).astype(float); num=np.stack([nd.gaussian_filter(m*ok,3.5) for m in M]); den=nd.gaussian_filter(ok,3.5); fill=num/np.maximum(den,1e-3); wide=np.stack([nd.gaussian_filter(m*ok,14) for m in M])/np.maximum(nd.gaussian_filter(ok,14),1e-3); k=np.clip(den/.12,0,1); fill=fill*k+wide*(1-k); G1=M*ok+fill*(1-ok)
def tone(m): # haddan ortiq yorqinlikni yumshatish
    m=m/255; l=m.mean(0); m=l+(m-l)*.86; m=np.clip(m,0,1)**1.12*.80; return (np.clip(m,0,1)*255)
Image.fromarray(tone(G1).transpose(1,2,0).astype(np.uint8)).save('yer.jpg',quality=82)
# tashqi surat 20 m
SC='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/42/T/YK/'; sx=ox[0]; sz=oz[0]; ex=ox[-1]; ez=oz[-1]; st=(ex-sx)/1024; hh=int((ez-sz)/st); xs=sx+(np.arange(1024)+.5)*st; zs=sz+(np.arange(hh)+.5)*st; A,B=np.meshgrid(xs,zs); lo=LON+A/MX; la=LAT-B/MY; L=[]
for p in('2025/7/S2B_42TYK_20250704_0_L2A','2025/9/S2C_42TYK_20250904_0_L2A','2026/6/S2B_42TYK_20260616_0_L2A'):
    with rasterio.open(SC+p+'/TCI.tif') as r:
        a,b=transform('EPSG:4326',r.crs,lo.ravel().tolist(),la.ravel().tolist()); a=np.array(a);b=np.array(b); w=from_bounds(max(a.min(),r.bounds.left),max(b.min(),r.bounds.bottom),min(a.max(),r.bounds.right),min(b.max(),r.bounds.top),r.transform).round_offsets().round_lengths(); o=(3,int(w.height//2),int(w.width//2)); dd=r.read(window=w,out_shape=o).astype(float); t=r.window_transform(w); L.append(np.stack([nd.map_coordinates(q,[(b-t.f)/t.e/2-.5,(a-t.c)/t.a/2-.5],order=1,mode='nearest').reshape(A.shape) for q in dd]))
Image.fromarray(tone(np.median(np.stack(L),0)).transpose(1,2,0).astype(np.uint8)).save('yer2.jpg',quality=80); print('yer2',A.shape)
# ---- tom ranglari
rc=[]; from collections import Counter; cn=Counter(); import colorsys
for q in Q['B']:
    p=np.array(q['p']); cx,cz=p.mean(0); ar=abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
    if ar>260:
        i0,i1=int((p[:,0].min()-mx0)/ms),int((p[:,0].max()-mx0)/ms)+1; j0,j1=int((p[:,1].min()-mz0)/ms),int((p[:,1].max()-mz0)/ms)+1; mi=Image.new('L',(i1-i0+1,j1-j0+1)); ImageDraw.Draw(mi).polygon([((x-mx0)/ms-i0,(z-mz0)/ms-j0) for x,z in p],255); m=np.asarray(mi)>0; me=nd.binary_erosion(m) ; m=me if me.sum()>3 else m; s=M[:,j0:j1+1,i0:i1+1]; v=np.median(s[:,m[:s.shape[1],:s.shape[2]]],1)
    else: v=nd.map_coordinates(M[0],[[(cz-mz0)/ms-.5],[(cx-mx0)/ms-.5]],order=1),nd.map_coordinates(M[1],[[(cz-mz0)/ms-.5],[(cx-mx0)/ms-.5]],order=1),nd.map_coordinates(M[2],[[(cz-mz0)/ms-.5],[(cx-mx0)/ms-.5]],order=1); v=np.array(v).ravel()
    v=np.clip(v,0,255); hsv=colorsys.rgb_to_hsv(*(v/255)); 
    if ar<=260: # aralash piksel: faqat turi
        k='r' if v[0]>v[1]*1.22 and v[0]>120 else 'b' if v[2]>v[0]*1.05 else 'g' if v[1]>v[0]*1.05 else 'n'; cn[k]+=1
    rc.append(''.join('%x'%min(15,int(x/16)) for x in v))
print(cn,len(rc))
O1={'x':[int(X0),int(Z0),G,len(gx),len(gz)],'h':[int(round(v*2)) for v in hi.ravel()],'o':[int(ox[0]),int(oz[0]),O,len(ox),len(oz)],'H':[int(round(v)) for v in ho.ravel()],'sat':[mx0,mz0,Ww*ms,Hh*ms],'hor':hor,'top':tops,'roof':''.join(rc)}
def rle(a):
    o=[];i=0
    while i<len(a):
        j=i
        while j<len(a) and a[j]==0: j+=1
        if j-i>2: o.append(-(j-i)); i=j
        else: o.append(a[i]); i+=1
    return o
O1['h']=rle(O1['h']); O1['H']=rle(O1['H']); s='// Relyef (Mapzen/AWS Terrain Tiles), yer va tom ranglari (Copernicus Sentinel-2 suratlaridan). tools/prep2.py yaratadi\nconst QT='+json.dumps(O1,separators=(',',':'))+';\n'; open('yer.js','w').write(s); print(len(s)); np.save('hi.npy',hi)
