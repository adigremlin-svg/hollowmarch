"""python living_pack.py OUT [names]: the renders of living.py, story.py and relief_icons.py (u_roll, u_swap, u_edit) as game files"""
import sys, os, io, json, base64, numpy as np
from PIL import Image, ImageFilter
L='/tmp/work/liv'; O=sys.argv[1]; J=sys.argv[2:]
op=lambda n:Image.open(f'{L}/{n}.png')
def put(im,n,q=80,**k): im.save(f'{O}/{n}.webp',quality=q,method=6,**k); print(n,im.size,os.path.getsize(f'{O}/{n}.webp'))
def flame():  # 16 looping pictures, 4 x 4, black is nothing (the game adds the light up)
    F=[np.asarray(op(f'flame_{i:02d}').convert('RGB')).astype(float) for i in range(22)]; w,h=96,192; S=Image.new('RGB',(w*4,h*4))
    for i in range(16):
        a=F[i] if i>=6 else F[i]*(i/6)+F[i+16]*(1-i/6); im=Image.fromarray(a.clip(0,255).astype('uint8')).resize((w,h),Image.LANCZOS); m=np.ones((h,w,1)); m[:2]=m[-2:]=0; m[:,:2]=m[:,-2:]=0; S.paste(Image.fromarray((np.asarray(im)*m).astype('uint8')),(i%4*w,i//4*h))
    put(S,'l_flame',80)
def orb():
    S=Image.new('RGBA',(512,512))
    for i in range(16): S.paste(op(f'orb_{i:02d}').convert('RGBA').resize((124,124),Image.LANCZOS),(i%4*128+2,i//4*128+2))
    put(S,'l_orb',82,alpha_quality=80)
def liquids():
    for n,s,q in (('lava',512,78),('sea',512,72),('ice',768,74)): put(op(n).convert('RGB').resize((s,s),Image.LANCZOS),'l_'+n,q)
    put(op('sea_n').convert('RGB').resize((256,256),Image.LANCZOS),'l_sean',80); a=op('foam').convert('RGBA').resize((384,384),Image.LANCZOS).split()[3]; put(Image.merge('RGB',(a,a,a)),'l_foam',55)
def stains():  # 4 blood, 3 ichor, 2 scorch in one sheet of 4 x 3
    K=['blood_0','blood_1','blood_2','blood_3','ichor_0','ichor_1','ichor_2','scorch_1','scorch_2']; S=Image.new('RGBA',(640,480))
    for i,k in enumerate(K): S.paste(op(k).convert('RGBA').resize((156,156),Image.LANCZOS),(i%4*160+2,i//4*160+2))
    put(S,'l_stain',80,alpha_quality=75)
def light():  # danger disc and rim, the circle, the shaft: one channel each is enough
    def soft(im,r,k): g=np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(float); a=np.asarray(im).astype(float); return Image.fromarray((a+g*k).clip(0,255).astype('uint8'))
    for n,s,r,k in (('tele_disc',320,5,.25),('tele_rim',320,4,1.1),('circle',384,4,1.0),('beam',256,0,0)):
        im=op(n).convert('L').resize((s,s),Image.LANCZOS); im=soft(im,r,k) if k else im; put(Image.merge('RGB',(im,)*3),'l_'+n,74)
def maps():
    put(op('vellum').convert('RGB').resize((256,256),Image.LANCZOS),'l_vellum',70); put(Image.open('/tmp/work/tex/ashlar.png').convert('RGB').resize((128,128),Image.LANCZOS),'l_wallst',74)
    m=op('marks').convert('RGBA'); n=m.width//m.height; h=56; put(m.resize((h*n,h),Image.LANCZOS),'l_marks',86,alpha_quality=90)
def story():
    for n in ('bramble','prism','stone','fire','crown','dawn','maelis'):
        im=op('st_'+n).convert('RGB'); a=np.asarray(im).astype(float)/255; lum=a.max(2,keepdims=True); hi=Image.fromarray(((a*np.clip((lum-.62)/.38,0,1))*255).astype('uint8')); w=im.width
        b=sum(np.asarray(hi.filter(ImageFilter.GaussianBlur(w*q))).astype(float)/255*k for q,k in ((.008,.35),(.03,.40),(.09,.45)))  # what is bright spills over, as in an eye used to the dark
        o=1-(1-a)*(1-b.clip(0,1)); y,x=np.mgrid[-1:1:im.height*1j,-1:1:im.width*1j]; o*=(1-.34*np.clip(np.hypot(x*.8,y*.9)-.35,0,1)**1.5)[...,None]; o=(o+np.random.default_rng(3).normal(0,.006,o.shape[:2])[...,None]).clip(0,1); put(Image.fromarray((o*255).astype('uint8')).resize((960,440),Image.LANCZOS),'st_'+n,76)
def icons():
    D=json.load(open(O+'/relief.json'))
    for k in ('u_roll','u_swap','u_edit'):
        im=Image.open(f'/tmp/work/icn/k_{k}.png').convert('RGBA'); s=Image.new('RGBA',im.size,(0,0,0,0)); s.putalpha(im.split()[3].filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2.5)).point(lambda v:int(v*.8))); s.alpha_composite(im); b=io.BytesIO(); s.resize((92,92),Image.LANCZOS).save(b,'WEBP',quality=78,method=6,alpha_quality=80); D[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    json.dump(D,open(O+'/relief.json','w'),separators=(',',':')); print('relief',len(D))
for f in J or ('flame','orb','liquids','stains','light','maps','story','icons'): globals()[f]()
