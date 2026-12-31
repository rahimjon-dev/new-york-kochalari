# Butun Quvasoy hududi (18 x 11,6 km): shahar markazidan tashqaridagi yo'llar, binolar, devor chiziqlari, daraxtlar.
# Ishlatish: python tools/hudud.py <gj papkasi> <chm papkasi> <repo> ; natija: hudud.js (yo'llar, joylar) va hudud.bin (qolgani), bld2.json (maktab va do'konlar)
import json,math,random,collections as C,time,sys,struct,re
import numpy as np
from shapely.geometry import shape,LineString,Point,Polygon,box
from shapely.ops import unary_union,transform,substring,linemerge
from shapely.strtree import STRtree
from shapely import prepared
import shapely,warnings; warnings.filterwarnings("ignore")
GJ,CHM,REPO=sys.argv[1:4]; random.seed(11); T0=time.time(); say=lambda *a:print(*a,round(time.time()-T0),flush=True)
LON,LAT=71.9880,40.2935; MX=111320*math.cos(math.radians(LAT)); MY=111050
XF=lambda g:transform(lambda x,y,z=None:((np.asarray(x)-LON)*MX,-(np.asarray(y)-LAT)*MY),shape(g))
X0,X1,Z0,Z1=-13000,5200,-8400,3200; BX=box(X0,Z0,X1,Z1); K0=(-2100,2600,-1700,1900); R=box(K0[0],K0[2],K0[1],K0[3])
load=lambda t:[json.loads(l) for l in open(f'{GJ}/{t}.gj')]
nm=lambda p:(p.get('names') or {}).get('primary')
def q(s):
    for a in "'’`ʻ": s=s.replace('o'+a,'o‘').replace('g'+a,'g‘').replace('O'+a,'O‘').replace('G'+a,'G‘').replace(a,'’')
    return s
RN={'улица Аль-Фаргоний':'Al-Farg‘oniy ko‘chasi','Quvasoy':'Farg‘ona yo‘li'}
W=[14,10.5,9,6.6,5.2]; MAP={'primary':0,'trunk':0,'secondary':1,'tertiary':2,'residential':3,'unclassified':3,'unknown':4,'living_street':3,'service':4}
QV=json.loads(re.search(r'const QV=(.*);\s*$',open(REPO+'/quvasoy.js').read(),re.S).group(1))
def dec(a,i=0):
    o=[];x=z=0
    for k in range(i,len(a)-1,2): x+=a[k];z+=a[k+1];o.append((x/10,z/10))
    return o
D=lambda v:int(round(v*10))
def line(c):
    o=[];px=pz=0
    for x,z in c: a,b=D(x),D(z);o+=[a-px,b-pz];px,pz=a,b
    return o
# ---- mavjud markaz tarmog'i
N=[(a/10,b/10) for a,b in QV['N']]; n0=len(N); KE=[LineString(dec(e,5)) for e in QV['E']]; KT=STRtree(KE); names=list(QV['names'])
kroad=unary_union([Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0) for r in QV['road']])
raw=[];cpt={};rail=[]
for r in load('segment'):
    p=r['p'];g=XF(r['g'])
    if p['subtype']=='rail':
        g=g.intersection(BX).difference(R); rail+=[l for l in (g.geoms if hasattr(g,'geoms') else [g]) if l.length>8]; continue
    if p['class'] not in MAP or not g.intersects(BX): continue
    c=MAP[p['class']]; name=nm(p); name=RN.get(name,q(name)) if name else ''
    if any('а'<=ch<='я' for ch in name.lower()): name=''
    br=any('is_bridge' in (f.get('values') or []) for f in (p.get('road_flags') or []))
    ow=c<3 and any(x.get('access_type')=='denied' and (x.get('when') or {}).get('heading')=='backward' and not x.get('between') and not (x.get('when') or {}).get('mode') for x in (p.get('access_restrictions') or []))
    cs=sorted(p['connectors'],key=lambda k:k['at'])
    for a,b in zip(cs,cs[1:]):
        s=substring(g,a['at'],b['at'],normalized=True)
        if s.length<.5 or a['connector_id']==b['connector_id']: continue
        raw.append([a['connector_id'],b['connector_id'],c,name,br,list(s.coords),ow])
bi=lambda c:X0+15<c[0]<X1-15 and Z0+15<c[1]<Z1-15
inr=lambda c:K0[0]<c[0]<K0[1] and K0[2]<c[1]<K0[3]
def ichki(e): # markaz ichida bor yo'lmi
    l=LineString(e[5]); P=[l.interpolate((i+.5)/5,normalized=True) for i in range(5)]; return sum(KE[int(KT.nearest(p))].distance(p)<9 for p in P)>2
raw=[e for e in raw if bi(e[5][0]) and bi(e[5][-1]) and not(inr(e[5][0]) and inr(e[5][-1]) and ichki(e))]; say('bo‘lak',len(raw))
# markazga ulanish: mavjud tugun, bo'lmasa mavjud yo'lning o'rtasi (yo'l ikkiga bo'linadi)
POYGA=set(abs(int(v))-1 for m in re.findall(r"p: \[([-\d, ]+)\]",open(REPO+'/faoliyat.js').read()) for v in m.split(",") if v.strip())
fix={};split=C.defaultdict(list); end=C.defaultdict(list)
for e in raw:
    for n,c in((e[0],e[5][0]),(e[1],e[5][-1])): cpt[n]=c
for n,c in cpt.items():
    if not(K0[0]-3<c[0]<K0[1]+3 and K0[2]-3<c[1]<K0[3]+3): continue
    p=Point(c); d,i=min((math.dist(c,m),i) for i,m in enumerate(N[:n0]))
    if d<14: fix[n]=i; continue
    j=int(KT.nearest(p)); d=KE[j].distance(p)
    if d<9:
        s=KE[j].project(p)
        if j in POYGA: print('poyga yo‘li bo‘linmaydi',j); continue
        if s<12: fix[n]=QV['E'][j][0]
        elif s>KE[j].length-12: fix[n]=QV['E'][j][1]
        else: split[j].append((s,n))
ID={}
def nid(n):
    if n in fix: return fix[n]
    if n not in ID: ID[n]=len(N); N.append(cpt[n])
    return ID[n]
cut=[]; XE=[] # cut: eski yo'lning yangi (qisqa) ko'rinishi
for j,l in split.items():
    e=QV['E'][j]; l.sort(); g=KE[j]; ss=[0]+[s for s,_ in l]+[g.length]; ns=[e[0]]+[nid(n) for _,n in l]+[e[1]]
    for k in range(len(ss)-1):
        s=substring(g,ss[k],ss[k+1]); s=LineString([N[ns[k]] if k else s.coords[0]]+list(s.coords)[1:-1]+[N[ns[k+1]] if k<len(ss)-2 else s.coords[-1]])
        if k==0: cut.append([j,ns[1]]+line(s.coords))
        else: XE.append([ns[k],ns[k+1],e[2],names[e[3]],e[4]&1,list(s.coords),e[4]>1])
say('markazga ulandi',len(set(fix.values())),'bo‘lindi',len(split))
ED=[[nid(e[0]),nid(e[1])]+e[2:] for e in raw]; ED=[e for e in ED if e[0]!=e[1] or LineString(e[5]).length>60]
# bitta bog'langan tarmoq
par=list(range(len(N)))
def fd(a):
    while par[a]!=a: par[a]=par[par[a]];a=par[a]
    return a
for e in QV['E']+XE+ED: par[fd(e[0])]=fd(e[1])
rt=fd(0); z=[e for e in ED if fd(e[0])!=rt]; print('uzilgan',len(z),round(sum(LineString(e[5]).length for e in z)/1000,1),'km'); ED=[e for e in ED if fd(e[0])==rt]
for _ in range(2):
    dg=C.Counter(n for e in QV['E']+XE+ED for n in e[:2]); ED=[e for e in ED if not((dg[e[0]]==1 or dg[e[1]]==1) and LineString(e[5]).length<20)]
# 2 darajali tugunlar
al=dict(enumerate(ED)); ad=C.defaultdict(set)
for i,e in al.items(): ad[e[0]].add(i);ad[e[1]].add(i)
lock=set(range(n0))|{n for e in XE for n in e[:2]}; Lh=C.Counter()
for n in list(ad):
    if n in lock or len(ad[n])!=2: continue
    i,j=ad[n];a,b=al[i],al[j]
    if a[0]==a[1] or b[0]==b[1] or a[2]!=b[2] or a[3]!=b[3] or a[6]!=b[6]: continue
    if a[6]:
        if a[0]==n: i,j=j,i;a,b=b,a
        if a[1]!=n or b[0]!=n: continue
    pa=a[5] if a[1]==n else a[5][::-1];na=a[0] if a[1]==n else a[1];pb=b[5] if b[0]==n else b[5][::-1];nb=b[1] if b[0]==n else b[0]
    if na==nb or LineString(pa).length+LineString(pb).length>900: continue
    al[i]=[na,nb,a[2],a[3],a[4] or b[4],list(pa)+list(pb)[1:],a[6]]; del al[j]; ad[nb].discard(j);ad[nb].add(i); del ad[n]
ED=list(al.values())
# yaqin tugunlar
mp={}
def rs(n):
    while n in mp:n=mp[n]
    return n
for e in sorted(ED,key=lambda e:LineString(e[5]).length):
    if LineString(e[5]).length>=8: break
    a,b=rs(e[0]),rs(e[1])
    if a==b: continue
    if b in lock and a in lock: continue
    if b in lock:a,b=b,a
    mp[b]=a
    if a not in lock: N[a]=tuple((np.array(N[a])+np.array(N[b]))/2)
E2=[]
for e in ED:
    a,b=rs(e[0]),rs(e[1]); g=LineString(e[5])
    if a==b and g.length<60: continue
    c=list(g.simplify(.5).coords); c[0]=N[a];c[-1]=N[b]
    if len(c)==2 and math.dist(*c)<2: continue
    E2.append([a,b]+e[2:5]+[c]+e[6:])
ED=XE+E2
us={n for e in ED for n in e[:2]}|set(range(n0)); mm={};N2=[]
for i,n in enumerate(N):
    if i in us: mm[i]=len(N2);N2.append(n)
N=N2; assert all(mm[i]==i for i in range(n0))
for e in ED: e[0]=mm[e[0]];e[1]=mm[e[1]]
for c in cut: c[1]=mm[c[1]]
EL=[LineString(e[5]) for e in ED]; EW=[7.6 if e[6] else W[e[2]] for e in ED]; ET=STRtree(EL)
say('tugun',len(N)-n0,'yo‘l',len(ED),'km',round(sum(l.length for l in EL)/1000,1),C.Counter(e[2] for e in ED))
allL=EL+KE; allW=EW+[7.6 if e[4]>1 else W[e[2]] for e in QV['E']]; allC=[e[2] for e in ED]+[e[2] for e in QV['E']]; AT=STRtree(allL)
# ---- suv, temir yo'l, yer turlari
river=[];pond=[]
for r in load('water'):
    g=XF(r['g']).intersection(BX)
    if g.is_empty: continue
    if g.geom_type in('LineString','MultiLineString'):
        w=16 if 'Исфайрам' in (nm(r['p']) or '') else 6 if r['p'].get('subtype')=='river' else 3; g=g.difference(box(-2450,-2000,2950,2200)) if w else g
        river+=[(l,w) for l in (g.geoms if hasattr(g,'geoms') else [g]) if l.length>5]
    elif not R.contains(g.centroid): pond+=[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>30]
rivp=unary_union([l.buffer(w/2+1,quad_segs=2,cap_style=2) for l,w in river]+pond); railp=unary_union([l.buffer(3) for l in rail])
LU=C.defaultdict(list);PL=[]
for r in load('land_use'):
    g=XF(r['g']);p=r['p'];k=p.get('class')
    if not g.intersects(BX) or g.geom_type not in('Polygon','MultiPolygon') or (R.contains(g.centroid)): continue
    g=g.buffer(0);LU[k].append(g)
    if nm(p) and k in('school','kindergarten','college','hospital','industrial','farmyard'): PL.append([nm(p),g.centroid.x,g.centroid.y,k])
U=lambda *k:unary_union([g for a in k for g in LU[a]]) if any(LU[a] for a in k) else Polygon()
ind,sch,cem,pit,park=U('industrial'),U('school','college','kindergarten','hospital'),U('cemetery'),U('pitch'),U('park'); say({k:len(v) for k,v in LU.items()})
# ---- binolar
def snap(v):
    r=[]
    for x in sorted(v):
        if not r or x-r[-1][-1]>1.3: r.append([x])
        else: r[-1].append(x)
    return [sum(g)/len(g) for g in r]
def obb(g):
    c=list(g.minimum_rotated_rectangle.exterior.coords); a=max((0,1),key=lambda i:math.dist(c[i],c[i+1])); u,v,o=c[a],c[a+1],c[(a+2)%4]; L,H=math.dist(u,v),math.dist(v,o)
    return sum(p[0] for p in c[:4])/4,sum(p[1] for p in c[:4])/4,L/2,H/2,math.atan2(v[1]-u[1],v[0]-u[0])
def rects(g): # kontur -> to'g'ri to'rtburchaklar
    cx,cz,hl,hw,a=obb(g); s=g.area/(4*hl*hw)
    if s>.84: k=math.sqrt(s); return [(cx,cz,hl*k,hw*k,a)]
    ca,sa=math.cos(a),math.sin(a); Q=[((x-cx)*ca+(z-cz)*sa,-(x-cx)*sa+(z-cz)*ca) for x,z in list(g.simplify(.7).exterior.coords)[:-1]]; X,Z=snap([p[0] for p in Q]),snap([p[1] for p in Q]); P=prepared.prep(Polygon(Q).buffer(0)); nx,nz=len(X)-1,len(Z)-1
    if nx<1 or nz<1 or nx*nz>90: return [(cx,cz,hl*math.sqrt(s),hw*math.sqrt(s),a)]
    G=[[P.contains(Point((X[i]+X[i+1])/2,(Z[j]+Z[j+1])/2)) for j in range(nz)] for i in range(nx)]; need={(i,j) for i in range(nx) for j in range(nz) if G[i][j]}; o=[]
    while need and len(o)<6:
        b=None
        for i in range(nx):
            for k in range(i,nx):
                for j in range(nz):
                    for m in range(j,nz):
                        if not all(G[x][m] for x in range(i,k+1)): break
                        v=sum((X[x+1]-X[x])*(Z[y+1]-Z[y]) for x in range(i,k+1) for y in range(j,m+1) if (x,y) in need)+.12*(X[k+1]-X[i])*(Z[m+1]-Z[j])
                        if any((x,y) in need for x in range(i,k+1) for y in range(j,m+1)) and (b is None or v>b[0]): b=(v,i,k,j,m)
        if not b: break
        _,i,k,j,m=b; need-={(x,y) for x in range(i,k+1) for y in range(j,m+1)}; w,h=(X[k+1]-X[i])/2,(Z[m+1]-Z[j])/2; mx,mz=(X[i]+X[k+1])/2,(Z[j]+Z[m+1])/2
        if min(w,h)<1.2 or w*h*4<14: continue
        px,pz=cx+mx*ca-mz*sa,cz+mx*sa+mz*ca; o.append((px,pz,w,h,a) if w>=h else (px,pz,h,w,a+math.pi/2))
    return o or [(cx,cz,hl*math.sqrt(s),hw*math.sqrt(s),a)]
def ndist(g,cl=9):
    j=[k for k in AT.query(g.buffer(60)) if allC[k]<=cl]
    return min(((allL[k].distance(g)-allW[k]/2,k) for k in j),default=(999,-1))
pi_,ps_=prepared.prep(ind),prepared.prep(sch); UY=[];BIG=[];foot=[];tr=C.Counter(); SHOP=[]
def road_near(g): return unary_union([allL[k].buffer(allW[k]/2+.9,quad_segs=3) for k in AT.query(g.buffer(9))])
def front(cx,cz): # eng yaqin yo'l tomoni
    k=int(AT.nearest(Point(cx,cz))); p=allL[k].interpolate(allL[k].project(Point(cx,cz))); return p.x-cx,p.y-cz
def turn(r): # +hw tomoni (old) yo'lga qarasin
    cx,cz,l,w,a=r; f=front(cx,cz); n=(-math.sin(a),math.cos(a)); return (cx,cz,l,w,a if f[0]*n[0]+f[1]*n[1]>=0 else a+math.pi)
def addb(g,k,fl):
    foot.append(g)
    for r in rects(g): UY.append((*turn(r),k,fl))
for r in load('building'):
    g=XF(r['g'])
    if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda a:a.area)
    c=g.centroid
    if not BX.contains(c) or R.contains(c) or g.area<14: continue
    g=Polygon(g.exterior).buffer(0)
    if g.geom_type!='Polygon' or g.is_empty: continue
    A0=g.area; rd=road_near(g)
    if g.intersects(rd):
        g=g.difference(rd)
        if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda a:a.area)
        if g.is_empty or g.area<.55*A0 or g.area<14: tr['yo‘lda']+=1; continue
        g=Polygon(g.exterior)
    if g.intersects(rivp) and g.intersection(rivp).area>.2*g.area or g.intersects(railp): tr['suv/rels']+=1; continue
    A=g.area; fl=r['p'].get('num_floors') or 0; d,k=ndist(g,2)
    if ps_.contains(c) and A>240: BIG.append((g,5)); foot.append(g); tr['maktab']+=1; continue
    m=g.minimum_rotated_rectangle; mc=list(m.exterior.coords); wd=min(math.dist(mc[0],mc[1]),math.dist(mc[1],mc[2])); zich=A/m.area>.8
    if pi_.contains(c) and A>60 or A>900 and zich: t=3
    elif A>380 and zich and wd>9: t=4
    elif A<34: t=1
    else: t=2 if fl==2 or A>120 and random.random()<.07 else 0
    if t in(0,2) and d<7 and 45<A<380: SHOP.append((g,k,len(UY),A)) # do'kon nomzodi
    tr[t]+=1; n=len(UY); addb(g,t,fl)
    if SHOP and SHOP[-1][2]==n: SHOP[-1]=(*SHOP[-1],len(UY),len(foot)-1)
say('bino',len(foot),'bo‘lak',len(UY),dict(tr),'do‘kon nomzodi',len(SHOP))
# ochiq bazada yo'q uylar: ko'cha bo'yida, Sentinel-2 suratida yorug' tom dog'i bor joyga uy qo'yiladi (o'rni taxminiy)
from scipy import ndimage as nd0
S1=np.load(CHM+'/s10.npy').astype('f4'); lum=S1.mean(0); med=nd0.median_filter(lum[::2,::2],15); med=np.kron(med,np.ones((2,2)))[:lum.shape[0],:lum.shape[1]]; gre=S1[1]-S1[0]
f0=STRtree(foot); dens=np.zeros((lum.shape[0],lum.shape[1]),'f4')
for g in foot: c=g.centroid; dens[int((c.y+8600)//10),int((c.x+13200)//10)]+=1
dens=nd0.uniform_filter(dens,17)*289; grid=C.defaultdict(list); nh0=len(foot); bad0=unary_union([rivp.buffer(4),railp.buffer(4),ind,sch,cem,pit,park,R]); shapely.prepare(bad0)
for k,l in enumerate(EL):
    if ED[k][2]<2 or l.length<30: continue
    for sd in(1,-1):
        s=random.uniform(6,12)
        while s<l.length-5:
            a,b,m=l.interpolate(max(0,s-2)),l.interpolate(min(l.length,s+2)),l.interpolate(s); dx,dz=b.x-a.x,b.y-a.y;n=math.hypot(dx,dz) or 1;dx/=n;dz/=n; hl,hw=random.uniform(5.2,8.2),random.uniform(3.2,4.4); o=EW[k]/2+2.6+hw+random.uniform(0,2.5); x,z=m.x-dz*o*sd,m.y+dx*o*sd; ix,iz=int((x+13200)//10),int((z+8600)//10); s+=hl*2+random.uniform(2.5,7)
            if not(0<ix<1859 and 0<iz<1199) or not BX.contains(Point(x,z)): continue
            u,v,w_=lum[iz-1:iz+2,ix-1:ix+2].max(),med[iz,ix],gre[iz,ix]
            q_=dens[iz,ix]
            if u<116 or w_>9 or q_<6 or u-v<(16 if q_<11 else 8): continue
            g=Polygon([(x+dx*hl*i-dz*hw*j,z+dz*hl*i+dx*hw*j) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))])
            if any(foot[j].distance(g)<2.2 for j in f0.query(g.buffer(2.5))) or any(h.distance(g)<2 for i in(-1,0,1) for j in(-1,0,1) for h in grid[int(x//25)+i,int(z//25)+j]) or bad0.intersects(g) or any(allL[j].distance(g)<allW[j]/2+1.8 for j in AT.query(g.buffer(12))): continue
            grid[int(x//25),int(z//25)].append(g); foot.append(g); a_=math.atan2(dz,dx); UY.append((*turn((x,z,hl,hw,a_)),0,0))
            if random.random()<.5: # hovli ichkarisidagi ikkinchi uy
                hl2,hw2=random.uniform(3.5,6),random.uniform(2.2,2.9); o2=o+hw+hl2+random.uniform(1,5); x2,z2=m.x-dz*o2*sd+dx*(hl-hw2),m.y+dx*o2*sd+dz*(hl-hw2); g=Polygon([(x2+dx*hw2*i-dz*hl2*j,z2+dz*hw2*i+dx*hl2*j) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))])
                if any(foot[j].distance(g)<1.5 for j in f0.query(g.buffer(2))) or any(h.distance(g)<.3 for i in(-1,0,1) for j in(-1,0,1) for h in grid[int(x2//25)+i,int(z2//25)+j]) or bad0.intersects(g) or any(allL[j].distance(g)<allW[j]/2+1.8 for j in AT.query(g.buffer(12))): continue
                grid[int(x2//25),int(z2//25)].append(g); foot.append(g); UY.append((*turn((x2,z2,hl2,hw2,a_+math.pi/2)),random.choice((0,1)),0))
say('surat bo‘yicha qo‘shilgan uy',len(foot)-nh0)
FT=STRtree(foot)
# markaz ko'chalaridagidek: qishloq o'rtasida, katta yo'l bo'yida, har 160 m da bittadan do'kon
random.shuffle(SHOP); sel=[];drop=set()
for g,k,a,A,b,fi in SHOP:
    c=g.centroid
    if any(math.dist(c.coords[0],s)<160 for s in sel) or len(FT.query(c.buffer(150)))<26: continue
    sel.append(c.coords[0]); BIG.append((g,2)); drop|=set(range(a,b))
    if len(sel)>=110: break
UY=[u for i,u in enumerate(UY) if i not in drop]; say('do‘kon',len(sel),'maktab binosi',sum(k==5 for _,k in BIG))
# bino.py uchun kontur (o'yindagi kabi soat yo'nalishida)
def out(p):
    a=sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))); return p[::-1] if a>0 else p
bl=[]
for g,t in BIG:
    cx,cz,hl,hw,a=obb(g); s=g.area/(4*hl*hw); o=dict(t=t,fl=0,a=round(g.area,1),cx=round(g.centroid.x,2),cz=round(g.centroid.y,2),d=None,c=None,r=0)
    if s>.84:
        k=math.sqrt(s);hl*=k;hw*=k;ca,sa=math.cos(a),math.sin(a);p=[(cx+ca*hl*i-sa*hw*j,cz+sa*hl*i+ca*hw*j) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))];o.update(cx=round(cx,2),cz=round(cz,2),hl=round(hl,2),hw=round(hw,2),u=[ca,sa])
    else: p=list(g.simplify(.6).exterior.coords)[:-1]
    p=out([list(v) for v in p]); f=front(o['cx'],o['cz']); L=math.hypot(*f) or 1; best=-9;fi=0
    for i in range(len(p)):
        x,z=p[(i+1)%len(p)][0]-p[i][0],p[(i+1)%len(p)][1]-p[i][1];l=math.hypot(x,z) or 1; v=((-z*f[0]+x*f[1])/L/l)*min(l,20)
        if v>best: best=v;fi=i
    o.update(p=[[round(v,2) for v in e] for e in p],fi=fi)
    if t==5:
        s=min((l for l in PL if l[3] in('school','college','kindergarten')),key=lambda l:math.dist(l[1:3],(o['cx'],o['cz'])),default=None)
        if s and math.dist(s[1:3],(o['cx'],o['cz']))<220: o['nm']=s[0]
    bl.append(o)
json.dump(bl,open(CHM+'/bld2.json','w'))
# markazdagi hovli uylari ham shu modellar bilan: [x,z,yarim bo'y,yarim en,burchak,tur,QV raqami]
kr=prepared.prep(kroad.buffer(.5)); KU=[]
nk=[k for k in range(len(EL)) if EL[k].intersects(R)]; nr=unary_union([EL[k].buffer(EW[k]/2+.8,quad_segs=3) for k in nk]) if nk else Polygon(); shapely.prepare(nr); yoq=[]
for i,d in enumerate(QV['B']):
    if d[0]<20: x,z,l,w,a=d[2]/10,d[3]/10,d[4]/20,d[5]/20,d[6]/1000; ca,sa=math.cos(a),math.sin(a); g=Polygon([(x+ca*l*i_-sa*w*j,z+sa*l*i_+ca*w*j) for i_,j in((1,1),(1,-1),(-1,-1),(-1,1))])
    else: g=Polygon(dec(d,2)).buffer(0)
    if g.intersects(nr) and g.intersection(nr).area>(.02 if i>=QV['B0'] else .3)*g.area: yoq.append(i)
yq=set(yoq); yF=[i for i,l in enumerate(QV['F']) if LineString(dec(l)).intersects(nr)]; yF3=[i for i,l in enumerate(QV['F3']) if LineString(dec(l)).intersects(nr)]
tp=np.array(QV['tree']).reshape(-1,4); yT=np.nonzero(shapely.dwithin(nr,shapely.points(tp[:,0]/10,tp[:,1]/10),.6))[0].tolist(); print('markazdagi yangi yo‘l',len(nk),round(sum(EL[k].length for k in nk)),'m; olib tashlandi: bino',len(yoq),'turlar',C.Counter(QV['B'][i][0]%20 for i in yoq),'haqiqiy',sum(i<QV['B0'] for i in yoq),'devor',len(yF),len(yF3),'daraxt',len(yT))
for i,d in enumerate(QV['B']):
    t=d[0]%20
    if t>1 or i in yq: continue
    if d[0]<20: rr=[(d[2]/10,d[3]/10,d[4]/20,d[5]/20,d[6]/1000)]
    else: rr=rects(Polygon(dec(d,2)).buffer(0) if Polygon(dec(d,2)).buffer(0).geom_type=='Polygon' else Polygon(dec(d,2)).convex_hull)
    for x,z,l,w,a in rr:
        if l<w: l,w,a=w,l,a+math.pi/2
        for _ in range(8):
            ca,sa=math.cos(a),math.sin(a); g=Polygon([(x+ca*l*i-sa*w*j,z+sa*l*i+ca*w*j) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))])
            if not kr.intersects(g) and not nr.intersects(g): break
            l*=.88;w*=.88
        x,z,l,w,a=turn((x,z,l,w,a)); ar=4*l*w; KU.append((x,z,l,w,a,1 if t==1 or ar<20 else 2 if d[1]==2 or (ar>110 and random.random()<.13) else 0,i))
say('markaz uylari',len(KU))
# ---- qurilgan hudud, devorlar
hz=unary_union([g.buffer(17,quad_segs=1) for g in foot]).buffer(-5,quad_segs=1); say('hudud km2',round(hz.area/1e6,2)); hp=list(hz.geoms); HT=STRtree(hp)
no=unary_union([ind,sch,cem,pit,park,rivp.buffer(3),railp.buffer(3)]+[Polygon(b['p']).buffer(3.5) for b in bl if b['t']==2]); shapely.prepare(no)
def bands(o): return [allL[k].buffer(allW[k]/2+o(allC[k]),quad_segs=2,join_style=2,mitre_limit=2) for k in range(len(EL))]
bd=bands(lambda c:2.2 if c>2 else 3.6); FR=[]; BT=STRtree(allL)
for k in range(len(EL)):
    e=EL[k]; near=[j for j in BT.query(e.buffer(24)) if j!=k]; b=bd[k].exterior
    b=b.intersection(unary_union([hp[j] for j in HT.query(bd[k])])) if len(HT.query(bd[k])) else None
    if b is None or b.is_empty: continue
    b=b.difference(unary_union([allL[j].buffer(allW[j]/2+(2.1 if allC[j]>2 else 3.5),quad_segs=2,join_style=2,mitre_limit=2) for j in near])) if near else b
    b=b.difference(no).difference(R.buffer(1)); fb=FT.query(b.buffer(.3)); b=b.difference(unary_union([foot[j].buffer(.3) for j in fb])) if len(fb) else b
    if b.is_empty: continue
    if b.geom_type!='LineString': b=linemerge([l for l in b.geoms if l.geom_type=='LineString']) if hasattr(b,'geoms') else b
    FR+=[l.simplify(.5) for l in (b.geoms if hasattr(b,'geoms') else [b]) if l.geom_type=='LineString' and l.length>3.5]
say('ko‘cha devori km',round(sum(l.length for l in FR)/1000),len(FR))
DV=[]
for l in FR: # qo'shni hovlilar orasidagi devor
    s=random.uniform(12,24)
    while s<l.length-6:
        a=l.interpolate(s);b=l.interpolate(min(l.length,s+1));dx,dz=b.x-a.x,b.y-a.y;n=math.hypot(dx,dz) or 1;v=(-dz/n,dx/n); k=int(BT.nearest(a)); q0=allL[k].distance(Point(a.x+v[0]*2,a.y+v[1]*2)); 
        if q0<allL[k].distance(a): v=(-v[0],-v[1])
        far=random.uniform(16,34)
        while far>5:
            g=LineString([(a.x+v[0]*.1,a.y+v[1]*.1),(a.x+v[0]*far,a.y+v[1]*far)])
            if not any(foot[j].distance(g)<.2 for j in FT.query(g.buffer(1))) and not any(allL[j].distance(g)<allW[j]/2+1.4 for j in BT.query(g.buffer(9))) and not g.crosses(no): DV.append(g);break
            far-=4
        s+=random.uniform(16,30)
say('ichki devor',len(DV))
F2=[]
for grp,kk in((ind,1),(sch,2)):
    for g in (grp.geoms if hasattr(grp,'geoms') else [grp]):
        if g.is_empty: continue
        b=g.exterior; rq=[allL[k].buffer(allW[k]/2+1.4) for k in BT.query(b.buffer(9))]; fb=FT.query(b.buffer(1)); b=b.difference(unary_union(rq+[foot[j].buffer(.5) for j in fb]+[rivp,railp])); b=linemerge(b) if b.geom_type=='MultiLineString' else b
        F2+=[(l.simplify(.5),kk) for l in (b.geoms if hasattr(b,'geoms') else [b]) if l.geom_type=='LineString' and l.length>6]
# ---- yo'l sirti: 300 m kataklar
CH=300;road=C.defaultdict(list);walk=C.defaultdict(list); hzp=prepared.prep(hz.buffer(25)); KB=[]
for k,e in enumerate(ED):
    n=max(2,int(EL[k].length/25)); KB.append(e[2]<3 and sum(hzp.contains(EL[k].interpolate((i+.5)/n,normalized=True)) for i in range(n))/n>.55)
cells=C.defaultdict(set)
for k,l in enumerate(EL):
    for s in np.arange(0,l.length+20,20):
        p=l.interpolate(min(s,l.length))
        for a in(-14,14):
            for b in(-14,14): cells[int((p.x+a)//CH),int((p.y+b)//CH)].add(k)
P1=lambda g:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>.5]
for (i,j) in cells:
    bx=box(i*CH,j*CH,(i+1)*CH,(j+1)*CH); bb=bx.buffer(26,join_style=2); ks=[int(k) for k in AT.query(bb)]
    rd=unary_union([allL[k].buffer(allW[k]/2,quad_segs=3) for k in ks]).buffer(3.2,quad_segs=3).buffer(-3.2,quad_segs=3); c=rd.intersection(bx).difference(kroad).simplify(.12); road[i,j]=P1(c)
    wk=[k for k in ks if k<len(EL) and KB[k]]
    if wk:
        w=unary_union([allL[k].buffer(allW[k]/2+3,quad_segs=3,cap_style=2) for k in wk]).difference(rd.buffer(.02)); fb=FT.query(w); w=w.difference(unary_union([foot[q_].buffer(.3) for q_ in fb]+[rivp,railp,R])).intersection(bx).buffer(-.35).buffer(.35).simplify(.12); walk[i,j]=[p for p in P1(w) if p.area>5]
say('yo‘l katagi',len(cells),'yo‘lka',sum(map(len,walk.values())))
# ---- daraxtlar
from scipy import ndimage as nd
H=np.load(CHM+'/hd_chm.npy'); t=np.load(CHM+'/hd_t.npy'); r_=t[0]; tree=[]; KM=20037508.342789244
def back(c,r): X=t[2]+(c+.5)*r_;Y=t[5]-(r+.5)*r_;lo=X*180/KM;la=np.degrees(2*np.arctan(np.exp(Y*math.pi/KM))-math.pi/2);return (lo-LON)*MX,-(la-LAT)*MY
G5=5;gw,gh=int((X1-X0)/G5),int((Z1-Z0)/G5)
from PIL import Image,ImageDraw
def mask(gs,lines=()):
    im=Image.new('L',(gw,gh));d=ImageDraw.Draw(im)
    for g in gs:
        for p in P1(g): d.polygon([((x-X0)/G5,(z-Z0)/G5) for x,z in p.exterior.coords],255)
    for l in lines: d.line([((x-X0)/G5,(z-Z0)/G5) for x,z in l.coords],255,2)
    return np.asarray(im)>0
dR=nd.distance_transform_edt(~mask([],allL))*G5; hm=nd.uniform_filter(mask([hz]).astype('f4'),5)>.3; cnt=0; S=2600
bs=[g.buffer(.9) for g in foot]; BB=STRtree(bs); bad=unary_union([rivp,railp,pit]); shapely.prepare(bad); XY=[]
for q0 in range(0,H.shape[0],S):
    a=max(0,q0-12);h=H[a:q0+S+12].astype('f4')/8; h=nd.gaussian_filter(h,.9); m=nd.maximum_filter(h,7); pk=(h==m)&(h>=2.6); rr,cc=np.nonzero(pk); k=(rr+a>=q0)&(rr+a<q0+S); rr,cc=rr[k],cc[k]; hh=h[rr,cc]; rr=rr+a; x,z_=back(cc,rr); XY.append(np.stack([x,z_,hh],1))
P=np.concatenate(XY); say('cho‘qqi',len(P)); P=P[(P[:,0]>X0)&(P[:,0]<X1)&(P[:,1]>Z0)&(P[:,1]<Z1)]; P=P[~((P[:,0]>K0[0])&(P[:,0]<K0[1])&(P[:,1]>K0[2])&(P[:,1]<K0[3]))]
ix=((P[:,0]-X0)/G5).astype(int).clip(0,gw-1);iz=((P[:,1]-Z0)/G5).astype(int).clip(0,gh-1); d=dR[iz,ix]; v=hm[iz,ix]; rnd=np.random.default_rng(5).random(len(P)); hh=P[:,2]
kp=rnd<np.where(d<40,1,np.where(d<90,np.where(v,.75,.6),np.where(d<200,np.where(v,.4,.28),.12)))*np.where(hh<4,.55,1); P=P[kp]; say('tanlandi',len(P))
pts=shapely.points(P[:,0],P[:,1]); ok=np.ones(len(P),bool); ok[shapely.intersects(bad,pts)]=False; ii=BB.query(pts,predicate='within')[0]; ok[np.unique(ii)]=False
a,b=AT.query_nearest(pts,all_matches=False); dd=shapely.distance(pts[a],np.array(allL,dtype=object)[b]); w=np.array(allW)[b]; near=np.zeros(len(P),bool); near[a]=dd<w/2+1.3; ok&=~near # yo'l ustidagi tojlar
P=P[ok]; occ=set(); o=np.argsort(-P[:,2]); TR=[]
for x,z_,h in P[o]:
    c=(int(x//4),int(z_//4))
    if c in occ: continue
    occ.add(c); ty=2 if h<5.2 else (1 if h>10.5 and random.random()<.6 else 0); sc=h/3.75 if ty==2 else h/11.4 if ty==1 else h/8.3; TR.append((x,z_,ty+4*(random.choice((0,1,1,2)) if ty!=1 else 0),min(2.4,max(.6,sc))))
say('daraxt',len(TR))
# ---- simyog'och
POL=[]
for k,l in enumerate(EL):
    w=EW[k]/2+1; run=[]
    n=int((l.length-16)//32)
    for i in range(n+1):
        s=8+i*32
        if s>l.length-4: break
        a,b=l.interpolate(max(0,s-1)),l.interpolate(min(l.length,s+1));m=l.interpolate(s);dx,dz=b.x-a.x,b.y-a.y;q_=math.hypot(dx,dz) or 1;dx/=q_;dz/=q_;px,pz=m.x-dz*w,m.y+dx*w;p=Point(px,pz)
        bd_=any(allL[j].distance(p)<allW[j]/2+.6 for j in BT.query(p.buffer(9))) or any(foot[j].distance(p)<.5 for j in FT.query(p.buffer(1))) or not hzp.contains(p)
        if not bd_: run.append((px,pz,math.atan2(dx,dz)))
        else:
            if len(run)>1: POL.append(run)
            run=[]
    if len(run)>1: POL.append(run)
CAR=[]
for k,l in enumerate(EL):
    if ED[k][2]!=3 or l.length<60 or random.random()>.45: continue
    s=random.uniform(20,l.length-20);a,b=l.interpolate(s-1),l.interpolate(s+1);m=l.interpolate(s);dx,dz=(b.x-a.x)/2,(b.y-a.y)/2;w=EW[k]/2+1.1;sd=random.choice((1,-1));p=Point(m.x-dz*w*sd,m.y+dx*w*sd)
    if hzp.contains(p) and not any(foot[j].distance(p)<2.9 for j in FT.query(p.buffer(3))) and not any(allL[j].distance(p)<allW[j]/2+.8 for j in BT.query(p.buffer(9)) if j!=k): CAR.append((p.x,p.y,math.atan2(dx,dz)+(math.pi if sd>0 else 0)))
say('simyog‘och',sum(map(len,POL)),'mashina',len(CAR))
# ---- joy nomlari
ni=lambda s:(names.index(s) if s in names else (names.append(s) or len(names)-1)); POI=[]
seen=set(p[0] for p in QV['poi'])
def poi(n,x,z,k):
    if n in seen: return
    seen.add(n); POI.append([n,D(x),D(z),k])
for n,x,z,k in PL:
    m=re.search(r'(\d+)\s*-\s*maktab',n)
    if '90-son' in n: continue
    poi((m.group(1)+'-maktab'+(' filiali' if 'filial' in n else ' (IDUM)' if 'IDUM' in n else '')) if m else q(n).replace('Quvasoy shahar ',''),x,z,k)
VIL=[]
for r in load('division'):
    n=nm(r['p']); g=XF(r['g']); 
    if n and BX.contains(g): VIL.append((n,g.x,g.y,r['p'].get('class') or r['p'].get('subtype')))
print(VIL)
hd=dict(yB=yoq,yF=yF,yF3=yF3,yT=yT,b=[X0,X1,Z0,Z1],names=names,N=[[D(a),D(b)] for a,b in N[n0:]],cut=cut,E=[[e[0],e[1],e[2],ni(e[3]),int(e[4])+2*int(e[6])+4*int(KB[k])]+line(EL[k].coords) for k,e in enumerate(ED)],poi=POI,vil=[],
 ind=[line(p.simplify(1).exterior.coords)[:-2] for p in P1(ind)],sch=[line(p.simplify(1).exterior.coords)[:-2] for p in P1(sch)],cem=[line(p.simplify(1).exterior.coords)[:-2] for p in P1(cem)],pit=[line(p.simplify(.5).exterior.coords)[:-2] for p in P1(pit)],
 rail=[line(l.simplify(.4).coords) for l in rail],river=[[w]+line(l.simplify(.8).coords) for l,w in river],pond=[line(p.simplify(.6).exterior.coords)[:-2] for p in pond])
hd['VIL']=[[n,D(x),D(z),k] for n,x,z,k in VIL]
json.dump(hd,open(CHM+'/hd0.json','w'),ensure_ascii=False,separators=(',',':'))
import pickle; pickle.dump(dict(UY=UY,KU=KU,FR=[list(l.coords) for l in FR],DV=[list(l.coords) for l in DV],F2=[(k,list(l.coords)) for l,k in F2],TR=TR,POL=POL,CAR=CAR,road={k:[[list(p.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in p.interiors if Polygon(h).area>.5] for p in v] for k,v in road.items() if v},walk={k:[[list(p.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in p.interiors if Polygon(h).area>.5] for p in v] for k,v in walk.items() if v},foot=[list(g.exterior.coords) for g in foot],hz=hz),open(CHM+'/hd1.pkl','wb')); say('tayyor',len(json.dumps(hd))//1024,'KB')
