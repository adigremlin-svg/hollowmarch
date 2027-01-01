"""v139 the people of the five towns. python townsfolk.py base ROLE   -> the repainted body with its dye mask
python townsfolk.py parts  -> what each town wears over it (one picture for all)
Towns: 1 Cinderwatch (ember wardens), 2 Saltreach (harbour), 3 Stillhold (monastery), 4 Emberfall (war camp by the lava), 5 Lastlight (frozen sea)"""
from heroes import *
import kit
ROLES=['smith','healer','elder','guard','captain','peddler']
def prep(name):
    """the body every town starts from: repainted, old hats and helmets gone"""
    c=begin(name); px=c['px']; h,s,v=hsv(px); Z=np.zeros(px.shape[:2],np.float32); A=Z; B=Z; bn=lambda a,b,c1: soft((band(h,a,b)>0)&c1).astype(np.float32) if 0 else soft(((band(h,a,b)>0)&c1).astype(np.float32))
    if name=='smith': A=bn(.93,.08,(s>.25)&(v<.36)&(px[...,0]<.34)); B=bn(.08,.2,(s>.25)&(v<.5))
    if name=='healer': A=soft(((s<.24)&(v>.60)).astype(np.float32)); B=bn(.05,.2,(s>.10)&(s<.36)&(v<.66)&(v>.25))
    if name=='elder': A=bn(.58,.75,(s>.2)&(v<.6)); B=soft(((s<.14)&(v>.3)&(v<.66)).astype(np.float32))
    if name=='guard': A=bn(.95,.04,(s>.4)&(v<.6))
    if name=='captain': A=bn(.90,.03,(s>.55)&(v<.75))
    c['px']=contrast(px,1.22 if name!='healer' else 1.1,.33,1.0 if name!='peddler' else .78); 
    if name=='smith': resize(c,['LeftHand','LeftHandMiddle4'],.9); resize(c,['RightHand','RightHandMiddle4'],.9); resize(c,['Head','HeadTop_End','headfront'],.95)
    if name=='guard': drop(c,lambda p,b,q:p.z>17.35 and b in('Head','HeadTop_End','headfront') and (min(q)>.42 or p.z>17.75))
    refit(c); m=np.stack([A,B*(1-A),Z],-1); return c,m
GLOW={}
def base(name):
    c,m=prep(name); glow=None
    if name=='peddler':
        h,s,v=hsv(c['px']); g=soft(((band(h,.08,.16)>0)&(v>.86)&(s>.15)&(s<.6)).astype(np.float32),1)*.0
    finish(c,'/tmp/work/'+name,512,glow=glow,wear=.35,mask=m if name!='peddler' else None)
# ------------------------------------------------------------------------------------------------ things to wear
class Fig:
    """measures of one figure, so the same hat fits every head"""
    def __init__(f,name):
        f.c,_=prep(name); f.fit=f.c['fit']; B=f.c['B']; f.B=B; f.cy={'smith':.55,'healer':.25,'elder':.25,'guard':.1,'captain':-.35}[name]; f.brow={'smith':16.3,'healer':17.6,'elder':17.75,'guard':17.4,'captain':17.55}[name]; f.top={'smith':17.3,'healer':19,'elder':19,'guard':18.9,'captain':19}[name]; f.r={'smith':1.02,'healer':1.28,'elder':1.25,'guard':1.18,'captain':1.22}[name]; f.neck=B['Neck'].z; f.sh=B['LeftArm'].z; f.name=name
    def head(f): return at(0,f.cy,f.brow,s=f.r)   # inside: the head is a ball of radius 1 whose brow is at z 0, its top at about 1.25
    def torso(f,z,off=.12): return lambda a: max(.6,min(3.2,f.fit.r(a,z,0,f.cy)))+off
def bandz(r,z,h,m,n=14,out=.10,sy=1.08): lathe([(r,z-h),(r+out,z-h*.7),(r+out,z+h*.7),(r,z+h)],m,n,sy=sy)
def dome(m,r=1.1,h=1.35,n=14,pts=5,z=0,sy=1.08,sharp=1.0,warp=None): lathe([(r*math.cos(t)**sharp if t<1.5 else .01,z+h*math.sin(t)) for t in [i/pts*math.pi/2 for i in range(pts+1)]],m,n,sy=sy,warp=warp)
def brimmed(m,r0,r1,z,w=None,n=20,sy=1.08,th=.07): lathe([(r0,z+.05),((r0+r1)/2,z),(r1,z)],m,n,sy=sy,thick=th,warp=w)
def veil(m,a0,z0,z1,r0,r1,n=12,rows=4,torn=0,th=.06):
    """cloth hanging round the back of the head, open in front by a0"""
    def fn(u,v): a=a0+(math.tau-2*a0)*u; r=r0+(r1-r0)*v**.8; z=z0+(z1-z0)*v; z-=torn*abs(math.sin(u*19))*(v>.99); return (r*math.sin(a)*(1+.03*math.sin(u*30)*v),-r*1.05*math.cos(a)+.05*v,z)
    grid(fn,n,rows,m,thick=th)
def hoodie(m,open_=.95,z=1.45,low=-1.3,r=1.25,n=12,lip=.12,th=.08):
    """a hood: dome joined to a veil, peaked over the brow"""
    def fn(u,v):
        a=open_+(math.tau-2*open_)*u; t=v; zz=z*math.cos(min(1,t*1.9)*math.pi/2) if t<.526 else low*(t-.526)/.474; rr=r*math.sin(min(1,t*1.9)*math.pi/2) if t<.526 else r*(1+.18*(t-.526)/.474); f=max(0,1-min(u,1-u)*6); return (rr*math.sin(a*(1-.25*f*(1-t))) ,-rr*1.12*math.cos(a*(1-.25*f*(1-t)))-lip*f*1.6*(1-t)+.08,zz)
    grid(fn,n,7,m,thick=th)
def mantle(f,m,drop_=1.9,r=2.7,torn=.35,trim=None,rows=4,a0=0.0,off=.18,fold=.10,n=20):
    """a short cloak over the shoulders, laid on the body"""
    z0=f.neck+.25; 
    def fn(u,v):
        a=a0+(math.tau-2*a0)*u; k=v**.75; R0=1.05; rr=R0+(r-R0)*k; x=rr*math.sin(a)*1.12; y=f.cy*.6-rr*.80*math.cos(a)+.15; z=z0-drop_*(.15*v+.85*v**2.0)-.25*abs(math.sin(a))*v; h=f.fit.t.ray_cast(Vector((x,y,z0+4)),Vector((0,0,-1)),9); 
        if h[0] is not None and h[0].z<z0+.9 and v<.97: z=max(z,h[0].z+off)
        q=f.fit.near((x,y,z)); rr2=fold*math.sin(u*math.tau*6)*v; x+=rr2*math.sin(a); y-=rr2*math.cos(a)
        if v>.99: z-=torn*abs(math.sin(u*27.3))
        return (x,y,z)
    with on('Spine2'):
        grid(fn,n,rows,m,wrap=a0==0,thick=.09)
        if trim: tube([fn(i/n,.0) for i in range(n+(0 if a0==0 else 1))],.13,trim,5,cyc=a0==0)
    return fn
def furcollar(f,m,rows=3,l=1.15,r0=1.55,step=.48,a0=.35):
    P=[]
    for k in range(rows):
        r=r0+k*step; n=11+k*3
        for i in range(n): a=a0+(math.tau-2*a0)*i/(n-1); P.append((Vector((r*1.15*math.sin(a),f.cy*.6+.1-r*.78*math.cos(a),f.neck+.25-.34*k-.12*k*k-.25*abs(math.sin(a))*k*.5)),Vector((math.sin(a),-math.cos(a),.5))))
    with on('Spine2'): fur(P,m,l,.33,.8,.45,3)
def sh(f,q,m,trim,**k): pauldron(f.c,q,m,trim,**k)
def belt_item(f,a,z): r=f.torso(z,.18)(a); return at(r*math.sin(a),f.cy-r*math.cos(a),z,rz=a)
def sash(f,m,z0,z1,a0,a1,w=.24,trim=None):
    P=[]
    for i in range(12): u=i/11; a=a0+(a1-a0)*u; z=z0+(z1-z0)*u; r=f.torso(z,.12)(a); P.append((r*math.sin(a),f.cy-r*math.cos(a),z))
    with on({'Spine1':.4,'Spine2':.6}): tube(P,w,m,4,flat=.5)
def medal(f,z,kind,m,r=.42):
    y=-f.torso(z,.10)(0)+f.cy
    with on('Spine2'):
        chain([(-1.05,f.cy-f.torso(f.neck-.5,.0)(-.6)*.8,f.neck-.25),(0,y-.05,z+.35),(1.05,f.cy-f.torso(f.neck-.5,.0)(.6)*.8,f.neck-.25)],.10,m,.30)
        with at(0,y-.08,z):
            if kind=='cross': box(0,0,0,.24,.14,1.1,m,.04); box(0,0,.16,.78,.14,.22,m,.04)
            elif kind=='sun': gem(0,-.05,0,.26,'*fire'); [blade([(0,.24,.10,.05),(0,.62,.01,.01)],m).data.transform(Matrix.Translation((0,y-.08,z))@Matrix.Rotation(i*math.pi/4,4,'Y')@Matrix.Translation((0,-(y-.08),-z))) for i in range(8)]
            elif kind=='anchor': tube([(0,0,.5),(0,0,-.45)],.08,m,4); tube([(-.42,0,-.05),(-.25,0,-.4),(0,0,-.5),(.25,0,-.4),(.42,0,-.05)],.08,m,4,[.3,1,1,1,.3]); tube([(-.25,0,.3),(.25,0,.3)],.06,m,4)
            elif kind=='skull': skull(0,0,0,.42,'bone','*fire',False)
            else: gem(0,-.05,0,.36,'*ice'); lathe([(.3,0),(.46,.05),(.46,-.05)],m,8)
def lantern(f,a,z,g='*fire'):
    with on('Hips'),belt_item(f,a,z):
        tube([(0,-.05,.5),(0,-.1,.1)],.04,'dark',3); ball(0,-.15,-.35,.20,g,seg=6,rings=4); [tube([(.26*math.cos(t),-.15+.26*math.sin(t),-.02),(.26*math.cos(t),-.15+.26*math.sin(t),-.7)],.045,'dark',3) for t in (.8,2.35,3.9,5.5)]; lathe([(.02,.25),(.34,.02),(.34,-.05)],'bronze',6).data.transform(Matrix.Translation((0,0,0))) if 0 else box(0,-.15,.03,.62,.62,.10,'bronze',.03); box(0,-.15,-.74,.62,.62,.10,'bronze',.03)
def crest(m,n=7,l=.55,a0=-.9,a1=1.3,r=1.35):
    for i in range(n): a=a0+(a1-a0)*i/(n-1); o=Vector((0,r*1.02*math.sin(a),r*math.cos(a))); d=Vector((0,math.sin(a),math.cos(a))); horn([o-d*.1,o+d*l*.6,o+d*l+Vector((0,.18,0))],.14,m,4,2)
def plume(m,n=9,l=1.5,r=1.3):
    for i in range(n): t=i/(n-1); a=-.5+t*1.7; o=Vector((0,r*.9*math.sin(a),r*math.cos(a))); d=Vector((R.uniform(-.12,.12),math.sin(a)+.3,math.cos(a)+.2)).normalized(); horn([o,o+d*l*.45,o+d*l*.9+Vector((0,l*.35,-l*.1))],.20,m,4,2,.1)
# ------------------------------------------------------------------------------------------------ who wears what
def smith1(f):
    with on('Head'),f.head():
        dome('bleather',1.07,1.18); bandz(1.05,.06,.13,'leather')
        for q in (-1,1): a=q*.38; tube([(1.16*math.sin(a),-1.25*math.cos(a),.42),(1.24*math.sin(a),-1.42*math.cos(a),.48)],.30,'bronze',8); ball(1.25*math.sin(a),-1.44*math.cos(a),.485,.2,'*ffb060',1,.4,1,7,4)
    sh(f,1,'dark','bronze',r=1.7,lames=3,at_=(-.1,0,.1)); medal(f,12.9,'sun','bronze')
def smith2(f):
    with on('Head'),f.head(): dome('teal',1.10,1.30,warp=lambda p,a,v:Vector((p.x*(1+.04*math.cos(a*7)),p.y+.25*max(0,p.z-.7),p.z))); bandz(1.08,.05,.20,'blue',16,.14)
    sash(f,'ashwood',14.2,9.8,-.9,1.1,.20); sash(f,'ashwood',14.4,10.0,-.75,1.25,.16)
    with on('Hips'),belt_item(f,-1.25,9.3): tube([(0,-.1,.6),(0,-.2,-.6),(.35,-.25,-1.15),(.75,-.2,-.9),(.7,-.15,-.5)],.13,'steel',5,[1,1,1,.8,.2])
def smith3(f):
    mantle(f,'swamp',2.0,2.75,.1); 
    with on('Spine2'),at(0,f.cy+1.35,f.neck+.1): lathe([(.95,.35),(1.25,.1),(1.05,-.35),(.5,-.8),(.05,-1.2)],'swamp',12,sy=.75,thick=.08)
    with on('Head'),f.head(): bandz(1.0,-.02,.07,'grey',14,.05)
    medal(f,12.4,'cross','bronze')
def smith4(f):
    with on('Head'),f.head():
        lathe([(1.06,-.95),(1.16,-.3),(1.18,.3),(1.02,.85),(.6,1.2),(.02,1.32)],'black',16,sy=1.16); box(0,-1.36,-.08,1.15,.12,.34,'dark',.04); box(0,-1.42,-.08,.90,.08,.14,'*fire',.02)
        for q in (-1,1): ball(q*1.17,0,.1,.24,'copper',.5,1,1,8,5); [tube([(q*.45,-1.25,-.5-i*.16),(q*.18,-1.33,-.5-i*.16)],.05,'hole',3) for i in range(3)]
        bandz(1.17,.34,.08,'copper',16,.07,1.16)
    for q in (-1,1): sh(f,q,'black','copper',r=1.75,lames=2,at_=(-.1,0,.1),spikes=1,horn_m='dark')
def smith5(f):
    with on('Head'),f.head():
        dome('hide',1.06,1.15); P=[]
        for z,n in ((.02,15),(.3,13)): P+=[(Vector((1.08*math.sin(a),-1.16*math.cos(a),z)),Vector((math.sin(a),-math.cos(a),.35))) for a in [i/n*math.tau for i in range(n)]]
        fur(P,'gfur',.5,.20,.5,.4,3); [box(q*1.08,.1,-.55,.14,.62,1.0,'hide',.04) for q in (-1,1)]
    mantle(f,'hide',1.7,2.6,.3); furcollar(f,'gfur')
def healer1(f):
    with on('Head'),f.head(): hoodie('red',.78,1.42,-1.1,1.17)
    mantle(f,'red',2.0,2.7,.25,'bronze'); medal(f,13.4,'sun','bronze')
def healer2(f):
    with on('Head'),f.head(): dome('parch',1.08,1.10,sharp=.7); brimmed('parch',1.02,2.15,.12,lambda p,a,v:p+Vector((0,0,-.22*v+.12*math.sin(a*3)*v))); bandz(1.08,.22,.12,'teal',14,.05); [tube([(q*1.05,-.3,0),(q*.95,-.75,-.9),(q*.2,-1.0,-1.35)],.05,'teal',3) for q in (-1,1)]
    fn=mantle(f,'teal',1.8,2.6,.5,'ashwood')
    with on('Spine2'):
        for i in range(9): p=Vector(fn((i+.5)/9,.95)); ball(p.x*1.04,p.y*1.04,p.z-.15,.17,('coral','white','*cyan')[i%3],1,.7,1.3,6,4)
def healer3(f):
    with on('Head'),f.head(): hoodie('black',.98,1.52,-1.0,1.22); veil('black',1.25,.1,-3.3,1.28,1.75,12,4,.12);
    with on('Spine2'): grid(lambda u,v:((.95+.85*v)*math.sin((u-.5)*2.6),f.cy-.15-(1.05+.55*v)*math.cos((u-.5)*2.6),f.neck+.55-1.0*v),12,3,'white',thick=.08)
    medal(f,13.2,'cross','bronze')
def healer4(f):
    with on('Head'),f.head():
        hoodie('ash',.85,1.45,-1.2,1.17); plate([(-.62,-.38),(.62,-.38),(.55,-.95),(.2,-1.25),(-.2,-1.25),(-.55,-.95)],.12,'copper',.04,bend=.45).data.transform(Matrix.Translation((0,-1.20*f.r,0)))
        for q in (-1,1): horn([(q*.75,-.55,.75),(q*1.25,-.7,1.35),(q*1.2,-.45,2.05)],.18,'black',5,3)
        gem(0,-1.22,.62,.20,'*fire')
    mantle(f,'black',2.1,2.75,.5,'copper'); lantern(f,.95,10.6)
def healer5(f):
    with on('Head'),f.head():
        hoodie('white',.88,1.42,-1.2,1.17); P=[(Vector((1.18*math.sin(a)*.98,-1.30*math.cos(a*.9)-.05,1.30*math.cos(t))),Vector((math.sin(a),-1.0,.2))) for a,t in [(q*(.15+.15*i),.25+i*.28) for q in (-1,1) for i in range(7)]]; fur(P,'wfur',.42,.20,.25,.4,3)
        for i in range(5): a=(i-2)*.30; horn([(1.1*math.sin(a),-1.2*math.cos(a),.72),(1.15*math.sin(a),-1.3*math.cos(a),1.25-.1*abs(i-2)),(1.18*math.sin(a),-1.32*math.cos(a),1.8-.22*abs(i-2))],.10,'*ice',4,2)
    mantle(f,'snow',1.9,2.65,.25); furcollar(f,'wfur',2)
def elder1(f):
    with on('Head'),f.head(): bandz(1.08,.28,.12,'dark',14,.09); [blade([(0,.3,.13,.06),(0,.75+(.35 if i==2 else 0),.16,.06),(0,1.15+(.5 if i==2 else 0),.01,.01)],'bronze').data.transform(Matrix.Identity(4)) if 0 else horn([(1.14*math.sin(a),-1.24*math.cos(a),.3),(1.2*math.sin(a),-1.33*math.cos(a),.8),(1.16*math.sin(a),-1.25*math.cos(a),1.35-.2*abs(i-2))],.13,'bronze',4,2) for i,a in enumerate([-.8,-.4,0,.4,.8])]; gem(0,-1.33,.30,.20,'*fire')
    mantle(f,'crimson',2.3,2.8,.6,'bronze',a0=.28); medal(f,13.2,'sun','bronze',.5); lantern(f,-.9,10.4)
def elder2(f):
    with on('Head'),f.head(): dome('blue',1.08,1.02); brimmed('blue',1.0,1.95,.10,lambda p,a,v:p+Vector((0,0,(.55+.45*math.cos(3*(a-math.pi)))*v*.95-.1*v)),24); tube([(1.95*math.sin(a),-1.95*1.08*math.cos(a),.0+(.55+.45*math.cos(3*(a-math.pi)))*.95) for a in [i/24*math.tau for i in range(24)]],.06,'gold',4,cyc=True); gem(-.95,-.95,.55,.20,'gold')
    mantle(f,'blue',1.9,2.7,0,'gold',a0=.35); medal(f,13.0,'anchor','gold')
def elder3(f):
    with on('Head'),f.head():
        for q in (-1,1): grid(lambda u,v:((1.10+.16*math.sin(v*math.pi))*math.sin((u-.5)*math.pi)*(1-.92*max(0,v-.45)/.55),q*-1.10*math.cos((u-.5)*math.pi)*(1-.72*v),.05+2.5*v),10,5,'white',thick=.08)
        bandz(1.10,.15,.16,'gold',14,.06); box(0,-1.02,1.05,.20,.12,1.5,'gold',.03); box(0,-.98,1.25,.85,.12,.20,'gold',.03); [tatters([(q*.25,1.15,.1),(q*.7,1.0,.1)],2.4,'white',cut=.05,seg=3) for q in (-1,1)]
    mantle(f,'white',2.1,2.75,.0,'gold',a0=.18)
    with on({'Spine1':.5,'Hips':.5}):
        for q in (-1,1): grid(lambda u,v:(q*(.45+.62*u),f.cy-f.torso(14.6-6.2*v,.22)(q*(.15+.18*u)),14.6-6.6*v),2,7,'olive',thick=.07); box(q*.76,f.cy-f.torso(8.6,.30)(q*.25),8.75,.34,.10,.34,'gold',.03)
def elder4(f):
    with on('Head'),f.head():
        bandz(1.08,.28,.17,'black',14,.10); gem(0,-1.30,.30,.24,'*fire')
        for q in (-1,1): horn([(q*.95,-.35,.4),(q*1.75,-.6,.75),(q*2.0,-.45,1.55),(q*1.55,-.2,2.35)],.27,'dark',6,4,.05,.15); horn([(q*.5,-1.0,.45),(q*.65,-1.25,.95),(q*.55,-1.2,1.4)],.13,'dark',5,2)
    P=[]
    for k,(r,n) in enumerate(((1.75,14),(2.35,17),(2.85,19))): P+=[(Vector((r*1.12*math.sin(a),f.cy*.6+.1-r*.8*math.cos(a),f.neck+.30-.42*k)),Vector((math.sin(a),-math.cos(a),.6))) for a in [.45+(math.tau-.9)*i/(n-1) for i in range(n)]]
    with on('Spine2'): feathers(P,'black','copper',1.55,.50,1.0)
    medal(f,13.0,'skull','copper')
def elder5(f):
    with on('Head'),f.head():
        hoodie('hide',.85,1.42,-1.0,1.18); P=[(Vector((1.2*math.sin(a),-1.28*math.cos(a*.9),1.28*math.cos(t))),Vector((math.sin(a),-1.0,.2))) for a,t in [(q*(.15+.15*i),.25+i*.28) for q in (-1,1) for i in range(7)]]; fur(P,'wfur',.45,.2,.25,.4,3)
        for q in (-1,1):
            A=[(q*.55,-.1,1.15),(q*1.15,.05,1.75),(q*1.75,.1,2.45),(q*1.7,.0,3.25)]; horn(A,.17,'bone',5,3,.1); horn([(q*1.15,.05,1.75),(q*1.3,-.4,2.2),(q*1.25,-.55,2.65)],.11,'bone',4,2); horn([(q*1.72,.1,2.4),(q*2.25,-.1,2.75),(q*2.45,-.15,3.2)],.11,'bone',4,2)
    mantle(f,'blue',2.2,2.75,.45); furcollar(f,'wfur',3,1.2); lantern(f,-.9,10.4,'*ice')
def coif(m,low=-1.0): lathe([(1.10,low),(1.06,-.4),(1.08,.1)],m,14,sy=1.05,a0=.85,a1=math.tau-.85,thick=.06)
def guard1(f):
    with on('Head'),f.head(): dome('steel',1.10,1.18,16); brimmed('steel',1.06,1.75,.0,lambda p,a,v:p+Vector((0,0,-.28*v)),20); bandz(1.10,.12,.09,'bronze',16,.05); tube([(0,1.14*1.08*math.sin(a),1.22*math.cos(a)) for a in [-1.35+i*.3 for i in range(10)]],.09,'bronze',4); crest('bronze',5,.42,-.5,.9,1.2)
    for q in (-1,1): sh(f,q,'steel','bronze',r=1.62,lames=3,at_=(-.1,0,.1))
def guard2(f):
    with on('Head'),f.head():
        dome('bronze',1.08,1.35,16,sharp=.85); brimmed('bronze',1.04,1.75,.02,lambda p,a,v:p+Vector((0,0,(.62*abs(math.cos(a))**1.5-.28)*v)),22); grid(lambda u,v:(0,1.45*(u-.5)*2*(1-.25*v),.75+(.62+.55*math.sin(u*math.pi))*v+.35*math.sin(u*math.pi)),9,1,'bronze',thick=.12); bandz(1.08,.13,.08,'sea',16,.05)
    for q in (-1,1):
        sh(f,q,'sea','bronze',r=1.55,lames=3,at_=(-.1,0,.1))
    sash(f,'ashwood',14.6,10.6,-.8,1.1,.20); medal(f,13.0,'anchor','bronze')
def guard3(f):
    with on('Head'),f.head():
        lathe([(1.02,-1.35),(1.16,-.7),(1.24,.1),(1.22,.85),(1.12,1.12),(.02,1.22)],'steel',16,sy=1.12); box(0,-1.36,-.1,.20,.16,2.1,'bronze',.03); [tube([(1.28*math.sin(a),-1.42*math.cos(a),.18) for a in [q*(.12+i*.15) for i in range(5)]],.10,'hole',4) for q in (-1,1)]; tube([(1.27*math.sin(a),-1.41*math.cos(a),.40) for a in [(-.8+i*.2) for i in range(9)]],.085,'bronze',4)
        [ball(q*(.3+.2*i),-1.33,-.45-.2*j,.05,'hole',seg=4,rings=3) for q in (-1,1) for i in range(2) for j in range(3)]
    mantle(f,'white',2.2,2.75,.35); medal(f,12.8,'cross','dark')
def guard4(f):
    with on('Head'),f.head():
        lathe([(1.0,-1.1),(1.15,-.5),(1.18,.25),(1.02,.85),(.55,1.25),(.02,1.35)],'black',16,sy=1.13); [tube([(1.23*math.sin(a),-1.38*math.cos(a),.05+.20*abs(a)) for a in [q*(.14+i*.15) for i in range(4)]],.10,'*fire',4,[.5,1,1,.4]) for q in (-1,1)]
        tube([(0,-1.38,.6),(0,-1.42,-.2),(0,-1.30,-1.0)],.12,'copper',4)
        for q in (-1,1): horn([(q*.95,-.2,.65),(q*1.65,-.35,.95),(q*1.9,-.3,1.65),(q*1.6,-.2,2.3)],.24,'dark',6,4,.05,.12)
        crest('dark',5,.4,-.6,1.0,1.3)
    for q in (-1,1): sh(f,q,'black','copper',r=1.75,lames=3,at_=(-.1,0,.1),spikes=3,horn_m='dark')
def guard5(f):
    with on('Head'),f.head():
        dome('steel',1.09,1.45,16,sharp=.8); box(0,-1.27,-.25,.22,.12,.95,'steel',.03); P=[(Vector((1.10*math.sin(a),-1.18*math.cos(a),.05)),Vector((math.sin(a),-math.cos(a),.3))) for a in [i/18*math.tau for i in range(18)]]; fur(P,'wfur',.45,.2,.4,.4,3)
        for q in (-1,1):
            for i in range(4): o=Vector((q*1.12,.05+i*.12,.35+i*.12)); d=Vector((q*.45,.35,1)).normalized(); mesh([o+Vector((0,-.16,0)),o+Vector((0,.16,0)),o+d*(1.5-.28*i)+Vector((0,.35+i*.12,0))],[(0,1,2)],'snow',0,.05)
    mantle(f,'blue',2.0,2.7,.35); furcollar(f,'wfur',3,1.15); sh(f,1,'steel','snow',r=1.5,lames=2,at_=(.25,0,.15))
def captain1(f):
    with on('Head'),f.head():
        lathe([(1.14,-1.15),(1.20,-.5),(1.20,.2)],'steel',14,sy=1.08,a0=.62,a1=math.tau-.62,thick=.08); dome('steel',1.20,1.22,16,z=.15); bandz(1.19,.22,.10,'gold',16,.07); plume('red',11,1.7,1.35); box(0,-1.32,-.05,.18,.10,.6,'gold',.03)
    for q in (-1,1): sh(f,q,'steel','gold',r=1.7,lames=3,at_=(-.05,0,.1),spikes=1 if q>0 else 0,horn_m='gold')
def captain2(f):
    with on('Head'),f.head():
        dome('blue',1.15,1.05); brimmed('blue',1.08,2.05,.15,lambda p,a,v:Vector((p.x*1.12,p.y*(1-.35*v),p.z+v*(1.05*abs(math.cos(a))**1.2-.15))),22); tube([(1.12*2.05*math.sin(a),-2.05*1.08*.65*math.cos(a),.15+(1.05*abs(math.cos(a))**1.2-.15)) for a in [i/22*math.tau for i in range(22)]],.06,'gold',4,cyc=True); horn([(1.0,-.6,.7),(1.6,.3,1.5),(1.9,1.3,1.5)],.20,'white',5,3,.1)
    with on('Spine2'):
        for q in (-1,1):
            p=Vector((q*2.05,f.cy*.6+.1,f.sh+.55)); 
            with at(p.x,p.y,p.z): lathe([(.02,.28),(.75,.16),(.85,0),(.75,-.1)],'gold',12,sx=1.1,sy=1.0)
            for i in range(11): a=(-.1+1.2*i/10)*math.pi; o=p+Vector((q*.88*math.sin(a),-.82*math.cos(a),-.02)); tube([o,o+Vector((q*.1*math.sin(a),0,-.55))],.07,'gold',3)
    sash(f,'white',15.0,11.0,-.85,1.0,.26); medal(f,13.4,'anchor','gold')
def captain3(f):
    with on('Head'),f.head():
        coif('grey'); bandz(1.16,.25,.15,'steel',14,.09); [horn([(1.22*math.sin(a),-1.32*math.cos(a),.35),(1.26*math.sin(a),-1.36*math.cos(a),.95 if i%2 else .7)],.13,'steel',4,2) for i,a in enumerate([k/10*math.tau for k in range(10)])]; gem(0,-1.36,.28,.17,'*green')
    for q in (-1,1): sh(f,q,'steel','grey',r=1.65,lames=3,at_=(-.05,0,.1))
    mantle(f,'white',1.5,2.3,.1,a0=.3); medal(f,13.2,'cross','steel')
def captain4(f):
    with on('Head'),f.head():
        lathe([(1.16,-1.2),(1.24,-.5),(1.22,.3),(1.0,.95),(.5,1.3),(.02,1.38)],'black',16,sy=1.10,a0=.55,a1=math.tau-.55,thick=.09); bandz(1.20,.45,.10,'copper',16,.07); 
        for q in (-1,1): horn([(q*1.0,-.5,.6),(q*1.5,-1.0,1.05),(q*1.55,-1.15,1.85)],.24,'copper',6,4,.05,.1); horn([(q*1.15,.1,.5),(q*1.95,.2,.7),(q*2.35,.1,1.25)],.20,'dark',5,3)
        plume('ash',9,1.5,1.35)
    for q in (-1,1): sh(f,q,'black','copper',r=1.9,lames=3,at_=(-.05,0,.15),spikes=3,horn_m='copper')
def captain5(f):
    with on('Head'),f.head():
        bandz(1.17,.25,.13,'steel',14,.08); gem(0,-1.36,.28,.20,'*ice')
        for q in (-1,1):
            for i in range(5): o=Vector((q*1.18,-.35+i*.13,.3+i*.06)); d=Vector((q*.35,.25+.10*i,1)).normalized(); mesh([o+Vector((0,-.15,0)),o+Vector((0,.15,0)),o+d*(1.45-.2*i)+Vector((0,.25,0))],[(0,1,2)],'snow',0,.05)
    furcollar(f,'wfur',4,1.3,1.5,.50); sh(f,1,'steel','snow',r=1.7,lames=3,at_=(.2,0,.1),spikes=1,horn_m='*ice'); sh(f,-1,'steel','snow',r=1.5,lames=2,at_=(.2,0,.1))
def merc(f):  # the hired spearman: a visored helm, heavy left shoulder, red plume
    with on('Head'),f.head():
        lathe([(1.02,-1.2),(1.16,-.6),(1.22,.1),(1.12,.75),(.65,1.22),(.02,1.35)],'steel',16,sy=1.14); [tube([(1.27*math.sin(a),-1.42*math.cos(a),.12) for a in [q*(.10+i*.16) for i in range(5)]],.09,'hole',4) for q in (-1,1)]; lathe([(1.20,-.95),(1.30,-.55),(1.26,-.1)],'dark',12,sy=1.20,a0=-1.0,a1=1.0,thick=.06); [tube([(q*(.25+.2*i),-1.50+.08*i*i,-.28),(q*(.25+.2*i),-1.46+.08*i*i,-.78)],.045,'hole',3) for q in (-1,1) for i in range(3)]; bandz(1.20,.38,.07,'bronze',16,.06,1.14); plume('crimson',11,1.8,1.35)
    sh(f,1,'dark','bronze',r=1.9,lames=4,at_=(-.1,0,.15),spikes=2,horn_m='bronze'); sh(f,-1,'dark','bronze',r=1.55,lames=2,at_=(-.1,0,.1))
    with on({'Neck':.4,'Spine2':.6}) if 0 else on('Spine2'): lathe([(1.25,f.neck+.75),(1.38,f.neck+.35),(1.85,f.neck-.1),(2.05,f.neck-.3)],'dark',14,sy=.9,thick=.1); lathe([(1.27,f.neck+.82),(1.38,f.neck+.72),(1.28,f.neck+.62)],'bronze',14,sy=.9)
def cinderkit():
    """the little fire spirit that fetches gold: a coal cat with a flame for a tail"""
    with on('K'):
        ball(0,.55,-.15,1.0,'black',.82,1.25,.80,10,7); ball(0,-.95,.45,.82,'black',1,.92,.9,10,7); ball(0,-1.62,.22,.34,'ash',1,.8,.7,7,5)
        for q in (-1,1):
            horn([(q*.48,-.85,1.0),(q*.66,-.8,1.5),(q*.72,-.7,1.95)],.32,'black',5,2,.04); horn([(q*.48,-.98,1.05),(q*.63,-.92,1.45),(q*.68,-.84,1.75)],.18,'*fire',4,2,.04); ball(q*.34,-1.60,.55,.17,'*gold',.9,.6,1.15,7,5); ball(q*.34,-1.72,.55,.07,'hole',.6,.6,1.4,5,3)
            for y in (-.25,1.25): tube([(q*.48,y,-.55),(q*.55,y-.1,-1.05),(q*.55,y-.3,-1.3)],.20,'black',5,[1.2,1,1.1]); ball(q*.55,y-.35,-1.32,.17,'*fire',1,1.2,.5,5,3)
        for i,(x,z) in enumerate(((0,.72),(.35,.55),(-.35,.55))): tube([(x,-.1,z-.05*abs(x)),(x*1.3+.1,.45,z-.03),(x*1.1-.05,1.0,z-.10),(x*1.2,1.5,z-.28)],.075,'*fire',4,[.6,1,1,.4])
        for i,(a,l,r) in enumerate(((0,2.6,.40),(.45,1.9,.28),(-.4,2.0,.28),(.1,1.5,.33))): horn([(0,1.65,-.05),(math.sin(a)*.5,2.35,.4),(math.sin(a)*1.0,2.5+.2*i,.4+l*.6),(math.sin(a)*.5,2.15,.3+l)],r,'*fire' if i else '*gold',5,3,.05)
WEAR={('smith',i+1):fn for i,fn in enumerate((smith1,smith2,smith3,smith4,smith5))}; WEAR.update({('healer',i+1):fn for i,fn in enumerate((healer1,healer2,healer3,healer4,healer5))}); WEAR.update({('elder',i+1):fn for i,fn in enumerate((elder1,elder2,elder3,elder4,elder5))}); WEAR.update({('guard',i+1):fn for i,fn in enumerate((guard1,guard2,guard3,guard4,guard5))}); WEAR.update({('captain',i+1):fn for i,fn in enumerate((captain1,captain2,captain3,captain4,captain5))}); WEAR[('guard',0)]=merc
def parts(only=None,size=1024):
    """every set lies apart from the others; a face remembers its set and its bone (pid)"""
    META=[]; n=0; Fg={}; load_first={r:Fig(r) for r in ROLES[:5]}; FF=load_first
    bpy.ops.wm.read_factory_settings(use_empty=True); kit._M.clear(); kit.PARTS.clear()
    jobs=[(r,t,fn) for (r,t),fn in WEAR.items() if not only or r in only]+[('kit',0,None)]
    for i,(r,t,fn) in enumerate(jobs):
        kit.R.seed(11); b=len(kit.PARTS); off=Vector((i%6*14,i//6*14,0))
        if fn: fn(FF[r])
        else: cinderkit()
        # only what can be seen stays: the body itself blocks the view too
        mine=kit.PARTS[b:]; rest=kit.PARTS[:b]; kit.PARTS[:]=mine; cull(dict(V=FF[r].c['V'],F=[*FF[r].c['F']],UV=[0]*len(FF[r].c['F'])) if fn else None,1.2,14); mine=list(kit.PARTS); kit.PARTS[:]=rest+mine
        for o,bn in mine:
            k=max(bn,key=bn.get) if isinstance(bn,dict) else bn
            if (r,t,k) not in [m['id'] for m in META]: META.append(dict(id=(r,t,k),off=list(off),tris=0))
            j=[m['id'] for m in META].index((r,t,k)); META[j]['tris']+=sum(len(p.vertices)-2 for p in o.data.polygons); o['pid']=j; o.data.transform(Matrix.Translation(off))
        kit.PARTS[b:]=[(o,'gear') for o,_ in mine]
    print('sets',len(jobs),'pieces',len(META),'tris',sum(m['tris'] for m in META)); finish(None,'/tmp/work/wear',size,static=True,docull=False,gain=1.15,esize=512); json.dump(META,open('/tmp/work/wear_meta.json','w'))
if __name__=='__main__':
    os.makedirs('/tmp/work',exist_ok=True)
    if sys.argv[1]=='base': base(sys.argv[2])
    else: parts(None,int(sys.argv[2]) if len(sys.argv)>2 else 1024)
