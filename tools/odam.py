# Rocketbox -> o'yin fayli. argv: yuz:NOM | kiyim:NOM | anim:M|F
import bpy,sys,glob,os,json
import numpy as np
from PIL import Image,ImageFilter
from mathutils import Matrix
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components as cc
from scipy.ndimage import gaussian_filter,distance_transform_edt
B0=os.environ.get('ROCKETBOX','rocketbox')+'/';R=B0+'r/Assets/Avatars/';O=B0+'out/'
C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1.]])
FACE=('Eye','Jaw','Lip','Tongue','Mouth','Masseter','Caninus','lip','Cheek','Nose','brow')
def imp(p): bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=p)
def arm(): return [o for o in bpy.data.objects if o.type=='ARMATURE'][0]
def keep(n): return not any(k in n for k in FACE)
def ortho(M):
    M=C@np.array(M);r=M[:3,:3];r=r/np.linalg.norm(r,axis=0);M=M.copy();M[:3,:3]=r;return M
class Av:
    def __init__(s,n):
        s.n=n;s.d=glob.glob(R+'*/'+n)[0];imp(f'{s.d}/Export/{n}.fbx');s.o=[o for o in bpy.data.objects if o.type=='MESH'][0];s.a=arm();m=s.m=s.o.data
        s.bones=[b.name for b in s.a.data.bones if keep(b.name)];s.bi={b:i for i,b in enumerate(s.bones)}
        W=C@np.array(s.o.matrix_world);co=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',co);s.co=co.reshape(-1,3)@W[:3,:3].T+W[:3,3]
        nr=np.empty(len(m.loops)*3);m.corner_normals.foreach_get('vector',nr);N=W[:3,:3]/np.linalg.norm(W[:3,:3],axis=0);s.nr=nr.reshape(-1,3)@N.T
        uv=np.empty(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',uv);s.uv=uv.reshape(-1,2);s.lv=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',s.lv)
        s.tri=np.array([p.loop_indices[:] for p in m.polygons]);s.mi=np.array([p.material_index for p in m.polygons]);s.mn=[x.name.split('_')[-1] for x in m.materials]
        gn=[g.name for g in s.o.vertex_groups];s.w=np.zeros((len(m.vertices),4));s.b=np.zeros((len(m.vertices),4),int)
        for v in m.vertices:
            q={}
            for g in v.groups:
                k=gn[g.group];k=k if keep(k) else 'Bip01 Head';q[s.bi[k]]=q.get(s.bi[k],0)+g.weight
            t=sorted(q.items(),key=lambda x:-x[1])[:4];S=sum(x[1] for x in t) or 1
            for i,(k,x) in enumerate(t): s.b[v.index,i]=k;s.w[v.index,i]=x/S
        s.dom=s.b[:,0]
    def tex(s,k,t='color'):
        f=glob.glob(f'{s.d}/Textures/*_{k}_{t}.tga');f=[x for x in f if 'glasses' not in x];return Image.open(f[0]) if f else None
    def faces(s,k): return np.where(s.mi==s.mn.index(k))[0] if k in s.mn else np.array([],int)
    def islands(s,f): # UV bo'laklar
        L=s.tri[f];K=np.concatenate([np.round(s.co[s.lv[L]]*4000),np.round(s.uv[L]*4000)],2).reshape(-1,5);q=np.unique(K,axis=0,return_inverse=True)[1].reshape(-1,3);n=q.max()+1
        e=np.concatenate([q[:,[0,1]],q[:,[1,2]]]);l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False)[1];return l[q[:,0]]
    def mesh(s,f,uv=None):
        L=s.tri[f].ravel();v=s.lv[L];U=(s.uv if uv is None else uv)[L] if uv is None or len(uv)==len(s.uv) else uv
        K=np.concatenate([s.co[v],s.nr[L]*.5,U,v[:,None]],1);_,ix,inv=np.unique(np.round(K*8192).astype(np.int64),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();vv=v[ix]
        w=np.round(s.w[vv]*255).astype(int);w[:,0]+=255-w.sum(1)
        return dict(p=s.co[vv],n=s.nr[L][ix],u=U[ix],b=s.b[vv],w=w,i=inv)
def pack(fn,meshes,meta):
    H={'m':{},**meta};out=b''
    def add(a):
        nonlocal out
        while len(out)%4: out+=b'\0'
        o=len(out);out+=a.tobytes();return o
    for k,m in meshes.items():
        n=len(m['p']);assert n<65536 and np.abs(m['p']).max()<2.1
        u=m['u'];un=np.stack([u[:,0],1-u[:,1]],1)
        H['m'][k]=dict(n=n,c=len(m['i']),p=add(np.round(m['p']*15000).astype('<i2')),N=add(np.round(m['n']*127).clip(-127,127).astype('i1')),u=add(np.round(un.clip(-.5,1.5)*16000).astype('<i2')),b=add(m['b'].astype('u1')),w=add(m['w'].astype('u1')),i=add(m['i'].astype('<u2')))
    for k in list(H):
        if isinstance(H[k],np.ndarray): a=H[k];H[k]={'o':add(a),'t':a.dtype.str,'s':list(a.shape)}
    h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);open(fn,'wb').write(len(h).to_bytes(4,'little')+h+out);return len(out)+len(h)
def raster(s,f,val,S):
    # har bir teksel uchun qiymat (val: burchak bo'yicha)
    k=val.shape[-1];o=np.zeros((S,S,k),'f4');M=np.zeros((S,S),bool)
    for q,L in enumerate(s.tri[f]):
        p=s.uv[L]*S;p[:,1]=S-p[:,1];x0,y0=np.floor(p.min(0)).astype(int);x1,y1=np.ceil(p.max(0)).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S-1),min(y1,S-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c=p;D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(D)<1e-9: continue
        u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/D;v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/D;w=1-u-v;e=.6/max(1,np.sqrt(abs(D)));t=(u>=-e)&(v>=-e)&(w>=-e)
        r=val[q];o[y0:y1+1,x0:x1+1][t]=(u[...,None]*r[0]+v[...,None]*r[1]+w[...,None]*r[2])[t];M[y0:y1+1,x0:x1+1]|=t
    return o,M
def fill(a,M): i=distance_transform_edt(~M,return_distances=False,return_indices=True);return a[i[0],i[1]]
def arr(im,S): return np.asarray(im.convert('RGB').resize((S,S),Image.LANCZOS)).astype('f4')
def jpg(a,fn,q): Image.fromarray(np.clip(a,0,255).astype('u1')).save(fn,quality=q,optimize=True,progressive=True)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
lum=lambda a:a@np.array([.3,.59,.11])
def yuz(n,key):
    s=Av(n);F='Fem' in n;f=s.faces('head');isl=s.islands(f);eye=1.612 if F else 1.686;fy=.029 if F else .094
    main=[];eyes=[];hat=[]
    info=[]
    for l in np.unique(isl):
        q=f[isl==l];L=s.tri[q].ravel();c=s.co[s.lv[L]];u=s.uv[L];info.append((len(q),c[:,1].min(),c[:,1].max(),u.min(0),u.max(0)))
        ew=len(q)==126 and abs(c[:,1].mean()-eye)<.02
        # bosh kiyimlar alohida bo'laklarda
        h=False;um=u.mean(0)
        if n in('Male_Adult_15',): h=um[1]<.36 and um[0]>.3
        if n in('Male_Adult_17','Wood_Male_01'): h=um[1]<.3 and um[0]>.42 or c[:,1].min()>1.70 or (c[:,2].max()>.14 and c[:,1].min()>1.66)
        if n=='Female_Adult_06': h=not ew and not (len(q)>700 and .3<um[0]<.7 and um[1]>.4) and not(um[0]<.3 and um[1]<.35)
        (eyes if ew else hat if h else main).append(q)
        if '-v' in sys.argv: print('   ',len(q),'y',c[:,1].min().round(3),c[:,1].max().round(3),'uv',u.min(0).round(2),u.max(0).round(2),'KOZ' if ew else 'BOSH' if h else '')
    cat=lambda x:np.concatenate(x) if x else np.array([],int)
    main,eyes,hat=cat(main),cat(eyes),cat(hat);op=s.faces('opacity');M={'h':s.mesh(main),'e':s.mesh(eyes)}
    if len(hat): M['k']=s.mesh(hat)
    if len(op):
        la=np.zeros(len(op),bool);io=s.islands(op)
        for l in np.unique(io):
            w=io==l;c=s.co[s.lv[s.tri[op[w]]]].reshape(-1,3);la[w]=F and np.ptp(c[:,1])<.022 and np.ptp(c[:,0])<.05 and abs(c[:,1].mean()-eye)<.02 and c[:,2].min()>fy-.03
        if la.any(): M['l']=s.mesh(op[la])
        if (~la).any(): M['o']=s.mesh(op[~la])
    S=1536;im=arr(s.tex('head'),S);K=512
    P,mk=raster(s,main,s.co[s.lv[s.tri[main]]],K);im5=arr(s.tex('head'),K);y=P[...,1]-eye;zz=P[...,2];x=np.abs(P[...,0]);yl=lum(im5)
    ck=mk&(np.abs(y+.045)<.012)&(x>.025)&(x<.05)&(zz>fy-.02);sk=np.median(im5[ck],0);L0=lum(sk)
    hh,mh=raster(s,hat,s.co[s.lv[s.tri[hat]]],K) if len(hat) else (None,np.zeros_like(mk));mk&=~mh
    sat=(im5.max(-1)-im5.min(-1))/(im5.max(-1)+1);dark=ss(.22,.5,(L0-yl)/L0)
    back=.03 if F else -.02
    scalp=np.maximum(ss(.022,.036,y)*(1),ss(back+.0,back-.02,zz)*ss(-.12,-.06,y));brow=ss(.004,.009,y)*ss(.034,.028,y)*ss(.064,.056,x)*ss(fy-.03,fy-.015,zz)*ss(.004,.012,x)
    if F: # uzun soch: yuz atrofidagi qora joylar ham soch
        scalp=np.maximum(scalp,ss(.05,.066,x)*ss(-.14,-.1,y))
    if not F: scalp=np.maximum(scalp,ss(.06,.067,x)*ss(-.05,-.03,y))
    beard=ss(-.03,-.042,y)*ss(-.13,-.115,y)*ss(-.03,-.0,zz)*(0 if F else 1);lip=ss(.032,.026,x)*ss(-.061,-.066,y)*ss(-.088,-.083,y)*ss(fy+.0,fy+.015,zz)
    beard=beard*(1-lip)
    hr=np.maximum(np.maximum(scalp*dark,brow*dark*.9),beard*dark*(1 if key in('m6','m7') else .5))*mk
    if key=='m7': hr=np.maximum(hr,np.maximum(scalp,beard)*ss(.25,.12,sat)*mk)
    skn=mk*(1-np.maximum(scalp*dark,0));hr=gaussian_filter(hr,.7);skn=gaussian_filter(skn.astype('f4'),.7)
    red=ss(60,95,im5[...,0])*mk # og'iz ichi
    skn*=red
    jpg(np.stack([hr*255,skn*255,(brow*dark*mk)*255],-1),O+key+'m.jpg',82)
    # yuz pastidagi bo'sh joyni teri bilan to'ldirish (boshqa kiyim yoqasi uchun)
    MM=np.asarray(Image.fromarray((mk*255).astype('u1')).resize((S,S)))>200
    big=im.copy();v=np.arange(S)/S;low=(v[:,None]>.45)&(v[:,None]<.84)&~MM&(np.arange(S)[None]/S>.0)
    if key!='f8':
        ne=mk&(P[...,1]<eye-.14)&(P[...,1]>eye-.17)&(zz>0);nc=np.median(im5[ne],0) if ne.sum()>20 else sk
        d=distance_transform_edt(~MM);nf=fill(im,MM);nf=np.stack([gaussian_filter(nf[...,c],6) for c in range(3)],-1);t=ss(0,60,d)[...,None];ex=nf*(1-t)+nc*t;reg=(v[:,None]>.5)&~MM&~((np.arange(S)[None]/S<.36)&(v[:,None]>.56));big[reg]=ex[reg]
    hc=np.median(im5[(scalp*dark*mk)>.8],0) if ((scalp*dark*mk)>.8).sum()>50 else np.array([40,30,25])
    jpg(big,O+key+'h.jpg',80)
    nm=s.tex('head','normal')
    if nm: jpg(arr(nm,768),O+key+'n.jpg',72)
    ot=s.tex('opacity')
    if ot is not None and len(op):
        q=np.asarray(ot.convert('RGBA').resize((768,768),Image.LANCZOS)).astype('f4');A=q[...,3]>8;rgb=fill(q[...,:3],A) if A.any() else q[...,:3];Image.fromarray(np.dstack([rgb,q[...,3]]).clip(0,255).astype('u1')).save(O+key+'o.webp',quality=72,alpha_quality=80,method=6)
    b=pack(O+key+'.bin',M,dict(skin=[round(float(c)) for c in sk],hair=[round(float(c)) for c in hc],src=n))
    print(key,n,'bin',b//1024,'KB','teri',sk.round(),'soch',hc.round(),{k:len(m['i'])//3 for k,m in M.items()})
INN={'Male_Adult_07':((120,62,48),(62,64,60)),'Male_Adult_05':((45,66,38),(200,170,120)),'Business_Male_02':((190,185,180),(45,47,66)),'Female_Adult_05':((130,160,195),(225,160,155)),'Female_Adult_07':((210,30,90),(75,50,40)),'Female_Adult_09':((205,205,215),(110,95,80)),'Business_Female_01':((190,195,235),(28,30,42)),'Male_Adult_17':((205,208,205),(15,50,170))}
SHORT={'Male_Adult_08','Male_Adult_11','Female_Adult_01','Female_Adult_08'};LEG={'Female_Adult_02'}
def kiyim(n,key):
    s=Av(n);f=s.faces('body');isl=s.islands(f);S=1024;im=arr(s.tex('body'),S);nmz=lambda q:[s.bones[b] for b in s.dom[s.lv[s.tri[q]]].ravel()]
    lab=np.zeros(len(f),int);HD=('Hand','Finger')
    for l in np.unique(isl):
        w=isl==l;q=f[w];y=s.co[s.lv[s.tri[q]]][...,1];nm=nmz(q);hd=np.mean([any(h in x for h in HD) for x in nm]);z0,z1=y.min(),y.max()
        k=4 if hd>.7 else 5 if z1<.36 and z0<.12 else 3 if (z0<.62 and z1<1.12) else 1
        lab[w]=k
        if '-v' in sys.argv: print('   ',w.sum(),'y',z0.round(2),z1.round(2),'qol',round(float(hd),2),'->',k)
    val=np.zeros((len(f),3,4),'f4');val[...,0]=lab[:,None];dm=s.dom[s.lv[s.tri[f]]]
    hand=np.vectorize(lambda b:any(h in s.bones[b] for h in HD))(dm);armm=np.vectorize(lambda b:any(h in s.bones[b] for h in HD+('Forearm','UpperArm')))(dm);leg=np.vectorize(lambda b:any(h in s.bones[b] for h in('Calf','Foot','Toe')))(dm)
    val[...,1]=hand;val[...,2]=armm;val[...,3]=leg;P,mk=raster(s,f,val,S);idm=np.round(P[...,0]).astype(int)
    h=mk&(P[...,1]>.9)&(lum(im)>60);sk=np.median(im[h],0);lm=lum(im)
    def sim(T): # teriga o'xshash rang (yorug'likdan qat'i nazar)
        c=im/(im.sum(-1,keepdims=True)+1);k=sk/sk.sum();return (np.abs(c-k).sum(-1)<T)&(lm>lum(sk)*.32)
    skn=mk&(P[...,1]>.5)&sim(.16)
    if n in SHORT: skn|=mk&(P[...,2]>.5)&sim(.13)
    if n in LEG: skn|=mk&(P[...,3]>.5)&sim(.13)
    if 'Fem' in n: skn|=mk&(idm==5)&(P[...,3]>.5)&sim(.1)&(lm>lum(sk)*.55)
    skn=gaussian_filter(skn.astype('f4'),2)>.5
    idm[(idm==4)&~skn]=1;idm[skn&mk]=4
    if n in INN:
        a,b=[np.array(x,'f4') for x in INN[n]];na,nb=a/a.sum(),b/b.sum();c=im/(im.sum(-1,keepdims=True)+1);wC=np.abs(na-nb).sum()*600
        da=np.abs(im-a).sum(-1)*.35+np.abs(c-na).sum(-1)*500;db=np.abs(im-b).sum(-1)*.35+np.abs(c-nb).sum(-1)*500;i2=(gaussian_filter((da<db).astype('f4'),2.2)>.5)&(idm==1);idm[i2]=2
    idm=np.where(mk,idm,0);full=fill(idm[...,None],mk)[...,0];me={}
    for k in(1,2,3,4,5):
        t=(idm==k)
        if t.sum()>400: me[k]=[round(float(x)) for x in im[t].mean(0)]
    Image.fromarray((full*50).astype('u1')).save(O+key+'m.png',optimize=True)
    jpg(im,O+key+'b.jpg',80);nm=s.tex('body','normal')
    if nm: jpg(arr(nm,768),O+key+'n.jpg',70)
    M={'b':s.mesh(f)}
    if 1: # bo'yin va ko'krak qismi: bosh teksturasi bilan
        hf=s.faces('head');L=s.tri[hf];c=s.co[s.lv[L]];u=s.uv[L];i2=s.islands(hf);y=c[...,1].max(1);sel=(y<(1.505 if 'Fem' in n else 1.556))&(u[...,1].min(1)>.05)
        ok=np.zeros(len(hf),bool)
        T=arr(s.tex('head'),256);uc=u.mean(1);px=T[(255-(uc[:,1]*255)).astype(int).clip(0,255),(uc[:,0]*255).astype(int).clip(0,255)];cc3=px/(px.sum(-1,keepdims=True)+1);k=sk/sk.sum();ok=(np.abs(cc3-k).sum(-1)<.2)&(lum(px)>50)
        if n!='Female_Adult_06': M['c']=s.mesh(hf[(i2==np.bincount(i2[sel&ok]).argmax())&sel&ok])
        op=s.faces('opacity')
    if '-g' in sys.argv: pack(O+key+'.bin',M,dict(mean=me,src=n));return
    print(key,n,'KB',pack(O+key+'.bin',M,dict(mean=me,src=n))//1024,me,{k:len(m['i'])//3 for k,m in M.items()})
def sampl(p,step,loop):
    imp(p);a=arm();sc=bpy.context.scene;f0,f1=[int(x) for x in [x for x in bpy.data.actions if x.name.startswith('Bip01|')][0].frame_range];out=[]
    fr=list(range(f0,f1+(0 if loop else 1),step))
    for t in fr:
        sc.frame_set(t);bpy.context.view_layer.update();out.append({b.name:ortho(a.matrix_world@b.matrix) for b in a.pose.bones})
    return out,(f1-f0)/30
def anim(G):
    n='Female_Adult_05' if G=='F' else 'Male_Adult_07';s=Av(n);g=G.lower();bn=s.bones;par=[];rest={b.name:ortho(s.a.matrix_world@b.matrix_local) for b in s.a.data.bones}
    for b in bn: p=s.a.data.bones[b].parent;par.append(bn.index(p.name) if p else -1)
    from mathutils import Matrix as Mx
    def loc(D): return [np.linalg.inv(D[bn[p]])@D[b] if p>=0 else D[b] for b,p in zip(bn,par)]
    def qt(M): q=Mx(M[:3,:3].tolist()).to_quaternion();return [q.x,q.y,q.z,q.w]
    rl=loc(rest);rq=np.array([qt(M) for M in rl]);rp=np.array([M[:3,3] for M in rl]);H=rest['Bip01 Pelvis'][1,3];A={};arrs={}
    AN=B0+'r/Assets/Animations/all_animations_max_motextr_';L=[('idle',f'static/{g}_idle_neutral_01',5,1),('walk',f'xy/{g}_walk_neutral',1,1),('run',f'xy/{g}_run_neutral',1,1),('sit',f'static/{g}_sit_chair_idle_neutral_01',30,0)]
    for k,f,st,lp in L:
        fr,dur=sampl(AN+f+'.max.fbx',st,lp);pv=np.array([D['Bip01 Pelvis'][:3,3] for D in fr]);Q=np.array([[qt(M) for M in loc(D)] for D in fr]);h0=pv[:,1].mean()
        # ildiz siljishini olib tashlash
        N=len(fr);t=np.arange(N)/max(1,N);
        if k in('walk','run'):
            per=N;v=(pv[-1]-pv[0])/(N-1);dist=float(np.hypot(v[0],v[2])*N);pv[:,[0,2]]-=np.outer(np.arange(N),v[[0,2]]);
        else: dist=0
        pv[:,[0,2]]-=pv[:,[0,2]].mean(0)
        for i in range(1,N): Q[i]*=np.sign((Q[i]*Q[i-1]).sum(-1,keepdims=True)+1e-9)
        A[k]=dict(n=N,d=dur,s=dist);arrs['q_'+k]=np.round(Q*32767).astype('<i2');arrs['p_'+k]=pv.astype('<f4');print(G,k,N,'kadr',round(dur,2),'s qadam',round(dist,2),'m bel',pv[:,1].min().round(3),pv[:,1].max().round(3),'yon',np.ptp(pv[:,0]).round(3),np.ptp(pv[:,2]).round(3))
    print(G,len(bn),'suyak',pack(O+('ayol' if G=='F' else 'erkak')+'.bin',{},dict(bones=[b.replace('Bip01 ','') for b in bn],par=par,anim=A,rq=rq.astype('<f4'),rp=rp.astype('<f4'),**arrs))//1024,'KB')
for t in sys.argv[sys.argv.index('--')+1:]:
    if t=='-v': continue
    k,n=t.split(':',1)
    if k=='anim': anim(n)
    else: key,n=n.split('=');(yuz if k=='yuz' else kiyim)(n,key)
