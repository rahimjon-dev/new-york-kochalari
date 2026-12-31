# Mahallalarni to'ldirish: haqiqiy daraxtlar (Meta/WRI Canopy Height Map v2, 1 m) va zich hovlilar.
# python3 tools/mahalla.py <prep.py chiqargan quvasoy.js> <chm.npz> <natija quvasoy.js> [<asl yer.jpg> <yangi yer.jpg>]
import json,math,random,sys,collections as C
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import unary_union,linemerge
from shapely.strtree import STRtree
from shapely import prepared
import shapely
random.seed(11); src,chm,dst=sys.argv[1:4]
s=open(src).read(); i=s.index('const QV='); head=s[:i]; Q=json.loads(s[i+9:s.rindex(';')])
LON,LAT=71.9880,40.2935; MX=111320*math.cos(math.radians(LAT)); MY=111050
RX0,RX1,RZ0,RZ1=Q['b']; R=box(RX0,RZ0,RX1,RZ1)
def dec(d,o=0):
    p=[];x=z=0
    for k in range(o,len(d)-1,2): x+=d[k];z+=d[k+1];p.append((x/10,z/10))
    return p
D=lambda v:int(round(v*10))
def line(c):
    o=[];px=pz=0
    for x,z in c: X,Z=D(x),D(z); o+=[X-px,Z-pz]; px,pz=X,Z
    return o
# suratda ko'rib belgilangan joylar: markaz (71.975..71.985, 40.293..40.300, 1600x1400) piksellari
G=lambda a,b:((71.975+a/160000-LON)*MX,-(40.300-b/200000-LAT)*MY)
JL=lambda *p:[G(a/1.7,b/1.7) for a,b in p]                       # masjid va bozor
JR=lambda *p:[G(980+(a-1198)/1.274,560+b/1.274) for a,b in p]     # Mustaqillik ko'chasi, bog'
disk=lambda c,r,n=28:[(c[0]+math.cos(i*6.2832/n)*r,c[1]+math.sin(i*6.2832/n)*r) for i in range(n)]
# 0 och plitka, 1 asfalt, 2 pushti plitka, 3 maysa
MAY=[(1,JL((518,180),(640,185),(640,420),(510,430))),(1,JL((495,545),(625,560),(620,615),(490,600))),(1,JL((655,200),(1040,225),(1125,430),(1128,498),(657,500))),(1,JL((960,640),(1095,650),(1090,672),(957,664))),
 (0,JL((655,585),(960,603),(955,632),(650,612))),(0,JL((355,135),(515,135),(512,290),(350,285))),(2,JL((350,290),(510,290),(510,315),(352,315))),(2,JL((350,315),(366,315),(386,520),(372,520))),(3,JL((366,316),(505,316),(505,495),(383,495))),(3,JL((455,150),(512,150),(512,198),(455,198))),(3,JL((452,230),(508,230),(508,285),(452,285))),
 (0,JR((1250,112),(1330,100),(1368,200),(1420,345),(1405,362),(1330,365),(1285,250))),(0,JR((1340,385),(1440,365),(1492,525),(1412,555))),(3,JR((1370,392),(1415,380),(1452,485),(1405,488))),(0,JR((1468,682),(1515,675),(1532,738),(1482,750))),(2,disk(JR((1767,780))[0],15.4)),(0,disk(JR((1960,612))[0],14)),(0,disk(JR((1842,625))[0],7.6)),(0,JR((1772,745),(1780,745),(1812,560),(1804,558)))]
FAV=JR((1304,148))[0]; YOD=JR((1500,708))[0]; GUM=JR((1467,740))[0]; KAR=[JR((1960,612))[0],JR((1842,625))[0]]
RAST=[(JL((842,265),(842,336)),4.2),(JL((871,265),(871,336)),4.2),(JL((868,380),(932,380)),5),(JL((735,606),(805,612)),4),(JL((835,610),(925,618)),4.4)]+[(JL((x,y0),(x,y1)),2.6) for x,y0,y1 in((905,262,330),(945,250,340),(985,262,360),(1000,380,440),(1025,300,390))]
RANG=[(JL((810,545))[0],'c4636a'),(JL((705,470))[0],'c4636a'),(JR((1650,365))[0],'d0808f'),(JR((1885,570))[0],'3f8086'),(JR((1925,770))[0],'2f7d78'),(JR((1300,672))[0],'b8485a'),(JL((765,280))[0],'d3c9b8'),(JL((760,380))[0],'c9bda9'),(JL((590,790))[0],'a9c79a'),(JR((1218,40))[0],'b83a48')]
polys=lambda l:unary_union([Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0) for r in l]) if l else Polygon()
W=Q['W']; E=[(LineString(dec(e,5)),e[2],W[e[2]]) for e in Q['E'] if len(e)>=9]
road=unary_union([l.buffer(w/2,cap_style=1,quad_segs=3) for l,c,w in E]); road=unary_union([road,polys(Q['road'])])
def bp(d):
    if d[0]<20:
        a=d[6]/1000;u=(math.cos(a),math.sin(a));L,H=d[4]/20,d[5]/20;return rect(d[2]/10,d[3]/10,L,H,u)
    return Polygon(dec(d,2)).buffer(0)
def rect(cx,cz,hl,hw,u): return Polygon([(cx+u[0]*hl*a-u[1]*hw*b,cz+u[1]*hl*a+u[0]*hw*b) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))])
B=[(bp(d),d[0]%20) for d in Q['B']]; bu=unary_union([b for b,_ in B])
walk=polys(Q['walk']); park,cem,pit,sch,ind=[polys(Q[k]) for k in('park','cem','pitch','sch','ind')]
rail=unary_union([LineString(dec(l)).buffer(4.2) for l in Q['rail']]); river=unary_union([LineString(dec(l,1)).buffer(l[0]/2+3) for l in Q['river']]); pond=unary_union([Polygon(dec(p)).buffer(1) for p in Q['pond']]) if Q['pond'] else Polygon()
print('bino',len(B),'yo‘l',len(E))
# ---- daraxt balandligi rastri (EPSG:3857 -> o'yin koordinatasi)
f=np.load(chm); H=nd.gaussian_filter(f['d'].astype('f4'),.8); t=f['t']; K=20037508.342789244
def px(x,z): lo=LON+np.asarray(x)/MX; la=np.radians(LAT-np.asarray(z)/MY); return (lo*K/180-t[2])/t[0]-.5,(np.log(np.tan(math.pi/4+la/2))*K/math.pi-t[5])/t[4]-.5
def back(c,r): X=t[2]+(c+.5)*t[0]; Y=t[5]+(r+.5)*t[4]; lo=X*180/K; la=np.degrees(2*np.arctan(np.exp(Y*math.pi/K))-math.pi/2); return (lo-LON)*MX,-(la-LAT)*MY
hat=lambda x,z:float(nd.map_coordinates(H,[[px(x,z)[1]],[px(x,z)[0]]],order=1,mode='nearest')[0])
PX=t[0]*math.cos(math.radians(LAT)) # bir piksel necha metr
# ---- mahalla hududi
hs=[b for b,k in B if k in(0,1,2)]
zone=unary_union([g.buffer(24,quad_segs=2) for g in hs]).buffer(-11,quad_segs=2)
big=unary_union([b.buffer(5) for b,k in B if k in(3,4,5,6,7,8,9)])
may=unary_union([Polygon(p).buffer(0) for _,p in MAY]); no=unary_union([may.buffer(3),ind,sch,park,cem,pit,river,rail,pond,big]); land=zone.difference(no).difference(road.buffer(1)).intersection(R)
# ---- ko'cha bo'yidagi devor chizig'i
small=unary_union([l.buffer(w/2+(2.6 if c>2 else 3.4),quad_segs=2,join_style=2,mitre_limit=2) for l,c,w in E])
front=small.boundary.intersection(zone).difference(no).difference(road.buffer(2)); front=linemerge(front) if front.geom_type=='MultiLineString' else front
front=[l.simplify(.4) for l in (front.geoms if hasattr(front,'geoms') else [front]) if l.length>4]
print('devor chizig‘i km',round(sum(l.length for l in front)/1000,1))
new=[];cell=C.defaultdict(list)
def cells(g,m=0):
    a,b,c,d=g.bounds; return [(i,j) for i in range(int((a-m)//12),int((c+m)//12)+1) for j in range(int((b-m)//12),int((d+m)//12)+1)]
def put(g):
    for k in cells(g): cell[k].append(g)
for g,_ in B: put(g)
okl=prepared.prep(land.buffer(.6)); rp=prepared.prep(road.buffer(1.9))
def fits(g,gap):
    if not okl.contains(g) or rp.intersects(g): return False
    seen=set()
    for k in cells(g,gap):
        for h in cell[k]:
            if id(h) not in seen:
                seen.add(id(h))
                if h.distance(g)<gap: return False
    return True
def green(g): # katta daraxtlar turgan joyga uy qo'yilmaydi
    a,b,c,d=g.bounds; n=[hat(a+(c-a)*i/3,b+(d-b)*j/3) for i in range(4) for j in range(4)]; return sum(v>5 for v in n)/16
def add(cx,cz,hl,hw,u,k,gap=.35):
    g=rect(cx,cz,hl,hw,u)
    if not fits(g,gap) or green(g)>.34: return False
    put(g); new.append((cx,cz,hl,hw,u,k)); return True
div=[]
for l in front:
    L=l.length; s0=random.uniform(0,3)
    # ichkari tomon qaysi: yo'ldan narigi yoq
    while s0<L-7:
        n=random.uniform(9,15.5); n=min(n,L-s0-.4)
        a=l.interpolate(s0); b=l.interpolate(s0+n); ln=math.dist((a.x,a.y),(b.x,b.y))
        if ln<6: s0+=n; continue
        u=((b.x-a.x)/ln,(b.y-a.y)/ln); v=(-u[1],u[0]); mx,mz=(a.x+b.x)/2,(a.y+b.y)/2
        if road.distance(Point(mx+v[0]*3,mz+v[1]*3))<road.distance(Point(mx-v[0]*3,mz-v[1]*3)): v=(-v[0],-v[1])
        P=lambda p,q:(a.x+u[0]*p+v[0]*q,a.y+u[1]*p+v[1]*q)
        ok=False
        for w in(random.uniform(2.7,3.3),2.3):
            c=P(ln/2,w+.25)
            if add(*c,ln/2,w,u,0): ok=True;break
        plot=n+random.uniform(3.8,6.5) if ok else n*.5
        if ok or random.random()<.5:
            hw=random.uniform(2.3,2.9); d=random.uniform(4.5,8.5); q0=7 if ok else 1
            add(*P(hw+.1,q0+d),d,hw,v,0 if random.random()<.75 else 1)
            if random.random()<.6: # hovli to'ri
                d2=random.uniform(3.5,6); add(*P(ln*.55,q0+d*2+random.uniform(-2,3)),d2,random.uniform(2.2,2.9),u,random.choice((0,1)))
        # qo'shni hovli bilan devor
        w0=P(-.2,.3); far=random.uniform(16,27); w1=P(-.2,far); g=LineString([w0,w1])
        for k in range(8):
            if okl.contains(g) and not any(h.intersects(g) for q in cells(g) for h in cell[q]): break
            far-=2.5
            if far<4: g=None;break
            g=LineString([w0,P(-.2,far)])
        if g is not None: div.append(g)
        s0+=plot
# kvartal ichidagi bo'sh joylar ham uylar bilan to'ldiriladi
el0=[e[0] for e in E]; E0=STRtree(el0); inner=land.difference(road.buffer(14)); g0=list(inner.geoms) if hasattr(inner,'geoms') else [inner]
for g in g0:
    x0,z0,x1,z1=g.bounds
    for _ in range(int(g.area/75)):
        x,z=random.uniform(x0,x1),random.uniform(z0,z1); p=Point(x,z)
        if not g.contains(p): continue
        l=el0[int(E0.nearest(p))]; q=l.project(p); a,b=l.interpolate(max(0,q-4)),l.interpolate(min(l.length,q+4)); n=math.dist((a.x,a.y),(b.x,b.y)) or 1; u=((b.x-a.x)/n,(b.y-a.y)/n)
        if random.random()<.5: u=(-u[1],u[0])
        add(x,z,random.uniform(4.5,7.5),random.uniform(2.3,3.1),u,0 if random.random()<.8 else 1,1.1)
print('yangi uy',len(new),'ichki devor',len(div))
nb=unary_union([rect(*q[:5]) for q in new]); allb=unary_union([bu,nb])
F=unary_union(front).difference(allb.buffer(.12)); F=linemerge(F) if F.geom_type=='MultiLineString' else F
F=[l for l in (F.geoms if hasattr(F,'geoms') else [F]) if l.length>1.2]
print('devor km',round(sum(l.length for l in F)/1000,1),len(F))
# ---- daraxtlar: balandlik rastridagi cho'qqilar
m1=nd.maximum_filter(H,5); m2=nd.maximum_filter(H,9); pk=((H==m1)&(H>=3)&(H<9))|((H==m2)&(H>=9)); rr,cc=np.nonzero(pk); hh=H[rr,cc]; o=np.argsort(-hh); rr,cc,hh=rr[o],cc[o],hh[o]; npk=len(rr)
r2,c2=np.nonzero(H>5); o=np.random.default_rng(3).permutation(len(r2)); rr=np.r_[rr,r2[o]]; cc=np.r_[cc,c2[o]]; hh=np.r_[hh,H[r2[o],c2[o]]]; X,Z=back(cc,rr)
# toj kengligi: cho'qqidan 45% balandlikkacha radius
def crown(r,c,h):
    s=0
    for a in range(8):
        k=1
        while k<9:
            i=int(round(r+math.sin(a*.785)*k)); j=int(round(c+math.cos(a*.785)*k))
            if not(0<=i<H.shape[0] and 0<=j<H.shape[1]) or H[i,j]<h*.45: break
            k+=1
        s+=k
    return min(s/8*PX,.42*h+.3)
B2=[b for b,_ in B]+[rect(*q[:5]) for q in new]; T=STRtree(B2); el=[e[0] for e in E]; ET=STRtree(el); ew=[e[2] for e in E]
bad=prepared.prep(unary_union([river.buffer(-1.5),rail.buffer(-1.6),pond,pit])); occ=C.defaultdict(list); tree=[]; lam=[(a/10,b/10,1.2) for a,b,_ in Q['lamp']]+[(r[i]/10,r[i+1]/10,1) for r in Q['pole'] for i in range(0,len(r),3)]+[(a/10,b/10,2.9) for a,b,_ in Q['car']]
for x,z,r in lam: occ[int(x//6),int(z//6)].append((x,z,r))
def free(x,z,r):
    return not any((a-x)**2+(b-z)**2<max(r,c)**2 for i in range(int(x//6)-1,int(x//6)+2) for j in range(int(z//6)-1,int(z//6)+2) for a,b,c in occ[i,j])
dr=C.Counter(); pp=prepared.prep(park.buffer(3))
for n,(x,z,h) in enumerate(zip(X,Z,hh)):
    if not(RX0<x<RX1 and RZ0<z<RZ1) or any(math.dist((x,z),q)<k for q,k in((FAV,12),(YOD,9),(GUM,6),(KAR[0],14),(KAR[1],7))): continue
    if n>=npk and not free(x,z,.52*h if h<13 else 6.8): continue
    p=Point(x,z); k=int(ET.nearest(p)); d=el[k].distance(p); lim=ew[k]/2+1.15
    if d<lim: # toj yo'l ustida: tanasi yo'l chetiga suriladi
        if d<lim-4.5: dr['yo‘lda']+=1; continue
        q=el[k].interpolate(el[k].project(p)); s=lim/max(d,.05); x,z=q.x+(x-q.x)*s,q.y+(z-q.y)*s; p=Point(x,z)
        if min(el[j].distance(p)-ew[j]/2 for j in ET.query(p.buffer(9)))<.9: dr['yo‘lda']+=1; continue
    if (math.sin(x//8*12.9898+z//8*78.233)*43758.5453)%1>((.9 if d<18 else .5 if d<45 else .1) if h<5.2 else (1 if d<32 else .6 if d<75 else .28 if d<150 else .13)): dr['uzoq']+=1; continue # yo'ldan ko'rinmaydiganlari siyraklashtiriladi
    j=int(T.nearest(p)); b=B2[j]
    if b.distance(p)<.9:
        if b.contains(p) and b.exterior.distance(p)>2.6: dr['tomda']+=1; continue
        q=b.exterior.interpolate(b.exterior.project(p)); sx,sz=(x-q.x,z-q.y); l=math.hypot(sx,sz) or 1; s=-1 if b.contains(p) else 1; x,z=q.x+sx/l*s*1.1,q.y+sz/l*s*1.1; p=Point(x,z)
        if B2[int(T.nearest(p))].distance(p)<.7: dr['tomda']+=1; continue
        k=int(ET.nearest(p))
        if el[k].distance(p)<ew[k]/2+.9: dr['yo‘lda']+=1; continue
    if bad.contains(p): dr['taqiq']+=1; continue
    r=3.4 if h<5 else 3.2 if h<10 else 3.8
    if not free(x,z,r): dr['zich']+=1; continue
    cr=max(crown(rr[n],cc[n],h),.3*h if n>=npk else 0); occ[int(x//6),int(z//6)].append((x,z,min(6,max(r*.85,cr*1.05))))
    if h<5.2: ty=2; sc=h/3.75
    elif cr/h<.27 and h>10: ty=1; sc=h/11.4
    elif pp.contains(p) and random.random()<.22: ty=3; sc=h/8.6
    else: ty=0; sc=h/8.3
    sc=min(2.4,max(.6,sc)); wd=cr/(sc*(1.45 if ty==2 else 3.1 if ty==0 else 1.35 if ty==1 else 1.8)); wi=0 if ty in(1,3) or wd<1.12 else 1 if wd<1.38 else 2 if wd<1.7 else 3
    tree.append((x,z,ty+4*wi,sc))
# hovlidagi mevali daraxtlar va tok (rastr ularni to'liq ko'rmaydi)
yard=land.difference(road.buffer(3.6)); g0=list(yard.geoms) if hasattr(yard,'geoms') else [yard]
for g in g0:
    x0,z0,x1,z1=g.bounds
    for _ in range(int((x1-x0)*(z1-z0)/60)):
        x,z=random.uniform(x0,x1),random.uniform(z0,z1); p=Point(x,z); d=el[int(ET.nearest(p))].distance(p)
        if d>48 or not g.contains(p) or not free(x,z,3.6) or B2[int(T.nearest(p))].distance(p)<1.5: continue
        occ[int(x//6),int(z//6)].append((x,z,3)); tree.append((x,z,2+4*random.choice((0,1,1,2)),random.uniform(.75,1.3)))
print('daraxt',len(tree),sorted(C.Counter(q[2] for q in tree).items()),dict(dr))
# ---- bozor rastalari, to'xtash joylaridagi mashinalar, tom ranglari
ras=[]
for (a,b),w in RAST:
    L=math.dist(a,b); u=((b[0]-a[0])/L,(b[1]-a[1])/L); g=rect((a[0]+b[0])/2,(a[1]+b[1])/2,L/2,w/2,u)
    if g.intersection(bu).area<g.area*.12: ras.append((a[0],a[1],b[0],b[1],w))
rg=unary_union([LineString([(r[0],r[1]),(r[2],r[3])]).buffer(r[4]/2+.3) for r in ras]); lots=[]
def lot(p,q,n,rows,ang,fill): # p->q qatori, n mashina, rows qator
    L=math.dist(p,q); u=((q[0]-p[0])/L,(q[1]-p[1])/L); v=(-u[1],u[0])
    for r in range(rows):
        for i in range(n):
            if random.random()>fill: continue
            x=p[0]+u[0]*L*(i+.5)/n+v[0]*r*7.2; z=p[1]+u[1]*L*(i+.5)/n+v[1]*r*7.2; g=Point(x,z).buffer(2.3)
            if g.intersects(allb) or g.intersects(rg) or road.contains(Point(x,z)) or not free(x,z,2.4): continue
            lots.append((x,z,math.atan2(v[0],v[1])+ang+random.choice((0,math.pi))+random.uniform(-.05,.05))); occ[int(x//6),int(z//6)].append((x,z,1.6))
lot(*JL((500,560),(615,572)),13,2,0,.8); lot(*JL((965,645),(1090,655)),12,1,0,.8); lot(*JL((525,215),(632,218)),12,2,0,.25); lot(*JL((525,340),(632,342)),12,3,0,.15)
lot(*JL((890,258),(1020,268)),14,7,0,.55); lot(*JL((655,505),(960,520)),24,1,0,.35)
Q['car']+=[[D(x),D(z),int(h*100)] for x,z,h in lots]; print('rasta',len(ras),'mashina +',len(lots))
rang={}
for p,c in RANG:
    i=min(range(len(B)),key=lambda i:B[i][0].distance(Point(p)))
    if B[i][0].distance(Point(p))<6: rang[i]=c; print('tom',i,c,round(B[i][0].area),B[i][1])
# ---- yer surati: Sentinel-2 rangi, hovli tuprog'i, ko'kat va ko'cha cheti bilan aniqlashtirilgan (2,5 m)
from PIL import Image,ImageDraw
if len(sys.argv)>5:
    S0=2.5; X0,Z0,WW,HH=-2200,-1800,4900,3800; w,h=int(WW/S0),int(HH/S0); im=np.asarray(Image.open(sys.argv[4]).convert('RGB').resize((w,h),Image.BICUBIC)).astype('f4')
    def mask(g,v=2):
        m=Image.new('L',(w*v,h*v)); d=ImageDraw.Draw(m)
        for q in (g.geoms if hasattr(g,'geoms') else [g]):
            if q.is_empty or q.geom_type!='Polygon': continue
            f=lambda c:[((x-X0)/S0*v,(z-Z0)/S0*v) for x,z in c]; d.polygon(f(q.exterior.coords),255)
            for k in q.interiors: d.polygon(f(k.coords),0)
        return np.asarray(m.resize((w,h),Image.BOX)).astype('f4')/255
    zx,zz=np.meshgrid(X0+(np.arange(w)+.5)*S0,Z0+(np.arange(h)+.5)*S0); pc,pr2=px(zx,zz); Hh=nd.map_coordinates(H,[pr2,pc],order=1,mode='nearest')
    city=nd.gaussian_filter(mask(unary_union([zone,bu.buffer(14,quad_segs=2)]).difference(unary_union([river,rail]))),1.5)[...,None]
    N=lambda q,s:nd.zoom(np.random.default_rng(q).random((h//s+2,w//s+2)),s,order=1)[:h,:w]
    lum=im.mean(-1,keepdims=True); near=nd.gaussian_filter(mask(bu.buffer(45,quad_segs=2)),4)[...,None]; im=im*(1-near)+im*np.minimum(1,138/np.maximum(1,lum))*near; lum=im.mean(-1,keepdims=True); soil=np.array([148,134,112],'f4')*(.86+.28*N(1,6))[...,None]; grass=np.array([92,104,62],'f4')*(.8+.4*N(2,4))[...,None]
    gr=np.clip((Hh-.25)/1.6,0,1); gr=np.maximum(gr,np.clip((N(5,8)*.6+N(6,3)*.4-.56)*6,0,1)*.75)[...,None]; yard=soil*(1-gr)+grass*gr
    k=np.clip(im/lum,.75,1.3); yard*=.75+.25*k; out=im*(1-city*.86)+yard*city*.86
    cn=np.clip((Hh-3)/3,0,1)[...,None]; out=out*(1-cn*.75)+np.array([74,84,50],'f4')*cn*.75
    vg=np.clip(mask(road.buffer(3.2,quad_segs=2))-.02,0,1)[...,None]*np.minimum(1,city+.35); out=out*(1-vg*.8)+np.array([158,147,128],'f4')*(.9+.2*N(3,3))[...,None]*vg*.8
    Image.fromarray(np.clip(out,0,255).astype('u1')).save(sys.argv[5],quality=82,optimize=True,progressive=True)
# ---- yozish
Q['tree']=[v for x,z,k,c in tree for v in(D(x),D(z),k,int(round(c*20)))]
Q['B0']=len(Q['B']); Q['B']+=[[k,0,D(x),D(z),D(hl*2),D(hw*2),int(round(math.atan2(u[1],u[0])*1000))] for x,z,hl,hw,u,k in new]
Q['F']=[line(l.coords) for l in F]; Q['may']=[[k]+line(p) for k,p in MAY]; Q['rasta']=[[D(v) for v in r] for r in ras]; Q['rang']=rang; Q['joy']=[[D(v) for v in p] for p in (FAV,YOD,GUM,*KAR)]; Q['F3']=[line(l.coords) for l in div]
s='const QV='+json.dumps(Q,ensure_ascii=False,separators=(',',':'))+';\n'
h0='// Quvasoy xaritasi. Manba: Overture Maps (© OpenStreetMap hissadorlari, ODbL; Microsoft ML Buildings); daraxtlar: Meta/WRI Canopy Height Maps (CC BY 4.0). Birlik: 0,1 m\n'
open(dst,'w').write(h0+s); print('KB',len(s)//1024)
