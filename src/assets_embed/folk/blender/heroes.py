"""v139 the four classes"""
from build import *
def trim_line(fn,v,n,r,m,a=0,b=1): tube([fn(a+(b-a)*i/n,v) for i in range(n+1)],r,m,5)
def pauldron(c,s,m,trim,r=1.55,lames=3,spikes=0,horn_m='bone',at_=(0,0,0),rim=True):
    """layered shoulder plates over the upper arm, seen with the arm stretched out; s: 1 left, -1 right"""
    S='Left' if s>0 else 'Right'; p=c['B'][S+'Arm']; q=p+Vector((s*(.15+at_[0]),at_[1],at_[2]))
    with on({S+'Shoulder':.45,S+'Arm':.55}):
        for k in range(lames)[::-1]:
            rr=r*(1-.10*k)
            def fn(u,v,k=k,rr=rr): a=(u-.5)*math.pi*1.25; b=v*math.pi*.5; x=(.15+k*.62)+rr*.62*(1-math.cos(b))*1.25-.5; w=rr*(.35+.65*math.sin(b))if k==0 else rr*(.86+.14*math.sin(b)); return (q.x+s*x,q.y+w*math.sin(a),q.z+w*math.cos(a)*.95+.25-.10*k)
            grid(fn,12,4,m,thick=.12); 
            if rim: tube([Vector(fn(i/12,1))*1.0 for i in range(13)],.10,trim,5)
        for i in range(spikes):
            a=(i-(spikes-1)/2)*.75; o=Vector((q.x+s*.25,q.y+r*.85*math.sin(a),q.z+.2+r*.85*math.cos(a))); d=Vector((s*.25,math.sin(a),math.cos(a))); horn([o,o+d*.9,o+d*1.7+Vector((s*.35,0,.1))],.30,horn_m,6,3)
def cape(c,m,top,hem,w0,w1,y0,y1,nu=14,nv=8,torn=.8,fold=.28,trim=None,thick=.07):
    """a heavy cloak down the back with folds and a torn edge"""
    def fn(u,v):
        x=(u-.5)*2; w=w0+(w1-w0)*v**.8; f=math.cos(u*math.pi*5+.4)*fold*v+math.cos(u*math.pi*9)*fold*.35*v; z=top+(hem-top)*v
        if v>.99: z+=abs(math.sin(u*23.7)*torn+math.sin(u*41)*torn*.5)
        return (x*w,y0+(y1-y0)*v**.7-(x*x)*(.9+.9*v)+f,z-(x*x)*.5*(1-v))
    with on('body'): 
        grid(fn,nu,nv,m,thick=thick,smooth=2)
        if trim: tube([Vector(fn(i/nu,.90))+Vector((0,.05,0)) for i in range(nu+1)],.07,trim,4,flat=.5)
    return fn
# ------------------------------------------------------------------------------------------------
def warden(c):
    h,s,v=hsv(c['px']); red=soft(((band(h,.93,.03)>0)&(s>.35)).astype(np.float32)); steel=soft(((s<.28)&(v>.22)).astype(np.float32)); gold=(band(h,.08,.15)>0)&(s>.45)&(v>.5)
    px=dye(c['px'],red,'74150f',.85,1.0); px=dye(px,steel,'6a7079',.6,1.0); c['px']=contrast(px,1.28,.30,1.08)
    resize(c,['LeftHand','LeftHandMiddle4'],.9); resize(c,['RightHand','RightHandMiddle4'],.9); H=c['B']['Head']; refit(c)
    # the old helmet, plume, cloak and shoulder fur make room
    drop(c,lambda p,b,q:(b in('Head','HeadTop_End','headfront') and p.z>H.z-.35) or (p.y>1.0 and p.z<13.4 and p.z>.8) or (abs(p.x)>1.7 and p.y>.3 and p.z<12.5 and p.z>.8 and q[0]>q[1]*1.5) or (abs(p.x)>2.5 and p.z<8.5) or (p.z>13.4 and abs(p.x)<2.9 and p.y>1.9))
    hx,hy,hz=H.x,H.y-.35,H.z
    with on('Head'),at(hx,hy,hz,s=.93):
        sec=lambda p,a,v:Vector((p.x*(1-.10*max(0,math.cos(a))),p.y*(1.12 if p.y<0 else 1.0)-(.34*max(0,math.cos(a))**6 if v>.35 else 0),p.z))
        lathe([(.02,3.05),(.62,2.95),(1.12,2.55),(1.36,1.95),(1.42,1.3),(1.40,.6),(1.34,-.1),(1.24,-.85)],'steel',18,warp=sec)
        for q in (-1,1):  # eye slit with a last ember behind it, breaths, cheek bands
            e=[sec(Vector((1.44*math.sin(a),-1.44*math.cos(a),1.28+.10*abs(a))),a,.5) for a in [q*(.10+i*.16) for i in range(6)]]; tube(e,.17,'hole',5,[.7,1,1,1,.9,.4]); tube([p+Vector((0,-.05,0)) for p in e[1:5]],.07,'*fire',4,[.4,1,1,.3])
            for i in range(3):
                for j in range(2): a=q*(.28+j*.2); ball(1.39*math.sin(a),-1.42*math.cos(a)-.28*math.cos(a)**6,.25-i*.3,.07,'hole',seg=5,rings=3)
        tube([sec(Vector((0,-1.45,z)),0,.5)+Vector((0,-.02,0)) for z in (1.9,1.4,.8,.1,-.75)],.16,'bronze',5); lathe([(1.44,1.72),(1.53,1.62),(1.53,1.50),(1.44,1.44)],'bronze',18,warp=sec); lathe([(1.25,-.70),(1.40,-.76),(1.40,-.95),(1.22,-1.0)],'bronze',18,warp=sec)
        # crest: a row of iron flames, the sign of the Ember Wardens
        for i in range(7): t=i/6; a=-1.0+t*2.35; y,z=1.45*math.sin(a),1.0+2.05*math.cos(a); l=(.95+.75*math.sin(t*math.pi))*(1 if i%2 else .72); d=Vector((0,math.sin(a)+.45,math.cos(a)+.35)).normalized(); o=Vector((0,y,z)); horn([o-d*.25,o+d*l*.5+Vector((0,-.10,0)),o+d*l+Vector((0,.22,0))],.24,'crimson' if 0 else 'bronze',4,2,.03)
        tube([(0,1.50*math.sin(a),1.0+2.07*math.cos(a)) for a in [-1.15+i*.32 for i in range(9)]],.15,'dark',5)
    with on({'Neck':.5,'Spine2':.5}): lathe([(1.45,hz-.35),(1.62,hz-.75),(2.05,hz-1.15),(2.25,hz-1.35)],'dark',16,sy=.92,thick=.1); lathe([(1.47,hz-.27),(1.58,hz-.35),(1.48,hz-.45)],'bronze',16,sy=.92)
    fit=c['fit']; B=c['B']
    for q in (-1,1): pauldron(c,q,'steel','bronze',1.95,3,2 if q>0 else 0,'dark',(-.15,0,.15)); 
    # wolf fur over the shoulders and the back of the neck
    with on('Spine2'):
        P=[]
        for row,(r,z,n) in enumerate(((2.15,15.0,13),(2.6,14.55,15),(3.0,13.95,17))):
            for i in range(n): a=math.pi*(.42+1.16*i/(n-1)); d=Vector((math.sin(a),-math.cos(a),.25)); P.append((Vector((r*1.12*math.sin(a),-r*.72*math.cos(a)-.1,z-.25*abs(math.sin(a)))),d))
        fur(P,'fur',1.35,.30,1.1,.55,3)
        for q in (-1,1): lathe([(.02,.12),(.42,.05),(.46,-.1)],'bronze',8).data.transform(Matrix.Translation((q*1.55,-2.0,13.9))@Matrix.Rotation(1.35,4,'X'))
        chain([(-1.5,-2.15,13.85),(0,-2.35,13.15),(1.5,-2.15,13.85)],.13,'bronze',.34)
    cape(c,'crimson',14.3,1.35,2.1,3.7,1.75,2.55,15,9,1.0,.34)
    for q,S in ((1,'Left'),(-1,'Right')):  # knee spikes, tasset studs, elbow
        k=B[S+'Leg']; f=fit.near((k.x,k.y-2,k.z+.3))[0]
        with on({S+'Leg':.6,S+'UpLeg':.4}): plate([(f.x+a,f.z+b) for a,b in ((-.62,-.2),(0,-.85),(.62,-.2),(.5,.65),(0,.95),(-.5,.65))],.22,'steel',.06).data.transform(Matrix.Translation((0,f.y+.12,0))); horn([(f.x,f.y+.1,f.z+.1),(f.x,f.y-.3,f.z+.2),(f.x,f.y-.65,f.z+.5)],.2,'bronze',5,2)
        e=B[S+'ForeArm']
        with on(S+'ForeArm'): lathe([(.02,.75),(.45,.45),(.75,.05),(.80,-.15)],'steel',8,thick=.08).data.transform(Matrix.Translation((e.x,e.y+.55,e.z))@Matrix.Rotation(-math.pi/2,4,'X')); horn([(e.x,e.y+1.0,e.z),(e.x+q*.1,e.y+1.5,e.z),(e.x+q*.25,e.y+1.95,e.z+.05)],.2,'bronze',5,2)
    with on('Hips'): skull(0,-2.35,9.05,.42,'bronze','hole',False)
    return dict(wear=.5)
# ------------------------------------------------------------------------------------------------
def feathers(rows,m,tip=None,l=1.3,w=.34,down=1.1):
    """rows of (point, outward direction): flat pointed plumes that overlap"""
    for p,d in rows:
        p=Vector(p); d=Vector(d).normalized(); e=(d+Vector((R.uniform(-.25,.25),R.uniform(-.25,.25),-down*R.uniform(.7,1.3)))).normalized(); s=e.cross(d); s=s.normalized() if s.length>.01 else Vector((1,0,0)); L=l*R.uniform(.8,1.25); o=d*.10
        mesh([p-s*w*.5,p+s*w*.5,p+e*L*.55+s*w*.62+o,p+e*L+o*.3,p+e*L*.55-s*w*.62+o,p+e*L*.5+o*2.4],[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],tip if tip and R.random()<.22 else m,0,.05)
def arc(r,z,n,a0,a1,sx=1,sy=1,cx=0,cy=0,out=.3): return [(Vector((cx+r*sx*math.sin(a),cy-r*sy*math.cos(a),z)),Vector((math.sin(a),-math.cos(a),out))) for a in [a0+(a1-a0)*i/(n-1) for i in range(n)]]
def ring_of(fit,z,n,off=.12,a0=0,a1=math.tau,cx=0,cy=0): return [(cx+(fit.r(a,z,cx,cy)+off)*math.sin(a),cy-(fit.r(a,z,cx,cy)+off)*math.cos(a),z) for a in [a0+(a1-a0)*i/n for i in range(n+1)]]
def emberwitch(c):
    px=c['px']; h,s,v=hsv(px); hot=soft(((band(h,.03,.11)>0)&(s>.62)&(v>.72)).astype(np.float32),1); purple=soft(((band(h,.66,.92)>0)&(v<.5)|(s<.22)&(v<.38)).astype(np.float32)); red=soft(((band(h,.97,.05)>0)&(s>.55)&(v<.72)).astype(np.float32))
    px=dye(px,purple,'2e2830',.7,1.1); px=dye(px,red*(1-hot),'6e1a0c',.55,1.05); px=contrast(px,1.22,.30,1.0); glow=px*np.clip(hot,0,1)[...,None]; H=c['B']['Head']
    c['px']=px; resize(c,['LeftHand','LeftHandMiddle4'],.92); resize(c,['RightHand','RightHandMiddle4'],.92); fit=refit(c)
    drop(c,lambda p,b,q:b in('Head','HeadTop_End','headfront') and (p.z>17.05 or (math.hypot(p.x,p.y-.1)>1.55 and p.z>15.3)) and not(q[0]>.35 and q[1]>.35))
    with on('Head'):
        # a tall crooked hat: wide torn brim, rings of iron, a cinder in the buckle
        def brim(p,a,v): k=v*v; return Vector((p.x*(1+.05*math.sin(a*5+1)*k),p.y*1.05+.15,p.z+k*(.42*math.cos(a*2)+.16*math.sin(a*7+.6)+.10*math.sin(a*11)+.30*max(0,math.cos(a)))-.05*math.cos(a)*v))
        lathe([(1.28,17.02),(1.85,16.95),(2.45,16.9),(2.95,16.95)],'plum',26,warp=brim,thick=.10)
        tube([brim(Vector((2.95*math.sin(a),-2.95*math.cos(a),16.93)),a,1.0) for a in [i/26*math.tau for i in range(26)]],.05,'*fire',4,cyc=True)
        ax=curve([(0,.15,16.85),(0,.15,17.6),(.05,.35,18.5),(-.1,.9,19.5),(.15,1.75,20.1),(.25,2.45,19.7)],3); n=len(ax)-1; tube(ax,1,'plum',13,[1.36*(1-i/n)**.85*(1+.07*(i%3==1))+.05 for i in range(n+1)])
        for z,r,mm in ((17.2,1.33,'leather'),(17.5,1.22,'bronze')): lathe([(r,z-.16),(r+.09,z-.1),(r+.09,z+.1),(r-.02,z+.16)],mm,14,cap=False).data.transform(Matrix.Translation((0,.15,0)))
        box(0,-1.28,17.3,.78,.16,.78,'bronze',.05); gem(0,-1.38,17.3,.27,'*fire'); 
        for i,(a,zz) in enumerate(((.55,.0),(-.7,.1),(1.35,.25))): o=Vector((1.36*math.sin(a),.15-1.36*math.cos(a),17.35)); feathers([(o,(math.sin(a)*.8,.25,1.2))]*1,'black',None,2.3-i*.3,.5,-.9)
        for q in (-1,1): a=q*1.15; b=brim(Vector((2.8*math.sin(a),-2.8*math.cos(a),16.95)),a,.95); tube([b,b+Vector((0,0,-.5))],.03,'bronze',3); ball(b.x,b.y,b.z-.72,.17,'bone' if q<0 else '*fire',seg=6,rings=4)
    with on({'Neck':.35,'Spine2':.65}):  # high collar with iron ribs
        def col(u,v): a=math.pi*(.38+1.24*u); r=1.25+1.05*v; return (r*math.sin(a)*1.05,.35-r*math.cos(a)*.9,13.95+2.0*v*(.55+.45*math.sin(u*math.pi))+(.28*abs(math.sin(u*math.pi*6)) if v>.99 else 0))
        grid(col,18,3,'crimson',thick=.10)
        for i in range(7): u=i/6; tube([col(u,v) for v in (0,.35,.7,1.0)]+[Vector(col(u,1))+Vector((0,0,.28))],.07,'bronze',4,[1,1,.9,.8,.1])
    with on('body'):  # raven feathers on the shoulders
        P=[]
        for q in (-1,1):
            a=c['B'][('Left' if q>0 else 'Right')+'Arm']
            for r,z,n in ((1.35,.15,8),(1.05,.62,7),(.65,.95,5)): P+=[(a+Vector((q*(r*.75*math.sin(t)+.1),-r*math.cos(t),z)),Vector((q*(math.sin(t)+.35),-math.cos(t),.45))) for t in [(-.15+1.3*i/(n-1))*math.pi for i in range(n)]]
        feathers(P,'black','ash',1.5,.5,1.0)
    def tail(x0,x1,hem,m):
        top=[(x,fit.near((x,2.6,10.6))[0].y+.18,10.6) for x in np.linspace(x0,x1,5)]
        with on('body'): tatters(top,lambda t:hem,m,cut=.25,seg=4)
    tail(-1.9,-.15,7.6,'black'); tail(.15,1.9,8.0,'black'); tail(-1.5,1.5,5.6,'crimson')
    with on('body'):
        for q in (-1,1): tatters([(q*x,fit.near((q*x*1.5,y*1.4,10.4))[0].y+(-.12 if y<0 else .1),10.45) for x,y in ((.95,-1.5),(1.45,-1.2),(1.85,-.6),(2.0,0),(1.9,.7))],4.6,'plum',cut=.45,seg=4)
    with on('Hips'):  # a caged ember on a chain
        chain([(1.55,-1.25,10.6),(1.85,-1.5,9.6),(1.9,-1.55,8.7)],.10,'dark',.26)
        with at(1.9,-1.6,8.05): ball(0,0,0,.27,'*fire',seg=7,rings=5); [tube([(.12*math.cos(a),.12*math.sin(a),.55),(.38*math.cos(a),.38*math.sin(a),.15),(.38*math.cos(a),.38*math.sin(a),-.2),(.05*math.cos(a),.05*math.sin(a),-.5)],.05,'dark',4) for a in [i/5*math.tau for i in range(5)]]; lathe([(.02,.72),(.2,.55),(.26,.45)],'bronze',7)
        skull(-.95,-1.75,10.3,.36,'bone','*fire',False,rz=-.35)
    return dict(glow=glow,wear=.3)
def bonebinder(c):
    px=c['px']; h,s,v=hsv(px); gr=soft(((band(h,.14,.34)>0)&(s>.42)).astype(np.float32)); bone=soft(((band(h,.06,.17)>0)&(s<.45)&(v>.55)).astype(np.float32))
    px=dye(px,gr,'3f4a20',.75,1.0); px=dye(px,bone,'b5a683',.5,1.0); c['px']=contrast(px,1.25,.29,.95); resize(c,['LeftHand','LeftHandMiddle4'],.95); resize(c,['RightHand','RightHandMiddle4'],.95); fit=refit(c)
    drop(c,lambda p,b,q:(1.35<abs(p.x)<3.75 and p.z>14.55 and p.x and b not in('Head','Neck','HeadTop_End','headfront')) or (1.5<abs(p.x)<2.5 and p.y<-.75 and 13.9<p.z<15) )
    with on('Head'):  # a skull mask deep in the hood, a crown of horns through the cloth
        skull(0,-.62,16.95,.90,'bone','hole',True)
        for q in (-1,1): ball(q*.31,-1.34,17.03,.10,'*green',seg=6,rings=4)
        for q in (-1,1):
            horn([(q*.75,-.35,18.0),(q*1.55,-.55,18.9),(q*1.75,-.3,20.0),(q*1.15,-.1,20.9)],.33,'bone',7,4,.05,.12); horn([(q*1.0,.35,17.7),(q*1.75,.5,18.2),(q*2.15,.6,18.95)],.22,'bone',6,3)
        lathe([(1.08,.14),(1.17,.06),(1.17,-.06),(1.06,-.14)],'dark',14).data.transform(Matrix.Translation((0,.05,18.05))@Matrix.Rotation(-.18,4,'X')); 
        for i in range(5): a=(i-2)*.42; o=Vector((1.12*math.sin(a),-1.08*math.cos(a)+.05,18.15+.12*math.cos(a))); horn([o,o+Vector((math.sin(a)*.12,-.12,.42)),o+Vector((math.sin(a)*.25,-.1,.85-.08*abs(i-2)))],.13,'bone',5,2)
    B=c['B']
    for q in (-1,1):  # shoulders: a great skull under a fan of ribs
        S='Left' if q>0 else 'Right'; a=B[S+'Arm']
        with on({S+'Shoulder':.5,S+'Arm':.5}):
            def sh(u,v): t=(u-.5)*math.pi*1.2; b=v*math.pi*.5; r=1.35; return (a.x+q*(-.75+1.9*(1-math.cos(b))*.8),a.y+r*math.sin(t)*(.35+.65*math.sin(b)),a.z+.1+r*math.cos(t)*(.45+.55*math.sin(b)))
            grid(sh,10,4,'black',thick=.12)
            for i in range(6):
                t=(i-2.5)*.44; d=Vector((0,math.sin(t),math.cos(t))); o=a+Vector((q*-.25,0,.1))+d*1.25; horn([o-d*.2,o+d*.9+Vector((q*.35,0,0)),o+d*(1.9-.16*abs(i-2.5))+Vector((q*1.25,0,0))],.21,'bone',6,3,.05)
            skull(a.x+q*.75,a.y-.75,a.z+1.15,.78,'bone','hole',False,rz=q*.45,rx=-.25)
    with on({'Spine1':.5,'Spine2':.5}):  # ribs over the chest, a spine down the back
        for i in range(4):
            z=13.75-i*.62
            for q in (-1,1):
                A=[q*(.10+k*.235) for k in range(6)]; rr=lambda a_:min(2.15,fit.r(a_,min(13.4,z-.18*abs(a_)),0,0)); tube([(1.02*(rr(a_)+.10)*math.sin(a_),-(rr(a_)+.12)*math.cos(a_),z-.30*abs(a_)**1.3) for a_ in A],.17,'bone',5,[1.1,1.1,1,.9,.7,.2])
        box(0,-fit.r(0,13.2)-.14,13.15,.42,.24,2.3,'bone',.08,.8)
        for i in range(9): z=15.0-i*.52; y=fit.r(math.pi,z)+.10; ball(0,y,z,.25,'bone',1.1,.8,.8,6,4); horn([(0,y,z),(0,y+.5,z+.08),(0,y+.95,z-.12)],.13,'bone',4,2)
    P=lambda z,a0,a1,n:ring_of(fit,z,n,.16,a0,a1)
    with on('body'):
        tatters(P(13.6,math.pi*.55,math.pi*1.45,11),8.2,'swamp',cut=.3,seg=5); tatters(P(10.5,math.pi*.62,math.pi*1.38,7),6.4,'olive',cut=.35,seg=4); tatters(P(10.5,-.45,.45,4),5.2,'swamp',cut=.25,seg=4)
    with on('Hips'):
        y=-fit.r(0,10.9)-.1; skull(0,y-.1,10.95,.55,'bone','*green',False); chain([(-1.6,-1.2,10.6),(0,y-.1,9.6),(1.6,-1.2,10.6)],.12,'dark',.30)
        with at(-1.95,-.9,9.6): lathe([(.02,.55),(.16,.5),(.14,.3),(.36,.05),(.30,-.3),(.02,-.4)],'*green',7)
    return dict(wear=.35)
def tidecaller(c):
    px=c['px']; h,s,v=hsv(px); te=soft(((band(h,.44,.56)>0)&(s>.35)).astype(np.float32)); nv=soft(((band(h,.58,.72)>0)&(s>.35)&(v<.5)).astype(np.float32)); wave=soft(((band(h,.44,.58)>0)&(v>.52)&(s>.3)&(s<.75)).astype(np.float32),1)
    px=dye(px,te*(1-wave),'14444a',.7,1.05); px=dye(px,nv,'151b34',.5,1.0); px=contrast(px,1.2,.30,1.0); px=px*(1-wave[...,None]*.5)+np.array([.25,.85,.9],np.float32)*wave[...,None]*.5; c['px']=px; glow=px*wave[...,None]*np.array([.25,.75,.85],np.float32)
    resize(c,['LeftHand','LeftHandMiddle4'],.95); resize(c,['RightHand','RightHandMiddle4'],.95); fit=refit(c); B=c['B']
    drop(c,lambda p,b,q:(.95<p.x<3.6 and p.z>15.05 and q[0]>.5 and q[0]>q[2]*1.02) or (abs(p.x)>1.9 and p.z<10.2 and p.z>7.9 and q[0]>.5 and q[0]>q[2]))
    def scale_row(a,q,x,r,n,l,m):
        for i in range(n):
            t=(i/(n-1)-.5)*math.pi*1.25; o=Vector((a.x+q*x,a.y+r*math.sin(t),a.z+.12+r*math.cos(t))); d=Vector((q*.9,math.sin(t)*.45,math.cos(t)*.45)).normalized(); e=Vector((0,math.cos(t),-math.sin(t))); u=Vector((0,math.sin(t),math.cos(t)))
            mesh([o-e*.34,o+e*.34,o+e*.36+d*l*.55+u*.12,o+d*l+u*.05,o-e*.36+d*l*.55+u*.12,o+d*l*.45+u*.3],[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],m,0,.05)
    for q in (-1,1):  # scales of a sea serpent, coral growing from the left shoulder
        S='Left' if q>0 else 'Right'; a=B[S+'Arm']
        with on({S+'Shoulder':.5,S+'Arm':.5}):
            for k in range(4 if q>0 else 3): scale_row(a,q,-.75+k*.52,1.28+.10*math.sin(k)+(.12 if q>0 else 0),8,1.0,'sea' if k%2==0 else 'teal')
            tube([(a.x-q*.8,a.y+1.35*math.sin(t),a.z+.12+1.35*math.cos(t)) for t in [(i/8-.5)*math.pi*1.2 for i in range(9)]],.16,'gold',5)
            if q>0:
                for (dx,dy,l,t) in ((.1,-.35,1.9,.15),(.45,.25,2.3,.35),(-.25,.35,1.6,-.25),(.8,-.1,1.3,.7)):
                    o=Vector((a.x+dx,a.y+dy,a.z+1.2)); d=Vector((math.sin(t),dy*.5,math.cos(t))); e=o+d*l; horn([o,o+d*l*.5+Vector((.1,.1,0)),e],.20,'coral',5,3,.2)
                    for w in (-1,1): m_=o+d*l*.48; horn([m_,m_+d*.45+Vector((w*.4,w*.15,0)),m_+d*.95+Vector((w*.5,w*.25,0))],.13,'coral',4,2,.25)
    with on('Head'):  # tide crown: gold band, pearl, blades of a trident, fins at the ears
        f=lambda a,z:Vector(((fit.r(a,z,0,.2)+.07)*math.sin(a),.2-(fit.r(a,z,0,.2)+.07)*math.cos(a),z)); tube([f(i/18*math.tau,18.25-.12*math.cos(i/18*math.tau)) for i in range(18)],.12,'gold',5,cyc=True); p=f(0,18.15); gem(0,p.y-.08,18.25,.24,'*cyan',1,1.3)
        for i in range(7):
            a=(i-3)*.36; o=f(a,18.25); l=(1.75,1.0,1.3,.8)[abs(i-3)]; d=Vector((math.sin(a)*.25,-.10,1)).normalized()
            with at(o.x,o.y,o.z,rz=a,ry=math.sin(a)*.22): blade([(0,-.1,.10,.05),(0,l*.55,.17,.07),(0,l,.01,.01)],'gold')
        for q in (-1,1):
            a=q*1.5; o=f(a,17.45); K_=[o+Vector((q*.1,0,.45)),o+Vector((q*.85,.5,1.15)),o+Vector((q*.8,.75,.55)),o+Vector((q*.95,.95,-.05)),o+Vector((q*.6,.75,-.35)),o+Vector((q*.1,.1,-.3))]; mesh(K_,[(0,1,2),(0,2,3),(0,3,4),(0,4,5)],'sea',0,.05); [tube([o,K_[i]],.05,'gold',3) for i in (1,3)]
    P=lambda z,a0,a1,n:ring_of(fit,z,n,.16,a0,a1)
    with on('body'):  # a cloak of torn nets and kelp
        tatters(P(13.9,math.pi*.60,math.pi*1.40,12),9.0,'teal',cut=.28,seg=5); tatters(P(11.3,math.pi*.5,math.pi*1.5,12),5.2,'green',cut=.5,seg=4); tatters(P(11.2,.55,1.35,6),4.2,'green',cut=.45,seg=4); tatters(P(11.2,-1.35,-.55,6),3.8,'green',cut=.45,seg=4)
    with on('Hips'):
        y=-fit.r(0,11.4)-.06
        with at(0,y-.05,11.45): gem(0,0,0,.42,'*cyan'); lathe([(.42,.0),(.62,.08),(.66,-.05)],'gold',10).data.transform(Matrix.Translation((0,y-.05,11.45))@Matrix.Rotation(math.pi/2,4,'X')@Matrix.Translation((0,-y+.05,-11.45))) if 0 else None
        chain([(-.5,y-.1,11.3),(-1.3,-1.5,10.2),(-1.9,-.9,11.2)],.12,'gold',.3)
        with at(1.95,-1.1,9.3,ry=.15):  # a small anchor
            tube([(0,0,1.1),(0,0,-.55)],.10,'dark',5); tube([(-.62,0,-.05),(-.4,0,-.5),(0,0,-.68),(.4,0,-.5),(.62,0,-.05)],.11,'dark',5,[.3,1,1.1,1,.3]); tube([(-.34,0,.72),(.34,0,.72)],.08,'dark',4); tube([(.16*math.cos(a),0,1.22+.16*math.sin(a)) for a in [i/7*math.tau for i in range(7)]],.05,'dark',4,cyc=True)
    return dict(glow=glow,wear=.3)
def edrin(c):
    px=c['px']; h,s,v=hsv(px); g=soft(((band(h,.18,.42)>0)&(s>.15)).astype(np.float32)); br=soft(((band(h,.02,.11)>0)&(s>.4)&(v<.55)).astype(np.float32)); px=dye(px,g,'39422b',.6,1.35); px=dye(px,br,'6b4024',.45,1.25); c['px']=contrast(px,1.25,.25,1.05); fit=refit(c); B=c['B']
    with on({'Spine1':.4,'Spine2':.6}):  # quiver and arrows across the back
        m=Matrix.Translation((.3,1.75,13.2))@Matrix.Rotation(.55,4,'Y')@Matrix.Rotation(-.10,4,'X')
        with at(m=m):
            lathe([(.02,-2.3),(.48,-2.2),(.55,-1.9),(.62,1.3),(.70,1.45),(.62,1.5),(.5,1.3)],'leather',9); lathe([(.60,-1.5),(.68,-1.4),(.60,-1.3)],'bronze',9); lathe([(.64,.7),(.72,.8),(.64,.9)],'bronze',9)
            for i in range(7):
                a=i*.9; r=.12+.24*(i%3)/2; x,y=r*math.cos(a),r*math.sin(a); l=2.5+.3*math.sin(i*2.3); tube([(x,y,1.1),(x*1.25,y*1.25,l)],.045,'ashwood',4)
                for k in range(3): t=k*2.094+i; d=Vector((math.cos(t),math.sin(t),0)); o=Vector((x*1.25,y*1.25,l)); mesh([o+Vector((0,0,-.85)),o+d*.22+Vector((0,0,-.7)),o+d*.22+Vector((0,0,-.12)),o+Vector((0,0,0))],[(0,1,2,3)],'red' if i%3 else 'white',0,.03)
    with on('body'): 
        S=[(1.75*math.sin(t)*1.0,0,0) for t in (0,)]; pts=[]
        for i in range(13): u=i/12; a=-1.15+2.3*u; z=15.4-4.6*u; r=fit.r(a,z,0,-.8)+.10; pts.append((r*math.sin(a),-.8-r*math.cos(a),z))
        tube(pts,.20,'bleather',4,flat=.45)
        P=[]
        for r,z,n in ((1.9,15.85,14),(2.35,15.35,16)): P+=[(Vector((r*1.05*math.sin(a),-.55-r*.78*math.cos(a),z-.28*abs(math.sin(a)))),Vector((math.sin(a),-math.cos(a),.3))) for a in [math.pi*(.28+1.44*i/(n-1)) for i in range(n)]]
        pass
    with on({'LeftShoulder':.45,'LeftArm':.55}): pass
    pauldron(c,1,'bleather','bronze',1.45,3,0,at_=(-.05,0,.05)); pauldron(c,-1,'leather','dark',1.25,2,0,at_=(-.05,0,.05))
    for S in ('Left','Right'):
        a,b=B[S+'ForeArm'],B[S+'Hand']
        with on(S+'ForeArm'):
            q=(b-a).to_track_quat('Z','Y').to_matrix().to_4x4(); L=(b-a).length
            with at(m=Matrix.Translation(a)@q): lathe([(.78,L*.22),(.84,L*.28),(.70,L*.85),(.76,L*.92)],'bleather',10); [lathe([(.80-.03*k,L*(.35+k*.2)),(.88-.03*k,L*(.38+k*.2)),(.80-.03*k,L*(.41+k*.2))],'bronze',10) for k in range(3)]
    with on('Hips'):
        y=-fit.r(0,11.2,0,-1)-1.05
        with at(-1.35,y+.35,10.6,ry=-.35): box(0,0,-.9,.42,.24,1.9,'bleather',.06,1); box(0,0,.12,.75,.2,.16,'bronze',.04); tube([(0,0,.2),(0,0,.85)],.11,'leather',5); ball(0,0,.95,.15,'bronze',seg=6,rings=4)
        tatters(ring_of(fit,10.9,4,.14,-.55,.55,0,-1),4.2,'crimson',cut=.25,seg=3)
    return dict(wear=.4)
def leviathan(c):
    """the Tidecaller's other shape: a bulk of wet scales, a deep-sea head with a light on a stalk"""
    px=c['px']; h,s,v=hsv(px); o=np.ones(px.shape[:2],np.float32); skin=soft(((band(h,.97,.08)>0)&(v>.45)).astype(np.float32)); px=dye(px,o,'1d4a50',.85,1.15); px=dye(px,skin,'2f7d78',.9,1.0)
    c['px']=contrast(px,1.35,.28,1.1); B=c['B']; H=B['Head']
    resize(c,['LeftHand','LeftHandMiddle4'],1.18); resize(c,['RightHand','RightHandMiddle4'],1.18); resize(c,['LeftFoot','LeftToeBase','LeftToe_End'],1.1); resize(c,['RightFoot','RightToeBase','RightToe_End'],1.1); fit=refit(c)
    drop(c,lambda p,b,q:b in('Head','HeadTop_End','headfront') and p.z>14.9)
    with on('Head'):
        with at(0,-.35,16.0):
            def jaw(z,y,w,up,m): grid(lambda u,v:(w*math.sin((u-.5)*math.pi*1.05)*(1-.12*v),y-(1.75-.25*v)*math.cos((u-.5)*math.pi*1.05),z+up*v),12,2,m,thick=.14)
            lathe([(.02,1.85),(.8,1.68),(1.35,1.15),(1.5,.45),(1.35,.0)],'sea',14,sy=1.18,warp=lambda p,a,v:Vector((p.x,p.y-.25*max(0,math.cos(a)),p.z))); lathe([(1.35,-.35),(1.45,-.8),(1.1,-1.35),(.4,-1.55)],'sea',14,sy=1.20,warp=lambda p,a,v:Vector((p.x,p.y-.18*max(0,math.cos(a)),p.z-.15*max(0,math.cos(a)))))
            lathe([(1.15,.05),(1.2,-.5)],'hole',12,sy=1.15)
            for i in range(11):
                a=(i-5)*.25; o=Vector((1.34*math.sin(a),-1.34*1.18*math.cos(a)-.22*math.cos(a),0)); horn([o+Vector((0,0,.1)),o+Vector((0,-.05,-.28)),o*1.0+Vector((0,.03,-.62-.12*(i%2)))],.12,'bone',4,2,.03); o=Vector((1.36*math.sin(a+.12),-1.40*1.18*math.cos(a+.12)-.1,-.45)); horn([o+Vector((0,0,-.1)),o+Vector((0,0,.45+.1*(i%2)))],.10,'bone',4,2,.03)
            for q in (-1,1):
                ball(q*.95,-1.22,.72,.27,'*cyan',seg=7,rings=5); tube([(q*.55,-1.55,1.0),(q*.95,-1.5,1.12),(q*1.35,-1.1,1.0)],.15,'sea',5,[.5,1,.5])
                K_=[Vector(k) for k in ((q*1.3,0,.9),(q*2.2,.5,1.9),(q*2.15,.8,1.1),(q*2.45,1.0,.4),(q*2.0,.85,-.2),(q*1.25,.15,-.6))]; mesh(K_,[(0,1,2),(0,2,3),(0,3,4),(0,4,5)],'teal',0,.06); [tube([K_[0],K_[i]],.07,'sea',4) for i in (1,3)]
                for k in range(3): horn([(q*(.3+.4*k),-1.3+.25*k,-1.2),(q*(.4+.5*k),-1.55+.2*k,-2.0),(q*(.35+.45*k),-1.25,-2.7-.3*(k==0))],.20,'teal',5,3,.05)
            tube(curve([(0,-.9,1.75),(0,-1.1,2.7),(0,-1.9,3.1),(0,-2.6,2.6)],3),.08,'sea',4); ball(0,-2.65,2.42,.26,'*cyan',seg=7,rings=5)
    with on('body'):
        for i in range(9):  # a fin down the spine
            z=15.6-i*.72; y=fit.r(math.pi,z,0,.3)+.3; l=1.5*math.sin((i+1.2)/10*math.pi)+.35; mesh([(0,y-.25,z+.38),(0,y-.25,z-.38),(0,y+l,z+.25+l*.2)],[(0,1,2)],'teal',0,.09); tube([(0,y-.2,z+.3),(0,y+l,z+.28+l*.2)],.06,'sea',3)
    for q in (-1,1):
        S='Left' if q>0 else 'Right'; a=B[S+'Arm']; e=B[S+'ForeArm']
        with on({S+'Shoulder':.5,S+'Arm':.5}):
            for k in range(4):
                for i in range(8):
                    t=(i/7-.5)*math.pi*1.25; r=1.55-.06*k; o=Vector((a.x+q*(-.8+k*.55),a.y+r*math.sin(t),a.z+.1+r*math.cos(t))); d=Vector((q*.9,math.sin(t)*.45,math.cos(t)*.45)).normalized(); w=Vector((0,math.cos(t),-math.sin(t))); u=Vector((0,math.sin(t),math.cos(t))); mesh([o-w*.42,o+w*.42,o+w*.44+d*.6+u*.12,o+d*1.15+u*.05,o-w*.44+d*.6+u*.12,o+d*.5+u*.34],[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)],'sea' if k%2==0 else 'teal',0,.05)
            for (dy,l,t) in ((-.5,1.5,.1),(.1,2.0,.35),(.6,1.4,.0)): o=Vector((a.x+q*.1,a.y+dy,a.z+1.35)); d=Vector((q*math.sin(t),dy*.4,math.cos(t))); horn([o,o+d*l*.5,o+d*l],.22,'coral',5,3,.18); horn([o+d*l*.45,o+d*l*.7+Vector((q*.4,.2,0))],.14,'coral',4,2,.25)
        with on(S+'ForeArm'): 
            for i in range(4): x=e.x+q*(.3+i*.55); mesh([(x-.25,e.y+.5,e.z),(x+.25,e.y+.5,e.z),(x-q*.35,e.y+1.55-.18*i,e.z+.1)],[(0,1,2)],'teal',0,.07)
    with on('body'): tatters(ring_of(fit,9.9,16,.16),4.4,'green',cut=.5,seg=4)
    with on('Hips'): tube([(x*1.0,y,z) for x,y,z in ring_of(fit,10.1,18,.16)],.22,'ashwood',5); gem(0,-fit.r(0,10.1)-.3,10.1,.42,'*cyan')
    return dict(wear=.45)
DESIGN=dict(leviathan=leviathan,warden=warden,emberwitch=emberwitch,bonebinder=bonebinder,tidecaller=tidecaller,edrin=edrin)
if __name__=='__main__':
    os.makedirs('/tmp/work',exist_ok=True)
    for n in sys.argv[1].split(','): 
        c=begin(dict(leviathan='smith').get(n,n)); k=DESIGN[n](c) or {}; finish(c,'/tmp/work/'+n,int(sys.argv[2]) if len(sys.argv)>2 else 1024,**k)
