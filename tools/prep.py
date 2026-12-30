import json,math,random,collections as C,time
import numpy as np
from shapely.geometry import shape,LineString,Point,Polygon,MultiPolygon,box,MultiLineString
from shapely.ops import unary_union,transform,substring,polygonize,linemerge
from shapely.strtree import STRtree
from shapely import affinity,prepared
import shapely
random.seed(7); T0=time.time()
LON,LAT=71.9880,40.2935; MX=111320*math.cos(math.radians(LAT)); MY=111050
XF=lambda g:transform(lambda x,y,z=None:((np.asarray(x)-LON)*MX,-(np.asarray(y)-LAT)*MY),shape(g))
RX0,RX1,RZ0,RZ1=-2100,2600,-1700,1900; R=box(RX0,RZ0,RX1,RZ1)
load=lambda t:[json.loads(l) for l in open(t+'.gj')]
nm=lambda p:(p.get('names') or {}).get('primary')
def q(s):
    for a in "'’`ʻ": s=s.replace('o'+a,'o‘').replace('g'+a,'g‘').replace('O'+a,'O‘').replace('G'+a,'G‘').replace(a,'’')
    return s
RN={'улица Аль-Фаргоний':'Al-Farg‘oniy ko‘chasi','Quvasoy':'Farg‘ona yo‘li'}
CLS=['primary','secondary','tertiary','residential','service']; W=[14,10.5,9,6.6,5.2]
MAP={'primary':0,'trunk':0,'secondary':1,'tertiary':2,'residential':3,'unclassified':3,'unknown':4,'living_street':3,'service':4}
# ---- yo'l tarmog'i
seg=load('segment'); raw=[]; cpt={}
rail=[]
for r in seg:
    p=r['p']; g=XF(r['g'])
    if p['subtype']=='rail':
        g2=g.intersection(R)
        rail+= [l for l in (g2.geoms if hasattr(g2,'geoms') else [g2]) if l.length>8]; continue
    if p['class'] not in MAP: continue
    c=MAP[p['class']]
    name=nm(p); name=RN.get(name,q(name)) if name else ''
    br=any('is_bridge' in (f.get('values') or []) for f in (p.get('road_flags') or []))
    ow=c<3 and any(x.get('access_type')=='denied' and (x.get('when') or {}).get('heading')=='backward' and not x.get('between') and not (x.get('when') or {}).get('mode') for x in (p.get('access_restrictions') or []))
    cs=sorted(p['connectors'],key=lambda k:k['at']); L=g.length
    for a,b in zip(cs,cs[1:]):
        s=substring(g,a['at'],b['at'],normalized=True)
        if s.length<.5: continue
        cpt[a['connector_id']]=s.coords[0]; cpt[b['connector_id']]=s.coords[-1]
        raw.append([a['connector_id'],b['connector_id'],c,name,br,list(s.coords),ow])
inr=lambda c:RX0<c[0]<RX1 and RZ0<c[1]<RZ1
raw=[e for e in raw if inr(e[5][0]) and inr(e[5][-1]) and e[0]!=e[1]]
def comp(ed):
    ad=C.defaultdict(list)
    for i,e in enumerate(ed): ad[e[0]].append(e[1]); ad[e[1]].append(e[0])
    seen={};best=[]
    for s in ad:
        if s in seen: continue
        st=[s];seen[s]=1;l=[]
        while st:
            n=st.pop();l.append(n)
            for m in ad[n]:
                if m not in seen: seen[m]=1;st.append(m)
        if len(l)>len(best): best=l
    return set(best)
k=comp(raw); raw=[e for e in raw if e[0] in k]
# juda qisqa berk shoxlar
for _ in range(2):
    dg=C.Counter(n for e in raw for n in e[:2]); raw=[e for e in raw if not((dg[e[0]]==1 or dg[e[1]]==1) and LineString(e[5]).length<22)]
# 2 darajali tugunlarni birlashtirish
ch=True
while ch:
    ch=False; ad=C.defaultdict(list)
    for e in raw: ad[e[0]].append(e); ad[e[1]].append(e)
    for n,l in ad.items():
        if len(l)==2 and l[0] is not l[1]:
            a,b=l
            if a[2]!=b[2] or a[3]!=b[3] or a[6]!=b[6]: continue
            if a[6]:
                if a[0]==n: a,b=b,a
                if a[1]!=n or b[0]!=n: continue
            pa=a[5] if a[1]==n else a[5][::-1]; na=a[0] if a[1]==n else a[1]
            pb=b[5] if b[0]==n else b[5][::-1]; nb=b[1] if b[0]==n else b[0]
            if na==nb: continue
            raw=[e for e in raw if e is not a and e is not b]; raw.append([na,nb,a[2],a[3],a[4] or b[4],pa+pb[1:],a[6]]); ch=True; break
# yaqin tugunlarni (<=7 m) qo'shib yuborish
ch=True
while ch:
    ch=False
    for e in raw:
        if LineString(e[5]).length<7:
            a,b=e[:2]; ca=np.array(e[5][0]); cb=np.array(e[5][-1]); m=tuple((ca+cb)/2); raw.remove(e)
            for f in raw:
                for i,j in ((0,0),(1,-1)):
                    if f[i] in(a,b): f[i]=a; f[5][j]=m
            raw=[f for f in raw if f[0]!=f[1]]; ch=True; break
ids={}; 
for e in raw:
    for n,c in((e[0],e[5][0]),(e[1],e[5][-1])): ids.setdefault(n,(len(ids),c))
E=[]
for e in raw:
    l=LineString(e[5]).simplify(.35); E.append(dict(a=ids[e[0]][0],b=ids[e[1]][0],c=e[2],n=e[3],br=e[4],l=l,ow=e[6],w=7.6 if e[6] else W[e[2]]))
NOD=[c for _,c in sorted(ids.values())]
print('tugun',len(NOD),'yo‘l',len(E),'km',round(sum(e['l'].length for e in E)/1000,1),C.Counter(e['c'] for e in E),round(time.time()-T0))
road=unary_union([e['l'].buffer(e['w']/2,quad_segs=3) for e in E]); road=road.buffer(3.2,quad_segs=3).buffer(-3.2,quad_segs=3).simplify(.12)
major=unary_union([e['l'].buffer(e['w']/2+3,quad_segs=3,cap_style=2) for e in E if e['c']<3])
proad=prepared.prep(road)
# ---- suv
river=[];ponds=[]
for r in load('water'):
    g=XF(r['g']).intersection(R.buffer(300))
    if g.is_empty: continue
    if g.geom_type in('LineString','MultiLineString'):
        big='Исфайрам' in (nm(r['p']) or '')
        for l in (g.geoms if hasattr(g,'geoms') else [g]): river.append((l,16 if big else 6 if r['p'].get('subtype')=='river' else 3))
    else: ponds.append(g)
rivp=unary_union([l.buffer(w/2,quad_segs=2,cap_style=2) for l,w in river]) if river else Polygon()
# ---- yer turlari
LU=C.defaultdict(list); PL=[]
for r in load('land_use'):
    g=XF(r['g']); p=r['p']; k=p.get('class')
    if not g.intersects(R): continue
    LU[k].append(g)
    if nm(p) and k in('school','kindergarten','park','industrial','hospital','college'): PL.append([q(nm(p)),g.centroid.x,g.centroid.y,k])
ind=unary_union(LU['industrial']); sch=unary_union(LU['school']+LU['college']+LU['kindergarten']+LU['hospital']); park=unary_union(LU['park']); cem=unary_union(LU['cemetery']); pit=unary_union(LU['pitch'])
# ---- binolar
railp=unary_union([l.buffer(2.6,cap_style=2) for l in rail])
keep=road.buffer(.6); B=[]; tr=C.Counter()
rtree=[e['l'] for e in E if e['c']<3]; RT=STRtree(rtree)
SP={"Islom jome' masjidi":'mosque','Madaniyat markazi':'culture','Quvasoy shahar hokimligi':'hokim'}
for r in load('building'):
    g=XF(r['g']); n=nm(r['p']); 
    if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda a:a.area)
    if not R.contains(g.centroid) or g.area<22: continue
    g=Polygon(g.exterior).buffer(0)
    if g.is_empty or g.geom_type!='Polygon': continue
    o=g.intersection(keep).area/g.area
    if o>.4: tr['yo‘lda']+=1; continue
    if o>.001 or g.intersects(railp):
        g=g.difference(keep).difference(railp)
        if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda a:a.area)
        if g.is_empty or g.area<22: continue
        g=Polygon(g.exterior)
    if g.intersects(rivp): tr['soyda']+=1; continue
    m=g.minimum_rotated_rectangle; c=list(m.exterior.coords); d1=math.dist(c[0],c[1]); d2=math.dist(c[1],c[2]); L,wd=max(d1,d2),min(d1,d2); rect=g.area/m.area; ct=g.centroid; A=g.area
    fl=r['p'].get('num_floors'); dm=rtree[RT.nearest(ct)].distance(g)
    if n in SP: k=SP[n]
    elif ind.contains(ct): k='ind'
    elif sch.contains(ct): k='sch' if A>250 else 'out'
    elif rect>.7 and 8.5<=wd<=19 and 30<=L<=110: k='apt'
    elif A>1100: k='ind' if A>2200 else 'pub'
    elif dm<13 and 40<A<900: k='shop'
    elif A>420: k='pub'
    elif A<38: k='out'
    else: k='house'
    B.append([g,k,rect,fl,n]); tr[k]+=1
print('bino',len(B),dict(tr),round(time.time()-T0))
bu=unary_union([b[0] for b in B]); 
# yonma-yon turgan takrorlar
# ---- trotuar
walk=major.difference(road).difference(bu.buffer(.3)).difference(rivp).difference(railp).intersection(R)
walk=walk.buffer(-.35).buffer(.35).simplify(.12)
walk=[g for g in (walk.geoms if hasattr(walk,'geoms') else [walk]) if g.area>5]
# ---- hovli devorlari
hs=[b[0] for b in B if b[1] in('house','out','shop')]; hz=unary_union([g.buffer(16,quad_segs=1) for g in hs]).buffer(-4)
small=unary_union([e['l'].buffer(e['w']/2+(3 if e['c']>2 else 3.2),quad_segs=2,join_style=2,mitre_limit=2) for e in E])
fl=small.boundary.intersection(hz).difference(bu.buffer(.25)).difference(road.buffer(2.2)).difference(unary_union([ind,sch,park,cem,pit,rivp.buffer(4),railp.buffer(3)]))
fl=linemerge(fl) if fl.geom_type!='LineString' else fl
F=[l.simplify(.4) for l in (fl.geoms if hasattr(fl,'geoms') else [fl]) if l.length>3.5]
# zavod, maktab to'siqlari
F2=[]
for grp,kk in((ind,1),(sch,2),(park,3)):
    b=grp.boundary.difference(road.buffer(1.4)).difference(bu.buffer(.5)).difference(rivp.buffer(2)).difference(railp.buffer(2)).intersection(R)
    b=linemerge(b) if b.geom_type=='MultiLineString' else b
    F2+=[(l.simplify(.5),kk) for l in (b.geoms if hasattr(b,'geoms') else [b]) if l.length>6]
print('devor km',round(sum(l.length for l in F)/1000,1),len(F),'to‘siq',len(F2),round(time.time()-T0))
# ---- chiroq, simyog'och, daraxt, to'xtab turgan mashina
occ=C.defaultdict(list)
def free(x,z,r):
    for i in range(int((x-6)//8),int((x+6)//8)+1):
        for j in range(int((z-6)//8),int((z+6)//8)+1):
            for a,b,c in occ[i,j]:
                if (a-x)**2+(b-z)**2<(r+c)**2: return False
    occ[int(x//8),int(z//8)].append((x,z,r)); return True
pbu=STRtree([b[0] for b in B]); pr=prepared.prep(road.buffer(.35)); bad=prepared.prep(unary_union([rivp.buffer(1.5),railp.buffer(1.5)]+[p.buffer(1) for p in ponds]))
bl=[b[0] for b in B]
def okp(x,z,d):
    p=Point(x,z)
    if pr.contains(p) or bad.contains(p): return False
    i=pbu.query(p.buffer(d)); return not any(bl[j].distance(p)<d for j in i)
def at(l,s):
    p=l.interpolate(s); a=l.interpolate(max(0,s-1)); b=l.interpolate(min(l.length,s+1)); dx,dz=b.x-a.x,b.y-a.y; n=math.hypot(dx,dz) or 1; return p.x,p.y,dx/n,dz/n
lamps=[];poles=[];trees=[];cars=[]
for e in E:
    l=e['l']; L=l.length; w=e['w']/2
    if e['c']<3:
        s=12;sd=1
        while s<L-10:
            x,z,dx,dz=at(l,s); o=(w+.75)*sd; px,pz=x-dz*o,z+dx*o
            if okp(px,pz,.6) and free(px,pz,.6): lamps.append((px,pz,math.atan2(dz*sd,-dx*sd)))
            s+=19 if e['c']==0 else 21; sd=-sd
    else:
        s=8; run=[]
        while s<L-4:
            x,z,dx,dz=at(l,s); o=w+1.0; px,pz=x-dz*o,z+dx*o
            if okp(px,pz,.4) and free(px,pz,.4): run.append((px,pz,math.atan2(dx,dz)))
            else:
                if run: poles.append(run); run=[]
            s+=30
        if run: poles.append(run)
for e in E:
    l=e['l']; L=l.length; w=e['w']/2
    for sd in(1,-1):
        s=random.uniform(3,9)
        while s<L-4:
            x,z,dx,dz=at(l,s); r=random.random()
            if e['c']>2 and r<.13:
                o=(w+1.25)*sd; px,pz=x-dz*o,z+dx*o
                if L>30 and all(okp(px+dx*k-dz*j*.9,pz+dz*k+dx*j*.9,.3) for k in(-2.4,0,2.4) for j in(1,-1)) and free(px,pz,2.6): cars.append((px,pz,math.atan2(dx,dz)+(math.pi if sd>0 else 0)))
            elif r<(.8 if e['c']<3 else .62):
                o=(w+(1.9 if e['c']<3 else 2.1))*sd; px,pz=x-dz*o,z+dx*o
                if okp(px,pz,1.5) and free(px,pz,1.1): trees.append((px,pz,random.choice([0,0,1,2]) if e['c']<3 else random.choice([0,1,1,2]),random.uniform(.8,1.25)))
            s+=random.uniform(7,12)
yard=hz.difference(road.buffer(4)).difference(bu.buffer(2)); n=0
def scatter(poly,per,types,sc,lim=1.9):
    g=list(poly.geoms) if hasattr(poly,'geoms') else [poly]
    for p in g:
        if p.is_empty: continue
        x0,z0,x1,z1=p.bounds; pp=prepared.prep(p); k=int((x1-x0)*(z1-z0)/per)
        for _ in range(k):
            x,z=random.uniform(x0,x1),random.uniform(z0,z1)
            if RX0<x<RX1 and RZ0<z<RZ1 and pp.contains(Point(x,z)) and okp(x,z,lim) and free(x,z,1.4): trees.append((x,z,random.choice(types),random.uniform(*sc)))
nt=len(trees); scatter(yard,420,[2,2,2,1],(.55,.95)); print('hovli daraxti',len(trees)-nt)
scatter(park,70,[0,0,3,3,2],(.9,1.4)); scatter(sch.difference(pit),420,[0,3,1],(.8,1.2)); scatter(cem,260,[3,1],(.7,1.1))
for l,w in river:
    if w<6: continue
    for sd in(1,-1):
        s=0
        while s<l.length:
            x,z,dx,dz=at(l,s); o=(w/2+random.uniform(3.5,8))*sd; px,pz=x-dz*o,z+dx*o
            if random.random()<.7 and RX0<px<RX1 and RZ0<pz<RZ1 and okp(px,pz,1.6) and free(px,pz,1.2): trees.append((px,pz,random.choice([1,1,1,0]),random.uniform(.9,1.4)))
            s+=random.uniform(6,14)
print('chiroq',len(lamps),'simyog‘och',sum(map(len,poles)),'daraxt',len(trees),'mashina',len(cars),round(time.time()-T0))
# ---- manzillar
PL+= [['Quvasoy vokzali',*XF({'type':'Point','coordinates':[71.9714,40.3027]}).coords[0],'station'],['Wildberries punkti',*XF({'type':'Point','coordinates':[72.0104,40.2868]}).coords[0],'shop'],['Medikova stadioni',*XF({'type':'Point','coordinates':[71.9776,40.2899]}).coords[0],'pitch']]
for b in B:
    if b[4] in SP: PL.append([{'mosque':'Islom jome masjidi','culture':'Madaniyat markazi','hokim':'Shahar hokimligi'}[b[1]],b[0].centroid.x,b[0].centroid.y,b[1]])
FX={'1- sonli IDUM':'1-IDUM maktabi','Navruz 13':'Navruz bog‘chasi','Yoshlar bog‘i':'Yoshlar bog‘i','Quvasoysement AJ':'Quvasoysement zavodi','Kasalxonasi':'Shahar kasalxonasi','90-son ixtisoslashtirilgan maktab-internat':'90-maktab-internat','1-son sport maktabi':'Sport maktabi','Kvarts AJ':'Kvars zavodi','Texnikumi':'Texnikum','Vokzali':'Temir yo‘l vokzali'}
seen=set(); PO=[]
for p in PL:
    a=p[0].replace('Quvasoy shahar ','').replace('Quvasoy ','').replace('shahar ',''); a=a[0].upper()+a[1:]
    if '«' in a or any('а'<=ch<='я' for ch in a.lower()) or a in seen or not R.contains(Point(p[1],p[2])): continue
    seen.add(a); a=FX.get(a,a); i=min(range(len(E)),key=lambda k:E[k]['l'].distance(Point(p[1],p[2]))); PO.append([a,p[1],p[2],p[3],i])
for p in PO: print('  ',p[0],round(p[1]),round(p[2]),p[3],E[p[4]]['n'])
# ---- yozish
D=lambda v:int(round(v*10))
def ring(c): # delta kodlash
    o=[];px=pz=0
    for x,z in list(c)[:-1]: X,Z=D(x),D(z); o+=[X-px,Z-pz]; px,pz=X,Z
    return o
def line(c):
    o=[];px=pz=0
    for x,z in c: X,Z=D(x),D(z); o+=[X-px,Z-pz]; px,pz=X,Z
    return o
CH=300
def tiles(geoms):
    out=[]; g=unary_union(geoms) if isinstance(geoms,list) else geoms
    if g.is_empty: return out
    x0,z0,x1,z1=g.bounds; L=list(g.geoms) if hasattr(g,'geoms') else [g]; t=STRtree(L)
    for i in range(int(x0//CH),int(x1//CH)+1):
        for j in range(int(z0//CH),int(z1//CH)+1):
            bx=box(i*CH,j*CH,(i+1)*CH,(j+1)*CH)
            for h in t.query(bx):
                c=L[h].intersection(bx)
                for p in (c.geoms if hasattr(c,'geoms') else [c]):
                    if p.geom_type=='Polygon' and p.area>.5: out.append([ring(p.exterior.coords)]+[ring(h.coords) for h in p.interiors if Polygon(h).area>.5])
    return out
names=[]; ni=lambda s:(names.index(s) if s in names else (names.append(s) or len(names)-1))
KI=['house','out','shop','apt','pub','sch','ind','mosque','culture','hokim']
bo=[]
for g,k,rc,fl,n in B:
    if rc>.86 and k not in('mosque',):
        c=list(g.minimum_rotated_rectangle.exterior.coords)
        a=max((0,1),key=lambda i:math.dist(c[i],c[i+1])); u=c[a];v=c[a+1];o=c[(a+2)%4]
        cx=sum(p[0] for p in c[:4])/4;cz=sum(p[1] for p in c[:4])/4; s=math.sqrt(rc)
        bo.append([KI.index(k),fl or 0,D(cx),D(cz),D(math.dist(u,v)*s),D(math.dist(v,o)*s),int(round(math.atan2(v[1]-u[1],v[0]-u[0])*1000))])
    else:
        g2=g.simplify(.5); g2=shapely.geometry.polygon.orient(g2,1); bo.append([KI.index(k)+20,fl or 0]+ring(g2.exterior.coords))
gr=lambda g:tiles(g.intersection(R).difference(road)) if not g.is_empty else []
out=dict(b=[RX0,RX1,RZ0,RZ1],names=None,N=[[D(c[0]),D(c[1])] for c in NOD],E=[[e['a'],e['b'],e['c'],ni(e['n']),int(e['br'])+2*int(e['ow'])]+line(e['l'].coords) for e in E],W=W,
 road=tiles(road),walk=tiles(walk),B=bo,F=[line(l.coords) for l in F],F2=[[k]+line(l.coords) for l,k in F2],
 lamp=[[D(a),D(b),int(c*100)] for a,b,c in lamps],pole=[[v for p in r for v in(D(p[0]),D(p[1]),int(p[2]*100))] for r in poles],tree=[v for t in trees for v in(D(t[0]),D(t[1]),t[2],int(t[3]*20))],car=[[D(a),D(b),int(c*100)] for a,b,c in cars],
 rail=[line(l.simplify(.3).coords) for l in rail],river=[[w]+line(l.simplify(.6).coords) for l,w in river],pond=[ring(p.exterior.coords) for p in ponds if p.intersects(R)],
 park=gr(park),cem=gr(cem),pitch=gr(pit),sch=gr(sch),ind=gr(ind),poi=[[p[0],D(p[1]),D(p[2]),p[3],p[4]] for p in PO])
out['names']=names
s='// Quvasoy xaritasi. Manba: Overture Maps (© OpenStreetMap hissadorlari, ODbL; Microsoft ML Buildings). Birlik: 0,1 m\nconst QV='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('quvasoy.js','w').write(s); print('hajm KB',len(s.encode())//1024,{k:len(json.dumps(v))//1024 for k,v in out.items()},round(time.time()-T0))
