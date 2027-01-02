"""python veil_pack.py OUT: the renders of veil.py and portraits.py as game files (l_*.webp; the light ones hold one grey channel)"""
import sys, os, glob, numpy as np
from PIL import Image, ImageFilter
L='/tmp/work/liv'; O=sys.argv[1]; op=lambda n:Image.open(f'{L}/v_{n}.png')
def put(im,n,q=78,**k): im.save(f'{O}/{n}.webp',quality=q,method=6,**k); print(n,im.size,os.path.getsize(f'{O}/{n}.webp'))
def wrapblur(im,r,wy):  # blur that knows the picture goes on past its edge
    w,h=im.size; S=Image.new('L',(w*3,h*3)); [S.paste(im,(i*w,j*h)) for i in range(3) for j in (range(3) if wy else (1,))]; return S.filter(ImageFilter.GaussianBlur(r)).crop((w,h,2*w,2*h))
def light(n,size,r,k,wy=False,q=74,gain=1):
    im=op(n).convert('L').resize(size,Image.LANCZOS); a=np.asarray(im).astype(float)
    a=a*gain
    if k: a=a+np.asarray(wrapblur(im,r,wy)).astype(float)*k
    im=Image.fromarray(a.clip(0,255).astype('uint8')); put(Image.merge('RGB',(im,)*3),'l_'+n,q)
a=np.asarray(op('vortex').convert('L').resize((384,384),Image.LANCZOS)).astype(float); lo,hi=np.percentile(a,(12,99.3)); a=255*((a-lo)/(hi-lo)).clip(0,1)**1.35; put(Image.merge('RGB',(Image.fromarray(a.astype('uint8')),)*3),'l_vortex',76); light('line',(256,256),5,1.0); light('char',(256,256),2,.15); light('shield',(768,384),3,1.1); light('oath',(320,320),4,1.0); light('pool',(256,256),0,0,gain=.55)
put(op('shards').convert('RGBA').resize((240,348),Image.LANCZOS),'l_shards',80,alpha_quality=85)
def glow(im,r,k):  # what burns lights the stone beside it
    a=np.asarray(im).astype(float); rgb,al=a[...,:3],a[...,3:]; hot=rgb*al/255*(rgb[...,:1]>150); g=np.asarray(Image.fromarray(hot.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)*k; A=np.maximum(al,g.max(2,keepdims=True)); C=np.where(A>0,(rgb*al/255+g)*255/np.maximum(A,1),0); return Image.fromarray(np.concatenate([C.clip(0,255),A.clip(0,255)],2).astype('uint8'))
S=Image.new('RGBA',(512,360)); [S.paste(glow(op(f'crack{i}').convert('RGBA').resize((512,179),Image.LANCZOS),7,.8),(0,i*180)) for i in (0,1)]; put(S,'l_crack',80,alpha_quality=80)
put(glow(op('coals').convert('RGBA').resize((192,192),Image.LANCZOS),6,.8),'l_coals',80,alpha_quality=80)
m=op('motes').convert('RGBA'); S=Image.new('RGBA',(512,64)); [S.paste(m.crop((i*m.height,0,(i+1)*m.height,m.height)).resize((60,60),Image.LANCZOS),(i*64+2,2)) for i in range(8)]; put(S,'l_motes',86,alpha_quality=90)
put(op('cell').convert('RGB').resize((104,104),Image.LANCZOS),'l_cell',96); put(op('thumb').convert('RGBA').resize((72,72),Image.LANCZOS),'l_thumb',88); put(op('track').convert('RGBA').resize((320,40),Image.LANCZOS),'l_track',86); put(op('arrow').convert('RGBA').resize((48,48),Image.LANCZOS),'l_arrow',88)
for f in sorted(glob.glob('/tmp/work/port/p_*.png')): put(Image.open(f).convert('RGB').resize((260,320),Image.LANCZOS),'pt_'+os.path.basename(f)[2:-4],80)
