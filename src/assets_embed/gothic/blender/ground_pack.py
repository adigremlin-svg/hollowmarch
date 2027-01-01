"""python ground_pack.py OUT: fine grime over the renders of ground_tex.py, the level of light each place was tuned for, then webp"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
G=dict(moss=((50,45,29),19,.5),salt=((203,178,139),34,.35),mud=((52,48,36),27,.5),basalt=((48,33,31),32,.35),frost=((98,122,144),38,.3),cobble=((68,68,66),33,.45),crypt=((74,73,72),21,.55),cave=((49,43,40),21,.5),glass=((128,122,122),58,.4))
def noise(n,lo,hi,seed,p=1.0):
    g=np.random.default_rng(seed); f=np.fft.fft2(g.normal(size=(n,n))); k=np.fft.fftfreq(n)*n; r=np.hypot(*np.meshgrid(k,k)); h=np.fft.ifft2(f*np.where((r>=lo)&(r<=hi),1/np.maximum(r,1)**p,0)).real; return h/h.std()
def tone(n):
    m,sd,k=G[n]; a=np.asarray(Image.open(f'/tmp/work/gnd/{n}.png').convert('RGB').filter(ImageFilter.MedianFilter(5 if n=='glass' else 3))).astype(float); N=a.shape[0]; s=len(n)*7+ord(n[0])
    d=noise(N,3,N//8,s,.95)*.10+noise(N,24,N//9 if n in('glass','crypt') else N//3,s+1,.5)*.05+np.minimum(noise(N,2,N//6,s+2,1.2),0)*.07; a=a*np.clip(1+d*k*2,.35,1.5)[...,None]
    l=a.mean(2,keepdims=True); c=l.std(); mu=a.mean((0,1)); t=np.array(m,float); chroma=mu/mu.mean(); want=t/t.mean(); a=a*(want/chroma)**.55  # leans to the colour the region's light was set for
    l=a.mean(2); g=np.clip(sd/max(l.std(),1),.5,1.6); a=(a-a.mean())*g+t.mean(); lo=a.min(2,keepdims=True); a=np.where(a<14,14*np.exp((a-14)/14),a); return Image.fromarray(np.clip(a,0,255).astype('uint8'))
if __name__=='__main__':
    for n in G:
        if not os.path.exists(f'/tmp/work/gnd/{n}.png'): continue
        f=f'{sys.argv[1]}/g_{n}.webp'; im=tone(n)
        if n=='moss': a=np.asarray(im).astype(float); l=a.mean(2,keepdims=True); im=Image.fromarray(np.clip(l+(a-l)*.72,0,255).astype('uint8'))  # fallen leaves, not embers
        im.save(f,quality=int(os.environ.get('Q','74')),method=6); print(n,im.size,os.path.getsize(f))
