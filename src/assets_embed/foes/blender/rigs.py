"""Skeletons and clips for everything that is not a humanoid."""
from parts import *
from scipy.spatial.transform import Rotation as R
S,Cs,PI=math.sin,math.cos,math.pi
bump=lambda t,a,b,c: 0 if t<=a or t>=c else (.5-.5*Cs(PI*(t-a)/(b-a)) if t<b else .5+.5*Cs(PI*(t-b)/(c-b)))
ease=lambda t,a,b: 0 if t<a else 1 if t>b else .5-.5*Cs(PI*(t-a)/(b-a))
def bake(f,clips,fps=14):
    """clips: name -> (duration, loop, fn(t 0..1, set)), set(bone, rx, ry, rz in degrees) and set.pos(bone, dx, dy, dz)"""
    out={}
    for n,(dur,fn) in clips.items():
        N=max(6,round(dur*fps)); Q={};P={}
        for i in range(N+1):
            E={};X={}; fn(i/N,lambda b,x=0,y=0,z=0:E.__setitem__(b,A(x,y,z)+E.get(b,0)),lambda b,x=0,y=0,z=0:X.__setitem__(b,A(x,y,z)+X.get(b,0)))
            for b in f.bones:
                if b.startswith(tuple(c['n'] for c in f.meta['chains'])) and f.meta['chains']: continue
                Q.setdefault(b,[]).append(R.from_euler('xyz',E.get(b,A(0,0,0)),degrees=True).as_quat()); loc=f.pos[b]-(f.pos[f.par[b]] if f.par[b] else 0); P.setdefault(b,[]).append(loc+X.get(b,0))
        Q={b:np.array(q) for b,q in Q.items()}; P={b:np.array(p) for b,p in P.items()}
        out[n]=(dur,{b:q for b,q in Q.items() if n=='Idle' or np.abs(q-[0,0,0,1]).max()>1e-4},{b:p for b,p in P.items() if np.ptp(p,axis=0).max()>1e-4 or (n=='Idle' and b=='Root')})
    f.clips={n:(d,q,p) for n,(d,q,p) in out.items()}
def quad(f,hh=.62,L=.62,w=.13,head=(.16,.12),neck=(.14,.10),front=None,bob=1,sprawl=0,heavy=0):
    """hh hip height, L distance hips to shoulders, w half width of the stance"""
    f.rig='quad'; f.H=hh*2; B=f.bone; z0,z1=-L*.5,L*.5; fh=front or hh; B('Root',None,(0,hh,0)); B('Hips','Root',(0,hh,z0)); B('Spine','Root',(0,(hh+fh)/2,0)); B('Chest','Spine',(0,fh,z1*.62)); B('Neck','Chest',(0,fh+.02,z1)); B('Head','Neck',(0,fh+neck[0],z1+neck[1])); B('Jaw','Head',(0,fh+neck[0]-.03,z1+neck[1]+.03))
    for q,c in LR:
        x=w*q; s=sprawl
        B('F'+c+'0','Chest',(x*(1-.25*(1-min(1,s*4))),fh*.90,z1)); B('F'+c+'1','F'+c+'0',(x*(1.05+s*2.6),fh*(.52+s*.25),z1-.06*hh/.62)); B('F'+c+'2','F'+c+'1',(x*(1.05+s*3.2),fh*.13,z1+.01)); 
        B('H'+c+'0','Hips',(x*.8,hh*.90,z0)); B('H'+c+'1','H'+c+'0',(x*(1.08+s*2.6),hh*(.55+s*.25),z0+.09*hh/.62)); B('H'+c+'2','H'+c+'1',(x*(1.08+s*2.8),hh*.27,z0-.10*hh/.62)); B('H'+c+'3','H'+c+'2',(x*(1.08+s*3.1),hh*.05,z0-.06*hh/.62))
    def legs(t,s,A1,lift,ph):
        for k,p in ph.items():
            a=2*PI*t+p*2*PI; fl=max(0,Cs(a))**1.3*lift
            if sprawl: q=1 if k[1]=='L' else -1; s(k+'0',0,-q*A1*S(a)*1.1,q*fl*.9); s(k+'1',0,0,-q*fl*.5); continue
            s(k+'0',-A1*S(a)-fl*.25)
            if k[0]=='F': s(k+'1',-fl*1.0+max(0,-S(a))*A1*.25); s(k+'2',fl*1.9)
            else: s(k+'1',fl*1.15+4); s(k+'2',-fl*.75-4); s(k+'3',fl*.5)
    def idle(t,s,p): b=S(2*PI*t); p('Root',0,.006*b*hh); s('Chest',b*1.2); s('Neck',-b*2+2,6*S(2*PI*t+1)); s('Head',b*1.5,5*S(2*PI*t+.6),3*S(4*PI*t)); s('Jaw',3+2*b)
    def walk(t,s,p): legs(t,s,24,26,{'FL':0,'HR':.05,'FR':.5,'HL':.55}); p('Root',0,.014*hh*S(4*PI*t)); s('Spine',0,0,2.5*S(2*PI*t)); s('Hips',0,4*S(2*PI*t),-3*S(2*PI*t)); s('Neck',3*S(4*PI*t)+4); s('Head',-3*S(4*PI*t)); s('Jaw',4)
    def run(t,s,p):
        if heavy or sprawl: legs(t,s,36,40,{'FL':0,'HR':.08,'FR':.5,'HL':.58})
        else: legs(t,s,44,46,{'FL':.0,'FR':.12,'HL':.52,'HR':.62})
        a=2*PI*t; p('Root',0,.05*hh*S(a+.8)*bob); s('Root',5*S(a+.2)*bob); s('Hips',-11*S(a+.4)*bob); s('Spine',7*S(a+.4)*bob); s('Neck',8-6*S(a)*bob); s('Head',-6+4*S(a+.5)); s('Jaw',9)
    def attack(t,s,p):
        c=bump(t,0,.28,.48); l=bump(t,.32,.52,.95); p('Root',0,(-.16*c+.10*l)*hh,(-.20*c+.42*l)*hh); s('Root',7*c-13*l); s('Neck',-14*c+18*l); s('Head',-16*c+6*l-14*bump(t,.3,.46,.55)); s('Jaw',34*bump(t,.25,.46,.60)+3)
        for q,k in LR:
            if sprawl: s('F'+k+'0',0,-q*26*l,q*22*l); continue
            s('F'+k+'0',16*c-52*l*(1 if q>0 else .75)); s('F'+k+'1',-26*c-18*bump(t,.3,.42,.6)); s('F'+k+'2',20*c+22*bump(t,.3,.42,.6)-14*l); s('H'+k+'0',-14*c+26*l); s('H'+k+'1',26*c-12*l); s('H'+k+'2',-20*c+6*l)
    def hit(t,s,p): h=bump(t,0,.25,1); p('Root',0,-.05*h*hh,-.10*h*hh); s('Root',-5*h,0,7*h); s('Neck',-16*h,18*h); s('Head',-12*h,10*h,12*h); s('Jaw',22*h); [s(k+c+'0',(-9 if k=='F' else 8)*h) for k in 'FH' for q,c in LR]
    def death(t,s,p):
        a=ease(t,.08,.62); b=bump(t,.55,.68,.85); r=.60*w*(1.5 if not sprawl else 1.15); p('Root',-.10*a,-(hh-r)*a+.03*b*hh,0); s('Root',-8*bump(t,0,.2,.5),0,86*a); s('Neck',14*a,0,-16*a); s('Head',-10*a,0,-8*a); s('Jaw',18*a); s('Spine',0,-6*a)
        for k in 'FH':
            for q,c in LR: m=(1 if q>0 else .55); s(k+c+'0',(-34 if k=='F' else 30)*a*m,0,-10*a); s(k+c+'1',(-22 if k=='F' else 28)*a*m); s(k+c+'2',(40 if k=='F' else -24)*a*m)
    f.mk=lambda: bake(f,{'Idle':(2.4,idle),'Walk':(.9,walk),'Run':(.56 if not heavy else .6,run),'Attack':(.8,attack),'Hit':(.45,hit),'Death':(.95,death)})
def paw(f,m,k,s=1,mc='claw',n=3):
    p=f.J(k); 
    for i in range(n): d=A((i-(n-1)/2)*.028,-.012,.05)*s; f.cap(p+A(0,0,.0),p+d,.030*s,.022*s,k,m,.02*s); f.horn([p+d+A(0,.004,.01)*s,p+d+A(0,.010,.035)*s,p+d+A(0,-.018,.055)*s],.011*s,.0015,k,mc,4,3)
def quad_legs(f,m,u=.075,w=.032,ms=None,s=1,k=.03,mc='claw',feet=True):
    ms=ms or m
    for q,c in LR:
        a,e,h=f.J('F'+c+'0'),f.J('F'+c+'1'),f.J('F'+c+'2'); f.ell(a+A(0,.0,-.01),(u*1.0,u*1.7,u*1.25),'F'+c+'0',m,.05); f.cap(a,e,u*.95,u*.62,'F'+c+'0',m,k); f.cap(e,h,u*.60,w,'F'+c+'1',ms,k); f.cap(h,h+A(0,-h[1]*.55,.01),w*1.05,w*.95,'F'+c+'2',ms,.02)
        a,e,g,h=f.J('H'+c+'0'),f.J('H'+c+'1'),f.J('H'+c+'2'),f.J('H'+c+'3'); f.ell(a+(e-a)*.25,(u*1.05,u*1.9,u*1.6),'H'+c+'0',m,.05); f.cap(a,e,u*1.25,u*.80,'H'+c+'0',m,k); f.cap(e,g,u*.72,w*1.0,'H'+c+'1',ms,k); f.cap(g,h,w*.98,w*.90,'H'+c+'2',ms,.02)
        if feet: f.cap(f.J('F'+c+'2')+A(0,-f.J('F'+c+'2')[1]*.5,0),f.J('F'+c+'2')+A(0,-f.J('F'+c+'2')[1]+.03*s,.02),w,w*1.1,'F'+c+'2',ms,.02)
    if feet:
        for q,c in LR:
            p=f.pos['F'+c+'2'].copy(); f.pos['_t']=A(p[0],.032*s,p[2]+.015)
            for n,b,pp in (('F'+c+'2',0,A(p[0],.034*s,p[2]+.01)),('H'+c+'3',0,A(f.pos['H'+c+'3'][0],.034*s,f.pos['H'+c+'3'][2]+.01))):
                for i in range(3): d=A((i-1)*.030,-.010,.055-.01*abs(i-1))*s; f.cap(pp,pp+d,.032*s,.022*s,n,ms,.02*s); f.horn([pp+d+A(0,.002,.006)*s,pp+d+A(0,.010,.035)*s,pp+d+A(0,-.018,.058)*s],.012*s,.0015,n,mc,4,3)
            f.pos.pop('_t')
def quad_head(f,m,s=1,sn=.15,dark='dark',ear=.09,teeth=True,brow=1,eye='eye',mc='claw',wide=1,er=.014,jawm=None):
    o=f.J('Head'); P=lambda x,y,z:o+A(x*wide,y,z)*s; f.ell(P(0,.02,.03),A(.072*wide,.070,.095)*s,'Head',m,.04*s); f.cap(P(0,.0,.07),P(0,-.018,.10+sn),.052*s,.034*s,'Head',m,.03*s,flat=(1.05*wide,1,1)); f.ell(P(0,-.004,.125+sn),A(.022,.016,.018)*s,'Head',dark,.008)
    f.cap(P(0,-.055,.04),P(0,-.072,.085+sn),.036*s,.022*s,'Jaw',jawm or m,.008,flat=(1.1*wide,.8,1))
    for q in (1,-1):
        f.cap(P(q*.022,.050,.10),P(q*.055,.045,.045),.016*s*brow,.018*s*brow,'Head',m,.014*s); f.ell(P(q*.042,.022,.088),A(.014,.012,.016)*s,'Head',dark,.005,'-'); f.ball(P(q*.040,.022,.082),(er*s,)*3,'Head',eye)
        if ear: f.horn([P(q*.045,.06,.0),P(q*.065,.06+ear*.6,-.01),P(q*.06,.06+ear,-.04)],.026*s,.003,'Head',m,4,3,0,.5)
        if teeth:
            f.horn([P(q*.026,-.034,.085+sn),P(q*.028,-.065,.098+sn),P(q*.026,-.092,.090+sn)],.009*s,.0012,'Head',mc,4,3)
            for i in range(3): f.spike(P(q*.032,-.030,.05+sn*.8-.032*i),(0,-1,0),.026*s,.006*s,'Head',mc,4); f.spike(P(q*.027,-.060,.055+sn*.8-.032*i),(0,1,0),.022*s,.006*s,'Jaw',mc,4)
def crawler(f,hh=.3,legs=4,reach=.45,zs=(.2,-.25),seg=3,L=.5,claws=False,knee=.28,x0=.12):
    """legs: pairs; seg: body segments from the front (Seg0) to the back"""
    f.rig='crawl'; f.H=.9; B=f.bone; B('Root',None,(0,hh,0)); 
    p='Root'
    for i in range(seg): p=B(f'Seg{i}',p,(0,hh,L*.5-L*(i/max(1,seg-1))*.8-.05))
    B('Head','Root',(0,hh,L*.5+.02)); f.nl=legs
    for q,c in LR:
        for i in range(legs):
            t=i/max(1,legs-1); z=zs[0]+(zs[1]-zs[0])*t; sp=(.5-t)*1.1; sg=f'Seg{min(seg-1,int(t*seg*.99))}' if seg>3 else 'Root'; B(f'{c}{i}a',sg,(q*x0,hh,z)); B(f'{c}{i}b',f'{c}{i}a',(q*(x0+reach*.42),hh+knee,z+sp*reach*.45)); B(f'{c}{i}c',f'{c}{i}b',(q*(x0+reach),.0,z+sp*reach))
        B('Md'+c,'Head',(q*.05,hh-.03,L*.5+.08))
        if claws: B('C'+c+'0','Root',(q*x0*.9,hh,L*.5-.04)); B('C'+c+'1','C'+c+'0',(q*(x0+.17),hh+.03,L*.5+.16)); B('C'+c+'2','C'+c+'1',(q*(x0+.10),hh+.04,L*.5+.34))
    def gait(t,s,A1,lift):
        for q,c in LR:
            for i in range(legs): a=2*PI*(t+.5*((i+(q>0))%2)+.06*i); u=max(0,Cs(a)); s(f'{c}{i}a',0,-q*A1*S(a),q*lift*u); s(f'{c}{i}b',0,0,-q*lift*.4*u)
    def idle(t,s,p):
        b=S(2*PI*t); p('Root',0,.010*b); s('Head',2*b,4*S(2*PI*t+1)); [s('Md'+c,0,-q*(8+8*S(4*PI*t)),0) for q,c in LR]
        if seg>3: [s(f'Seg{i}',0,3*S(2*PI*t-i*.7)) for i in range(1,seg)]
        if claws: [(s('C'+c+'0',0,q*3*b,q*3*b),s('C'+c+'2',0,q*(6+5*S(4*PI*t+q)))) for q,c in LR]
    def walk(t,s,p): gait(t,s,20,26); p('Root',0,.012*S(4*PI*t)); s('Root',0,0,2.5*S(2*PI*t)); [s('Md'+c,0,-q*12) for q,c in LR]; [s(f'Seg{i}',0,7*S(2*PI*t-i*.9)) for i in range(1,seg)] if seg>3 else None; [s('C'+c+'0',0,q*6*S(2*PI*t),q*8) for q,c in LR] if claws else None
    def attack(t,s,p):
        c0=bump(t,0,.28,.5); l=bump(t,.32,.52,.95); p('Root',0,.05*c0-.02*l,-.12*c0+.24*l); s('Root',-18*c0+10*l); s('Head',-10*c0+14*l)
        for q,c in LR:
            s('Md'+c,0,q*26*c0-q*14*l)
            if claws: s('C'+c+'0',-22*c0,-q*(-34*c0+26*l),q*16*c0); s('C'+c+'1',0,-q*(-16*c0+30*l)); s('C'+c+'2',0,-q*(-20*c0+16*l))
            s(f'{c}0a',0,0,q*26*c0-q*8*l)
    def hit(t,s,p): h=bump(t,0,.25,1); p('Root',0,-.04*h,-.08*h); s('Root',-10*h,8*h,6*h)
    def death(t,s,p):
        a=ease(t,.05,.5); p('Root',0,(.14-hh)*a*.4+.12*bump(t,0,.25,.5),0); s('Root',0,0,176*a)
        for q,c in LR:
            for i in range(legs): s(f'{c}{i}a',0,0,q*38*a); s(f'{c}{i}b',0,0,-q*72*ease(t,.3,.9))
            if claws: s('C'+c+'0',0,-q*30*a); s('C'+c+'1',0,-q*40*a)
    f.mk=lambda: bake(f,{'Idle':(2.2,idle),'Walk':(.6,walk),'Run':(.42,walk),'Attack':(.8,attack),'Hit':(.45,hit),'Death':(1.0,death)})
def floater(f,hh=.7,parts=()):
    """parts: (name, parent, position) of loose pieces that fly apart when it dies"""
    f.rig='float'; f.H=1.3; f.bone('Root',None,(0,hh,0)); f.bone('Body','Root',(0,hh,0)); [f.bone(*x) for x in parts]; pn=[x[0] for x in parts]
    def idle(t,s,p): b=S(2*PI*t); s('Body',3*b,7*S(2*PI*t+.5),2*S(2*PI*t+1)); [(p(n,0,.02*S(2*PI*t+i*1.3),0),s(n,0,6*S(2*PI*t+i))) for i,n in enumerate(pn)]
    def walk(t,s,p): idle(t,s,p); s('Body',10)
    def attack(t,s,p):
        c=bump(t,0,.3,.5); l=bump(t,.34,.52,.95); p('Root',0,.08*c,-.14*c+.22*l); s('Body',-20*c+22*l)
        for i,n in enumerate(pn): q=1 if f.pos[n][0]>=0 else -1; p(n,q*(.12*c-.03*l),.06*c,-.08*c+.30*l*(1 if 'H' in n else .2)); s(n,-30*c+26*l,0,q*20*c)
    def hit(t,s,p): h=bump(t,0,.25,1); p('Root',0,0,-.10*h); s('Body',-16*h,10*h); [p(n,(.05 if f.pos[n][0]>=0 else -.05)*h) for n in pn]
    def death(t,s,p):
        a=ease(t,.1,.7)**1.5; p('Root',0,-(hh-.16)*a); s('Body',-70*a,20*a,14*a)
        for i,n in enumerate(pn): r=f.pos[n]-f.pos['Body']; p(n,r[0]*.9*a+.10*S(i*2.4)*a,-r[1]*.75*a,r[2]*a+.16*Cs(i*2.4)*a); s(n,60*a*S(i),40*a,80*a*Cs(i*1.7))
    f.mk=lambda: bake(f,{'Idle':(3.2,idle),'Walk':(1.6,walk),'Attack':(.8,attack),'Hit':(.45,hit),'Death':(.95,death)})
