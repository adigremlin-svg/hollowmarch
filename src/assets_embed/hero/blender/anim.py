"""v142: the human clip library, made from scratch: key poses (hips, chest, head, hands, blade, feet) -> curves -> two-bone IK -> joint turns.
Rest pose = T-pose with every joint unturned. y up, z ahead, x = left. Written for a figure 1.9 tall; the hips travel is stored in leg lengths."""
import numpy as np, json, base64, math, os, sys
from scipy.spatial.transform import Rotation as R
from scipy.interpolate import PchipInterpolator
A=lambda *v: np.array(v,float)
BN=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']
PAR=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,16,0,18,19,20]
H=1.9; L=.49*H; HY=L+.02*H; T=(H-L)*.60; sx=.205*H*.5; P0={'Hips':(0,HY,0),'Spine':(0,HY+T*.2,0),'Spine1':(0,HY+T*.45,0),'Spine2':(0,HY+T*.7,0),'Neck':(0,HY+T*1.02,0),'Head':(0,HY+T*1.02+.085*H*.55,.01*H)}
for q,n in ((1,'Left'),(-1,'Right')):
    y=HY+T*.93; P0[n+'Shoulder']=(q*sx*.3,y-.01*H,0); P0[n+'Arm']=(q*sx*1.05,y,0); P0[n+'ForeArm']=(q*(sx*1.05+.285*H*.55),y,0); P0[n+'Hand']=(q*(sx*1.05+.55*H*.55),y,0); x=.086*H
    P0[n+'UpLeg']=(q*x*.8,L,0); P0[n+'Leg']=(q*x*.95,L*.52,.01*H); P0[n+'Foot']=(q*x*1.05,.045*H,-.015*H); P0[n+'ToeBase']=(q*x*1.1,.018*H,-.015*H+.15*H*.55)
P0={k:np.array(v,float) for k,v in P0.items()}; OFF={b:P0[b]-(P0[BN[PAR[i]]] if PAR[i]>=0 else 0) for i,b in enumerate(BN)}
AN=.045*H; LEG=P0['LeftUpLeg'][1]-P0['LeftFoot'][1]
# channel -> resting value. hands and feet are places in the room; hr/cr/hd are turns (degrees: nod, turn, tilt)
BASE=dict(hp=(0,-.035,0),hr=(0,0,0),cr=(3,0,0),hd=(0,0,0),rh=(-.33,.98,.20),rb=(.10,.25,.95),re=(-.55,-.45,-.7),lh=(.33,.98,.16),lb=(-.15,.2,.95),le=(.55,-.45,-.7),lf=(.13,AN,.12),lt=(0,12,0),rf=(-.15,AN,-.14),rt=(0,-32,0),sh=(0,0,0))
LAG=dict(hp=-.035,hr=-.03,cr=-.015,hd=-.01,rb=.012)
def unit(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def frame(x,z):
    """turn whose local x is along x and local z as near to z as it can be"""
    x=unit(x); z=unit(z-x*(z@x)); return R.from_matrix(np.stack([x,np.cross(z,x),z],1))
def solve(a,t,l1,l2,pole):
    d=t-a; D=np.linalg.norm(d); D_=min(D,(l1+l2)*.997); d=d/(D+1e-9); c=np.clip((l1*l1+D_*D_-l2*l2)/(2*l1*D_),-1,1); p=pole-d*(pole@d); p/=np.linalg.norm(p)+1e-9; return a+d*c*l1+p*math.sqrt(max(0,1-c*c))*l1, a+d*D_
def ik(c):
    W={};X={}; X['Hips']=P0['Hips']+c['hp']; W['Hips']=R.from_euler('YXZ',[c['hr'][1],c['hr'][0],c['hr'][2]],degrees=True); ch=R.from_euler('YXZ',[c['cr'][1],c['cr'][0],c['cr'][2]],degrees=True); third=R.from_rotvec(ch.as_rotvec()/3)
    def put(b,w): p=BN[PAR[BN.index(b)]]; X[b]=X[p]+W[p].apply(OFF[b]); W[b]=w
    for b in ('Spine','Spine1','Spine2'): put(b,W[BN[PAR[BN.index(b)]]]*third)
    hd=R.from_euler('YXZ',[c['hd'][1],c['hd'][0],c['hd'][2]],degrees=True); rel=W['Spine2'].inv()*hd; put('Neck',W['Spine2']*R.from_rotvec(rel.as_rotvec()*.45)); put('Head',hd)
    for q,n,t,zd,po,l in ((1,'Left',c['lh'],c['lb'],c['le'],0),(-1,'Right',c['rh'],c['rb'],c['re'],1)):
        S=W['Spine2']; s0=X['Spine2']+S.apply(OFF[n+'Shoulder']); a0=s0+S.apply(OFF[n+'Arm']); up=np.clip((t[1]-a0[1])/.5,-.2,1)*16+c['sh'][l]; fw=np.clip((t-a0)@S.apply([0,0,1])/.5,-.5,1)*12
        put(n+'Shoulder',S*R.from_euler('YZ',[-q*fw,q*up],degrees=True)); a=X[n+'Shoulder']+W[n+'Shoulder'].apply(OFF[n+'Arm']); l1,l2=abs(OFF[n+'ForeArm'][0]),abs(OFF[n+'Hand'][0]); e,h=solve(a,t,l1,l2,W['Spine2'].apply(po)); u=unit(e-a); f=unit(h-e)
        bend=np.cross(u,f); bend=bend if np.linalg.norm(bend)>.02 else np.cross(u,po); ax=unit(bend)*(-q)   # elbow hinge = local y
        mk=lambda d: R.from_matrix(np.stack([q*d,ax,np.cross(q*d,ax)],1)); put(n+'Arm',mk(u)); wf=mk(f); hx=f-unit(zd)*(f@unit(zd)); hx=hx if np.linalg.norm(hx)>.15 else f
        hw=frame(q*unit(.35*f+.65*unit(hx)),unit(zd)); tw=(wf.inv()*hw).as_rotvec(); put(n+'ForeArm',wf*R.from_rotvec([np.clip(tw[0],-2.2,2.2)*.5,0,0])); put(n+'Hand',hw)
    for n,t,tu in (('Left',c['lf'],c['lt']),('Right',c['rf'],c['rt'])):
        fw=R.from_euler('YXZ',[tu[1],tu[0],tu[2]],degrees=True); a=X['Hips']+W['Hips'].apply(OFF[n+'UpLeg']); l1,l2=np.linalg.norm(OFF[n+'Leg']),np.linalg.norm(OFF[n+'Foot']); po=R.from_euler('Y',tu[1]*.6+c['hr'][1]*.3,degrees=True).apply([0,0,1.])+W['Hips'].apply([0,0,.8]); k,h=solve(a,t,l1,l2,po)
        def mk(d,r): y=-unit(d); z=unit(po-y*(po@y)); w=R.from_matrix(np.stack([np.cross(y,z),y,z],1)); r0=unit(r); z0=unit(A(0,0,1)-(-r0)*(A(0,0,1)@-r0)); w0=R.from_matrix(np.stack([np.cross(-r0,z0),-r0,z0],1)); return w*w0.inv()
        put(n+'UpLeg',mk(k-a,OFF[n+'Leg'])); put(n+'Leg',mk(h-k,OFF[n+'Foot'])); put(n+'Foot',fw); toe=-min(0,-max(0,tu[0]))*0; put(n+'ToeBase',fw*R.from_euler('x',-max(0,tu[0])*.75,degrees=True))
    return W,X['Hips']-P0['Hips'],X
CL={}
def clip(name,dur,keys,loop=False,fps=20,base=None,fn=None,hold=1.0):
    """keys: [(u, dict(channel=value))]: a channel not named in a key is simply not pinned there. hold: the part of the clip that the keys fill"""
    B={**BASE,**(base or {})}; n=max(2,round(dur*fps)); U=np.linspace(0,1/hold,n+1); C={}
    for ch,v0 in B.items():
        ks=[(u,np.array(k[ch],float)) for u,k in keys if ch in k]
        if not ks: C[ch]=np.repeat([np.array(v0,float)],n+1,0); continue
        if not loop:
            if ks[0][0]>0: ks=[(0,np.array(v0,float))]+ks
            if ks[-1][0]<1: ks=ks+[(1,np.array(v0,float))]
        else: ks=[(u-1,v) for u,v in ks[-3:]]+ks+[(u+1,v) for u,v in ks[:3]]
        D={}; [D.__setitem__(round(u,5),v) for u,v in ks]; us=sorted(D); f=PchipInterpolator(us,np.array([D[u] for u in us]),axis=0); uu=U-LAG.get(ch,0)*(0 if loop else 1)
        C[ch]=f(uu%1 if loop else np.clip(uu,0,1))
    Q=[];PP=[]
    for i in range(n+1):
        c={k:C[k][i] for k in C}
        if fn: fn(c,U[i]%1 if loop else min(1,U[i]))
        W,p,_=ik(c); Q.append([(W[b] if PAR[j]<0 else W[BN[PAR[j]]].inv()*W[b]).as_quat() for j,b in enumerate(BN)]); PP.append(p/LEG)
    q=np.array(Q)
    for i in range(1,len(q)): s=np.sign((q[i]*q[i-1]).sum(-1,keepdims=True)); s[s==0]=1; q[i]*=s
    if loop: q[-1]=q[0]*np.sign((q[0]*q[-2]).sum(-1,keepdims=True)); PP[-1]=PP[0]
    CL[name]=dict(dur=dur,q=q,p=np.array(PP))
S=math.sin; C_=math.cos; TAU=2*math.pi
# ---------------------------------------------------------------- standing
def breathe(k=1,sway=.012):
    def f(c,u): b=S(u*TAU*2); c['hp']=c['hp']+A(sway*S(u*TAU),-.004*b,0); c['cr']=c['cr']+A(-1.3*k*b,0,.8*S(u*TAU)); c['rh']=c['rh']+A(0,.006*b+.004,.004*S(u*TAU)); c['lh']=c['lh']+A(0,.006*b,.004*S(u*TAU+1)); c['hd']=c['hd']+A(.8*b,0,0)
    return f
G1=dict(hr=(0,-14,0),cr=(4,-8,0),hd=(2,0,0),hp=(0,-.045,0)); CL_=clip
clip('Idle',5,[(0,dict(hd=(2,-2,0))),(.30,dict(hd=(1,4,0))),(.45,dict(hd=(3,18,1))),(.60,dict(hd=(2,14,0))),(.75,dict(hd=(3,-14,-1))),(.88,dict(hd=(2,-4,0)))],True,10,{**G1,'rh':(-.36,.93,.16),'rb':(.12,-.18,.97),'lh':(.34,1.02,.20),'lb':(-.45,.25,.85)},breathe())
clip('Idle2',5,[(0,dict(hd=(2,-2,0))),(.30,dict(hd=(1,4,0))),(.45,dict(hd=(3,16,1))),(.60,dict(hd=(2,12,0))),(.75,dict(hd=(3,-16,-1))),(.88,dict(hd=(2,-4,0)))],True,10,{**G1,'rh':(-.34,1.10,.24),'rb':(.05,.98,.15),'re':(-.8,-.5,-.3),'lh':(.33,.90,.10),'lb':(-.3,-.25,.9)},breathe(1,.016))
# ---------------------------------------------------------------- walking: heel, flat, roll off, swing
def gait(stride,lift,w=.095,duty=.60,lean=3,arm=.20,bob=.018,hipy=-.045,turn=7,two=False):
    def f(c,u):
        for s,ph in (('l',0.),('r',.5)):
            t=(u+ph)%1; q=1 if s=='l' else -1
            if t<duty: k=t/duty; z=stride*(.5-k); y=0; pit=-16*max(0,1-k*6)+34*max(0,(k-.62)/.38)**1.5; y=.085*max(0,(k-.62)/.38)**1.5; z+=.03*max(0,(k-.62)/.38)
            else: k=(t-duty)/(1-duty); e=k*k*(3-2*k); z=stride*(-.5+e)+.03*(1-k); y=.085*(1-k)**2+lift*S(math.pi*min(1,k*1.05)); pit=34*(1-k)**1.3*C_(k*1.2)-16*k**2
            c[s+'f']=A(q*w,AN+y,z-.015); c[s+'t']=A(pit,q*6,0)
        ph=u*TAU; c['hp']=A(-.018*C_(ph-math.pi*.55)*-1,hipy+bob*C_(2*ph-.9*2),0); c['hr']=A(lean*.5,-turn*C_(ph),2.2*S(ph+.3)); c['cr']=A(lean,turn*1.9*C_(ph),-2.0*S(ph+.3)); c['hd']=A(1,0,0)
        sw=C_(ph); c['lh']=A(.31,.90+.05*max(0,-sw),.06-arm*sw); c['lb']=unit(A(-.25,-.25-.25*sw,.9)); 
        if two: c['rh']=A(-.29,1.06+.01*sw,.22+arm*.25*sw); c['rb']=unit(A(.25,.55,.8))
        else: c['rh']=A(-.34,.90+.05*max(0,sw),.07+arm*.85*sw); c['rb']=unit(A(.10,-.12+.18*sw,.97))
    return f
clip('Walk',1.06,[],True,22,{},gait(.74,.075)); clip('Walk2',1.06,[],True,22,{},gait(.74,.075,two=True))
# ---------------------------------------------------------------- blows. the game lands them at u=.5
GA={**BASE,**G1,'rh':(-.32,1.05,.26),'rb':(.12,.45,.88),'lh':(.28,1.12,.28),'lb':(-.55,.35,.75)}
def strike(name,dur,keys,two=False,b=None):
    B={**GA,**(b or {})}; lk=None
    def grip(c,u):
        if two: z=unit(c['rb']); g=two if not callable(two) else two(u); c['lh']=c['rh']+z*g; c['lb']=z; c['le']=A(.7,-.6,-.2)
    clip(name,dur,keys,False,28,B,grip,hold=.85)
# a cut from the right shoulder down across the body
strike('Attack',1.0,[(.26,dict(hp=(-.03,-.05,-.07),hr=(-2,-38,0),cr=(-8,-34,4),hd=(2,8,0),rh=(-.40,1.66,-.10),rb=(-.15,.75,-.62),re=(-.9,-.1,-.5),lh=(.30,1.22,.34),sh=(0,14,0))),(.36,dict(rh=(-.40,1.72,.0),rb=(-.25,.95,-.15),lf=(.13,AN+.05,.20),lt=(-10,10,0))),
 (.43,dict(rh=(-.25,1.62,.36),rb=(-.05,.85,.55))),(.50,dict(hp=(.02,-.11,.09),hr=(8,10,0),cr=(16,20,-3),hd=(6,2,0),rh=(-.06,1.22,.60),rb=(.22,-.05,.97),lh=(.36,1.00,.06),lf=(.14,AN,.34),lt=(0,12,0),rt=(14,-34,0),rf=(-.15,AN+.03,-.15))),(.60,dict(rh=(.20,.86,.38),rb=(.60,-.62,.45),cr=(20,34,-4),hr=(10,20,0),hp=(.03,-.13,.10),lh=(.40,.98,-.04))),(.72,dict(rh=(.20,.84,.34),rb=(.66,-.55,.45),cr=(18,32,-3),hr=(9,18,0),hp=(.02,-.12,.09),lf=(.14,AN,.34)))])
# back cut: from the left hip, flat across to the right
strike('Slash',1.0,[(.26,dict(hp=(.03,-.08,-.02),hr=(4,26,0),cr=(8,40,0),hd=(3,-6,0),rh=(.24,1.14,.26),rb=(.80,.15,-.45),re=(-.3,-.5,-.1),lh=(.36,1.02,.02))),(.36,dict(rh=(.24,1.16,.30),rb=(.92,.12,-.15))),(.44,dict(rh=(.06,1.20,.52),rb=(.80,.05,.62))),(.50,dict(hp=(-.01,-.09,.06),hr=(4,-10,0),cr=(6,-8,0),rh=(-.18,1.22,.60),rb=(.10,.02,1.0),lh=(.40,1.06,-.04),hd=(3,0,0))),(.60,dict(hr=(2,-34,0),cr=(2,-38,2),hp=(-.03,-.07,.05),rh=(-.56,1.24,.18),rb=(-.88,.10,.35),lh=(.34,1.08,.10),hd=(2,2,0))),(.72,dict(hr=(2,-34,0),cr=(2,-36,2),rh=(-.56,1.20,.10),rb=(-.95,.05,.10)))])
# over the head, straight down, with a step
HV=[(.28,dict(hp=(-.01,-.02,-.08),hr=(-6,-14,0),cr=(-18,-8,0),hd=(-4,2,0),rh=(-.14,1.86,-.06),rb=(.0,.30,-.95),re=(-.9,.0,.1),lh=(.14,1.72,.06),sh=(10,14,0))),(.37,dict(rh=(-.13,1.94,.04),rb=(0,.80,-.55),lf=(.13,AN+.09,.26),lt=(-14,8,0),hp=(0,.0,-.01))),(.44,dict(rh=(-.10,1.74,.42),rb=(.02,.90,.42))),
 (.50,dict(hp=(.0,-.17,.14),hr=(14,-2,0),cr=(26,2,0),hd=(10,0,0),rh=(-.08,1.16,.62),rb=(.04,-.05,1.0),lh=(.18,1.02,.44),lf=(.13,AN,.40),lt=(0,10,0),rt=(26,-22,0),rf=(-.14,AN+.06,-.14))),(.58,dict(hp=(.0,-.20,.15),cr=(32,4,0),hr=(18,0,0),rh=(-.06,.80,.56),rb=(.05,-.45,.90),hd=(12,0,0))),(.72,dict(hp=(.0,-.19,.14),cr=(30,4,0),hr=(17,0,0),rh=(-.06,.80,.54),rb=(.05,-.42,.90),lf=(.13,AN,.40),rf=(-.14,AN+.06,-.14),rt=(24,-22,0)))]
strike('Heavy',1.15,HV); strike('Heavy2',1.15,HV,two=-.24,b=dict(lh=(.1,1,.2)))
SL2=[(.26,dict(hp=(-.03,-.09,-.05),hr=(0,-46,0),cr=(4,-44,0),hd=(3,6,0),rh=(-.46,1.16,-.06),rb=(-.72,.25,-.62),re=(-.7,-.5,-.5))),(.36,dict(rh=(-.48,1.18,.02),rb=(-.92,.22,-.25),lf=(.13,AN+.04,.16))),(.44,dict(rh=(-.34,1.18,.42),rb=(-.70,.12,.70))),(.50,dict(hp=(.0,-.12,.08),hr=(5,2,0),cr=(8,8,0),rh=(-.10,1.14,.56),rb=(.05,.02,1.0),lf=(.14,AN,.30),hd=(4,0,0),rt=(12,-34,0),rf=(-.15,AN+.025,-.14))),(.60,dict(hr=(5,34,0),cr=(8,38,0),hp=(.03,-.11,.07),rh=(.24,1.12,.42),rb=(.86,.05,.42),hd=(3,-4,0))),(.72,dict(hr=(5,34,0),cr=(8,36,0),rh=(.26,1.10,.36),rb=(.92,.02,.28),lf=(.14,AN,.30)))]
strike('Slash2',1.05,SL2,two=.30)
TH=[(.28,dict(hp=(-.02,-.09,-.10),hr=(2,-44,0),cr=(2,-30,0),hd=(2,8,0),rh=(-.34,1.16,-.14),rb=(.06,.02,1.0),re=(-.5,.1,-1),lh=(.24,1.24,.44),lb=(-.3,.2,.9))),(.38,dict(rh=(-.33,1.17,-.10),lf=(.13,AN+.05,.30),lt=(-8,8,0))),(.50,dict(hp=(.0,-.15,.17),hr=(6,14,0),cr=(12,20,0),hd=(3,0,0),rh=(-.09,1.28,.78),rb=(.02,.0,1.0),lh=(.42,1.0,-.10),lf=(.13,AN,.44),lt=(0,8,0),rt=(20,-30,0),rf=(-.15,AN+.045,-.15))),(.62,dict(hp=(.0,-.15,.17),rh=(-.09,1.28,.76),cr=(12,20,0),hr=(6,14,0),lf=(.13,AN,.44),rf=(-.15,AN+.045,-.15),rt=(20,-30,0),lh=(.42,1.0,-.10)))]
strike('Thrust',1.05,TH); strike('Thrust2',1.05,[(u,{k:v for k,v in d.items() if k not in('lh','lb')}) for u,d in TH],two=.34)
# unarmed rake
strike('Claw',.9,[(.28,dict(hr=(-2,-34,0),cr=(-4,-30,4),rh=(-.52,1.60,-.02),rb=(-.2,.5,.8),hp=(-.02,-.06,-.06))),(.50,dict(hr=(8,14,0),cr=(18,24,0),rh=(-.02,1.20,.56),rb=(.6,.1,.75),hp=(.02,-.14,.12),lf=(.13,AN,.34))),(.62,dict(hr=(9,22,0),cr=(20,34,0),rh=(.24,.90,.34),rb=(.9,-.3,.3),lf=(.13,AN,.34)))])
# whirl: the game turns the figure itself, these are the arms and the quick steps
def whirl(c,u):
    for s,ph,q in (('l',0,1),('r',.5,-1)): t=(u+ph)%1; c[s+'f']=A(q*.20,AN+.07*max(0,S(t*TAU)),.06*q+.05*C_(t*TAU)); c[s+'t']=A(12*max(0,S(t*TAU)),q*20,0)
    c['hp']=A(0,-.15+.012*C_(2*u*TAU),0); c['cr']=A(8,-16,-5+3*S(u*TAU)); c['hr']=A(5,-8,0); c['rh']=A(-.66,1.20+.03*S(u*TAU),.10); c['rb']=unit(A(-.93,.03,.32)); c['lh']=A(.56,1.24,-.06); c['lb']=unit(A(.6,.1,.7)); c['hd']=A(4,-14,0)
clip('Spin',.72,[],True,22,{},whirl)
# ---------------------------------------------------------------- spells
strike('Cast',.95,[(.26,dict(hp=(.0,-.06,-.07),hr=(-2,20,0),cr=(-6,26,0),hd=(0,-4,0),lh=(.34,1.36,-.10),lb=(-.1,.95,.2),le=(.8,-.3,-.4),rh=(-.36,1.10,.26),rb=(.1,.9,.35))),(.45,dict(hp=(.0,-.10,.10),hr=(4,-22,0),cr=(10,-26,0),hd=(2,0,0),lh=(.10,1.42,.66),lb=(.0,1.0,.15),lf=(.13,AN,.28),rh=(-.42,1.14,.02),rb=(-.1,.95,.1))),(.64,dict(hp=(.0,-.10,.10),hr=(4,-22,0),cr=(9,-24,0),lh=(.10,1.44,.64),lb=(0,1.0,.1),lf=(.13,AN,.28)))])
strike('Cast2',.95,[(.26,dict(hp=(-.01,-.05,-.08),hr=(-3,-30,0),cr=(-8,-22,0),hd=(0,4,0),rh=(-.32,1.52,-.06),rb=(.05,.93,-.35),re=(-.9,-.2,-.3),lh=(.28,1.28,.30),lb=(0,.9,.4))),(.45,dict(hp=(.0,-.11,.11),hr=(6,8,0),cr=(14,14,0),hd=(3,0,0),rh=(-.12,1.44,.60),rb=(.05,.62,.78),lh=(.36,1.20,.40),lb=(.1,.9,.3),lf=(.13,AN,.32),rt=(10,-32,0),rf=(-.15,AN+.02,-.14))),(.64,dict(hp=(.0,-.11,.11),hr=(6,8,0),cr=(13,13,0),rh=(-.12,1.44,.58),rb=(.05,.64,.76),lf=(.13,AN,.32)))])
strike('Raise',1.2,[(.20,dict(hp=(0,-.16,.0),hr=(8,-4,0),cr=(20,0,0),hd=(12,0,0),rh=(-.30,.84,.34),rb=(.2,.5,.8),lh=(.30,.84,.34),lb=(-.2,.6,.7))),(.48,dict(hp=(0,.005,.02),hr=(-5,-2,0),cr=(-15,0,0),hd=(-16,0,0),rh=(-.40,1.92,.16),rb=(-.1,.97,.1),re=(-.9,-.2,-.2),lh=(.40,1.92,.16),lb=(.1,.97,-.1),le=(.9,-.2,-.2),sh=(12,12,0))),(.72,dict(hp=(0,.0,.02),hr=(-5,-2,0),cr=(-14,0,0),hd=(-14,0,0),rh=(-.43,1.90,.14),rb=(-.15,.95,.1),lh=(.43,1.90,.14),lb=(.15,.95,-.1),sh=(12,12,0)))])
# ---------------------------------------------------------------- bow: the left hand holds it, the shot leaves at u=.5
BW=dict(hr=(0,-62,0),cr=(2,-16,0),hd=(0,-2,0),hp=(0,-.05,0),lf=(.06,AN,.24),lt=(0,-4,0),rf=(-.08,AN,-.22),rt=(0,-82,0))
strike('Bow',1.1,[(0,dict(BW,lh=(.16,1.10,.42),lb=(.25,.95,.15),rh=(-.16,1.06,.34),rb=(.2,.1,.95))),(.20,dict(BW,lh=(.06,1.46,.66),lb=(.05,1,.02),rh=(-.01,1.44,.52),rb=(.0,.2,.95),le=(.6,-.7,0))),(.42,dict(BW,cr=(-2,-22,0),lh=(.05,1.50,.70),lb=(.03,1,.0),rh=(-.14,1.52,.02),rb=(.1,.2,.95),re=(-.5,.35,-1))),(.50,dict(BW,cr=(-2,-22,0),lh=(.05,1.50,.70),rh=(-.14,1.52,.0),rb=(.1,.2,.95))),(.56,dict(BW,cr=(-3,-28,0),lh=(.07,1.47,.70),lb=(.15,.97,-.2),rh=(-.30,1.50,-.18),rb=(-.1,.3,.9),re=(-.6,.1,-1))),(.74,dict(BW,lh=(.08,1.42,.66),lb=(.12,.98,-.1),rh=(-.34,1.40,-.14),rb=(-.1,.2,.9))),(1,dict(BW,lh=(.16,1.10,.42),lb=(.25,.95,.15),rh=(-.16,1.06,.34),rb=(.2,.1,.95)))])
clip('IdleBow',5,[(0,dict(hd=(1,-4,0))),(.35,dict(hd=(1,10,0))),(.55,dict(hd=(2,20,1))),(.80,dict(hd=(1,-16,0)))],True,10,dict(hr=(0,-24,0),cr=(3,-8,0),lh=(.30,.98,.24),lb=(-.12,.90,.35),rh=(-.33,.94,.12),rb=(.25,-.1,.95)),breathe())
# ---------------------------------------------------------------- hurt and death
clip('Hit',.55,[(0,dict()),(.22,dict(hp=(-.02,-.07,-.10),hr=(-6,-22,2),cr=(-14,-20,6),hd=(-14,-16,8),rh=(-.44,1.10,.04),rb=(-.2,.3,.9),lh=(.38,1.24,.20),rf=(-.16,AN,-.26))),(.45,dict(hp=(-.01,-.08,-.07),hr=(4,-16,1),cr=(10,-12,2),hd=(6,-8,2),rf=(-.16,AN,-.26)))],False,24,GA)
clip('Death',1.7,[(.10,dict(hp=(0,-.06,-.09),hr=(-8,-8,0),cr=(-18,-10,4),hd=(-22,-8,6),rh=(-.52,1.22,.06),rb=(-.5,.2,.8),lh=(.52,1.26,.08),lb=(.4,.3,.8))),(.28,dict(hp=(0,-.20,-.02),hr=(6,-4,0),cr=(20,0,0),hd=(18,0,-4),rh=(-.34,.86,.24),rb=(-.2,-.5,.8),lh=(.16,1.02,.24),lb=(-.7,0,.6),lf=(.15,AN,.16),rf=(-.16,AN,-.20))),
 (.44,dict(hp=(.01,-.50,.02),hr=(4,0,0),cr=(24,4,2),hd=(26,4,-6),rh=(-.40,.50,.24),rb=(-.3,-.6,.6),lh=(.14,.72,.26),lf=(.17,AN+.02,-.30),lt=(64,8,0),rf=(-.18,AN+.02,-.36),rt=(66,-12,0))),(.54,dict(hp=(.02,-.52,.05),hr=(8,2,3),cr=(20,8,8),hd=(16,8,10),rh=(-.44,.46,.20),lh=(.20,.66,.30),lf=(.17,AN+.02,-.32),lt=(68,8,0),rf=(-.18,AN+.02,-.38),rt=(70,-12,0))),
 (.74,dict(hp=(.05,-.80,.16),hr=(66,8,10),cr=(6,14,8),hd=(70,38,10),rh=(-.42,.12,.64),rb=(-.5,0,.85),re=(-.9,.4,.2),lh=(.48,.14,.70),lb=(.5,0,.85),le=(.9,.4,.2),lf=(.17,AN+.01,-.58),lt=(82,10,0),rf=(-.18,AN+.01,-.62),rt=(84,-16,0))),
 (.82,dict(hp=(.05,-.855,.20),hr=(86,8,6),cr=(-2,12,4),hd=(80,46,6),rh=(-.46,.085,.78),rb=(-.6,0,.8),lh=(.50,.085,.86),lb=(.6,0,.8),lf=(.18,AN+.0,-.66),lt=(88,12,0),rf=(-.19,AN,-.68),rt=(88,-18,0))),(.88,dict(hp=(.05,-.845,.20),cr=(-4,12,4),hd=(78,46,6))),(1,dict(hp=(.05,-.86,.20),hr=(87,8,5),cr=(-2,12,4),hd=(82,50,6),rh=(-.47,.075,.79),rb=(-.6,0,.8),re=(-.9,.4,.2),lh=(.51,.075,.87),lb=(.6,0,.8),le=(.9,.4,.2),lf=(.18,AN,-.67),lt=(88,12,0),rf=(-.19,AN,-.69),rt=(88,-18,0)))],False,22,GA)
# ---------------------------------------------------------------- town folk
def tb(**k): return {**dict(hr=(0,0,0),cr=(2,0,0),hd=(2,0,0),hp=(0,-.02,0),rh=(-.30,.90,.08),rb=(.1,-.3,.9),lh=(.30,.90,.08),lb=(-.1,-.3,.9),lf=(.12,AN,.03),lt=(0,12,0),rf=(-.12,AN,-.03),rt=(0,-14,0)),**k}
clip('Stand',6,[(0,dict(hd=(2,-2,0),hp=(0,-.02,0))),(.25,dict(hd=(2,16,1),hp=(.03,-.024,0))),(.45,dict(hd=(4,10,0),hp=(.035,-.025,0))),(.70,dict(hd=(1,-18,-1),hp=(-.03,-.024,0))),(.85,dict(hd=(2,-10,0),hp=(-.03,-.022,0)))],True,10,tb(rh=(-.27,1.04,.26),rb=(.1,.98,.12),re=(-.7,-.5,-.4)),breathe(1,.0))
clip('Talk',6,[(0,dict()),(.10,dict(rh=(-.22,1.16,.36),rb=(.3,.5,.8),lh=(.24,1.10,.34),lb=(-.3,.6,.7),hd=(4,4,2))),(.20,dict(rh=(-.34,1.20,.38),rb=(-.2,.7,.6),lh=(.36,1.16,.36),lb=(.2,.7,.6),hd=(-2,0,0),cr=(0,2,0))),(.30,dict(rh=(-.20,1.08,.34),lh=(.22,1.06,.32),hd=(6,-4,0))),(.42,dict(rh=(-.30,.92,.10),lh=(.26,1.02,.24),hd=(2,8,1))),(.58,dict(rh=(-.30,.90,.08),lh=(.10,1.32,.28),lb=(-.5,.8,.1),hd=(8,10,4),cr=(4,6,0))),(.72,dict(lh=(.12,1.30,.28),hd=(6,6,3))),(.84,dict(lh=(.30,.92,.10),hd=(2,-8,0)))],True,10,tb(),breathe(1,.018))
clip('Smith',1.5,[(0,dict(rh=(-.30,1.06,.38),rb=(.15,-.10,1),cr=(16,6,0),hp=(0,-.07,.02))),(.10,dict(rh=(-.31,1.10,.36),rb=(.12,.15,1))),(.38,dict(rh=(-.40,1.62,.02),rb=(.0,.85,-.35),cr=(4,-14,2),hp=(-.01,-.04,-.02),re=(-.9,-.1,-.5))),(.50,dict(rh=(-.40,1.66,.02),rb=(0,.9,-.3),cr=(3,-15,2),hp=(-.01,-.04,-.02))),(.66,dict(rh=(-.28,1.02,.46),rb=(.15,-.2,1),cr=(20,8,0),hp=(0,-.08,.03))),(.74,dict(rh=(-.30,1.09,.42),rb=(.15,.05,1))),(.84,dict(rh=(-.30,1.05,.40),rb=(.15,-.10,1)))],True,20,tb(lh=(.20,1.02,.42),lb=(-.5,.1,.8),hd=(20,2,0),lf=(.16,AN,.12),rf=(-.17,AN,-.08)))
clip('Guard',6,[(0,dict(hd=(0,0,0))),(.22,dict(hd=(0,0,0))),(.34,dict(hd=(0,34,0),cr=(1,8,0))),(.50,dict(hd=(0,34,0),cr=(1,8,0))),(.64,dict(hd=(0,-30,0),cr=(1,-6,0))),(.82,dict(hd=(0,-30,0),cr=(1,-6,0)))],True,10,tb(cr=(0,0,0),rh=(-.34,1.16,.20),rb=(0,1,.05),re=(-.8,-.5,-.3),lh=(.31,.92,.02)),breathe(.8,.006))
if __name__=='__main__':
    out={'bones':BN,'par':PAR,'leg':LEG,'clips':{}}; buf=b''
    for n,c in CL.items(): a=np.round(c['q']*32767).astype('<i2').tobytes(); b=np.round(np.clip(c['p'],-1.9,1.9)*16000).astype('<i2').tobytes(); out['clips'][n]=[round(c['dur']*(1/.85 if n in('Attack','Slash','Heavy','Heavy2','Slash2','Thrust','Thrust2','Claw','Cast','Cast2','Raise','Bow') else 1),3),len(c['q']),len(buf)//2]; buf+=a+b
    out['data']=base64.b64encode(buf).decode(); json.dump(out,open(sys.argv[1],'w'),separators=(',',':')); print(len(CL),'clips',len(out['data'])//1024,'KB')
