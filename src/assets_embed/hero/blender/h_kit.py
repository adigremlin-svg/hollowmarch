"""v142 heroes: shared skeletons, a human face, class clothes. Uses the v140 sculpting kit (assets_embed/foes/blender)."""
import os,sys; sys.path.insert(0,os.environ.get('FOEKIT','/tmp/work/foes'))
from parts import *; import mats; from mats import V,D
S=math.sin;Cs=math.cos
def ring(c,rx,n=13,rz=None,ax='y',a0=0,a1=6.2832): rz=rz or rx; return [np.array(c)+(A(S(a)*rx,0,Cs(a)*rz) if ax=='y' else A(S(a)*rx,Cs(a)*rz,0)) for a in np.linspace(a0,a1,n)]
def man(f): f.human(H=1.9,leg=.49,sh=.205,hip=.086,arm=(.285,.265),foot=.15); f.sex='m'; return f
def woman(f): f.human(H=1.84,leg=.505,sh=.172,hip=.084,arm=(.275,.262),foot=.145); f.sex='f'; return f
def body(f,sex): return man(f) if sex=='m' else woman(f)
def legs(f,m,ms,u=.088,w=.046,boot='boot',cuff=True):
    for q,c in LR:
        leg(f,m,c,q,u=u,w=w,ms=ms); foot(f,boot,c,q,'boot',1.08)
        if cuff: e,h=f.J(c+'l'),f.J(c+'t'); f.cap(e+(h-e)*.48,e+(h-e)*.97,.058*f.H/1.9,.052*f.H/1.9,c+'l',boot,.008); f.tube(ring(e+(h-e)*.47,.064*f.H/1.9,11),.010,.010,c+'l',boot,.004,11); [f.tube(ring(e+(h-e)*t,.061*f.H/1.9,9),.007,.007,c+'l','strap',.002,9) for t in (.62,.80)]
def hface(f,m='skin',sex='m',s=1.0,eye='iris',hair='hair',brow=1,mouth=0,beard=0):
    """a human head made to be seen close on the title screen"""
    o=hc(f,.10,.012); K=s*f.H/1.9; w=1.0 if sex=='m' else .92; fm=sex!='m'; es=1.16 if fm else 1.0; brow=brow*(.62 if fm else 1); lw=.78 if fm else 1; P=lambda x,y,z:o+A(x*w,y,z)*K
    f.ell(P(0,.035,-.018),A(.080*w,.094,.100)*K,'HD',m,.03*K); f.ell(P(0,-.030,.030),A((.058 if fm else .064)*w,.070 if fm else .072,.066)*K,'HD',m,.03*K); f.ell(P(0,-.085,.056),A((.040 if sex=='m' else .030)*w,.026,.036)*K,'HD',m,.030*K)
    for q in (1,-1):
        f.cap(P(q*(.055 if fm else .062),-.042,.008),P(q*(.022 if fm else .030),-.090,.050),(.016 if fm else .020)*K,(.013 if fm else .017)*K,'HD',m,.028*K)               # jaw line
        f.ell(P(q*.046,-.030,.066),A(.020,.017,.020)*K,'HD',m,.022*K)                            # cheek bone
        f.cap(P(q*.014,.018,.088),P(q*.052,.021,.071),(.0095 if sex=='m' else .007)*K,.007*K,'HD',m,.014*K)   # brow
        f.ell(P(q*.031,-.002,.096),A(.0185,.0115*es,.016)*K,'HD',m,.010*K,'-')                     # socket
        f.ell(P(q*.0285,-.002,.0752),A(.0112,.0092*es,.0122)*K,'HD','eyew',.0008); f.ell(P(q*.0285,-.0015,.0858),A(.0058,.0066*es,.0034)*K,'HD',eye,.0005)
        f.tube([P(q*.014,-.0085,.0875),P(q*.029,-.0135*es,.0880),P(q*.0455,-.005,.0755)],.0042*K,.0046*K,'HD',m,.004,6); f.ell(P(q*.0455,-.002,.0700),A(.0060,.0085,.0070)*K,'HD',m,.004*K)
        f.tube([P(q*.015,-.001,.0865),P(q*.030,.0088*es,.0880),P(q*.046,.001*es,.0775)],.0036*K,.0030*K,'HD','lash',.001,5)
        f.tube([P(q*.013,.022,.0945),P(q*.034,.029,.0905),P(q*.055,.021,.072)],.0052*K*brow,.0032*K*brow,'HD',hair,.002,5)
        f.ell(P(q*.080,-.008,-.008),A(.009,.024,.016)*K,'HD',m,.006*K,rot=(0,q*-22,0))
    f.cap(P(0,.012,.090),P(0,-.026,.106),.0075*K,.0095*K,'HD',m,.012*K); f.ell(P(0,-.030,.106),A(.0105,.0085,.0105)*K,'HD',m,.007*K)
    for q in (1,-1): f.ell(P(q*.011,-.033,.098),A(.0070,.0062,.0085)*K,'HD',m,.005*K)
    z=.0935; f.tube([P(.021*lw,-.0585,z-.007),P(.008,-.0548,z),P(0,-.056,z+.001),P(-.008,-.0548,z),P(-.021*lw,-.0585,z-.007)],.0036*K,.0036*K,'HD','lip',.003,7); f.tube([P(.017*lw,-.0605,z-.006),P(0,-.0640,z),P(-.017*lw,-.0605,z-.006)],.0044*K,.0044*K,'HD','lip',.003,5)
    if beard:
        for i in range(9): a=(i-4)*.30; f.horn([P(S(a)*.058,-.070+.018*abs(S(a)),.030+Cs(a)*.046),P(S(a)*.066,-.105,.036+Cs(a)*.052),P(S(a)*.040,-.105-beard*(1-.5*abs(S(a))),.045+Cs(a)*.050)],.020*K,.003,'HD',hair,5,4)
    return P
def hairlong(f,P,m='hair',L=.34,chain=True,part=1):
    """long hair: a cap and locks that hang on their own chain"""
    o=P(0,0,0); K=f.H/1.9; f.ell(P(0,.050,-.026),A(.088,.094,.103)*K,'HD',m,.006,cut=[((0,-1,0),.050*K),((0,0,1),.082*K)]); [f.tube([P(q*.004,.128,.030),P(q*.040,.108,.058),P(q*.072,.050,.046),P(q*.080,-.02,.022)],.019*K,.014*K,'HD',m,.014) for q in (1,-1)]; f.ell(P(0,.0,-.070),A(.080,.090,.050)*K,'HD',m,.02)
    ch=f.chain('hair','HD',[P(0,.03,-.085),P(0,-.13,-.115),P(0,-.13-L,-.125)],3,amp=4,freq=1.2,trail=.35)
    for i in range(7): x=(i-3)*.026; f.horn([P(x*.9,.05,-.085+abs(x)*.3),P(x*1.5,-.12,-.105+abs(x)*.45),P(x*1.4,-.13-L*(1-.12*(i%3)),-.118+abs(x)*.3)],.027*K,.005,ch,m,6,6,.06,.7)
    for q in (1,-1): f.horn([P(q*.070,.05,.035),P(q*.092,-.07,.030),P(q*.085,-.22,.045)],.020*K,.004,'HD',m,5,5,.05,.7)
def strip(f,a,b,w0,w1,bone,m,**k): f.rag(a,b,w0,w1,bone,m,**k)
def frontcloth(f,m,y=.06,L=.60,w0=.075,w1=.11,z=.155,bone='H',name='tab',torn=.12,back=False,seed=3,amp=3):
    """a hanging cloth on its own chain, front or back of the belt"""
    H=f.H/1.9; h=f.J('H'); q=-1 if back else 1; a=h+A(0,y,q*z)*H; b=h+A(0,y-L,q*(z+.07))*H; ch=f.chain(name,bone,[a,(a+b)/2,b],3,amp=amp,freq=1.2,trail=-.18*q if not back else .3,ax='x'); f.rag(a,b,w0*H,w1*H,ch,m,seed,4,7,n=(0,0,q),belly=.02,torn=torn); return ch
C={}
def fig(**k):
    def w(fn): C[fn.__name__]=(fn,k); return fn
    return w
def emblem(f,o,pts,m,bone,r=.006): f.tube([np.array(o)+A(*p) for p in pts],r,r,bone,m,.002,len(pts)*2)
def gem(f,c,r,bone,m='gem',d=(0,0,1)): f.spike(np.array(c)-A(*d)*r*.4,d,r*1.5,r,bone,m,6,.35); 
