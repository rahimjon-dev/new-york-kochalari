# Xizmat odamlari (tez yordam, YPX): Rocketbox -> odam/p16..p18.bin. argv: <rocketbox papkasi> <chiqish papkasi>
# blender (bpy) bilan: python xizmat.py rb odam/
import sys,os,json,struct,types
import numpy as np
from PIL import Image,ImageDraw,ImageFont
RB,OUT=sys.argv[1:3]; A0=sys.argv; sys.argv=['x','--']; os.environ['ROCKETBOX']=RB
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'odam.py')).read(); X=types.ModuleType('odam'); exec(compile(src,'odam.py','exec'),X.__dict__)
import bpy,glob
from scipy.ndimage import gaussian_filter
X.R=RB+'/Assets/Avatars/'
def rig(g): b=open(OUT+('/erkak.bin' if g=='m' else '/ayol.bin'),'rb').read(); n=struct.unpack('<I',b[:4])[0]; return json.loads(b[4:4+n])['bones']
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def yozuv(t,w=512,h=256):
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im);L=t.split('\n');H=h//len(L)
    for i,q in enumerate(L):
        s=H;f=F(s)
        while d.textlength(q,font=f)>w*.96: s-=4;f=F(s)
        d.text((w/2,H*(i+.5)),q,font=f,fill=255,anchor='mm')
    return np.asarray(im)/255
def tga(s,k):
    f=[x for x in glob.glob(f'{s.d}/Textures/*_{k}_color*.tga')];return Image.open(f[0]) if f else None
# askar: begona bayroq, unvon va ism yozuvlari yopiladi, kiyim yashilroq qilinadi, yengga O'zbekiston bayrog'i
def askar(at,chp):
    k=768/620;B=lambda *b:tuple(int(v*k) for v in b)
    def yop(im,d,a): w,h=d[2]-d[0],d[3]-d[1];im.paste(im.crop((a[0],a[1],a[0]+w,a[1]+h)),d[:2])
    for d,a in chp: yop(at,B(*d),B(*a))
    H=at.crop((768,0,1280,512));yop(H,(430,294,492,314),(330,322));at.paste(H,(768,0))
    q=np.asarray(at).astype('f4').copy();c=q[...,:3];mx,mn=c.max(-1),c.min(-1);st=(mx-mn)/(mx+1);m=((st<.2)&(mx>18)).astype('f4');
    for a,b,e,h in((15,292,192,357),(576,292,752,357),(186,540,330,768),(440,540,590,768)): z=gaussian_filter(((c[b:h,a:e,0]-c[b:h,a:e,2])>15).astype('f4'),3);z=np.clip(z*2.2-.3,0,1);m[b:h,a:e]*=1-z;q[b:h,a:e,:3]*=(1-.64*z)[...,None] # etik qoraroq
    c=q[...,:3]
    l=c@np.array([.3,.59,.11],'f4');g=np.stack([l*.80,l*.86,l*.56],-1)*1.0;m=gaussian_filter(m,.7)[...,None];q[...,:3]=c*(1-m)+g*m;at=Image.fromarray(q.clip(0,255).astype('u1'));d=ImageDraw.Draw(at);x0,y0=B(93,328)
    for j,c in enumerate([(0,153,181)]*4+[(206,17,38)]+[(255,255,255)]*4+[(206,17,38)]+[(30,181,58)]*4): d.rectangle((x0,y0+j*1.7,x0+38,y0+j*1.7+1.7),fill=c)
    return at
def one(i,n,g,vest,text,tc,chp=None):
    s=X.Av(n);BN=rig(g);ix=[]
    for b in s.bones:
        k=b.replace('Bip01 ','');
        if k not in BN: k='Head' if 'Head' in k or 'Neck' not in k and 'Hand' not in k and 'Spine' not in k else k
        if 'Finger' in k: k=k[0]+' Hand'
        ix.append(BN.index(k) if k in BN else BN.index('Spine2'))
    ix=np.array(ix);S=1536;body=X.arr(tga(s,'body'),S);f=s.faces('body');L=s.tri[f];co=s.co[s.lv[L]];dm=s.dom[s.lv[L]];arm=np.vectorize(lambda b:any(h in s.bones[b] for h in('Hand','Finger','Forearm','UpperArm')))(dm)
    P,mk=X.raster(s,f,np.concatenate([co,arm[...,None].astype('f4')],2),S);x,y,z,a=[P[...,c] for c in range(4)];T=mk&(a<.5)
    if vest:
        r=T&(y>.99)&(y<1.5)&~((z>.06)&(np.abs(x)<.018+np.clip(y-1.3,0,1)*.35));l=body@np.array([.3,.59,.11]);sh=np.clip(l/np.median(l[r]),.45,1.5)[...,None];c=np.array([196,232,36.])*sh;st=r&(((y>1.06)&(y<1.11))|((y>1.19)&(y<1.24))|((np.abs(np.abs(x)-.105)<.022)&(y>1.24)));c=np.where(st[...,None],np.array([214,218,220.])*np.sqrt(sh),c);w=gaussian_filter(r.astype('f4'),1)[...,None];body=body*(1-w)+c*w
    im=yozuv(text);h,w=im.shape;y0,y1=(1.27,1.39) if vest else (1.2,1.32);X0=.11
    bk=T&(z<-.03)&(y>y0)&(y<y1)&(np.abs(x)<X0);u=((X0-x)/(2*X0)*(w-1)).clip(0,w-1).astype(int) if False else ((x+X0)/(2*X0)*(w-1)).clip(0,w-1).astype(int);u=w-1-u;v=((y1-y)/(y1-y0)*(h-1)).clip(0,h-1).astype(int);q=np.where(bk,im[v,u],0);q=gaussian_filter(q,.8)[...,None]*(0 if chp else 1);body=body*(1-q)+np.array(tc)*q
    at=Image.new('RGBA',(1280,768),(128,128,128,255));at.paste(Image.fromarray(body.clip(0,255).astype('u1')).resize((768,768),Image.LANCZOS),(0,0));at.paste(tga(s,'head').convert('RGB').resize((512,512),Image.LANCZOS),(768,0));o=tga(s,'opacity')
    if o is not None: at.paste(o.convert('RGBA').resize((256,256),Image.LANCZOS),(768,512))
    if chp: at=askar(at,chp)
    d=ImageDraw.Draw(at)
    if vest: # yengdagi begona bayroq va nishon o'rniga O'zbekiston bayrog'i va ko'k nishon
        d.rectangle((84,384,140,420),fill=(74,96,118));d.ellipse((632,382,676,426),fill=(74,96,118))
        for j,c in enumerate([(0,153,181)]*3+[(206,17,38)]+[(255,255,255)]*3+[(206,17,38)]+[(30,181,58)]*3): d.rectangle((92,389+j*2.4,134,389+j*2.4+2.4),fill=c)
        d.ellipse((640,390,668,418),fill=(20,40,100),outline=(226,190,90),width=3)
    elif not chp: # orqadagi yozuv
        q=Image.new('RGB',(168,40),(232,234,236));ImageDraw.Draw(q).text((84,21),'TEZ YORDAM',font=F(23),fill=(20,24,40),anchor='mm');at.paste(q.rotate(180),(298,216))
    at.save(OUT+f'/p{i}.webp',quality=82,alpha_quality=60,method=5)
    box={'body':(0,0,.6,1),'head':(.6,0,.4,2/3),'opacity':(.6,2/3,.2,1/3)};Ps=[];Fs=[];Us=[];Ws=[];hd=[];n0=0;nb=len(BN)
    for k in ('body','head','opacity'):
        f=s.faces(k)
        if not len(f): continue
        L=s.tri[f];v=s.lv[L];p=s.co;key,inv=np.unique(np.round(p[v.ravel()]*20000).astype(int),axis=0,return_inverse=True);_,first=np.unique(inv.ravel(),return_index=True);vv=v.ravel()[first];t=inv.reshape(-1,3);ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);_,un=np.unique(np.sort(t,1),axis=0,return_index=True);m=np.zeros(len(t),bool);m[un]=1;m&=ok
        u=s.uv[L][m].copy();u[...,1]=1-u[...,1];u=np.clip(u,0.002,.998);b=box[k];u=u*np.array(b[2:])+np.array(b[:2]);W=np.zeros((len(vv),nb),'f4')
        for c in range(4): np.add.at(W,(np.arange(len(vv)),ix[s.b[vv][:,c]]),s.w[vv][:,c])
        Ps.append(p[vv]);Fs.append(t[m]+n0);Us.append(u.reshape(-1,2));Ws.append(W);hd+=[k!='body']*len(vv);n0+=len(vv)
    P=np.concatenate(Ps);Fc=np.concatenate(Fs);U=np.concatenate(Us);W=np.concatenate(Ws);hd=np.array(hd);res=[]
    for lod,(tgt,top) in enumerate([(4200,3),(900,2)]):
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],Fc.tolist());uv=me.uv_layers.new(name='u');assert len(me.polygons)==len(Fc);uv.data.foreach_set('uv',U.reshape(-1).astype('f4'));ob=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;gs=[ob.vertex_groups.new(name=str(j)) for j in range(nb)]
        for j in range(nb):
            for v in np.nonzero(W[:,j]>.004)[0]: gs[j].add([int(v)],float(W[v,j]),'REPLACE')
        pg=ob.vertex_groups.new(name='keep');pg.add(np.nonzero(~hd)[0].tolist(),1.,'REPLACE');pg.add(np.nonzero(hd)[0].tolist(),.55 if lod==0 else .75,'REPLACE');md=ob.modifiers.new('d','DECIMATE');md.ratio=min(1,tgt/len(Fc));md.use_collapse_triangulate=True;md.vertex_group='keep';md.vertex_group_factor=1.
        e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());m2=e.to_mesh();m2.calc_loop_triangles();nv=len(m2.vertices);c=np.zeros(nv*3,'f4');m2.vertices.foreach_get('co',c);c=c.reshape(-1,3);t=np.zeros(len(m2.loop_triangles)*3,'i4');m2.loop_triangles.foreach_get('loops',t);lv=np.zeros(len(m2.loops),'i4');m2.loops.foreach_get('vertex_index',lv);uu=np.zeros(len(m2.loops)*2,'f4');m2.uv_layers[0].data.foreach_get('uv',uu);uu=uu.reshape(-1,2)
        tv=lv[t].reshape(-1,3);fn=np.cross(c[tv[:,1]]-c[tv[:,0]],c[tv[:,2]]-c[tv[:,0]]);no=np.zeros((nv,3))
        for q in range(3): np.add.at(no,tv[:,q],fn)
        no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9;WW=np.zeros((nv,nb),'f4')
        for v in m2.vertices:
            for q in v.groups:
                if q.group<nb: WW[v.index,q.group]=q.weight
        si=np.argsort(-WW,axis=1)[:,:4];sw=np.take_along_axis(WW,si,1);sw[:,top:]=0;sw/=sw.sum(1,keepdims=True)+1e-9;cor=np.stack([lv[t],np.round(uu[t,0]*8000),np.round(uu[t,1]*8000)],1).astype(int);uq,ii,inv=np.unique(cor,axis=0,return_index=True,return_inverse=True);v=uq[:,0];l=t[ii];e.to_mesh_clear()
        res.append((len(v),inv.size,[np.round(c[v]*15000).astype('<i2').tobytes(),np.round(uu[l]*32000).astype('<i2').tobytes(),np.round(no[v]*127).astype('i1').tobytes(),si[v].astype('u1').tobytes(),np.round(sw[v]*255).astype('u1').tobytes(),inv.ravel().astype('<u2').tobytes()]))
    hdr={'g':g,'l':[]};bd=b''
    for N,I,bs in res:
        r={'n':N,'i':I,'o':[]}
        for b in bs: bd+=b'\0'*(-len(bd)%4);r['o'].append(len(bd));bd+=b
        hdr['l'].append(r)
    h=json.dumps(hdr).encode();h+=b' '*(-(len(h)+4)%4);open(OUT+f'/p{i}.bin','wb').write(struct.pack('<I',len(h))+h+bd);print(i,n,len(Fc),[(a,b//3) for a,b,_ in res],len(bd)//1024,'KB')
Y=[(84,312,132,352),(84,350,128,392),(496,326,540,352),(496,350,540,392)],[(40,400),(40,440),(545,400),(480,440)]
Y2=[(298,362,326,388),(246,336,290,350),(330,336,392,350)],[(330,420),(330,450),(250,450)]
CH=list(zip(Y[0]+Y2[0][:1],Y[1]+Y2[1][:1]))
L=[(16,'Medical_Male_02','m',0,'103',(255,255,255)),(17,'Medical_Female_03','f',0,'103',(255,255,255)),(18,'Police_Male_01','m',1,'YPX',(20,40,90)),(19,'Military_Male_02','m',0,'',(0,0,0),CH),(20,'Military_Male_05','m',0,'',(0,0,0),list(zip(Y[0]+Y2[0],Y[1]+Y2[1])))]
for a in L:
    if len(A0)<4 or str(a[0]) in A0[3].split(','): one(*a)
