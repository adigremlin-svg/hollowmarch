from rigs import *; from mats import V,D; from c_a import skel_body
C={}
def foe(h,**k):
    def w(fn): C[fn.__name__]=(fn,dict(h=h,**k)); return fn
    return w
def knight(f,m='iron',t='gold',ch=.20,hd=True,spk=2,pr=.13,under='mail'):
    """full plate: mail under it, lames on the belly, tassets, heavy limbs"""
    H=f.H/1.9; J=f.J; ring=lambda c,r,n: [np.array(c)+A(math.sin(a)*r,0,math.cos(a)*r) for a in np.linspace(0,6.2832,n)]; f.layer('body',.012); torso(f,under,ch=ch*.9,wa=.14,hp=.14,pec=0); plate_chest(f,m,ch,t)
    for i in range(3): y=J('S')[1]+(.10-.062*i)*H; r=ch*(.86+.03*i)*H; f.skirt(y+.045*H,y-.035*H,(r*.92,r*.76),(r*1.03,r*.86),'S' if i else 'S1',m,.004,z=J('S')[2]+.01,folds=3,fd=.01)
    f.tube([J('N')+A(math.sin(a)*.088,-.045+.012*math.cos(a),math.cos(a)*.085+.005)*H for a in np.linspace(0,6.283,11)],.030*H,.030*H,'S2',m,.004,11); f.cap(J('S2')+A(0,.10,ch*.90)*H,J('S2')+A(0,-.13,ch*.86)*H,.030*H,.012*H,'S2',m,.02)
    for q,c in LR:
        arm(f,under,c,q,.060,.045); pauldron(f,m,c,q,pr,3,t,spk); vambrace(f,m,c,q,.078,t); hand(f,m,c,q,'fist',1.35); leg(f,under,c,q,.095,.06); cuisse(f,m,c,q,.116); greave(f,m,c,q,.094,t); foot(f,m,c,q,'boot',1.35)
        u,l,t_=J(c+'u'),J(c+'l'),J(c+'t'); e,h=J(c+'f'),J(c+'h')
        for i in range(2): o=u+A(q*(.075+.012*i),-.015-.115*i,.015)*H; f.ell(o,A(.050,.088,.105)*H,c+'u',m,.004); f.tube([o+A(q*.030,-.055,-.085)*H,o+A(q*.046,-.072,0)*H,o+A(q*.030,-.055,.085)*H],.010*H,.010*H,c+'u',t,.003,6)
        f.cap(l*.82+t_*.18+A(0,0,.075)*H,l*.2+t_*.8+A(0,0,.066)*H,.022*H,.012*H,c+'l',m,.012); f.tube(ring(l*.12+t_*.88,.093*H,11),.012*H,.012*H,c+'l',t,.003,11); f.horn([e+A(0,.03,-.05)*H,e+A(q*.01,.06,-.11)*H,e+A(q*.03,.12,-.15)*H],.026*H,.003,c+'f',t,5,3); f.ell(e+(h-e)*.5+A(0,.055,0)*H,A(.085,.030,.045)*H,c+'f',m,.01)
@foe(2.2,run=3.6,pose={'Spine':[6,0,0],'Head':[-4,0,0]},tris=3700)
def cryptwarden(f):
    f.human(H=1.95,leg=.48,sh=.25,hip=.095,arm=(.30,.28)); knight(f,'iron','trim'); o=hc(f,.11,.015)
    skull(f,s=1.10,er=.018); f.ell(o+A(0,.045,-.02),(.118,.125,.135),'HD','iron',.006,cut=[((0,0,1),.055),((0,-1,0),.10)]); f.ell(o+A(0,.06,-.0),(.112,.10,.118),'HD','iron',.004,cut=((0,-1,0),-.01)); f.box(o+A(0,.0,.118),(.014,.065,.010),'HD','trim'); f.tube([o+A(S(a)*.116,.055,Cs(a)*.122) for a in np.linspace(-2,2,9)],.013,.013,'HD','trim',.002,9)
    for q in (1,-1): f.horn([o+A(q*.10,.07,.0),o+A(q*.20,.10,.03),o+A(q*.25,.22,.06),o+A(q*.20,.33,.03)],.036,.003,'HD','claw',6,7,.16)
    skirtflaps(f,'cloth',5,.50,.15,.8,2,.08); cape(f,'cloth',.95,.17,.30,3,amp=4); shield_tower(f,'iron','trim',.20,.36); f.ell(f.J('Lf')*.4+f.J('Lh')*.6+A(0,.12,-.04),(.05,.03,.065),'Lf','bone',.004)
    g=pole(f,L=1.05,back=.60,r=.019); f.blade(g+A(0,0,.68),(0,0,1),(0,1,0),[(0,-.03),(.02,-.16),(.14,-.20),(.30,-.13),(.33,-.03),(.55,0),(.33,.03),(.24,.05),(.16,.13),(.10,.05),(0,.03)],.014,'Rh','steel')
cryptwarden.m=dict(mail=V('iron',c0='#100e0e',c1='#38322e',vor=(34,.5)),iron=V('iron',c0='#26282c',c1='#62666a',c2='#5a3a26',pt=.56),trim=V('gold',c0='#4a3014',c1='#a07838'),cloth=V('cloth',c0='#300c0e',c1='#741c1a',edge='#a04030',grad=('#14080a',.1,.7)),eye=V('eye',c0='#ff8020',c1='#ffc060',glow=('#ffa030',4,0)))
@foe(1.85,run=1.5,pose={'Spine':[6,0,0],'Head':[4,0,-10]},carry={'LeftArm':[-24,0,-16],'RightArm':[-24,0,16]},swap={'Run':'Walk'},tris=3000)
def bloat(f):
    f.human(H=1.75,leg=.40,sh=.27,hip=.13,arm=(.28,.27),foot=.16); torso(f,'rot',ch=.22,wa=.24,hp=.20,belly=.27,pec=.9,k=.08); s=f.J('S')
    for q,c in LR: arm(f,'rot',c,q,.080,.055); hand(f,'rot',c,q,'open',1.3,cl=.06); leg(f,'cloth',c,q,.125,.075,ms='rot'); foot(f,'rot',c,q,'toes',1.25)
    face(f,'rot',s=1.12,jaw=.05,brow=.8,nose=-1,wide=1.15,er=.012); f.ell(hc(f,-.02,.05),(.12,.07,.09),'N','rot',.04)
    f.tube([s+A(-.02,.26,.30),s+A(.03,.10,.405),s+A(-.01,-.06,.40),s+A(.03,-.18,.30)],.022,.022,'S','gore',.010,'-' and 9); 
    for i in range(7): y=.24-.065*i; z=.315+.11*math.sin((i+.4)/7*3.0); f.horn([s+A(-.07,y,z),s+A(.01,y+.012,z+.035),s+A(.085,y-.01,z)],.009,.009,'S','thread',4,2,0)
    rn=np.random.default_rng(6)
    for i in range(16): a=rn.uniform(-1.9,1.9); y=rn.uniform(-.12,.34); r=.33*math.sqrt(max(.1,1-((y-.05)/.38)**2)); f.ell(s+A(S(a)*r,y,Cs(a)*r*.95+.07),(rn.uniform(.025,.055),)*3,'S' if y<.2 else 'S1','boil',.02)
    for q,c in LR: f.ell(f.J(c+'a')+A(q*.03,.07,-.02),(.05,)*3,c+'a','boil',.02); f.ell(f.J(c+'l')+A(0,-.05,.05),(.035,)*3,c+'l','boil',.02)
    belt(f,'leather',r=.235,dz=.95,y=-.02,w=.022); skirtflaps(f,'cloth',6,.28,.23,.95,4,.09,y=-.02)
bloat.m=dict(rot=V('rot',c0='#6a6234',c1='#c0b070',c2='#8a5040',vor=(6,.15),bump=.7),gore=V('skin',c0='#4a100c',c1='#a83828',rough=.3),boil=V('eye',c0='#8a9a20',c1='#e0e060',glow=('#b8d030',.9,0),cav=1),thread=V('leather',c0='#14100c',c1='#3a2e24'),cloth=V('cloth',c0='#38281c',c1='#6e5238'),eye=V('eye',c0='#fff060',c1='#ffffa0',glow=('#ffee40',3,0)))
bloat.d=dict(rot=D['rot'](.008,8))
def specter(f,m='cloth',H=1.95,hoodc=None,claws='claw',skirt=(.15,.25)):
    f.human(H=H,leg=.46,sh=.21,hip=.08,arm=(.33,.34)); torso(f,m,ch=.16,wa=.11,hp=.12,pec=0); robe(f,m,.10,(.135,.115),(skirt[1],skirt[1]),mode='chain',hem=.36,folds=7,fd=.11,z=(0,-.18),n=4,trail=.5,amp=7,seed=4)
    for q,c in LR: sleeve(f,m,c,q,.062,.105,.35,.72,.16); f.cap(f.J(c+'f'),f.J(c+'h'),.030,.024,c+'f','skin',.01); hand(f,'skin',c,q,'open',1.45,cl=.13,mc=claws); f.rag(f.J(c+'f')+A(q*.10,-.06,0),f.J(c+'f')+A(q*.10,-.44,-.05),.09,.04,c+'f',m,q+4,3,4,n=(0,0,1),torn=.5)
@foe(2.05,run=3,float=.32,cast=1,pose={'Spine':[8,0,0],'Head':[4,0,0]},carry={'LeftArm':[-38,0,10],'RightArm':[-20,0,-8]},swap={'Run':'Idle','Walk':'Idle'},tris=3000)
def wraith(f):
    specter(f); hood(f,'cloth',1.05,tip=.10); o=hc(f); skull(f,'skin',s=.80,o=o+A(0,-.01,.015),er=.022,jaw=.05); rn=np.random.default_rng(1)
    for i in range(5): a=-2.1+i*1.05; p=f.J('S2')+A(S(a)*.15,.14,Cs(a)*.11); f.rag(p,p+A(S(a)*.10,-.55-.08*(i%2),Cs(a)*.10-.10),.07,.05,'S2','cloth',i+2,2,4,n=(S(a),0,Cs(a)),torn=.5)
    h=f.J('Lh')+A(.11,-.06,0); f.horn([h,h+A(0,-.16,0)],.007,.007,'Lh','iron',4,2,0); l=h+A(0,-.27,0); f.ball(l,(.045,.065,.045),'Lh','flame'); 
    for x,z in ((1,1),(1,-1),(-1,1),(-1,-1)): f.horn([l+A(x*.058,-.085,z*.058),l+A(x*.058,.075,z*.058)],.008,.008,'Lh','iron',4,1,0)
    f.spike(l+A(0,.06,0),(0,1,0),.09,.095,'Lh','iron',4,.05); f.box(l+A(0,-.095,0),(.075,.014,.075),'Lh','iron')
wraith.m=dict(cloth=V('cloth',c0='#1c2c40',c1='#587c9c',edge='#a0c8e0',es=.5,grad=('#4a90b8',.1,.9,.6)),skin=V('bone',c0='#6a8a9a',c1='#c8e4ec',c2=None),claw=V('claw',c0='#5a7a8a',c1='#d8f0f8'),iron=V('iron'),flame=V('eye',c0='#60d0ff',c1='#c0f0ff',glow=('#80dcff',3.5,0)),eye=V('eye',c0='#80e0ff',c1='#d0f4ff',glow=('#90e4ff',4,0)),dark=V('dark',c0='#04080c',c1='#0a121a'))
wraith.d=dict(cloth=D['fur'](.004))
@foe(2.1,run=3,float=.32,cast=1,pose={'Spine':[8,0,0],'Head':[2,0,0]},carry={'LeftArm':[-40,0,10],'RightArm':[-40,0,-10]},swap={'Run':'Idle','Walk':'Idle'},tris=3000)
def ashwraith(f):
    specter(f); o=hc(f); skull(f,'skin',s=1.15,jaw=.07,er=.022); f.cap(f.J('N')+A(0,-.02,-.02),o+A(0,-.1,-.05),.11,.07,'N','cloth',.04)
    for i in range(9): a=i/9*6.283; f.spike(o+A(S(a)*.095,.07,Cs(a)*.10-.02),(S(a)*.45,1,Cs(a)*.45),.15 if i%2 else .24,.024,'HD','skin',4,.3)
    for i in range(6): a=-2.3+i*.92; p=f.J('S2')+A(S(a)*.15,.16,Cs(a)*.11); f.rag(p,p+A(S(a)*.12,-.50-.10*(i%2),Cs(a)*.10-.10),.07,.04,'S2','cloth',i+2,2,4,n=(S(a),0,Cs(a)),torn=.6)
    f.ell(f.J('S2')+A(0,-.02,.10),(.05,.07,.05),'S2','lava',.01)
ashwraith.m=dict(cloth=V('crust',c0='#1c1614',c1='#5a4a42',st=(1,.3,1),s=18,glow=('#ff5a10',2.4,6,.05,.45)),skin=V('bone',c0='#2a201c',c1='#7a6658',c2=None,edge='#c09a80'),claw=V('claw',c0='#14100e',c1='#6a4a38'),eye=V('eye',c0='#ff9030',c1='#ffd080',glow=('#ffa040',4,0)),iron=V('iron'))
@foe(1.85,run=2.4,cast=1,orb=[0xa0ff40],pose={'Spine':[30,0,0],'Spine1':[14,0,0],'Neck':[-8,0,0],'Head':[-28,0,0]},swap={'Run':'Walk'},tris=3300)
def bogcrone(f):
    f.human(H=1.75,leg=.43,sh=.20,hip=.09,arm=(.33,.34)); torso(f,'skin',ch=.145,wa=.11,hp=.12,pec=.5); robe(f,'cloth',.10,(.135,.115),(.25,.24),hem=.10,folds=9,fd=.10); f.ell(f.J('S2')+A(0,.06,-.11),(.14,.15,.11),'S2','cloth',.05)
    for q,c in LR: sleeve(f,'cloth',c,q,.055,.085,.05,.40,.10); arm(f,'skin',c,q,.045,.028); hand(f,'skin',c,q,'fist' if c=='R' else 'open',1.4,cl=.12); foot(f,'skin',c,q,'toes',1.1)
    face(f,'skin',s=1.15,jaw=.03,brow=1.2,nose=2.2,er=.014,mouth=.014); o=hc(f)
    for q in (1,-1): B0=[o+A(q*.05,.08,-.01),o+A(q*.14,.16,-.06),o+A(q*.20,.30,-.05),o+A(q*.16,.44,.0)]; f.horn(B0,.022,.004,'HD','wood',5,6); P=spline(B0,6); [f.horn([P[i],P[i]+A(q*.07*s_,.07,.02),P[i]+A(q*.10*s_,.15,.04)],.011,.002,'HD','wood',4,2) for i,s_ in ((2,1),(3,-.7),(4,1))]
    for i in range(9): a=1.1+i*.5; f.rag(o+A(S(a)*.08,.07,-.02+Cs(a)*.08),o+A(S(a)*.15,-.28-.05*(i%3),-.03+Cs(a)*.13),.032,.015,'HD','moss',i,2,3,n=(S(a),0,Cs(a)),torn=.5)
    for i in range(3): a=-.5+i*.5; f.horn([f.J('S2')+A(S(a)*.12,.06,.13),f.J('S2')+A(S(a)*.13,-.06,.17)],.004,.004,'S2','wood',3,1); skull(f,'bone',s=.28,o=f.J('S2')+A(S(a)*.13,-.09,.17),bone='S2',teeth=False,eye=None) if i==1 else f.spike(f.J('S2')+A(S(a)*.13,-.05,.17),(0,-1,0),.09,.015,'S2','bone',4)
    g=pole(f,L=.95,back=.75,r=.020,bend=.05); [f.horn([g+A(0,0,.90),g+A(S(a)*.10,Cs(a)*.10,1.0),g+A(S(a)*.04,Cs(a)*.05,1.13)],.013,.003,'Rh','wood',4,4) for a in (0,2.1,4.2)]; f.ball(g+A(0,0,1.02),(.045,)*3,'Rh','flame')
bogcrone.m=dict(skin=V('rot',c0='#4c5a34',c1='#a0a468',c2='#5a3a30',vor=(8,.12)),cloth=V('cloth',c0='#2c2818',c1='#6a5c34',edge='#8a8a50',grad=('#14120a',.1,.7)),moss=V('cloth',c0='#3a3c28',c1='#8a8a64'),flame=V('eye',c0='#a0ff40',c1='#d8ff90',glow=('#a8ff50',3,0)),eye=V('eye',c0='#c8ff40',c1='#e8ffa0',glow=('#c8ff50',3.5,0)))
def saltcrust(f,m='salt',k=1,seed=1):
    s2=f.J('S2'); crystals(f,[(s2+A(x,y,z),(x*4,.9,z*3)) for x,y,z in ((.12,.18,-.05),(-.10,.19,-.07),(.03,.17,-.12),(.16,.10,-.08),(-.15,.08,-.09))],m,'S2',.17*k,.034*k,seed)
    for q,c in LR: crystals(f,[(f.J(c+'a')+A(q*.02,.03,0),(q*.5,1,-.1)),(f.J(c+'a')+A(q*.07,.02,-.02),(q*.9,.8,-.2))],m,c+'a',.15*k,.03*k,seed+q+2); crystals(f,[(f.J(c+'l')+A(0,-.02,.04),(q*.3,.6,1))],m,c+'l',.09*k,.022*k,seed+q+5)
@foe(1.9,run=3.4,swap={'Attack':'Thrust'},pose={'Spine':[10,0,0],'Head':[-8,0,0]},tris=3200)
def saltwight(f):
    skel_body(f,r=1.05); skull(f,s=1.15,jaw=.05,er=.018); saltcrust(f,seed=2); o=hc(f,.11,.0); crystals(f,[(o+A(S(a)*.07,.08,Cs(a)*.07),(S(a)*.6,1,Cs(a)*.6-.3)) for a in (.6,-.6,2.2,-2.3,3.1)],'salt','HD',.14,.026,7)
    f.ell(f.J('H')+A(0,.0,0),(.12,.10,.09),'H','salt2',.03); f.ell(f.J('Lf')+A(.04,0,0),(.09,.06,.06),'Lf','salt2',.03); skirtflaps(f,'cloth',6,.40,.12,.8,5,.065)
    g=pole(f,L=1.25,back=.70,r=.017); f.blade(g+A(0,0,1.18),(0,0,1),(0,1,0),[(0,-.02),(.07,-.075),(.16,-.05),(.40,0),(.16,.05),(.07,.075),(0,.02)],.016,'Rh','salt2'); crystals(f,[(g+A(0,0,1.16),(0,1,.5)),(g+A(0,0,1.14),(0,-1,.4)),(g+A(0,0,1.15),(1,.1,.4))],'salt','Rh',.13,.022,4); f.rag(g+A(0,-.01,1.08),g+A(0,-.24,1.02),.04,.05,'Rh','cloth',3,2,3,n=(1,0,0))
saltwight.m=dict(bone=V('bone',c0='#7c7468',c1='#dcd4c0',c2='#a8988a'),salt=V('ice',c0='#a8a09c',c1='#f4f0ea',c2='#ffffff',edge='#ffffff'),salt2=V('stone',c0='#8a8480',c1='#e8e4dc',c2='#b8a8a0',edge='#ffffff',vor=(12,.5)),cloth=V('cloth',c0='#2c3a44',c1='#6a8490',edge='#a8bcc4'),eye=V('eye',c0='#70c8ff',c1='#c0e8ff',glow=('#80d0ff',4,0)))
saltwight.d=dict(bone=D['rot'](.003,20),salt2=D['rock'](.012,14))
@foe(1.85,run=3.4,cast=1,swap={'Cast':'Bow'},pose={'Spine':[4,0,0]},tris=3200)
def saltarcher(f):
    skel_body(f,hands=('fist','fist')); hood(f,'cloth',1.0,tip=.06); skull(f,s=.95,er=.020,o=hc(f,.09,.03)); f.skirt(f.J('N')[1]+.02,f.J('S2')[1]+.02,(.10,.10),(.235,.17),'S2','cloth',.02,hem=.07,folds=7,fd=.08); skirtflaps(f,'cloth',6,.40,.12,.8,3,.07); belt(f,'leather',r=.115,dz=.8); crystals(f,[(f.J('S2')+A(x,.15,-.06),(x*4,1,-.4)) for x in (.15,-.16,.10)],'salt','S2',.13,.026,3)
    q0=f.J('S2')+A(-.09,-.12,-.17); q1=q0+A(.14,.34,-.03); f.cap(q0,q1,.055,.062,'S2','leather',.006); [f.horn([q1+A(.02*i-.03,.0,.02*(i%2)),q1+A(.02*i+.02,.17,.02*(i%2)-.01)],.006,.006,'S2','wood',3,1) or f.spike(q1+A(.02*i+.01,.11,.02*(i%2)-.01),(.3,1,0),.09,.022,'S2','fletch',3,.5) for i in range(4)]
    g=grip(f,'L'); B0=[g+A(-.14,0,.72),g+A(-.03,0,.55),g+A(.05,0,.22),g+A(0,0,0),g+A(.05,0,-.22),g+A(-.03,0,-.55),g+A(-.14,0,-.72)]; f.horn(B0[:4][::-1],.020,.009,'Lh','bonebow',5,7,.08); f.horn(B0[3:],.020,.009,'Lh','bonebow',5,7,.08); f.horn([B0[0],g+A(-.145,0,0),B0[-1]],.004,.004,'Lh','fletch',3,2,0)
saltarcher.m=dict(bone=saltwight.m['bone'],salt=saltwight.m['salt'],cloth=V('cloth',c0='#3a3a34',c1='#8c8878',edge='#c0baa4',grad=('#1c1a16',.1,.7)),bonebow=V('bone',c0='#7a6a50',c1='#e0d4b8'),fletch=V('cloth',c0='#8a8478',c1='#e0dacc'),eye=saltwight.m['eye'])
@foe(1.95,run=3.4,pose={'Spine':[24,0,0],'Spine1':[10,0,0],'Head':[-26,0,0]},carry={'LeftArm':[-20,0,8],'RightArm':[-20,0,-8]},tris=3200)
def brinelurker(f):
    f.human(H=1.85,leg=.42,sh=.27,hip=.10,arm=(.33,.35),foot=.20); torso(f,'scale',ch=.21,wa=.15,hp=.14,pec=.5,belly=.05); f.ell(f.J('S')+A(0,.08,.09),(.11,.20,.07),'S','belly',.03); f.ell(f.J('S2')+A(0,.0,.12),(.12,.13,.06),'S2','belly',.03)
    for q,c in LR:
        arm(f,'scale',c,q,.068,.050); hand(f,'scale',c,q,'open',1.6,cl=.09); leg(f,'scale',c,q,.10,.05); foot(f,'scale',c,q,'claw',1.5); e,h=f.J(c+'f'),f.J(c+'h')
        for i in range(4): f.horn([e+(h-e)*(.1+.25*i),e+(h-e)*(.05+.25*i)+A(-q*.05,.02,-.14)],.014,.002,c+'f','fin',4,3); 
        f.rag(e+(h-e)*.45+A(0,0,-.03),e+(h-e)*.35+A(0,.02,-.15),.12,.10,c+'f','fin',2,3,2,n=(0,1,0),side=(1,0,0),belly=0,torn=.3)
    o=hc(f,.05,.05); f.ell(o,(.13,.115,.16),'HD','scale',.05); f.ell(o+A(0,-.045,.10),(.125,.065,.11),'HD','scale',.03); f.ell(o+A(0,-.045,.20),(.115,.030,.10),'HD','dark',.01,'-')
    for i in range(9): x=(i-4)*.025; z=.195-abs(x)*.55; f.spike(o+A(x,-.022,z),(0,-1,.1),.055+.02*(i%2),.008,'HD','claw',4); f.spike(o+A(x*.95,-.088,z-.01),(0,1,.1),.050+.02*((i+1)%2),.008,'HD','claw',4)
    for q in (1,-1): f.ell(o+A(q*.095,.055,.06),(.036,)*3,'HD','scale',.02); f.ball(o+A(q*.108,.06,.082),(.027,)*3,'HD','eye'); f.rag(o+A(q*.11,0,-.03),o+A(q*.28,.06,-.12),.08,.13,'HD','fin',q+3,3,2,n=(0,0,1),side=(0,1,0),belly=0,torn=.35)
    L=f.chain('lure','HD',[o+A(0,.10,.05),o+A(0,.24,.10),o+A(0,.25,.24),o+A(0,.15,.31)],3,amp=9,freq=2); f.horn([f.pos[x] for x in L],.011,.005,L,'scale',4,6,0); f.ball(f.pos[L[-1]],(.036,)*3,L[-1],'eye')
    for i in range(7): t=i/6; p=(o+A(0,.09,-.07))*(1-t)+(f.J('S')+A(0,.0,-.14))*t+A(0,.0,-.07*math.sin(t*3.1)); f.spike(p,(0,.55,-1),.19*(1-.45*abs(t-.4)),.050,'N' if i<2 else 'S2' if i<4 else 'S1' if i<5 else 'S','fin',4,.2,.2)
    t=f.J('H')+A(0,-.02,-.10); ch=f.chain('tail','H',[t,t+A(0,-.12,-.22),t+A(0,-.16,-.46),t+A(0,-.08,-.66)],4,amp=12,freq=1.8,ax='y'); f.horn([f.pos[x] for x in ch],.075,.015,ch,'scale',6,6); f.rag(f.pos[ch[2]]+A(0,.0,0),f.pos[ch[4]]+A(0,.02,-.12),.05,.17,ch[3],'fin',3,2,3,n=(1,0,0),side=(0,1,0),belly=0,torn=.3)
brinelurker.m=dict(scale=V('scale',c0='#1c4a4c',c1='#5c9c90',c2='#2c6478',rough=.3),belly=V('scale',c0='#7a8a78',c1='#d0d8b8',vor=(12,.4)),fin=V('cloth',c0='#3a2444',c1='#b05a78',edge='#f0a0a0',rough=.4),eye=V('eye',c0='#60ffe0',c1='#c0fff0',glow=('#70ffe0',3.5,0)),claw=V('claw',c0='#8a8a70',c1='#f0ecd0'))
brinelurker.d=dict(scale=D['rot'](.005,12))
@foe(1.95,run=3.4,swap={'Attack':'Slash'},pose={'Spine':[10,0,0],'Head':[-2,0,0]},tris=3300)
def hollowmonk(f):
    f.human(H=1.88,leg=.48,sh=.215,hip=.085,arm=(.30,.29)); torso(f,'cloth',ch=.165,wa=.12,hp=.125,pec=.2); robe(f,'cloth',.12,(.14,.12),(.235,.22),hem=.07,folds=8,fd=.08); hood(f,'cloth',1.05,tip=.03,deep=.55); o=hc(f); f.ell(o+A(0,-.01,.05),(.062,.085,.045),'HD','wrap',.01); eyes(f,o+A(0,.01,.092),.017,'eye',.030)
    for q,c in LR:
        sleeve(f,'cloth',c,q,.062,.085,.1,.45,.10); a,b=f.J(c+'f'),f.J(c+'h'); f.cap(a,b,.038,.032,c+'f','wrap',.01); [f.ell(a+(b-a)*t,(.012,.042,.042),c+'f','wrap',.004,rot=(0,0,20)) for t in (.4,.52,.64,.76,.88)]; hand(f,'wrap',c,q,'fist',1.25); foot(f,'wrap',c,q,'toes',1.05)
        g=grip(f,c); f.horn([g+A(0,0,-.10),g+A(0,0,.10)],.016,.016,c+'h','leather',6,1,0); f.blade(g+A(0,0,.10),(0,0,1),(0,-1,0),[(0,-.03),(.02,.03),(.20,.05),(.36,.13),(.46,.29),(.40,.13),(.30,.02),(.16,-.03)],.011,c+'h','steel')
        f.rag(b+A(-q*.06,-.03,0),b+A(-q*.06,-.30,-.05),.025,.02,c+'f','wrap',q+8,2,4,torn=.4)
    belt(f,'rope',r=.145,dz=.85,w=.019); p=f.J('H')+A(.06,.05,.13); f.rag(p,p+A(.01,-.42,.05),.022,.022,'H','rope',2,2,3); skull(f,'bone',s=.42,o=f.J('S2')+A(0,-.02,.155),bone='S2',teeth=False,eye=None); f.tube([f.J('N')+A(.10,.0,.02),f.J('S2')+A(.06,.06,.13),f.J('S2')+A(0,.01,.15),f.J('S2')+A(-.06,.06,.13),f.J('N')+A(-.10,.0,.02)],.011,.011,'S2','bone',.004,13)
    f.rag(f.J('H')+A(0,.06,.135),f.J('H')+A(0,-.55,.20),.07,.09,'H','stole',5,3,4,torn=.2)
hollowmonk.m=dict(cloth=V('cloth',c0='#242c28',c1='#5e7264',edge='#93a890',grad=('#121612',.1,.8)),wrap=V('cloth',c0='#7a705a',c1='#c8bc9c',c2='#7a3a2c',pt=.6),rope=V('leather',c0='#4a3820',c1='#a08850'),stole=V('cloth',c0='#3a1414',c1='#7c2c26'),eye=V('eye',c0='#80ffd0',c1='#d0fff0',glow=('#90ffd0',4,0)))
@foe(2.25,run=2.4,cast=1,swap={'Run':'Walk'},pose={'Spine':[12,0,0],'Head':[-8,0,0]},tris=3500)
def rootcaller(f):
    f.human(H=2.0,leg=.42,sh=.26,hip=.11,arm=(.34,.36),foot=.16); f.layer('body',.03); J=f.J; rn=np.random.default_rng(2)
    f.ell(J('S2')+A(0,.03,0),(.21,.20,.16),'S2','bark',.05); f.ell(J('S1'),(.15,.18,.12),'S1','bark',.05); f.ell(J('S'),(.12,.14,.11),'S','bark',.05); f.ell(J('H'),(.15,.12,.12),'H','bark',.05); f.cap(J('N')-A(0,.05,0),J('HD'),.085,.07,'N','bark',.04)
    for i in range(7): a=i*.9; f.tube([J('H')+A(S(a)*.12,-.02,Cs(a)*.10),J('S')+A(S(a+.5)*.13,.06,Cs(a+.5)*.11),J('S1')+A(S(a+1)*.15,.08,Cs(a+1)*.12),J('S2')+A(S(a+1.5)*.19,.12,Cs(a+1.5)*.14)],.024,.020,['H','S','S1','S2'],'bark',.012,9)
    f.ell(J('S2')+A(0,-.02,.13),(.055,.085,.06),'S2','dark',.02,'-'); f.ball(J('S2')+A(0,-.02,.10),(.05,.07,.04),'S2','flame')
    for q,c in LR:
        a,e,h=J(c+'a'),J(c+'f'),J(c+'h'); f.ell(a,(.11,.10,.10),c+'a','bark',.04)
        for dz in (-.022,.022): f.tube([a+A(0,0,dz),(a+e)/2+A(0,.02,-dz),e+A(0,0,dz)],.046,.040,c+'a','bark',.02,6); f.tube([e+A(0,0,dz),(e+h)/2+A(0,.03,-dz*1.6),h+A(0,0,dz)],.046,.050,c+'f','bark',.02,6)
        hand(f,'bark',c,q,'open',1.9,cl=.10,mc='bark'); u,l,t=J(c+'u'),J(c+'l'),J(c+'t')
        for dx in (-.025,.025): f.tube([u+A(dx,0,0),(u+l)/2+A(-dx,0,.03),l+A(dx,0,0)],.065,.050,c+'u','bark',.02,6); f.tube([l+A(dx,0,0),(l+t)/2+A(-dx,0,-.02),t+A(dx,.02,0)],.052,.058,c+'l','bark',.02,6)
        for i in range(5): a_=-.8+i*.55; f.horn([t+A(0,.03,0),t+A(S(a_)*.10,.02,Cs(a_)*.12),t+A(S(a_)*.19,-.03,Cs(a_)*.22)],.034,.004,c+'t','bark',5,4)
        for i in range(3): f.horn([J(c+'a')+A(q*.02*i,.07,-.02),J(c+'a')+A(q*(.05+.05*i),.20,-.06),J(c+'a')+A(q*(.02+.08*i),.34-.05*i,-.05)],.022,.003,c+'a','bark',5,4)
        for i in range(3): p=e+(h-e)*(.15+.3*i); f.rag(p,p+A(0,-.22,0),.06,.02,c+'f','moss',i,2,3,torn=.6)
    o=hc(f,.10,.02); f.ell(o,(.085,.15,.095),'HD','mask',.03); f.cap(o+A(0,.06,.07),o+A(0,-.10,.085),.03,.02,'HD','mask',.03)
    for q in (1,-1):
        f.ell(o+A(q*.036,.012,.095),(.022,.030,.04),'HD','dark',.006,'-'); f.ball(o+A(q*.036,.010,.070),(.018,.024,.016),'HD','eye'); B0=[o+A(q*.04,.10,-.02),o+A(q*.12,.24,-.05),o+A(q*.24,.36,-.02),o+A(q*.26,.54,.04)]; f.horn(B0,.030,.004,'HD','bark',5,7,.12); P=spline(B0,8)
        for i,d in ((1,A(-q*.06,.16,.02)),(3,A(q*.15,.05,.05)),(4,A(-q*.08,.17,0)),(5,A(q*.12,.10,-.03))): f.horn([P[i],P[i]+d*.5+A(0,.02,0),P[i]+d],.015,.002,'HD','bark',4,3); f.spike(P[i]+d*.9,d,.11,.045,'HD','leaf',4,.4,.3)
    f.ell(o+A(0,-.07,.10),(.020,.035,.03),'HD','dark',.004,'-')
    for i in range(7): a=(i-3)*.9+3.14; f.spike(J('S2')+A(S(a)*.15,.15,Cs(a)*.11),(S(a),.8,Cs(a)),.17,.06,'S2','leaf',4,.4,.3); f.rag(J('S2')+A(S(a)*.18,.12,Cs(a)*.13),J('S2')+A(S(a)*.20,-.22,Cs(a)*.16),.07,.02,'S2','moss',i,2,3,n=(S(a),0,Cs(a)),torn=.6)
rootcaller.m=dict(mask=V('bone',c0='#7a6a48',c1='#d4c89c',c2='#6a7a40'),moss=V('cloth',c0='#2c3c1a',c1='#748840',edge='#a8b858'),leaf=V('cloth',c0='#5a2c14',c1='#c0662a',c2='#8a9a30',edge='#f0a850'),flame=V('eye',c0='#90e040',c1='#d0ff90',glow=('#a0ff50',2.6,0)),eye=V('eye',c0='#a0ff50',c1='#d8ffa0',glow=('#a8ff58',4,0)))
rootcaller.d=dict(bark=D['bark'](.012))
@foe(1.95,run=1.6,pose={'Spine':[18,0,-5],'Spine1':[8,0,0],'Head':[-14,0,-14]},carry={'LeftArm':[-58,0,10],'RightArm':[-44,0,-12]},swap={'Run':'Walk'},tris=2800)
def ashwalker(f):
    f.human(H=1.88,leg=.47,sh=.21,hip=.085,arm=(.32,.32)); torso(f,'char',ch=.165,wa=.095,hp=.115,pec=.3,abs_=1); s2=f.J('S2')
    for i in range(4):
        for q in (1,-1): f.tube([(q*.02,s2[1]+.06-.055*i,.125),(q*.12,s2[1]+.05-.055*i,.10),(q*.155,s2[1]+.06-.055*i,0)],.012,.010,'S2' if i<2 else 'S1','char',.008,5)
    f.ell(s2+A(0,-.06,.10),(.075,.10,.06),'S2','lava',.02,'-'); f.ell(s2+A(0,-.06,.05),(.08,.10,.05),'S2','lava',.01)
    for q,c in LR: arm(f,'char',c,q,.046,.034); hand(f,'char',c,q,'open',1.5,cl=.10); leg(f,'char',c,q,.074,.042); foot(f,'char',c,q,'toes',1.1)
    skull(f,'char',s=1.15,jaw=.07,er=.020); belt(f,'cloth',r=.13,dz=.8,w=.018); skirtflaps(f,'cloth',6,.38,.13,.8,7,.07,zig=.5); crystals(f,[(s2+A(.10,.14,-.07),(.5,1,-.4)),(s2+A(-.05,.16,-.10),(-.2,1,-.6)),(f.J('La')+A(.03,.03,0),(.6,1,0)),(f.J('Ra')+A(-.06,.03,-.02),(-.6,1,-.2))],'char','S2',.14,.03,2)
ashwalker.m=dict(char=V('crust',c0='#241b18',c1='#6a544a',edge='#a8887a',glow=('#ff5a10',2.8,8,.06,.55)),cloth=V('cloth',c0='#1a1412',c1='#4a3a34',edge='#c0602a',es=.6),eye=V('eye',c0='#ff9a30',c1='#ffd890',glow=('#ffa840',4,0)),claw=V('claw',c0='#14100e',c1='#5a4438'))
ashwalker.d=dict(char=D['rot'](.006,12))
@foe(2.15,run=2.6,swap={'Attack':'Slam','Run':'Walk'},pose={'Spine':[16,0,0],'Head':[-10,0,0]},tris=2900)
def magmaborn(f):
    f.human(H=1.95,leg=.36,sh=.34,hip=.12,arm=(.36,.38),neck=.02,foot=.14); J=f.J; f.layer('body',.03); f.ell(J('S2')+A(0,.02,0),(.27,.25,.22),'S2','lava',.08); f.ell(J('S'),(.20,.20,.18),'S','lava',.08); f.ell(J('H'),(.20,.14,.17),'H','lava',.08); f.ell(J('HD')+A(0,.03,.08),(.12,.12,.13),'HD','lava',.05)
    for q,c in LR: a,e,h=J(c+'a'),J(c+'f'),J(c+'h'); f.cap(a,e,.12,.095,c+'a','lava',.05); f.cap(e,h,.10,.135,c+'f','lava',.05); f.ell(h+A(q*.09,0,0),(.15,.13,.14),c+'h','lava',.05); u,l,t=J(c+'u'),J(c+'l'),J(c+'t'); f.cap(u,l,.125,.10,c+'u','lava',.05); f.cap(l,t,.10,.13,c+'l','lava',.05); f.ell(t+A(0,.03,.05),(.12,.07,.16),c+'t','lava',.04)
    f.layer('plates',.006,1.0); rn=np.random.default_rng(8)
    def pl(p,r,b,n): f.ell(p,r,b,'crust',.003,rot=(rn.uniform(-25,25),rn.uniform(-40,40),rn.uniform(-25,25)))
    for q,c in LR:
        a,e,h=J(c+'a'),J(c+'f'),J(c+'h'); pl(a+A(q*.01,.08,0),(.16,.09,.17),c+'a',0); pl((a+e)/2+A(0,.06,.03),(.10,.08,.10),c+'a',0); pl((e+h)/2+A(0,.07,.02),(.13,.09,.12),c+'f',0); pl((e+h)/2+A(0,-.07,-.03),(.11,.07,.10),c+'f',0); pl(h+A(q*.10,.07,0),(.13,.09,.14),c+'h',0); pl(h+A(q*.20,-.02,.02),(.06,.10,.12),c+'h',0); u,l,t=J(c+'u'),J(c+'l'),J(c+'t'); pl((u+l)/2+A(q*.05,0,.05),(.09,.13,.10),c+'u',0); pl((l+t)/2+A(q*.02,0,.05),(.10,.12,.09),c+'l',0); pl(t+A(0,.05,.10),(.11,.05,.11),c+'t',0)
    for x,y,z,r in ((.13,.16,.12,.14),(-.14,.15,.11,.14),(0,.20,-.14,.18),(.16,.02,-.10,.13),(-.16,.02,-.12,.13),(0,-.03,-.17,.14),(.17,-.03,.08,.10),(-.17,-.02,.08,.10)): pl(J('S2')+A(x,y,z),(r,r*.85,r*.8),'S2',0)
    o=J('HD')+A(0,.05,.10); f.ell(o+A(0,.07,-.02),(.14,.075,.14),'HD','crust',.004); f.box(o+A(0,.035,.10),(.12,.025,.045),'HD','crust',.01); eyes(f,o+A(0,-.005,.115),.024,'eye',.05); f.ell(o+A(0,-.10,.04),(.11,.05,.10),'HD','crust',.006); crystals(f,[(J('S2')+A(x,.24,z),(x*3,1,z*2)) for x,z in ((.10,-.12),(-.13,-.10),(.0,-.18),(.20,-.02),(-.22,-.02))],'crust','S2',.22,.06,3)
magmaborn.m=dict(crust=V('crust',c0='#201816',c1='#5a4a42',edge='#a08070',glow=('#ff6a14',2,9,.05,.35)),lava=V('crust',c0='#4a1408',c1='#b0400f',edge='#ffb050',glow=('#ff7414',2.6,8,.20,.95)),eye=V('eye',c0='#ffe080',c1='#ffffd0',glow=('#ffe890',4,0)))
magmaborn.d=dict(crust=D['rock'](.012,8),lava=D['rot'](.010,7))
@foe(2.05,run=2.4,cast=1,orb=[0xff7a20],swap={'Run':'Walk'},pose={'Spine':[6,0,0]},tris=3500)
def cinderwitch(f):
    f.human(H=1.9,leg=.50,sh=.185,hip=.085,arm=(.29,.29)); torso(f,'skin',ch=.145,wa=.085,hp=.12,pec=.55); robe(f,'cloth',.06,(.13,.115),(.30,.30),hem=.10,folds=11,fd=.10); f.ell(f.J('S')+A(0,.03,0),(.100,.13,.088),'S','corset',.01); f.ell(f.J('S1')+A(0,.01,.0),(.125,.10,.10),'S1','corset',.01)
    for q,c in LR: sleeve(f,'cloth',c,q,.047,.10,.05,.62,.20); arm(f,'skin',c,q,.042,.028); hand(f,'skin',c,q,'fist' if c=='R' else 'open',1.25,cl=.11); pauldron(f,'horn',c,q,.085,2,None,3); foot(f,'skin',c,q,'toes',1)
    face(f,'skin',s=1.08,jaw=.005,brow=1.1,nose=1,er=.015); o=hc(f)
    for q in (1,-1): f.horn([o+A(q*.05,.08,.0),o+A(q*.17,.12,-.05),o+A(q*.24,.24,-.02),o+A(q*.16,.38,.05)],.032,.003,'HD','horn',6,8,.17); f.horn([o+A(q*.03,.10,.04),o+A(q*.07,.18,.03),o+A(q*.06,.26,.07)],.016,.002,'HD','horn',5,4)
    ch=f.chain('hair','HD',[o+A(0,.08,-.08),o+A(0,-.10,-.16),o+A(0,-.34,-.18)],3,amp=7,trail=.5); [f.rag(o+A(x,.08,-.07),o+A(x*1.9,-.40-.05*(i%2),-.17),.05,.03,ch,'hair',i,2,5,n=(0,0,-1),torn=.5) for i,x in enumerate((-.08,-.035,.01,.05,.085))]
    for i in range(7): a=3.14+(i-3)*.38; f.spike(f.J('S2')+A(S(a)*.13,.16,Cs(a)*.10),(S(a)*.9,1,Cs(a)*.7),.26-.02*abs(i-3),.045,'S2','cloth',4,.35,.25)
    f.rag(f.J('H')+A(0,.07,.13),f.J('H')+A(0,-.72,.27),.075,.12,'H','trim',5,3,5,torn=.2); belt(f,'gold',r=.135,dz=.88,w=.017,buckle='gold'); f.ball(f.J('S2')+A(0,.05,.14),(.028,)*3,'S2','flame')
    g=pole(f,L=.92,back=.80,r=.018); [f.horn([g+A(0,0,.86),g+A(S(a)*.13,Cs(a)*.13,.96),g+A(S(a)*.05,Cs(a)*.05,1.16)],.017,.003,'Rh','horn',5,5) for a in (0,1.57,3.14,4.71)]; f.ball(g+A(0,0,1.0),(.065,)*3,'Rh','flame')
cinderwitch.m=dict(skin=V('skin',c0='#6a5a54',c1='#b8a296',c2='#4a3030',vor=(9,.2),glow=('#ff6a20',1.8,7,.03,.3)),cloth=V('cloth',c0='#240c10',c1='#6e1a1c',edge='#e06a30',es=.5,grad=('#140808',.05,.8)),corset=V('leather',c0='#1a1010',c1='#4c3028'),hair=V('cloth',c0='#2a0c08',c1='#c0401a',edge='#ff8a40'),trim=V('cloth',c0='#1a0c0a',c1='#8a5a24',edge='#e0a850'),horn=V('claw',c0='#14100e',c1='#6a5040'),flame=V('eye',c0='#ff7a20',c1='#ffc060',glow=('#ff8a28',3.2,0)),eye=V('eye',c0='#ffb040',c1='#ffe0a0',glow=('#ffb048',4,0)))
@foe(2.9,run=3,swap={'Attack':'Slam','Run':'Walk'},pose={'Spine':[14,0,0],'Head':[-10,0,0]},tris=3400,vox=.011)
def cindergolem(f):
    f.human(H=2.3,leg=.37,sh=.35,hip=.13,arm=(.35,.38),foot=.16,neck=.02); J=f.J; f.layer('body',.02)
    f.ell(J('S2')+A(0,.03,0),(.34,.28,.26),'S2','rock',.06); f.box(J('S2')+A(0,.20,-.06),(.34,.13,.21),'S2','rock',.05,rot=(12,0,0),rd=.05); f.ell(J('S'),(.22,.24,.18),'S','rock',.05); f.ell(J('H'),(.23,.15,.19),'H','rock',.05); f.ell(J('S2')+A(0,-.05,.24),(.15,.15,.15),'S2','lava',.02,'-'); f.ell(J('S2')+A(0,-.05,.12),(.17,.17,.07),'S2','lava',.01)
    for i in range(4): f.horn([J('S2')+A(-.10+.067*i,.11,.25),J('S2')+A(-.11+.073*i,-.05,.285),J('S2')+A(-.10+.067*i,-.21,.22)],.022,.022,'S2','iron',5,3,0)
    f.tube([J('S2')+A(S(a)*.17,-.05+Cs(a)*.17,.235+.0*a) for a in np.linspace(0,6.283,13)],.032,.032,'S2','iron',.006,13)
    for q,c in LR:
        a,e,h=J(c+'a'),J(c+'f'),J(c+'h'); f.ell(a+A(0,.05,0),(.19,.17,.19),c+'a','rock',.04); f.cap(a,e,.12,.10,c+'a','rock',.04); f.box(e+(h-e)*.5,(.20,.145,.15),c+'f','rock',.04,rot=(10*q,0,0),rd=.05); f.box(h+A(q*.10,0,0),(.13,.14,.16),c+'h','rock',.03,rd=.05); [f.tube([e+(h-e)*t+A(0,S(b)*.165,Cs(b)*.165) for b in np.linspace(0,6.283,9)],.026,.026,c+'f','iron',.004,9) for t in (.15,.85)]
        for i in range(3): f.box(h+A(q*.25,-.03,(i-1)*.10),(.07,.06,.045),c+'h','rock',.012,rot=(0,0,-22*q),rd=.02)
        u,l,t=J(c+'u'),J(c+'l'),J(c+'t'); f.cap(u,l,.135,.11,c+'u','rock',.04); f.box((l+t)/2,(.13,.18,.14),c+'l','rock',.04,rd=.04); f.box(t+A(0,0,.07),(.14,.065,.19),c+'t','rock',.03,rd=.03)
        crystals(f,[(a+A(q*.02,.17,-.02),(q*.3,1,-.1)),(a+A(q*.12,.13,-.04),(q*.9,1,-.3)),(a+A(-q*.06,.18,-.10),(-q*.1,1,-.6))],'rock',c+'a',.26,.065,q+4)
    o=J('HD')+A(0,.06,.14); f.box(o,(.11,.12,.12),'HD','rock',.03,rd=.03); f.box(o+A(0,.06,.09),(.12,.03,.05),'HD','rock',.02,rd=.02); eyes(f,o+A(0,.015,.115),.024,'eye',.05); f.ell(o+A(0,-.06,.12),(.07,.025,.05),'HD','lava',.006)
    for q in (1,-1): f.horn([o+A(q*.10,.06,0),o+A(q*.22,.08,.04),o+A(q*.27,.18,.14)],.045,.005,'HD','rock',5,5)
    for x in (.14,-.14): p=J('S2')+A(x,.28,-.18); f.cap(p,p+A(x*.3,.20,-.05),.065,.055,'S2','iron',.01); f.ell(p+A(x*.33,.23,-.055),(.045,.03,.045),'S2','lava',.004)
cindergolem.m=dict(rock=V('crust',c0='#241e1e',c1='#665a56',edge='#a8948a',glow=('#ff5a14',2.8,5,.05,.42)),lava=V('lava',glow=('#ff7a1a',2.2,0)),iron=V('rust',c0='#2a201c',c1='#6a5040'),eye=V('eye',c0='#ffc060',c1='#fff0b0',glow=('#ffc858',4,0)))
cindergolem.d=dict(rock=D['rock'](.022,4))
def brute(f,m,ch=.22,wa=.165,**k):
    torso(f,m,ch=ch,wa=wa,hp=.145,pec=.8,**k)
    for q,c in LR: arm(f,m,c,q,.080,.055,delt=1.3); hand(f,m,c,q,'fist' if c=='R' else 'open',1.45,cl=.03,mc=None)
@foe(2.05,run=3.4,pose={'Spine':[14,0,0],'Spine1':[6,0,0],'Head':[-18,0,0]},tris=3500)
def orcraider(f):
    f.human(H=1.85,leg=.43,sh=.30,hip=.11,arm=(.32,.31),neck=.05,foot=.17); brute(f,'skin',belly=.05,abs_=1)
    for q,c in LR: leg(f,'cloth',c,q,.105,.06,ms='fur'); foot(f,'leather',c,q,'boot',1.25); vambrace(f,'leather',c,q,.075,'rust')
    face(f,'skin',s=1.12,jaw=.03,brow=2.0,nose=.8,ears=.12,er=.013,fang=.065,wide=1.15); o=hc(f); [f.spike(o+A(0,.10-.012*i*i*.4,.05-.055*i),(0,1,-.35-.15*i),.17,.030,'HD','hair',4,.3,.5) for i in range(5)]
    pauldron(f,'rust','L',1,.14,3,'leather',3); f.ell(f.J('Ra')+A(-.0,.06,0),(.13,.07,.14),'S2','furm',.02); rn=np.random.default_rng(4); [f.spike(f.J('S2')+A(S(a)*.20,.19,Cs(a)*.13-.01),(S(a),-.25,Cs(a)),.15,.045,'S2','furm',4,.3,.5) for a in np.linspace(1.3,5.0,12)]
    f.tube([f.J('La')+A(-.02,.07,.06),f.J('S2')+A(.05,.02,.19),f.J('S')+A(-.11,.02,.15),f.J('H')+A(-.15,.05,.05)],.024,.024,['S2','S2','S1','S'],'leather',.004,9); belt(f,'leather',r=.185,dz=.82,w=.034,buckle='rust'); skull(f,'bone',s=.45,o=f.J('H')+A(.0,.05,.185),bone='H',teeth=False,eye=None); skirtflaps(f,'furm',7,.28,.18,.82,3,.085)
    axe(f,L=.78,m='rust',s=1.25,back=.22)
orcraider.m=dict(skin=V('skin',c0='#4c5a34',c1='#95a060',c2='#5e5c38',vor=None),furm=V('fur',c0='#3a2a1c',c1='#8c6c48'),hair=V('fur',c0='#1c100c',c1='#5a2a1c'),cloth=V('cloth',c0='#3a2a20',c1='#705440'),eye=V('eye',c0='#ffb030',c1='#ffe080',glow=('#ffb838',2.6,0)),claw=V('claw',c0='#8a7a54',c1='#f0e4c0'))
orcraider.d=dict(skin=D['rot'](.004,10),fur=D['fur'](.008))
@foe(2.2,run=4.6,pose={'Spine':[24,0,0],'Spine1':[12,0,0],'Neck':[-4,0,0],'Head':[-30,0,0]},carry={'LeftArm':[-14,0,0],'RightArm':[-14,0,0]},swap={'Attack':'Slash'},tris=3500)
def werewolf(f):
    f.human(H=1.95,leg=.47,sh=.28,hip=.09,arm=(.34,.34),foot=.22,neck=.07); torso(f,'fur',ch=.215,wa=.125,hp=.125,pec=.9,abs_=1)
    for q,c in LR: arm(f,'fur',c,q,.070,.045,delt=1.35); hand(f,'fur',c,q,'open',1.65,cl=.13); leg(f,'fur',c,q,.105,.040); foot(f,'fur',c,q,'claw',1.4)
    o=hc(f,.06,.04); P=lambda x,y,z:o+A(x,y,z)*1.25; f.ell(P(0,.02,-.01),(.092,.085,.11),'HD','fur',.04); f.cap(P(0,.0,.06),P(0,-.03,.21),.062,.038,'HD','fur',.03); f.cap(P(0,-.065,.03),P(0,-.095,.18),.040,.024,'HD','fur',.01); f.ell(P(0,-.008,.235),(.024,.018,.02),'HD','dark',.006)
    for q in (1,-1):
        f.cap(P(q*.02,.055,.08),P(q*.055,.055,.02),.022,.022,'HD','fur',.02); f.ball(P(q*.042,.028,.078),(.017,)*3,'HD','eye'); f.horn([P(q*.05,.07,-.03),P(q*.085,.14,-.05),P(q*.07,.20,-.09)],.036,.003,'HD','fur',4,4,0,.5); f.horn([P(q*.026,-.045,.19),P(q*.028,-.085,.20),P(q*.024,-.11,.19)],.010,.001,'HD','claw',4,3); [f.spike(P(q*.032,-.042,.15-.03*i),(0,-1,0),.032,.008,'HD','claw',4) for i in range(3)]; [f.spike(P(q*.024,-.078,.16-.03*i),(0,1,0),.028,.008,'HD','claw',4) for i in range(3)]
        for i in range(3): a=f.J(('L' if q>0 else 'R')+'f'); f.spike(a+A(-q*.04*i,.0,-.05),(-q*.4,-.1,-1),.12,.028,('L' if q>0 else 'R')+('f' if i==0 else 'a'),'mane',4,.3,.5)
    rn=np.random.default_rng(3)
    for i in range(34): a=rn.uniform(-2.2,2.2)+3.14; t=rn.uniform(0,1); p=(o+A(0,.05,-.05))*(1-t)+(f.J('S1')+A(0,0,-.05))*t; r=.085+.11*math.sin(min(1,t*1.3)*2.2); f.spike(p+A(S(a)*r,.02,Cs(a)*r*.85),(S(a)*.8,-.35,Cs(a)*.8-.35),.17*rn.uniform(.7,1.2),.036,'HD' if t<.15 else 'N' if t<.3 else 'S2' if t<.8 else 'S1','mane',4,.3,.5)
    t=f.chain('tail','H',[f.J('H')+A(0,.0,-.10),f.J('H')+A(0,-.10,-.26),f.J('H')+A(0,-.30,-.38)],3,amp=10,freq=2); f.horn([f.pos[x] for x in t],.045,.012,t,'mane',5,5,.1); skirtflaps(f,'cloth',5,.26,.13,.8,3,.07,zig=.5); belt(f,'leather',r=.135,dz=.82,w=.018)
werewolf.m=dict(fur=V('fur',c0='#3a342e',c1='#94887a',c2='#5a4c40',grad=('#2a221c',.05,.5,.6)),mane=V('fur',c0='#201c1a',c1='#6a5e54'),cloth=V('cloth',c0='#3a2014',c1='#6e4430'),eye=V('eye',c0='#ffd040',c1='#fff0a0',glow=('#ffd848',4,0)))
werewolf.d=dict(fur=D['fur'](.008))
@foe(1.4,run=3.4,pose={'Spine':[22,0,0],'Head':[-20,0,0]},tris=3200)
def hoardling(f):
    f.human(H=1.3,leg=.38,sh=.26,hip=.11,arm=(.33,.34),foot=.24); torso(f,'skin',ch=.17,wa=.14,hp=.13,belly=.13,pec=.4)
    for q,c in LR: arm(f,'skin',c,q,.055,.040); hand(f,'skin',c,q,'open',1.6,cl=.07); leg(f,'cloth',c,q,.095,.05,ms='skin'); foot(f,'skin',c,q,'claw',1.45); f.tube([f.J(c+'h')+A(-q*.03,S(a)*.040,Cs(a)*.040) for a in np.linspace(0,6.283,9)],.013,.013,c+'f','gold',.003,9)
    face(f,'skin',s=1.45,jaw=.03,brow=1.3,nose=2.4,ears=.26,er=.018,wide=1.1,mouth=.014); o=hc(f); [f.tube([o+A(q*.19+S(a)*.02,.05+Cs(a)*.03,-.045) for a in np.linspace(0,6.283,7)],.006,.006,'HD','gold',.002,7) for q in (1,-1)]
    s=f.J('S2')+A(0,.0,-.24); f.ell(s,(.23,.25,.19),'S2','sack',.03); f.cap(s+A(0,.2,.03),s+A(.03,.33,.06),.06,.09,'S2','sack',.04); f.tube([s+A(S(a)*.065+.01,.255,.04+Cs(a)*.065) for a in np.linspace(0,6.283,9)],.014,.014,'S2','leather',.003,9); rn=np.random.default_rng(2)
    for i in range(14): a=i*2.4; r=.09*math.sqrt(i/14); f.ell(s+A(.035+S(a)*r,.40-r*.4,.06+Cs(a)*r),(.030,.011,.030),'S2','gold',.002,rot=(rn.uniform(-40,40),0,rn.uniform(-40,40)))
    f.ball(s+A(.06,.41,.10),(.03,)*3,'S2','gem'); f.ball(s+A(-.02,.42,.02),(.025,)*3,'S2','gem2'); [f.tube([s+A(q*.16,.10,.06),f.J('S2')+A(q*.14,.14,.02),f.J('S2')+A(q*.10,-.04,.14),s+A(q*.18,-.12,.08)],.016,.016,'S2','leather',.003,9) for q in (1,-1)]; belt(f,'gold',r=.165,dz=1.0,y=-.01,w=.018,buckle='gold'); skirtflaps(f,'cloth',5,.18,.15,.9,3,.07)
hoardling.m=dict(skin=V('skin',c0='#7a6a24',c1='#d0b850',c2='#8a7a3a',vor=(8,.1)),sack=V('cloth',c0='#5a4224',c1='#a88450',edge='#d0b080',vor=(5,.15)),gold=V('gold',c0='#8a5a14',c1='#ffc840',glow=('#ffb020',.35,0)),cloth=V('cloth',c0='#4a1c34',c1='#8a3a5c'),gem=V('eye',c0='#ff3050',c1='#ff8090',glow=('#ff3050',1.5,0)),gem2=V('eye',c0='#30d0ff',c1='#90f0ff',glow=('#30c0ff',1.5,0)),eye=V('eye',c0='#ffe060',c1='#ffffb0',glow=('#ffe460',3.2,0)))
hoardling.d=dict(skin=D['rot'](.004,12))
@foe(1.8,run=3.6,pose={'Spine':[10,0,0],'Head':[-8,0,0]},tris=3000)
def thrall(f):
    skel_body(f); skull(f,s=1.15,er=.019); f.tube([f.J('N')+A(S(a)*.065,-.01,Cs(a)*.065) for a in np.linspace(0,6.283,9)],.016,.016,'N','iron',.003,9); belt(f,'leather',r=.105,dz=.8,w=.016); skirtflaps(f,'cloth',6,.36,.11,.8,4,.065,zig=.5); pauldron(f,'iron','L',1,.10,2); s=f.J('S2'); f.ell(s+A(0,-.03,0),(.05,.06,.05),'S2','soul',.01); vambrace(f,'leather','R',-1,.046); shield_round(f,'wood','iron',.21); sword(f,L=.72,w=.046,m='steel',mg='iron',notch=.012)
thrall.m=dict(bone=V('bone',c0='#56705a',c1='#c4dcb8',c2='#5e7c5a',glow=('#40ff90',.9,6,.03,.35)),soul=V('eye',c0='#40ff90',c1='#a0ffc0',glow=('#50ff98',2.6,0)),eye=V('eye',c0='#50ff98',c1='#b0ffd0',glow=('#60ffa0',4,0)),cloth=V('cloth',c0='#14241c',c1='#3c5a46',edge='#6a9a74'))
@foe(2.1,run=3.4,pose={'Spine':[8,0,0],'Head':[-6,0,0]},tris=3700)
def frostraider(f):
    f.human(H=1.92,leg=.47,sh=.28,hip=.10,arm=(.31,.30),foot=.16); brute(f,'skin',ch=.21,wa=.145,abs_=1); o=hc(f)
    for q,c in LR: leg(f,'cloth',c,q,.10,.055); foot(f,'furm',c,q,'boot',1.3); f.cap(f.J(c+'l')*.75+f.J(c+'t')*.25,f.J(c+'t')+A(0,.05,0),.085,.075,c+'l','furm',.01); vambrace(f,'leather',c,q,.070,'iron')
    face(f,'skin',s=1.05,jaw=.0,brow=1.6,nose=1,er=.014); f.ell(o+A(0,.055,-.02),(.112,.095,.128),'HD','iron',.004,cut=((0,-1,0),.02)); f.tube([o+A(S(a)*.113,.04,-.02+Cs(a)*.128) for a in np.linspace(0,6.283,13)],.014,.014,'HD','iron',.002,13); f.box(o+A(0,.005,.108),(.013,.05,.010),'HD','iron')
    for q in (1,-1): f.horn([o+A(q*.10,.07,-.01),o+A(q*.21,.08,.0),o+A(q*.27,.17,.05),o+A(q*.24,.28,.10)],.038,.003,'HD','claw',6,7,.16)
    f.ell(f.J('S2')+A(0,-.02,.015),(.225,.17,.19),'S2','leather',.006); f.ell(f.J('S1')+A(0,-.02,.01),(.185,.11,.16),'S1','red',.006); f.ell(f.J('S'),(.18,.10,.155),'S','leather',.006); [f.ell(f.J('S2')+A(x,y,.165-abs(x)*.35),(.030,.030,.016),'S2','iron',.003) for x in (-.13,-.065,0,.065,.13) for y in (-.10,-.02,.06)]
    for q,c in LR: pauldron(f,'iron',c,q,.135,2,'trim',2); [f.spike(f.J(c+'a')+A(q*.01,.05,z),(q*.75,-.25,z*3),.20,.055,c+'a','furm',4,.3,.5) for z in (-.09,-.03,.03,.09)]; f.cap(f.J(c+'u')+A(q*.01,-.04,0),f.J(c+'l')+A(0,.08,0),.118,.095,c+'u','red',.01); [f.spike(f.J(c+'l')+A(S(a)*.085,-.02,Cs(a)*.085),(S(a),-.5,Cs(a)),.13,.045,c+'l','furm',4,.3,.5) for a in np.linspace(0,5.2,6)]
    f.rag(f.J('H')+A(0,.05,.17),f.J('H')+A(0,-.50,.22),.10,.12,'H','red',4,3,4,torn=.3); f.rag(f.J('H')+A(0,.05,-.17),f.J('H')+A(0,-.52,-.20),.11,.13,'H','red',6,3,4,n=(0,0,-1),torn=.3)
    for i in range(5): a=(i-2)*.38; f.spike(o+A(S(a)*.065,-.075,.05+Cs(a)*.045),(S(a)*.3,-1,.35),.22-.03*abs(i-2),.032,'HD','beard',4,.25,.6)
    for a in np.linspace(.9,5.4,15): f.spike(f.J('S2')+A(S(a)*.21,.20,Cs(a)*.13-.01),(S(a),-.15,Cs(a)),.17,.052,'S2','furm',4,.3,.5)
    cape(f,'furm',.85,.17,.27,3,amp=4,torn=.25); belt(f,'leather',r=.16,dz=.82,w=.032,buckle='iron'); skirtflaps(f,'furm',7,.34,.16,.82,3,.085); skull(f,'bone',s=.5,o=f.J('H')+A(.13,.0,.13),bone='H',teeth=False,eye=None); f.tube([f.J('La')+A(-.02,.07,.06),f.J('S2')+A(.04,.0,.18),f.J('S')+A(-.11,.02,.12)],.02,.02,['S2','S2','S1'],'leather',.004,7)
    axe(f,L=.82,m='ice2',s=1.25,back=.25,double=True); crystals(f,[(f.J('Ra')+A(-.03,.06,-.02),(-.4,1,-.2)),(f.J('Ra')+A(.02,.07,-.04),(.1,1,-.3)),(f.J('La')+A(.03,.06,-.02),(.4,1,-.2)),(f.J('La')+A(-.02,.07,-.05),(0,1,-.3))],'ice','S2',.17,.034,4)
frostraider.m=dict(red=V('cloth',c0='#2c0a0c',c1='#7c201c',edge='#c05848'),trim=V('steel',c0='#5a5048',c1='#b8a888'),leather=V('leather',c0='#1a1210',c1='#4c342a',edge='#a88460'),skin=V('skin',c0='#5a6c7a',c1='#a8bcc8',c2='#6a7c90',vor=None),furm=V('fur',c0='#2a2624',c1='#a89c90',edge='#ffffff'),beard=V('fur',c0='#8a94a0',c1='#e8f0f4'),cloth=V('cloth',c0='#26323c',c1='#56707e'),ice2=V('ice',c0='#3a5a70',c1='#a8d4e4',glow=('#40a0e0',.25,0)),ice=V('ice',glow=('#3aa0e0',.3,0)),eye=V('eye',c0='#80e0ff',c1='#d0f6ff',glow=('#90e8ff',3.6,0)),iron=V('iron',c0='#30363c',c1='#7a848c',edge='#dce8f0'))
@foe(3.0,run=3,swap={'Attack':'Slam','Run':'Walk'},pose={'Spine':[14,0,0],'Head':[-10,0,0]},tris=3500,vox=.011)
def rimegolem(f):
    f.human(H=2.3,leg=.37,sh=.36,hip=.13,arm=(.36,.40),foot=.16,neck=.02); J=f.J; f.layer('body',.02); f.ell(J('S2')+A(0,.04,0),(.36,.27,.25),'S2','snow',.06); f.box(J('S2')+A(0,.18,-.07),(.33,.15,.20),'S2','ice',.04,rot=(14,8,0),rd=.03); f.ell(J('S'),(.22,.24,.18),'S','ice',.04); f.ell(J('H'),(.24,.15,.19),'H','snow',.05)
    for q,c in LR:
        a,e,h=J(c+'a'),J(c+'f'),J(c+'h'); f.ell(a+A(0,.05,0),(.20,.18,.20),c+'a','snow',.04); f.cap(a,e,.12,.10,c+'a','ice',.04); f.box(e+(h-e)*.55,(.23,.15,.16),c+'f','ice',.03,rot=(25*q,8,0),rd=.02); f.ell(e+(h-e)*.35+A(0,.10,0),(.15,.08,.14),c+'f','snow',.03); f.box(h+A(q*.10,0,0),(.13,.14,.16),c+'h','ice',.03,rot=(15,0,8),rd=.03); [f.spike(h+A(q*.18,-.02,(i-1.5)*.085),(q,-.3,(i-1.5)*.15),.24,.05,c+'h','ice',5,.3) for i in range(4)]
        u,l,t=J(c+'u'),J(c+'l'),J(c+'t'); f.cap(u,l,.14,.11,c+'u','ice',.04); f.box((l+t)/2,(.13,.18,.14),c+'l','ice',.04,rot=(0,20*q,0),rd=.03); f.ell(l+A(0,.02,.03),(.14,.11,.13),c+'l','snow',.03); f.box(t+A(0,0,.07),(.14,.065,.19),c+'t','ice',.03,rd=.03)
        crystals(f,[(a+A(q*.02,.18,-.04),(q*.25,1,-.1)),(a+A(q*.13,.14,-.03),(q*.8,1,-.2)),(a+A(-q*.06,.19,-.12),(-q*.05,1,-.5))],'ice',c+'a',.38,.075,q+5)
    crystals(f,[(J('S2')+A(x,.25,-.18),(x*1.5,1,-.7)) for x in (-.2,-.07,.07,.2)],'ice','S2',.42,.08,6); o=J('HD')+A(0,.06,.15); f.ell(o,(.12,.13,.13),'HD','ice',.03); f.box(o+A(0,.05,.08),(.13,.03,.05),'HD','snow',.02,rd=.02); eyes(f,o+A(0,.01,.12),.026,'eye',.05); [f.spike(o+A(x,-.07,.09-abs(x)*.5),(x,-1,.2),.18-abs(x),.028,'HD','ice',4,.2) for x in (-.08,-.04,0,.04,.08)]; f.ell(J('S2')+A(0,-.03,.23),(.075,.09,.05),'S2','eye2',.02)
rimegolem.m=dict(ice=V('ice',c0='#0a1a24',c1='#2e5060',c2='#6c98a8',pt=.62,vor=None,vein=('#d4f2fa',3.4,.10),edge='#eefaff'),snow=V('stone',c0='#3c5564',c1='#a8c4d0',c2='#e6f2f6',pt=.52,vor=(4,.5),edge='#ffffff',bump=.8),eye=V('eye',c0='#a0f4ff',c1='#e0ffff',glow=('#a8f4ff',4,0)),eye2=V('eye',c0='#40c0ff',c1='#a0ecff',glow=('#50c8ff',2.2,0)))
rimegolem.d=dict(ice=D['rock'](.016,4.5),snow=D['rot'](.012,7))
@foe(2.0,run=3,float=.28,cast=1,swap={'Run':'Idle','Walk':'Idle'},pose={'Spine':[6,0,0]},carry={'LeftArm':[-30,0,14],'RightArm':[-30,0,-14]},tris=3100)
def prismshade(f):
    specter(f,skirt=(.15,.22)); hood(f,'cloth',1.0,tip=.14); o=hc(f); f.ell(o+A(0,-.005,.045),(.060,.095,.05),'HD','mask',.006); [f.ell(o+A(q*.028,.015,.092),(.017,.010,.02),'HD','dark',.003,'-') or f.ball(o+A(q*.028,.015,.078),(.016,.010,.012),'HD','eye') for q in (1,-1)]
    b=f.bone('ring','S2',f.J('S2')+A(0,.12,-.20)); f.meta['spin'].append(['ring','z',.5]); [f.spike(f.pos[b]+A(S(a)*.27,Cs(a)*.27,0),(S(a),Cs(a),0),.24 if i%2 else .15,.040,b,['prism','prism2'][i%2],4,.4) or f.spike(f.pos[b]+A(S(a)*.27,Cs(a)*.27,0),(-S(a),-Cs(a),0),.07,.040,b,['prism','prism2'][i%2],4,.1) for i,a in enumerate(np.linspace(0,6.283,9)[:-1])]
    f.ball(f.J('S2')+A(0,.0,.125),(.04,.055,.03),'S2','prism2'); crystals(f,[(f.J(c+'a')+A(q*.03,.05,-.02),(q*.5,1,-.1)) for q,c in LR]+[(f.J(c+'a')+A(-q*.03,.06,-.04),(q*.1,1,-.3)) for q,c in LR],'prism','S2',.18,.034,2)
prismshade.m=dict(cloth=V('cloth',c0='#281a44',c1='#6e50a0',edge='#c8a8f0',es=.5,grad=('#8a50c0',.1,.9,.6)),skin=V('ice',c0='#5a4088',c1='#c8a8f0',c2=None),claw=V('ice',c0='#7a50b0',c1='#f0d8ff'),mask=V('ice',c0='#a890c8',c1='#f4ecff',c2=None,bump=.2),prism=V('ice',c0='#7030b0',c1='#e0a8ff',c2='#ffe0ff',glow=('#a040f0',.8,0)),prism2=V('ice',c0='#3070c0',c1='#a8e8ff',glow=('#4098f0',.8,0)),eye=V('eye',c0='#f0b0ff',c1='#ffe0ff',glow=('#f0b0ff',4,0)),dark=V('dark',c0='#08040c',c1='#120a1a'))
@foe(2.5,run=3,swap={'Attack':'Slam','Run':'Walk'},pose={'Spine':[16,0,0],'Head':[-12,0,0]},tris=3700,vox=.010)
def golem(f):
    f.human(H=2.15,leg=.40,sh=.33,hip=.12,arm=(.35,.36),foot=.16,neck=.04); J=f.J; ribs(f,'bone',6,.24,r=.024,dz=.78); f.layer('body',.025); f.ell(J('S2')+A(0,.06,-.03),(.20,.13,.13),'S2','sinew',.05); f.ell(J('S'),(.10,.18,.09),'S','sinew',.05); f.ell(J('S2')+A(0,-.04,.02),(.10,.11,.09),'S2','soul',.01)
    for q,c in LR:
        a,e,h=J(c+'a'),J(c+'f'),J(c+'h')
        for dy,dz in ((.035,.03),(-.03,.035),(0,-.04)): f.cap(a+A(0,dy,dz),e+A(0,dy*.7,dz*.7),.040,.036,c+'a','bone',.010); f.cap(e+A(0,dy*.8,dz*.8),h+A(0,dy*1.4,dz*1.4),.038,.045,c+'f','bone',.010)
        f.ell(e,(.075,.075,.075),c+'f','bone',.02); f.ell(a+A(0,.03,0),(.12,.11,.12),c+'a','bone',.02); hand(f,'bone',c,q,'open',2.1,cl=.07); [f.spike(a+A(q*.03*i,.10,-.03*i),(q*.3*i,1,-.3),.22-.03*i,.035,c+'a','bone',4,.25) for i in range(3)]; [f.spike((e+h)/2+A(q*.07*i,.05,-.03),(-q*.3,1,-.4),.13,.024,c+'f','bone',4,.25) for i in (-1,0,1)]
        u,l,t=J(c+'u'),J(c+'l'),J(c+'t'); [f.cap(u+A(dx,0,dz),l+A(dx*.8,0,dz*.8),.046,.040,c+'u','bone',.01) or f.cap(l+A(dx*.8,0,dz*.8),t+A(dx,0,dz),.042,.040,c+'l','bone',.01) for dx,dz in ((.035,0),(-.03,.03),(-.02,-.035))]; f.ell(l+A(0,0,.02),(.075,.075,.075),c+'l','bone',.02); foot(f,'bone',c,q,'claw',1.7)
    f.ell(J('H'),(.17,.10,.13),'H','bone',.03); o=J('HD')+A(0,.10,.07); skull(f,'bone',s=1.45,o=o,jaw=.05,er=.019); [f.horn([o+A(q*.10,.05,0),o+A(q*.24,.06,.02),o+A(q*.30,.02,.14),o+A(q*.24,-.02,.26)],.045,.004,'HD','claw',6,7,.16) for q in (1,-1)]
    skull(f,'bone',s=.85,o=J('La')+A(.03,.10,.10),bone='La',teeth=False,er=.014); skull(f,'bone',s=.75,o=J('S')+A(-.06,.0,.12),bone='S',teeth=False,er=.014)
golem.m=dict(bone=V('bone',c0='#5a5038',c1='#c8bc90',c2='#5a6a44'),sinew=V('bark',c0='#2a1c16',c1='#6a4838'),soul=V('eye',c0='#40ff90',c1='#a0ffc0',glow=('#50ff98',2.4,0)),eye=V('eye',c0='#60ffa0',c1='#c0ffd8',glow=('#68ffa4',4,0)))
golem.d=dict(bone=D['rot'](.004,14))
@foe(2.0,run=3,swap={'Attack':'Slam'},pose={'Spine':[18,0,0],'Head':[-14,0,0]},tris=3100)
def deepspawn(f):
    f.human(H=1.9,leg=.38,sh=.32,hip=.11,arm=(.35,.37),foot=.15,neck=.03); J=f.J; f.ell(J('S2')+A(0,.03,-.01),(.26,.22,.19),'S2','water',.07); f.ell(J('S'),(.17,.20,.15),'S','water',.07); f.ell(J('H'),(.18,.14,.15),'H','water',.07); f.ell(J('HD')+A(0,.05,.08),(.11,.12,.13),'HD','water',.06)
    for q,c in LR: a,e,h=J(c+'a'),J(c+'f'),J(c+'h'); f.cap(a,e,.105,.085,c+'a','water',.05); f.cap(e,h,.085,.12,c+'f','water',.05); hand(f,'water',c,q,'open',1.9,cl=.08,mc='coral'); u,l,t=J(c+'u'),J(c+'l'),J(c+'t'); f.cap(u,l,.12,.09,c+'u','water',.05); f.cap(l,t,.09,.13,c+'l','water',.05); f.ell(t+A(0,.02,.05),(.12,.06,.15),c+'t','water',.04); [f.horn([a+A(q*.03*i,.08,-.03),a+A(q*(.05+.05*i),.20,-.05),a+A(q*(.0+.09*i),.32-.05*i,-.03)],.026,.004,c+'a','coral',5,4) for i in range(3)]; f.ell(a+A(q*.02,.05,0),(.13,.09,.13),c+'a','shell',.01); [f.rag(e+(h-e)*t_,e+(h-e)*t_+A(0,-.28,0),.05,.02,c+'f','weed',int(t_*10),2,3,torn=.5) for t_ in (.2,.6)]
    o=J('HD')+A(0,.05,.09); eyes(f,o+A(0,.02,.115),.026,'eye',.045); [f.horn([o+A((i-2)*.035,-.05,.10),o+A((i-2)*.055,-.17,.15),o+A((i-2)*.06,-.28,.11)],.022,.004,'HD','water',5,4) for i in range(5)]; [f.spike(o+A(S(a)*.06,.09,-.05+Cs(a)*.05),(S(a),1,-.5),.20,.05,'HD','coral',4,.3,.3) for a in (-1.2,-.4,.4,1.2)]
    f.ell(J('S2')+A(0,.0,.16),(.07,.08,.04),'S2','core',.02); [f.rag(J('S2')+A(S(a)*.22,.14,Cs(a)*.16),J('S2')+A(S(a)*.25,-.26,Cs(a)*.19),.06,.03,'S2','weed',i,2,4,n=(S(a),0,Cs(a)),torn=.5) for i,a in enumerate(np.linspace(1.4,4.9,7))]
deepspawn.m=dict(water=V('ice',c0='#0c4a6c',c1='#48a8c4',c2='#a8ecec',pt=.60,s=5,bump=.6,rough=.1,edge='#d0ffff',glow=('#1a80b0',.35,0)),shell=V('bone',c0='#6a5a54',c1='#d8c0a8'),coral=V('claw',c0='#8a3040',c1='#f09080'),weed=V('cloth',c0='#18382a',c1='#4c8a58'),core=V('eye',c0='#60f0ff',c1='#d0ffff',glow=('#70f0ff',2.2,0)),eye=V('eye',c0='#90ffff',c1='#e0ffff',glow=('#98ffff',4,0)))
deepspawn.d=dict(water=D['rot'](.012,6))
