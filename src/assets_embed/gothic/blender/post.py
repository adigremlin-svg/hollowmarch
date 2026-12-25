from PIL import Image, ImageFilter
import numpy as np
def load(n): return np.asarray(Image.open(f'/tmp/work/ui/{n}.png')).astype('f4')/255
def curve(a,g=1.0,gain=1.0,c=.35):
    r=np.clip(a[...,:3]*gain,0,1)**g; r=r*(1-c)+(r*r*(3-2*r))*c; a=a.copy(); a[...,:3]=r; return a
def save(a,n,q=88,size=None):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(f'/tmp/work/ui/{n}.webp',quality=q,alpha_quality=92,method=6); im.save(f'/tmp/work/ui/{n}_f.png')
for n,g,k in (('hud',1.12,1.12),('frame',1.15,1.1),('btn',1.15,1.1),('btnr',1.15,1.1),('slot',1.15,1.15),('round',1.15,1.15),('bar',1.1,1.15),('head',1.05,1.15)): save(curve(load(n),g,k),n)
a=curve(load('logo'),1.0,1.35,.5); h,w=a.shape[:2]; y=np.linspace(0,1,h)[:,None,None]; t=np.clip((y-.1)/.68,0,1)
top=np.array([1.12,1.0,.84]); mid=np.array([1.05,.78,.5]); bot=np.array([.85,.24,.12]); col=np.where(t<.5,top+(mid-top)*t*2,mid+(bot-mid)*(t*2-1)); xx=np.abs(np.linspace(-1,1,w))[None,:,None]; a[...,:3]*=np.where((y>.8)&(xx<.94),1,col)
# ember glow behind the letters
al=Image.fromarray((a[...,3]*255).astype('u1')).resize((w//4,h//4)); gl=np.asarray(al.filter(ImageFilter.GaussianBlur(7)).resize((w,h),Image.BILINEAR)).astype('f4')/255*.75; ex=np.clip((1-np.abs(np.linspace(-1,1,w)))/.10,0,1)[None,:]*np.clip((1-np.abs(np.linspace(-1,1,h)))/.30,0,1)[:,None]; gl=gl*ex*ex*(3-2*ex)
A=a[...,3:]; oa=A[...,0]+gl*(1-A[...,0]); rgb=(a[...,:3]*A+np.array([.42,.05,.02])*(gl*(1-A[...,0]))[...,None])/np.maximum(oa,1e-4)[...,None]; save(np.dstack([rgb,oa]),'logo',86)
# slate and leather behind the windows: seamless value noise
rng=np.random.default_rng(5); N=384
def fbm(o0,o1,s=0):
    out=np.zeros((N,N))
    for o in range(o0,o1):
        k=2**o; g=rng.random((k,k)); im=Image.fromarray((np.tile(g,(3,3))*255).astype('u1')).resize((3*N,3*N),Image.BICUBIC); out+=np.asarray(im).astype('f4')[N:2*N,N:2*N]/255*(.6**(o-o0))
    return (out-out.min())/(out.max()-out.min())
hgt=fbm(2,8)*.7+fbm(6,9)*.3; dx=np.roll(hgt,1,1)-np.roll(hgt,-1,1); dy=np.roll(hgt,1,0)-np.roll(hgt,-1,0); l=np.clip(.5+(dx+dy)*2.2,0,1); cr=np.abs(fbm(2,7)-.5); crack=np.clip(cr/.012,0,1)*.4+.6
v=(.55+.45*l)*(.7+.5*fbm(2,5))*crack; rgb=v[...,None]*np.array([31,27,26])*1.25; Image.fromarray(np.clip(rgb,0,255).astype('u1')).save('/tmp/work/ui/slate.webp',quality=72,method=6)
import os; print({f:os.path.getsize('/tmp/work/ui/'+f)//1024 for f in os.listdir('/tmp/work/ui') if f.endswith('webp')})
