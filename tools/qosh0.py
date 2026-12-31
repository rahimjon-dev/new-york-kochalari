import os
import sys,glob
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
B=os.environ.get('ROCKETBOX','rocketbox')+'/';R=B+'r/Assets/Avatars/'
def T(p,S=768): return np.asarray(Image.open(R+p).convert('RGB').resize((S,S),Image.LANCZOS)).astype('f4')
L=lambda a:a@np.array([.3,.59,.11])
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
S=768;Y,X=np.mgrid[0:S,0:S]/S
def ajin(p):
    a=L(T(p));lo=G(a,11);d=np.clip(a/(lo+4),.6,1.35);d=G(d,.6)
    # faqat yuz sohasi, qosh va og'iz chetda qoladi
    m=ss(.24,.31,X)*ss(.76,.69,X)*ss(.09,.14,Y)*ss(.5,.44,Y);return 1+(d-1)*m
out=np.zeros((S,S,3),'f4');out[...,0]=ajin('Professions/Business_Male_07/Textures/'+glob.glob(R+'Professions/Business_Male_07/Textures/*head_color.tga')[0].split('/')[-1])*128
im=T('Adults/Male_Adult_15/Textures/m204_head_color.tga');l=L(im);sk=np.median(l[int(.33*S):int(.37*S),int(.36*S):int(.42*S)]);al=ss(.12,.62,(sk-l)/sk)
out[...,1]=al*255
f=glob.glob(R+'Adults/Female_Adult_02/Textures/*head_color.tga')[0];out[...,2]=ajin(f[len(R):])*128
Image.fromarray(out.clip(0,255).astype('u1')).save(B+'extra0.png')
o=np.concatenate([out[...,0],out[...,1],out[...,2],l],1);Image.fromarray(o.clip(0,255).astype('u1')).save(B+'extra_v.png')
