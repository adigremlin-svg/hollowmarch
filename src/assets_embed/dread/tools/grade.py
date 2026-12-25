# grade.py : darkens and dirties the Meshy textures: colour ramp by luminance, local contrast, grime, dried blood; saves base + a small glow mask
import sys,json,numpy as np
from PIL import Image,ImageFilter
G=json.load(open(sys.argv[1])); D=sys.argv[2]
def noise(rs,n,o):
    a=np.zeros((n,n),np.float32); t=0
    for c,w in o: a+=np.asarray(Image.fromarray((rs.rand(c,c)*255).astype(np.uint8)).resize((n,n),Image.BICUBIC),np.float32)/255*w; t+=w
    return a/t
for k,g in G.items():
    if len(sys.argv)>3 and k not in sys.argv[3:]: continue
    im=Image.open(f'{D}/{k}_base.img').convert('RGB'); a=np.asarray(im,np.float32)/255; n=a.shape[0]; rs=np.random.RandomState(7); hole=a.max(2)<.012
    mx,mn=a.max(2),a.min(2); sat=(mx-mn)/(mx+1e-4); r,gg,b=a[...,0],a[...,1],a[...,2]
    glow=np.zeros_like(mx)
    if g.get('glow'):
        q=g['glow']; w={'red':(r>b*1.6)&(r>gg*1.25),'violet':(r>gg*1.35)&(b>gg*1.35),'cyan':(b>r*1.12)&(gg>r*1.1)}[q[0]]; glow=np.clip((mx-q[1])/(1-q[1])*1.6,0,1)*w*(sat>q[2])
    l=a@np.array([.3,.59,.11],np.float32); L=np.clip(l*g.get('gain',1),0,1)
    li=Image.fromarray((L*255).astype(np.uint8)); f=lambda s:np.asarray(li.filter(ImageFilter.GaussianBlur(s)),np.float32)/255
    L=np.clip(L+(L-f(2))*1.1+(L-f(10))*.8,0,1); L=np.clip((L-.5)*g.get('con',1.15)+.48,0,1); L=.075+.925*L
    d,m,h=[np.array(x,np.float32)/255 for x in g['duo']]; t=L[...,None]; duo=np.where(t<.5,d+(m-d)*t*2,m+(h-m)*(t*2-1))
    c=a*(L/(l+.02))[...,None]; c=np.clip(L[...,None]+(c-L[...,None])*g.get('sat',.7),0,1); c=c*(1-g['a'])+duo*g['a']
    if g.get('swap'): w=((b>r*1.35)&(b>gg*1.02)&(sat>.3))[...,None]; w=np.asarray(Image.fromarray((w[...,0]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)),np.float32)[...,None]/255; c=c*(1-w)+np.array(g['swap'],np.float32)/255*(L[...,None]*2.2+.12)*w
    N=noise(rs,n,[(9,1),(24,.8),(70,.6),(200,.4)]); N=(N-N.min())/(N.max()-N.min()); gr=g.get('grime',.35); c*=(1-gr*np.clip((N-.42)*3,0,1))[...,None]
    bl=g.get('blood',0)
    if bl: B=noise(np.random.RandomState(3),n,[(12,1),(40,.9),(130,.7)]); B=(B-B.min())/(B.max()-B.min()); w=np.clip((B-(.72-bl*.22))*9,0,1)[...,None]*.82; c=c*(1-w)+np.array([.26,.03,.025])*(L[...,None]*1.3+.3)*w
    if g.get('glow'): col=np.array(g['glow'][3],np.float32)/255; w=glow[...,None]; c=c*(1-w*.7)+col*w*.7
    c=np.clip(c,0,1); Image.fromarray((c*255).astype(np.uint8)).save(f'{D}/{k}.webp',quality=80,method=6)
    import os
    if os.path.exists(f'{D}/{k}_normal.img'): Image.open(f'{D}/{k}_normal.img').convert('RGB').resize((512,512),Image.LANCZOS).save(f'{D}/{k}_n.webp',quality=78,method=6)
    if g.get('glow'): Image.fromarray((np.clip(col*glow[...,None],0,1)*255).astype(np.uint8)).resize((384,384),Image.BILINEAR).save(f'{D}/{k}_e.webp',quality=70,method=6)
    print(k,round(float(c[~hole].mean()),3),round(float(glow.mean()),4))
