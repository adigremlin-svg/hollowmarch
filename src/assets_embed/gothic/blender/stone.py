from PIL import Image
import numpy as np
rng=np.random.default_rng(11); N=512
def oct_(k):
    g=rng.random((k,k)); im=Image.fromarray((np.tile(g,(3,3))*65535).astype('u2').astype('i4')).convert('F').resize((3*N,3*N),Image.BICUBIC); return np.asarray(im)[N:2*N,N:2*N]/65535
def fbm(a,b,p=.55):
    s=0;w=0
    for i,o in enumerate(range(a,b)): s=s+oct_(2**o)*p**i; w+=p**i
    return s/w
h=fbm(3,9,.62); r=np.abs(fbm(2,8,.55)-.5); crack=np.clip(r/.010,0,1); pits=np.clip((fbm(6,9,.8)-.36)/.10,0,1)
H=h*1.0+.10*crack+.08*pits; dx=np.roll(H,1,1)-np.roll(H,-1,1); dy=np.roll(H,1,0)-np.roll(H,-1,0)
v=.60+(dx+dy)*1.5+(h-.5)*.55; v*=.62+.38*crack; v*=.82+.18*pits; st=fbm(2,5); rgb=np.stack([v*(1.02+.05*(st-.5)),v,v*(.97-.10*(st-.5))],2)
Image.fromarray((np.clip(rgb,0,1)*255).astype('u1')).save('/tmp/work/ui/stone.webp',quality=70,method=6)
