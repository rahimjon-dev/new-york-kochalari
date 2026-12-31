# Butun hudud: relyef (40 m), yer surati, fayllarga yozish. Ishlatish: python tools/hudud2.py <ish papkasi> <repo>; markaz relyefi tools/yer_eski.js dan olinadi
import numpy as np,json,math,re,sys,pickle,struct
from PIL import Image,ImageDraw
from scipy import ndimage as nd
W_,REPO=sys.argv[1:3]; LON,LAT=71.9880,40.2935; MX=111320*math.cos(math.radians(LAT)); MY=111050
P=pickle.load(open(W_+'/hd1.pkl','rb')); H0=json.load(open(W_+'/hd0.json'))
QT=json.loads(re.search(r'const QT=(.*);\s*$',open(REPO+'/tools/yer_eski.js').read(),re.S).group(1)); QV=json.loads(re.search(r'const QV=(.*);\s*$',open(REPO+'/quvasoy.js').read(),re.S).group(1))
if 'eski' in QT: QT.update(QT.pop('eski'))
def dec(a,i=0):
    o=[];x=z=0
    for k in range(i,len(a)-1,2): x+=a[k];z+=a[k+1];o.append((x/10,z/10))
    return o
def rot(x,z,l,w,a): ca,sa=math.cos(a),math.sin(a);return [(x+ca*l*i-sa*w*j,z+sa*l*i+ca*w*j) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))]
e=np.load(W_+'/elev.npz');big,(ox0,oy0)=e['b'],e['o'];n=2**13
def elev(x,z): lo=LON+x/MX;la=np.radians(LAT-z/MY);X=(lo+180)/360*n;Y=(1-np.arcsinh(np.tan(la))/math.pi)/2*n;return nd.map_coordinates(big,[(Y-oy0)*256-.5,(X-ox0)*256-.5],order=1,mode='nearest')
# ---- qurilgan joylar niqobi (10 m)
X0,Z0,NX,NZ,G=-13040,-8440,461,336,40; X1,Z1=X0+(NX-1)*G,Z0+(NZ-1)*G; S=10;w,h=(X1-X0)//S,(Z1-Z0)//S; im=Image.new('L',(w,h));d=ImageDraw.Draw(im);t=lambda l:[((x-X0)/S,(z-Z0)/S) for x,z in l]; rm=Image.new('L',(w,h));dr=ImageDraw.Draw(rm)
for a in QV['E']: d.line(t(dec(a,5)),255,2);dr.line(t(dec(a,5)),255,2)
for a in H0['E']: d.line(t(dec(a,5)),255,2);dr.line(t(dec(a,5)),255,2)
for a in QV['B']: d.polygon(t(rot(a[2]/10,a[3]/10,a[4]/20,a[5]/20,a[6]/1000) if a[0]<20 else dec(a,2)),255,255)
for f in P['foot']: d.polygon(t(f),255,255)
for a in QV['rail']+H0['rail']: d.line(t(dec(a)),255,1)
for a in QV['river']+H0['river']: d.line(t(dec(a,1)),255,2)
for a in H0['ind']+H0['sch']+H0['pit']+H0['pond']: d.polygon(t(dec(a)),255,255)
for l in P['FR']: d.line(t(l),255,1)
M=np.asarray(im)>0; D=nd.distance_transform_edt(~M)*S
# ---- "tekis yer" sirti: yo'l va uylar balandligidan silliq sirt; markazda eski tekislik saqlanadi
gx,gz=np.meshgrid(X0+(np.arange(w)+.5)*S,Z0+(np.arange(h)+.5)*S); el=elev(gx.astype(float),gz.astype(float)); m4=M[::4,::4].astype('f4'); e4=el[::4,::4]
num=den=0; base=None
for s,k in((8,1),(24,.02),(80,.0004)): num=num+k*nd.gaussian_filter(m4*e4,s,mode='nearest');den=den+k*nd.gaussian_filter(m4,s,mode='nearest')
B4=num/np.maximum(den,1e-9); ex=Image.fromarray(B4.astype('f4')).resize((w,h),Image.BICUBIC);B=np.asarray(ex)
r=(el-B)[M]; print('qurilgan joyda qoldiq',np.percentile(r,[1,10,50,90,99]).round(1))
def smooth(a): a=np.clip(a,0,1);return a*a*(3-2*a)
def samp(A,x,z): return nd.map_coordinates(A,[(z-Z0)/S-.5,(x-X0)/S-.5],order=1,mode='nearest')
def hill(x,z):
    hh=np.maximum(0,elev(x,z)-samp(B,x,z)-1.5);dd=samp(D,x,z);k=smooth((dd-58)/170);lim=np.maximum(0,dd-58)*.55; o=(x<X0)|(x>X1)|(z<Z0)|(z>Z1); ex=np.maximum(np.maximum(X0-x,x-X1),np.maximum(Z0-z,z-Z1));far=smooth(ex/900); return np.where(o,hh*np.maximum(k,far),np.minimum(hh*k,lim))
A,C=np.meshgrid(X0+np.arange(NX)*G,Z0+np.arange(NZ)*G); hi=hill(A.astype(float),C.astype(float))
# eski markaz relyefi
un=lambda a:[v for q in a for v in ([0]*-q if q<0 else [q])]; ox,oz,og,ow,od=QT['x']; OH=np.array(un(QT['h']),float).reshape(od,ow)/2; ci,cj=(ox-X0)//G,(oz-Z0)//G; W2=np.ones_like(hi); cx=np.clip(np.minimum(A-ox,ox+(ow-1)*og-A),-1e9,1e9);cz=np.clip(np.minimum(C-oz,oz+(od-1)*og-C),-1e9,1e9); ins=np.minimum(cx,cz); kk=smooth(ins/300)
old=np.zeros_like(hi);old[cj:cj+od,ci:ci+ow][:min(od,NZ-cj)]=OH[:min(od,NZ-cj)]; hi=hi*(1-kk)+old*kk; dd=samp(D,A.astype(float),C.astype(float)); hi=np.minimum(hi,np.maximum(0,dd-30)*.6); print('relyef',hi.max(),(hi>1).mean())
O=200;fx=-2240-O*90;fz=-1840-O*72;fw=166;fd=138; A2,C2=np.meshgrid(fx+np.arange(fw)*O,fz+np.arange(fd)*O); ho=hill(A2.astype(float),C2.astype(float)); print('tashqi',ho.max(),fx+(fw-1)*O,fz+(fd-1)*O)
def rle(a):
    o=[];i=0;a=[int(v) for v in a]
    while i<len(a):
        j=i
        while j<len(a) and a[j]==0:j+=1
        if j-i>2:o.append(-(j-i));i=j
        else:o.append(a[i]);i+=1
    return o
QT['x']=[X0,Z0,G,NX,NZ];QT['h']=rle(np.rint(hi*2).ravel());QT['o']=[fx,fz,O,fw,fd];QT['H']=rle(np.rint(ho).ravel())
# ---- yer surati 6 m
MS=6;mw,mh=(18240)//MS,(13240)//MS;mx0,mz0=-13020,-8420;QT['sat3']=[mx0,mz0,mw*MS,mh*MS]
def tone(m): m=m/255;l=m.mean(0);m=l+(m-l)*.86;return np.clip(np.clip(m,0,1)**1.12*.80,0,1)*255
s10=np.load(W_+'/s10.npy').astype('f4'); s10=np.stack([q+(q-nd.gaussian_filter(q,2.2))*.55 for q in s10]); gx,gz=np.meshgrid(mx0+(np.arange(mw)+.5)*MS,mz0+(np.arange(mh)+.5)*MS)
im=np.stack([nd.map_coordinates(q,[(gz+8600)/10-.5,(gx+13200)/10-.5],order=1,mode='nearest') for q in s10])
def mask(polys=(),lines=(),wd=1,v=2):
    m=Image.new('L',(mw*v,mh*v));d=ImageDraw.Draw(m);f=lambda c:[((x-mx0)/MS*v,(z-mz0)/MS*v) for x,z in c]
    for p in polys:d.polygon(f(p),255)
    for l in lines:d.line(f(l),255,wd)
    return np.asarray(m.resize((mw,mh),Image.BOX)).astype('f4')/255
FP=[rot(*u[:5]) for u in P['UY']+P['KU']]; RL=[dec(a,5) for a in QV['E']+H0['E']]
bm=mask(FP);rk=mask((),RL,3); ok=((bm<.05)&(rk<.05)).astype('f4'); num=np.stack([nd.gaussian_filter(q*ok,2.5) for q in im]);den=nd.gaussian_filter(ok,2.5);wide=np.stack([nd.gaussian_filter(q*ok,12) for q in im])/np.maximum(nd.gaussian_filter(ok,12),1e-3);k=np.clip(den/.12,0,1);fill=num/np.maximum(den,1e-3)*k+wide*(1-k);im=im*ok+fill*(1-ok);im=np.clip(tone(im),0,255).transpose(1,2,0)
HC=np.load(W_+'/hd_chm.npy',mmap_mode='r');tt=np.load(W_+'/hd_t.npy');K=20037508.342789244
lo=LON+gx/MX;la=np.radians(LAT-gz/MY);pc=((lo*K/180-tt[2])/tt[0]).astype(int).clip(0,HC.shape[1]-1);pr=((tt[5]-np.log(np.tan(math.pi/4+la/2))*K/math.pi)/tt[0]).astype(int).clip(0,HC.shape[0]-1);Hh=np.asarray(HC)[pr,pc].astype('f4')/8;Hh=nd.gaussian_filter(Hh,.6)
N=lambda q,s:nd.zoom(np.random.default_rng(q).random((mh//s+2,mw//s+2)),s,order=1)[:mh,:mw]
hz=[list(g.exterior.coords) for g in P['hz'].geoms]; city=nd.gaussian_filter(mask(hz),1)[...,None]
soil=np.array([148,134,112],'f4')*(.86+.28*N(1,3))[...,None];grass=np.array([92,104,62],'f4')*(.8+.4*N(2,3))[...,None];gr=np.clip((Hh-.25)/1.6,0,1);gr=np.maximum(gr,np.clip((N(5,5)*.6+N(6,2)*.4-.52)*6,0,1)*.8)[...,None];yard=soil*(1-gr)+grass*gr
out=im*(1-city*.72)+yard*city*.72; cn=np.clip((Hh-2.5)/3,0,1)[...,None];out=out*(1-cn*.72)+np.array([74,84,50],'f4')*cn*.72
vg=np.clip(nd.gaussian_filter(mask((),RL,5),.6),0,1)[...,None]*np.minimum(1,city+.45);out=out*(1-vg*.7)+np.array([158,147,128],'f4')*(.9+.2*N(3,3))[...,None]*vg*.7
Image.fromarray(np.clip(out,0,255).astype('u1')).save(REPO+'/yer3.jpg',quality=78,optimize=True,progressive=True)
s20=np.load(W_+'/s20.npy').astype('f4');sw=1650;sh=1370;QT2=[fx,fz,(fw-1)*O,(fd-1)*O];a,b=np.meshgrid(fx+(np.arange(sw)+.5)*QT2[2]/sw,fz+(np.arange(sh)+.5)*QT2[3]/sh);f=np.stack([nd.map_coordinates(q,[(b+16500)/20-.5,(a+21000)/20-.5],order=1,mode='nearest') for q in s20]);Image.fromarray(np.clip(tone(f),0,255).transpose(1,2,0).astype('u1')).save(REPO+'/yer2.jpg',quality=76,optimize=True,progressive=True)
open(REPO+'/yer.js','w').write('// Relyef (Mapzen/AWS Terrain Tiles), yer va tom ranglari (Copernicus Sentinel-2 suratlaridan). tools/prep2.py, tools/hudud2.py yaratadi\nconst QT='+json.dumps(QT,separators=(',',':'))+';\n')
# ---- hudud.js va hudud.bin
D_=lambda v:int(round(v*10))
def dl(c):
    o=[];px=pz=0
    for x,z in c:a,b=D_(x),D_(z);o+=[a-px,b-pz];px,pz=a,b
    return o
flat=lambda L:np.array([v for c in L for v in [len(c)]+dl(c)],'<i4')
def uy(L): L=sorted(L,key=lambda u:(int(u[0]//100),int(u[1]//100)));return L
A={}
U1,U2=uy(P['UY']),uy(P['KU'])
for nme,L in(('u',U1),('k',U2)):
    A[nme+'p']=np.array([v for u in L for v in(D_(u[0]),D_(u[1]))],'<i4');A[nme+'s']=np.array([v for u in L for v in(D_(u[2]*2),D_(u[3]*2),int(round((u[4]+math.pi)%(2*math.pi)*1000)),u[5])],'<u2')
A['ki']=np.array([u[6] for u in U2],'<u2')
A['fr']=flat(P['FR']);A['dv']=flat(P['DV']);A['f2']=np.array([v for k,c in P['F2'] for v in [k,len(c)]+dl(c)],'<i4')
T_=sorted(P['TR'],key=lambda u:(int(u[0]//100),int(u[1]//100)));CXm,CZm=-3900,-2600
A['tp']=np.array([v for u in T_ for v in(round((u[0]-CXm)/.3),round((u[1]-CZm)/.3))],'<i2');A['tk']=np.array([v for u in T_ for v in(u[2],int(round(u[3]*20)))],'u1')
A['po']=np.array([v for r in P['POL'] for v in [len(r)]+[q for p in r for q in(D_(p[0]),D_(p[1]),int(p[2]*100))]],'<i4');A['ca']=np.array([v for x,z,a in P['CAR'] for v in(D_(x),D_(z),int(a*100))],'<i4')
body=b'';cel={}
def poly(L): return [v for p in L for v in [len(p)]+[q for r in p for q in [len(r)]+dl(r)]]
rw=[];
for k in sorted(set(P['road'])|set(P['walk'])):
    a=poly(P['road'].get(k,[]));b=poly(P['walk'].get(k,[]));cel['%d,%d'%k]=[len(rw),len(a),len(b)];rw+=a+b
A['rw']=np.array(rw,'<i4')
hd={};
for k,v in A.items(): b=v.tobytes();hd[k]=[len(body),len(v),v.dtype.str[-2:]];body+=b+b'\0'*(-len(b)%4)
j=json.dumps(dict(a=hd,cel=cel),separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(REPO+'/hudud.bin','wb').write(struct.pack('<I',len(j))+j+body)
VN={'Лашкар':0,'Какыр':'Qaqir','Исфайрам':'Isfayram','Лесхоз':'Lesxoz',"Qal'acha":'Qal’acha','Машъал':'Mash’al','Кокилон':'Kokilon','Чек':'Chek','Quvasoy shahri':0,'Quvasoy':0,'Pakana mahallasi':'Pakana mahallasi',"Log'on":'Log‘on',"Bog'cha":'Bog‘cha',"Ko'prikboshi":'Ko‘prikboshi',"Chinortog'i":'Chinortog‘i',"O'rizkor":'O‘rizkor',"Pastki O'rizkor":'Pastki O‘rizkor','Oʻzbekiston mahallasi':'O‘zbekiston mahallasi'}
V=H0.pop('VIL');H0['vil']=[[VN.get(n,n),x,z,int(k in('village','macrohood'))] for n,x,z,k in V if VN.get(n,n)]
H0['sm']=[[b['t']]+dl(b['p']) for b in json.load(open(W_+'/bld2.json'))]
js='// Quvasoyning butun hududi: yo‘llar, qishloqlar. Manba: Overture Maps (© OpenStreetMap hissadorlari, ODbL). tools/hudud.py, hudud2.py yaratadi. Birlik: 0,1 m\nconst HD='+json.dumps(H0,ensure_ascii=False,separators=(',',':'))+';\n';open(REPO+'/hudud.js','w').write(js)
import os
for f in('yer.js','yer2.jpg','yer3.jpg','hudud.js','hudud.bin'):print(f,os.path.getsize(REPO+'/'+f)//1024,'KB')
print({k:v[1] for k,v in hd.items()})
