from parts import *; from mats import V,D
C={}
def foe(h,**k):
    def w(fn): C[fn.__name__]=(fn,dict(h=h,**k)); return fn
    return w
def imp_body(f,robe=False):
    f.human(H=1.25,leg=.42,sh=.22,hip=.09,arm=(.30,.32),foot=.22); torso(f,'skin',ch=.155,wa=.095,hp=.11,abs_=1,pec=.6)
    for q,c in LR: arm(f,'skin',c,q,u=.056,w=.036,delt=1.35); hand(f,'skin',c,q,'fist' if c=='R' else 'open',1.35,cl=.10); leg(f,'skin',c,q,u=.082,w=.040); foot(f,'skin',c,q,'claw',1.25)
@foe(1.25,run=3.2,pose={'Spine':[16,0,0],'Spine1':[10,0,0],'Head':[-20,0,0]},tris=2700)
def ashling(f):
    imp_body(f); face(f,'skin',s=1.28,jaw=.035,brow=1.5,nose=-1,ears=.10,er=.016,mouth=.014)
    o=hc(f,.10,.01)
    for q,c in LR:
        f.horn([o+A(q*.05,.07,.03),o+A(q*.13,.12,.00),o+A(q*.155,.21,.05),o+A(q*.12,.28,.10)],.030,.003,'HD','horn',6,7,.16)
        for i in range(3): f.spike(f.J(c+'f')+A(-q*.03*i,.02,-.02),(q*-.3,.5,-1),.07-.012*i,.014,c+'f' if i==0 else c+'a','horn',4)
    for i in range(5): f.spike(f.J('S1')+A(0,-.08+.065*i,-.085-.008*i),(0,.5,-1),.06+.012*(2-abs(i-2)),.016,'S1' if i<2 else 'S2','horn',4)
    t=f.chain('tail','H',[f.J('H')+A(0,-.03,-.07),f.J('H')+A(0,-.14,-.24),f.J('H')+A(0,-.10,-.42),f.J('H')+A(0,.03,-.52)],4,amp=14,freq=3,trail=.1); f.horn([f.pos[x] for x in t],.028,.008,t,'skin',5,8); f.spike(f.pos[t[-1]]-A(0,.01,0),(0,.8,-.6),.10,.035,t[-1],'horn',4,.3,.4)
    belt(f,'leather',r=.125,dz=.8,w=.018); skirtflaps(f,'leather',5,.20,.125,.8,2,.05)
    sword(f,L=.46,w=.055,m='rust',mg='rust',notch=.02,curve=.07)
ashling.m=dict(skin=V('skin',c0='#6a1c10',c1='#c0482a',c2='#40120c',s=11,bump=.8,vor=(10,.3),edge='#f08850',es=.5,glow=('#ff7a18',2.2,6,.05,.42)),horn=V('claw',c0='#1a0f0b',c1='#7a5a40'),eye=V('eye',glow=('#ffc030',3.5,0)))
ashling.d=dict(skin=D['rot'](.004,12))
@foe(1.55,run=3.2,orb=[0x9a50ff],pose={'Spine':[12,0,0],'Spine1':[8,0,0],'Head':[-14,0,0]},tris=2900)
def hexer(f):
    imp_body(f); face(f,'skin',s=1.25,jaw=.02,brow=1.5,nose=1.4,ears=.13,er=.016); o=hc(f,.10,.01); H=f.J('H')
    f.ell(o+A(0,.10,.0),(.115,.05,.12),'HD','bone',.01)
    for i in range(7): a=(i-3)*.42; f.spike(o+A(math.sin(a)*.09,.10,-.02),(math.sin(a)*1.0,math.cos(a),-.25),.26-.03*abs(i-3),.028,'HD','feather',4,.55,.3)
    for q,c in LR: f.horn([o+A(q*.07,.09,.05),o+A(q*.16,.10,.09),o+A(q*.19,.19,.12)],.022,.002,'HD','bone',5,5); f.horn([f.J(c+'a')+A(0,.03,0),f.J(c+'a')+A(q*.03,.12,-.03),f.J(c+'a')+A(q*.0,.18,-.08)],.025,.002,c+'a','bone',5,4)
    f.skirt(H[1]+.07,.13,(.115,.095),(.23,.21),'H','cloth',.01,hem=.07,folds=8,fd=.07); f.tube([o+A(math.cos(a)*.10,-.19,.02+math.sin(a)*.09) for a in np.linspace(0,6.28,11)],.022,.022,'S2','bone',.004,11)
    g=pole(f,L=.78,back=.55,r=.016,bend=.03); skull(f,'bone',s=.72,o=g+A(0,.02,.86),bone='Rh',er=.022)
    for q in (1,-1): f.horn([g+A(q*.04,.05,.86),g+A(q*.13,.10,.88),g+A(q*.12,.17,.95)],.016,.002,'Rh','horn',5,4)
    f.rag(g+A(.0,-.02,.72),g+A(0,-.28,.66),.05,.07,'Rh','feather',4,2,3,n=(1,0,0))
hexer.m=dict(skin=V('skin',c0='#3c1c4c',c1='#8a4a92',c2='#2a1030',s=11,bump=.8,vor=(10,.3),edge='#d090d0',es=.5),horn=V('claw',c0='#1a0f18',c1='#7a5a70'),feather=V('cloth',c0='#3a0e18',c1='#9a2c30',edge='#e07050'),cloth=V('cloth',c0='#201428',c1='#4c3054',grad=('#0c0808',.1,.5)),eye=V('eye',c0='#c060ff',c1='#e0a0ff',glow=('#c870ff',3.5,0)))
hexer.d=ashling.d
@foe(1.9,run=1.6,pose={'Spine':[14,0,4],'Spine1':[10,0,3],'Spine2':[6,0,0],'Head':[-12,0,14]},carry={'LeftArm':[-50,0,14],'RightArm':[-62,0,-8]},swap={'Run':'Walk'},tris=2700)
def mirelurch(f):
    f.human(H=1.85,leg=.45,sh=.24,hip=.10,arm=(.32,.33),foot=.17); torso(f,'rot',ch=.20,wa=.15,hp=.14,belly=.11,pec=.35)
    for q,c in LR: arm(f,'rot',c,q,u=.062+.012*(q<0),w=.050,delt=1.2); hand(f,'rot',c,q,'open',1.5,cl=.08); leg(f,'cloth' if q>0 else 'rot',c,q,u=.095,w=.06,ms='rot'); foot(f,'rot',c,q,'toes',1.2)
    face(f,'rot',s=1.1,jaw=.045,brow=1.1,nose=-1,er=.013); o=hc(f); s2=f.J('S2'); s=f.J('S')
    f.ell(s+A(.07,.10,.17),(.075,.085,.07),'S','gore',.02,'-')          # torn belly
    for i in range(3): f.tube([s+A(-.01+.045*i,.06,.16),s+A(.02+.03*i,.02,.22),s+A(.0+.05*i,-.09-.05*i,.21)],.018,.014,'S','gore',.008)
    for i,(x,y,z) in enumerate(((.10,.16,-.12),(.02,.18,-.15),(-.10,.12,-.15),(.14,.05,-.10),(-.16,.17,-.06))): f.spike(s2+A(x,y-.04,z),(x*3,.7,z*3),.09,.045,'S2','shell',6,.25)
    for i in range(6): a=-2.6+i*.55; f.rag(o+A(math.cos(a)*.07,.09,-.02+math.sin(a)*.07),o+A(math.cos(a)*.12,-.20-.05*(i%3),-.03+math.sin(a)*.12),.035,.02,'HD','weed',i,2,3,n=(math.cos(a),0,math.sin(a)),torn=.5)
    for q,c in LR:
        for i in range(2): x=f.J(c+'f')+A(q*(.05+.11*i),-.02,0); f.rag(x,x+A(0,-.24-.05*i,0),.05,.02,c+'f','weed',i+5,2,3,n=(0,0,1),torn=.6)
    f.rag(s2+A(.05,.13,.15),s+A(-.02,-.04,.20),.06,.05,'S1','weed',9,2,4); belt(f,'weed',r=.165,dz=.8,w=.022); skirtflaps(f,'cloth',5,.36,.16,.8,3,.08)
mirelurch.m=dict(rot=V('rot',c0='#3c5040',c1='#93a47c',c2='#5c4038',grad=('#2a2416',.05,.55),vor=(7,.12)),gore=V('skin',c0='#4a100c',c1='#a03828',bump=.9,rough=.3),weed=V('cloth',c0='#22301a',c1='#5e7034',edge='#8a9a50'),shell=V('bone',c0='#4a4a40',c1='#a8a890'),cloth=V('cloth',c0='#2a2418',c1='#5c5038',grad=('#15110a',.1,.6)),eye=V('eye',c0='#a0ff40',c1='#d0ff80',glow=('#b8ff50',3,0)),claw=V('claw'))
mirelurch.d=dict(rot=D['rot'](.007,8),gore=D['rot'](.006,16))
def skel_body(f,cap='bone',r=1,hands=('fist','fist'),pel=True,**k):
    kw=dict(H=1.85,leg=.50,sh=.21,hip=.085,arm=(.29,.28),foot=.16); kw.update(k); f.human(**kw); ribs(f,'bone',5,.155,r=.0135*r,pel=pel)
    for (q,c),hd in zip(LR,hands): bones_arm(f,'bone',c,q,.023*r); hand(f,'bone',c,q,hd,1.2); bones_leg(f,'bone',c,q,.028*r); foot(f,'bone',c,q,'toes',1.05)
@foe(1.85,run=3.4,pose={'Spine':[8,0,0],'Head':[-6,0,5]},tris=3300)
def gravebound(f):
    skel_body(f); skull(f,s=1.18,er=.017); f.layer('gear',.006,.8); s2=f.J('S2')
    pauldron(f,'rust','R',-1,.115,3,spikes=2); vambrace(f,'rust','R',-1,.050); greave(f,'rust','L',1,.060); greave(f,'rust','R',-1,.060,knee=False); belt(f,'leather',r=.105,dz=.8,y=.05,buckle='rust'); o=hc(f,.11,.015)
    f.ell(o+A(0,.055,-.02),(.115,.085,.130),'HD','rust',.004,cut=((0,-1,0),.0)); f.tube([o+A(math.cos(a)*.113,.052,-.02+math.sin(a)*.128) for a in np.linspace(0,6.28,13)],.011,.011,'HD','rust',.002,13); f.box(o+A(0,.01,.108),(.012,.05,.008),'HD','rust'); f.spike(o+A(0,.13,-.02),(0,1,-.1),.10,.02,'HD','rust',4)
    skirtflaps(f,'cloth',6,.42,.11,.8,1,.065); f.rag(s2+A(-.03,.15,.10),f.J('H')+A(.06,.05,.14),.075,.05,'S1','cloth',4,3,5,torn=.4); f.rag(s2+A(-.03,.16,-.10),s2+A(.05,-.30,-.18),.10,.08,'S1','cloth',5,3,5,n=(0,0,-1),torn=.5)
    shield_round(f,'wood','rust',.27); sword(f,L=.86,w=.05,m='rust',mg='rust',notch=.014)
gravebound.m=dict(eye=V('eye',glow=('#ff5a20',3.5,0),c0='#ff5020',c1='#ff8040'),cloth=V('cloth',c0='#3a1210',c1='#7a2c22',edge='#a05038',grad=('#1a100c',.15,.7)),bone=V('bone',grad=('#4a3a26',.05,.45)))
gravebound.d=dict(bone=D['rot'](.0025,20),rust=D['rot'](.003,14))
@foe(2.5,run=3.0,pose={'Spine':[14,0,0],'Head':[-14,0,0]},swap={'Attack':'Slam'},tris=3000,vox=.0115)
def stonehusk(f):
    f.human(H=2.3,leg=.36,sh=.36,hip=.13,arm=(.36,.38),foot=.16,neck=.03); H=f.J; f.layer('body',.02)
    f.box(H('S2')+A(0,.10,-.03),(.37,.24,.25),'S2','stone',.05,rot=(8,0,4),rd=.06); f.box(H('S2')+A(.20,.26,-.10),(.20,.17,.17),'S2','stone',.03,rot=(10,20,-18),rd=.04); f.box(H('S2')+A(-.19,.22,-.12),(.17,.20,.17),'S2','stone',.03,rot=(0,-14,16),rd=.04)
    f.box(H('S')+A(0,.02,0),(.25,.24,.19),'S1','stone',.05,rot=(0,12,0),rd=.05); f.ell(H('S')+A(0,.0,0),(.22,.22,.17),'S','stone',.05); f.box(H('H')+A(0,-.05,0),(.23,.12,.18),'H','stone',.04,rd=.04)
    for q,c in LR:
        a,e,h=H(c+'a'),H(c+'f'),H(c+'h'); f.box((a+e)/2+A(-q*.03,0,0),(.21,.115,.12),c+'a','stone',.03,rot=(20*q,0,6),rd=.04); f.ell(e,(.10,.10,.10),c+'f','stone',.03); f.ell(a+A(0,.05,0),(.19,.16,.18),c+'a','stone',.03); f.box(e+(h-e)*.48,(.24,.16,.16),c+'f','stone',.03,rot=(-14*q,8,0),rd=.04); f.box(h+A(q*.10,-.01,0),(.14,.13,.16),c+'h','stone',.03,rot=(10,q*10,0),rd=.05)
        for i in range(3): f.box(h+A(q*.24,-.03,(i-1)*.10),(.065,.055,.045),c+'h','stone',.012,rot=(0,0,-18*q),rd=.02)
        u,l,t=H(c+'u'),H(c+'l'),H(c+'t'); f.box((u+l)/2,(.125,.19,.135),c+'u','stone',.03,rot=(0,20*q,3*q),rd=.04); f.box((l+t)/2,(.135,.17,.145),c+'l','stone',.03,rot=(0,-14*q,0),rd=.04); f.box(t+A(0,-.005,.07),(.14,.065,.19),c+'t','stone',.03,rd=.03)
    o=H('HD')+A(0,.06,.14); f.box(o,(.125,.13,.13),'HD','stone',.03,rot=(6,0,0),rd=.04); f.box(o+A(0,.065,.09),(.13,.035,.06),'HD','stone',.02,rd=.02); f.box(o+A(0,-.03,.12),(.085,.014,.05),'HD','dark',.006,'-'); eyes(f,o+A(0,.012,.125),.020,'eye',.055); f.box(o+A(0,-.09,.09),(.10,.05,.07),'HD','stone',.02,rd=.02)
    for i,(x,z) in enumerate(((.18,-.16),(-.2,-.2),(.02,-.26),(.30,-.05))): f.spike(H('S2')+A(x,.28,z),(x*1.2,1,z*1.5),.30-.04*i,.085,'S2','stone',5,.4)
    for i in range(5): a=-1.2+i*.6; f.rag(H('S2')+A(math.sin(a)*.34,.20,math.cos(a)*.24*(1 if i%2 else -1)),H('S2')+A(math.sin(a)*.38,-.12-.07*(i%3),math.cos(a)*.27*(1 if i%2 else -1)),.07,.02,'S2','moss',i,2,3,n=(math.sin(a),0,math.cos(a)*(1 if i%2 else -1)),torn=.5)
stonehusk.m=dict(stone=V('stone',grad=('#2c2a22',.0,.7,.7)),moss=V('cloth',c0='#2a3a18',c1='#6a7c38',edge='#9aa858'),eye=V('eye',c0='#80ff90',c1='#b0ffb0',glow=('#90ff90',3,0)))
stonehusk.d=dict(stone=D['rock'](.022,3.4))
