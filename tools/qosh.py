import os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
B=os.environ.get('ROCKETBOX','rocketbox')+'/';a=np.asarray(Image.open(B+'extra0.png')).astype('f4');S=768;k=S/644
z=Image.new('L',(S,S),0);d=ImageDraw.Draw(z)
P=[(186,212),(212,212),(214,250),(240,268),(262,262),(276,236),(300,228),(345,228),(370,236),(384,262),(408,268),(430,250),(434,212),(460,212),(459,290),(434,332),(390,352),(322,358),(258,352),(212,332),(188,290)]
P=[(x*k,y*k) for x,y in P];d.polygon(P,fill=255)
d.ellipse([(322-44)*k,(253-11)*k,(322+44)*k,(253+13)*k],fill=0)
z=np.asarray(z.filter(ImageFilter.GaussianBlur(4))).astype('f4')/255
mu=Image.new('L',(S,S),0);ImageDraw.Draw(mu).polygon([(x*k,y*k) for x,y in [(268,254),(278,238),(300,228),(322,232),(344,228),(366,238),(376,254),(358,247),(340,244),(322,245),(304,244),(286,247)]],fill=235);mu=np.asarray(mu.filter(ImageFilter.GaussianBlur(2.2))).astype('f4')
w=Image.new('L',(S,S),255);d=ImageDraw.Draw(w)
for x in(273,368): d.ellipse([(x-32)*k,(155)*k,(x+32)*k,(199)*k],fill=0)
d.ellipse([(322-46)*k,(238)*k,(322+46)*k,(270)*k],fill=0);d.ellipse([(322-26)*k,(214)*k,(322+26)*k,(234)*k],fill=0);d.rectangle([0,0,215*k,S],fill=0);d.rectangle([430*k,0,S,S],fill=0)
w=np.asarray(w.filter(ImageFilter.GaussianBlur(9))).astype('f4')/255
o=np.zeros((S,S,3),'f4');o[...,0]=128+(a[...,0]-128)*w;o[...,1]=np.maximum(a[...,1]*z,mu)
Image.fromarray(o.clip(0,255).astype('u1')).resize((512,512),Image.LANCZOS).save(B+'out/qosh.jpg',quality=88)
