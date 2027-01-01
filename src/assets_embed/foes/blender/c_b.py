from rigs import *; from mats import V,D
C={}
def foe(h,**k):
    def w(fn): C[fn.__name__]=(fn,dict(h=h,**k)); return fn
    return w
QS=dict(shots=[('Idle',.1,(.8,-1,.35)),('Attack',.5,(.9,-.8,.7)),('Run',.3,(-1,.5,.4))])
def hound_body(f,m='hide',hh=.62,L=.62,u=.075,w=.032,ribs_=True,s=1,chest=.15):
    quad(f,hh=hh,L=L,w=.13,neck=(.15,.14)); c,h,sp=f.J('Chest'),f.J('Hips'),f.J('Spine')
    f.ell(c+A(0,-.03,.02),(chest*.88,chest*1.28,.21),'Chest',m,.07); f.ell(sp+A(0,-.0,-.02),(.092,.115,.20),'Spine',m,.08); f.ell(h+A(0,-.01,.0),(.11,.125,.15),'Hips',m,.07); f.cap(c+A(0,.04,.06),f.J('Head')+A(0,-.0,.0),.105,.070,'Neck',m,.06); f.cap(c+A(0,.085,-.02),h+A(0,.08,0),.04,.035,'Spine',m,.05)
    if ribs_:
        for i in range(5):
            z=c[2]+.06-.062*i
            for q in (1,-1): f.tube([(q*.05,c[1]+.085,z),(q*(chest*.86-.006*i),c[1]-.01,z-.01),(q*.07,c[1]-.13+.012*i,z+.015)],.013,.010,'Chest' if i<3 else 'Spine',m,.012,5)
    quad_legs(f,m,u,w)
def tail(f,m,L=.42,r0=.04,r1=.01,up=-.3,amp=12,tip=None,n=4):
    h=f.J('Hips')+A(0,.05,-.13); ch=f.chain('tail','Hips',[h,h+A(0,L*.1+up*L*.3,-L*.5),h+A(0,up*L,-L)],n,amp=amp,freq=2.6,trail=.1); f.horn([f.pos[x] for x in ch],r0,r1,ch,m,5,6,0); return ch
def mane(f,m,n=26,L=.13,r=.022,seed=1,top=True,bones=(('Neck',.0),('Chest',.45),('Spine',.8)),back=.9):
    rn=np.random.default_rng(seed); hd,c,h=f.J('Head'),f.J('Chest'),f.J('Hips')
    for i in range(n):
        t=rn.uniform(0,1); p=spline([hd+A(0,.06,-.03),c+A(0,.135,.04),h+A(0,.115,.05)],40)[int(t*39)]; a=rn.normal(0,.75); b=[x for x,y in bones if t>=y][-1]; wd=.085+.02*S(t*3); q=p+A(S(a)*wd,(Cs(a)-1)*wd*1.0,0); f.spike(q-A(0,.02,0),(S(a)*.8,Cs(a)*.75+.15,-back),L*rn.uniform(.7,1.3)*(1-.35*t),r*rn.uniform(.8,1.3),b,m,4,.3,.55)
@foe(1.15,run=5,tris=2900,**QS)
def stalker(f):
    hound_body(f,hh=.64,L=.64,chest=.145); quad_head(f,'hide',1.12,.15,ear=.12); mane(f,'moss',30,.16,.026,3); tail(f,'hide',.46,.036,.008)
    for q,c in LR: f.rag(f.J('H'+c+'0')+A(q*.07,.05,-.02),f.J('H'+c+'0')+A(q*.10,-.18,-.05),.05,.02,'H'+c+'0','weed',q+3,2,3,n=(q,0,0),torn=.6)
    f.horn([f.J('Head')+A(.03,.07,.03),f.J('Head')+A(.10,.15,-.03),f.J('Head')+A(.09,.24,-.10)],.016,.002,'Head','twig',4,4); f.horn([f.J('Head')+A(-.03,.07,.03),f.J('Head')+A(-.11,.14,-.02),f.J('Head')+A(-.14,.21,-.10)],.016,.002,'Head','twig',4,4)
stalker.m=dict(hide=V('fur',c0='#2c2e28',c1='#7c7c68',c2='#4a5038',grad=('#1c1a12',.05,.45)),moss=V('fur',c0='#2a3018',c1='#6a7440',edge='#98a050'),weed=V('cloth',c0='#22301a',c1='#5e7034'),twig=V('wood'),eye=V('eye',glow=('#ffd040',3.2,0)))
stalker.d=dict(hide=D['fur'](.006))
@foe(1.1,run=5,tris=2700,**QS)
def cinderhound(f):
    hound_body(f,hh=.60,L=.60,chest=.14,u=.07); quad_head(f,'hide',1.15,.14,ear=.10,brow=1.3); tail(f,'hide',.5,.03,.006,-.1,18)
    for i in range(7): t=i/6; p=f.J('Neck')*(1-t)+f.J('Hips')*t; f.spike(p+A(0,.10,0),(0,1,-.8),.13-.05*t,.022,'Neck' if i<1 else 'Chest' if i<3 else 'Spine' if i<5 else 'Hips','coal',4,.3)
cinderhound.m=dict(hide=V('crust',c0='#2a1610',c1='#6e3a28',glow=('#ff5510',2.6,8,.05,.5)),coal=V('crust',c0='#1a1210',c1='#3a2a24',glow=('#ff7a20',2,9,.07,.5)),eye=V('eye',glow=('#ffa020',3.5,0)))
cinderhound.d=dict(hide=D['rot'](.004,14))
@foe(1.35,run=5,tris=3100,**QS)
def pyrehound(f):
    hound_body(f,hh=.66,L=.66,chest=.18,u=.088,w=.040); quad_head(f,'hide',1.35,.13,ear=0,brow=1.8,wide=1.15); tail(f,'hide',.5,.045,.01,-.05,14)
    for q in (1,-1): o=f.J('Head'); f.horn([o+A(q*.06,.07,.04),o+A(q*.15,.13,.0),o+A(q*.17,.15,.13),o+A(q*.12,.11,.22)],.034,.003,'Head','horn',6,7,.18)
    for i,(x,z,r) in enumerate(((.0,.20,.11),(.10,.10,.10),(-.10,.10,.10),(0,.0,.11),(.08,-.14,.09),(-.08,-.14,.09),(0,-.25,.09))): b='Chest' if z>.05 else 'Spine' if z>-.1 else 'Hips'; f.ell((x,f.J('Spine')[1]+.115-abs(x)*.35,z),(r,.045,r*1.05),b,'plate',.006,rot=(-8,0,-x*260))
    for i in range(6): t=i/5; p=f.J('Chest')*(1-t)+f.J('Hips')*t; f.spike(p+A(0,.13,.02),(0,1,-.7),.17-.06*t,.030,'Chest' if i<2 else 'Spine' if i<4 else 'Hips','flame',4,.3)
pyrehound.m=dict(hide=V('crust',c0='#1c1210',c1='#4a2c22',glow=('#ff5a10',2.6,6,.07,.5)),plate=V('stone',c0='#1e1a1a',c1='#4c4442',edge='#8a7a70'),flame=V('lava'),horn=V('claw',c0='#14100e',c1='#5a4a40'),eye=V('eye',glow=('#ffc040',4,0)))
pyrehound.d=dict(hide=D['rot'](.005,12),plate=D['rock'](.008,9))
@foe(.95,run=4,tris=3000,**QS)
def spinehog(f):
    quad(f,hh=.42,L=.46,w=.14,neck=(.03,.16),heavy=1); c,h,sp=f.J('Chest'),f.J('Hips'),f.J('Spine'); f.ell(sp+A(0,.05,.04),(.20,.21,.30),'Spine','hide',.08); f.ell(c+A(0,.05,.03),(.19,.20,.19),'Chest','hide',.08); f.ell(h+A(0,.02,0),(.16,.17,.17),'Hips','hide',.08); f.cap(c+A(0,.0,.08),f.J('Head'),.14,.10,'Neck','hide',.06); quad_legs(f,'hide',.070,.032,s=.9)
    quad_head(f,'hide',1.3,.12,ear=.07,teeth=False,brow=1.5,wide=1.1)
    for q in (1,-1): o=f.J('Head'); f.horn([o+A(q*.05,-.05,.24),o+A(q*.11,-.03,.30),o+A(q*.11,.07,.33)],.020,.002,'Head','claw',5,5); f.horn([o+A(q*.055,-.05,.17),o+A(q*.12,-.04,.20),o+A(q*.14,.03,.22)],.015,.002,'Head','claw',5,4)
    rn=np.random.default_rng(5)
    for i in range(62):
        a=rn.uniform(-1.25,1.25); z=rn.uniform(-.34,.26); rr=.215*math.sqrt(max(.05,1-((z-.02)/.42)**2)); p=A(S(a)*rr,sp[1]+.05+Cs(a)*rr,z); b='Chest' if z>.08 else 'Spine' if z>-.14 else 'Hips'; L=.30*rn.uniform(.7,1.15)*(1-.25*abs(a)); f.spike(p-A(S(a),Cs(a),0)*.02,(S(a)*.9,Cs(a)*.9+.1,-.75-z*.8),L,.0115,b,'quill',3,.15)
spinehog.m=dict(hide=V('fur',c0='#33231a',c1='#7e5a42',c2='#4a3020',grad=('#1a120c',.02,.3)),quill=V('bone',c0='#2a1a12',c1='#e0cca0',c2=None,s=9,st=(1,1,1)),eye=V('eye',glow=('#ff6030',3,0)))
spinehog.d=dict(hide=D['fur'](.007))
@foe(1.25,run=3.6,tris=3100,shots=QS['shots'])
def basilisk(f):
    quad(f,hh=.40,L=.62,w=.15,neck=(.06,.20),sprawl=.25,heavy=1); c,h,sp=f.J('Chest'),f.J('Hips'),f.J('Spine')
    f.ell(c+A(0,.01,0),(.17,.15,.22),'Chest','scale',.08); f.ell(sp+A(0,.0,0),(.165,.14,.24),'Spine','scale',.08); f.ell(h+A(0,.0,0),(.14,.13,.18),'Hips','scale',.08); f.cap(c+A(0,.02,.12),f.J('Head'),.115,.085,'Neck','scale',.06); f.ell(sp+A(0,-.07,.05),(.12,.09,.36),'Spine','belly',.04); quad_legs(f,'scale',.068,.036,s=1.25)
    quad_head(f,'scale',1.55,.13,ear=0,brow=1.9,wide=1.2,er=.013,jawm='belly'); o=f.J('Head')
    for i in range(7): a=(i-3)*.48; f.horn([o+A(S(a)*.08,.05+Cs(a)*.06,-.02),o+A(S(a)*.18,.06+Cs(a)*.15,-.09),o+A(S(a)*.25,.06+Cs(a)*.21,-.20)],.020,.002,'Head','horn',4,4)
    f.rag(o+A(0,.02,-.02),o+A(0,.24,-.14),.10,.20,'Head','frill',2,6,3,n=(0,0,1),belly=.02,torn=.2)
    t=h+A(0,.02,-.12); ch=f.chain('tail','Hips',[t,t+A(0,-.06,-.28),t+A(0,-.24,-.56),t+A(0,-.30,-.90)],6,amp=9,freq=1.8,ax='y'); f.horn([f.pos[x] for x in ch],.095,.012,ch,'scale',7,10,.04)
    for i in range(11): u=i/10; p=(c+A(0,.13,.10))*(1-u)+(h+A(0,.11,-.06))*u; f.spike(p,(0,1,-.6),.15*(1-.4*abs(u-.35)),.030,'Chest' if u<.35 else 'Spine' if u<.7 else 'Hips','horn',4,.25,.4)
    for i in range(1,6): f.spike(f.pos[ch[i]]+A(0,.085*(1-i/6.5),0),(0,1,-.8),.10*(1-i/8),.022,ch[i],'horn',4,.25,.4)
basilisk.m=dict(scale=V('scale',c0='#3a4438',c1='#8c9478',c2='#4a5a5c',pt=.55),belly=V('scale',c0='#6a6048',c1='#b8a880',vor=(14,.5)),frill=V('cloth',c0='#4a2420',c1='#b0603c',edge='#e0a060'),horn=V('claw',c0='#2a2620',c1='#a8a080'),eye=V('eye',c0='#c0ff40',c1='#e0ff80',glow=('#d0ff50',3.5,0)))
@foe(2.35,run=5,tris=3200,**QS)
def briarstag(f):
    quad(f,hh=.95,L=.72,w=.15,neck=(.34,.20)); c,h,sp=f.J('Chest'),f.J('Hips'),f.J('Spine')
    f.ell(c+A(0,-.03,.03),(.16,.22,.24),'Chest','hide',.08); f.ell(sp+A(0,.02,0),(.125,.155,.26),'Spine','hide',.08); f.ell(h+A(0,.0,0),(.145,.16,.19),'Hips','hide',.08); f.cap(c+A(0,.06,.10),f.J('Head')+A(0,-.02,-.02),.125,.075,'Neck','hide',.07); quad_legs(f,'hide',.088,.033,feet=False)
    for q,cc in LR:
        for b in ('F'+cc+'2','H'+cc+'3'): p=f.J(b); f.cap(p,(p[0],.05,p[2]+.02),.032,.040,b,'hide',.02); f.cap((p[0],.055,p[2]+.02),(p[0],.022,p[2]+.04),.042,.048,b,'hoof',.006)
    o=f.J('Head'); f.ell(o+A(0,.02,.02),(.070,.072,.10),'Head','bone',.03); f.cap(o+A(0,.0,.07),o+A(0,-.045,.25),.052,.032,'Head','bone',.03); f.cap(o+A(0,-.06,.04),o+A(0,-.095,.22),.030,.020,'Jaw','bone',.008)
    for q in (1,-1):
        f.ell(o+A(q*.05,.022,.075),(.022,.024,.030),'Head','dark',.006,'-'); f.ball(o+A(q*.046,.022,.070),(.017,)*3,'Head','eye'); f.ell(o+A(q*.016,-.03,.26),(.010,.014,.02),'Head','dark',.004,'-')
        B0=[o+A(q*.04,.08,.0),o+A(q*.16,.24,-.08),o+A(q*.30,.42,-.06),o+A(q*.30,.64,.06)]; f.horn(B0,.028,.004,'Head','bark',6,8,.15); P=spline(B0,9)
        for i,d in ((2,A(q*-.05,.14,.14)),(3,A(q*.16,.02,.10)),(4,A(q*-.08,.20,.04)),(5,A(q*.17,.08,.02)),(6,A(q*-.10,.15,.03)),(7,A(q*.13,.10,-.02))): f.horn([P[i],P[i]+d*.5+A(0,.02,0),P[i]+d],.015,.002,'Head','bark',4,3)
    mane(f,'moss',34,.20,.030,7,bones=(('Neck',0),('Chest',.5),('Spine',.8))); rn=np.random.default_rng(3)
    for i in range(3): z=.18-.2*i; f.tube([(.15,c[1]-.14,z),(.19,c[1]+.02,z+.05),(.06,c[1]+.17,z),(-.14,c[1]+.10,z-.06),(-.18,c[1]-.06,z-.03)],.017,.013,'Chest' if i<2 else 'Spine','bark',.006,8); [f.spike((x*.17,c[1]+y,z),(x,y*3+.3,.1),.07,.012,'Chest' if i<2 else 'Spine','bark',3) for x,y in ((1,.03),(.5,.15),(-.8,.10))]
    f.horn([h+A(0,.08,-.17),h+A(0,.06,-.26),h+A(0,-.04,-.30)],.04,.01,'Hips','moss',5,3)
briarstag.m=dict(hide=V('fur',c0='#33301e',c1='#857a52',c2='#4c5a30',grad=('#1e1a10',.1,.6)),hoof=V('claw',c0='#14100c',c1='#4a3e30'),moss=V('fur',c0='#28341a',c1='#708040',edge='#a8b858'),eye=V('eye',c0='#90ff50',c1='#c0ff90',glow=('#a0ff50',4,0)),bone=V('bone',c2='#5a6a3a'))
briarstag.d=dict(hide=D['fur'](.007))
@foe(1.5,run=5,tris=3300,**QS)
def rimefang(f):
    hound_body(f,hh=.66,L=.66,chest=.175,u=.088,w=.040); quad_head(f,'hide',1.35,.15,ear=.10,brow=1.4); mane(f,'hide2',64,.21,.042,9,back=.7); ch=tail(f,'hide2',.55,.085,.014,-.1); [f.spike(f.pos[ch[i]]+A(S(a)*.05,Cs(a)*.05,0),(S(a),Cs(a),-1.2),.17,.04,ch[i],'hide2',4,.3,.6) for i in (1,2,3) for a in (0,2.1,4.2)]
    c,h=f.J('Chest'),f.J('Hips'); pts=[(c+A(q*(.05+.04*i),.15-.02*i,.05-.11*i),(q*(.35+.2*i),1,-.7)) for q in (1,-1) for i in range(3)]; crystals(f,pts,'ice','Chest',.27,.036,2); crystals(f,[(h+A(q*.05,.12,.02),(q*.4,1,-.6)) for q in (1,-1)],'ice','Hips',.2,.03,4)
    for q,cc in LR: crystals(f,[(f.J('F'+cc+'1')+A(q*.03,.05,-.03),(q*.5,.5,-1))],'ice','F'+cc+'1',.13,.022,q+3)
    for q in (1,-1): o=f.J('Head'); f.horn([o+A(q*.035,-.045,.24),o+A(q*.045,-.12,.27),o+A(q*.04,-.19,.24)],.018,.002,'Head','ice',5,4)
rimefang.m=dict(hide=V('fur',c0='#20282f',c1='#8c9ca8',c2='#4a1a1a',pt=.64,grad=('#14191e',.05,.45),edge='#dce8ee'),hide2=V('fur',c0='#56646f',c1='#e6f0f6',edge='#ffffff'),ice=V('ice',glow=('#3aa0e0',.35,0)),eye=V('eye',c0='#70e0ff',c1='#c0f4ff',glow=('#80e8ff',4,0)))
rimefang.d=dict(hide=D['fur'](.008))
CS=dict(shots=[('Idle',.1,(.7,-1,.7)),('Attack',.3,(.9,-.8,.9)),('Walk',.3,(-.8,.8,.8))])
def leg_shell(f,m,i,c,r=.028,hair=None):
    a,b,t=f.J(f'{c}{i}a'),f.J(f'{c}{i}b'),f.J(f'{c}{i}c'); f.horn([a,(a+b)/2+A(0,.03,0),b],r*1.15,r,f'{c}{i}a',m,5,3,.05); f.ball(b,(r*1.25,)*3,f'{c}{i}b',m); f.horn([b,(b*.55+t*.45)+A(0,.03,0),t],r,.004,f'{c}{i}b',m,5,4,.08)
    if hair: f.spike(b,A(0,1,0)+(b-a),.09,.012,f'{c}{i}b',hair,3)
@foe(.95,run=3.4,tris=2700,**CS)
def scuttler(f):
    crawler(f,hh=.26,legs=3,reach=.50,zs=(.10,-.22),seg=2,L=.5,claws=True,knee=.20); r=f.J('Root')
    f.ell(r+A(0,.03,.02),(.24,.13,.27),'Root','shell',.03); f.ell(r+A(0,-.05,.02),(.20,.08,.25),'Root','under',.02); f.ell(r+A(0,.03,-.22),(.19,.11,.15),'Seg1','shell',.02)
    crystals(f,[(r+A(x,.13-abs(x)*.25,z),(x*3,1,z*1.2-.3)) for x,z in ((0,.05),(.11,-.02),(-.12,.0),(.04,-.14),(-.06,-.18),(.15,.1),(-.13,.12))],'salt','Root',.15,.032,3)
    for q,c in LR:
        for i in range(3): leg_shell(f,'shell',i,c,.030,'salt')
        a,b,t=f.J('C'+c+'0'),f.J('C'+c+'1'),f.J('C'+c+'2'); s=1.25 if q<0 else .95; f.cap(a,b,.045,.05,'C'+c+'0','shell',.01); f.ell((b+t)/2+A(0,.01,.0),(.075*s,.09*s,.14*s),'C'+c+'1','shell',.02); f.horn([t+A(q*.03,.02,0),t+A(q*.05,.03,.11*s),t+A(-q*.02,.02,.20*s)],.045*s,.004,'C'+c+'1','shell',5,5); f.horn([t+A(-q*.04,.0,0),t+A(-q*.07,.0,.09*s),t+A(-q*.025,.01,.17*s)],.032*s,.004,'C'+c+'2','shell',5,5); [f.spike((b+t)/2+A(q*.03,.07*s,-.04+.05*k),(q*.5,1,0),.06,.014,'C'+c+'1','salt',3) for k in range(3)]
        f.horn([r+A(q*.07,.07,.24),r+A(q*.09,.15,.28),r+A(q*.09,.19,.32)],.015,.013,'Head','shell',5,2); f.ball(r+A(q*.09,.20,.33),(.028,)*3,'Head','eye'); f.horn([f.J('Md'+c),f.J('Md'+c)+A(q*.05,-.02,.06),f.J('Md'+c)+A(-q*.01,-.03,.11)],.018,.002,'Md'+c,'claw',4,3)
scuttler.m=dict(shell=V('chitin',c0='#5a4638',c1='#b89a7c',c2='#8a5a48',edge='#e8d8c0',bump=.8),under=V('chitin',c0='#3a2c24',c1='#7a6250'),salt=V('ice',c0='#a89c90',c1='#f4ece0',c2='#ffffff',edge='#ffffff'),eye=V('eye',c0='#60c0ff',c1='#b0e0ff',glow=('#70c8ff',3,0)))
scuttler.d=dict(shell=D['rot'](.006,10))
@foe(.85,run=3.4,tris=3200,**CS)
def slagcrawler(f):
    crawler(f,hh=.22,legs=5,reach=.40,zs=(.32,-.42),seg=5,L=1.0,knee=.16,x0=.10); 
    for i in range(5): p=f.J(f'Seg{i}'); w=.19-.012*i*i*.6; f.ell(p+A(0,.03,0),(w,.13-.008*i,.15),f'Seg{i}','plate',.004,cut=((0,-1,0),.03)); f.ell(p+A(0,-.015,0),(w*.82,.085,.13),f'Seg{i}','lava',.01); [f.spike(p+A(x*w*.6,.10,-.05),(x*.8,1,-1),.12,.026,f'Seg{i}','plate',4) for x in (-1,0,1)]
    o=f.J('Head'); f.ell(o+A(0,.0,.05),(.14,.10,.14),'Head','plate',.01); f.ell(o+A(0,-.03,.14),(.07,.04,.06),'Head','lava',.01)
    for q,c in LR:
        for i in range(5): leg_shell(f,'plate',i,c,.022)
        m=f.J('Md'+c); f.horn([m,m+A(q*.11,.0,.10),m+A(q*.07,-.01,.22),m+A(-q*.02,-.02,.28)],.034,.004,'Md'+c,'plate',6,6,.12); f.ball(o+A(q*.07,.05,.14),(.022,)*3,'Head','eye'); f.horn([o+A(q*.05,.08,.10),o+A(q*.15,.20,.20),o+A(q*.28,.16,.30)],.010,.002,'Head','plate',4,4)
slagcrawler.m=dict(plate=V('crust',c0='#241a18',c1='#5c4a42',glow=('#ff5a10',2.2,8,.05,.4)),eye=V('eye',glow=('#ffd060',4,0)))
slagcrawler.d=dict(plate=D['rock'](.006,10))
FS=dict(shots=[('Idle',.1,(.5,-1,.3)),('Attack',.5,(.5,-1,.7)),('Idle',.6,(-.6,1,.4))])
@foe(1.5,float=.25,tris=2300,**FS)
def glassling(f):
    floater(f,.75,[('HandL','Body',(.36,.62,.14)),('HandR','Body',(-.36,.62,.14)),('ShL','Body',(.25,.98,-.02)),('ShR','Body',(-.25,.98,-.02)),('Low0','Body',(0,.42,0)),('Low1','Body',(.10,.25,-.03)),('Low2','Body',(-.07,.14,.02)),('Crown','Body',(0,1.18,-.03))])
    f.soft=.01; c=f.J('Body'); f.spike(c+A(0,.28,0),(0,-1,0),.48,.19,'Body','glass',6,.28,.75); f.spike(c+A(0,.24,0),(0,1,0),.10,.15,'Body','glass',6,.4,.7); f.ball(c+A(0,.10,.10),(.055,.075,.06),'Body','eye')
    o=c+A(0,.40,.03); f.ell(o,(.105,.15,.10),'Body','mask',.01,cut=[((0,0,-1),.02)]); f.cap(o+A(0,-.02,.06),o+A(0,-.14,.045),.045,.02,'Body','mask',.03); 
    for q in (1,-1): f.cap(o+A(q*.018,.035,.10),o+A(q*.070,.055,.075),.014,.012,'Body','mask',.01); f.ell(o+A(q*.042,.018,.098),(.022,.012,.03),'Body','dark',.004,'-'); f.ball(o+A(q*.042,.018,.082),(.020,.012,.012),'Body','eye')
    for q,c_ in LR:
        h=f.J('Hand'+c_); f.spike(h+A(0,.06,-.06),(0,-.1,1),.16,.055,'Hand'+c_,'glass',5,.4); [f.spike(h+A((i-1)*.035*1,.02,.04),(q*.1*(i-1)+.1*q,-.35,1),.20-.03*abs(i-1),.019,'Hand'+c_,'glass',4,.2) for i in range(3)]; f.spike(h+A(-q*.03,.0,.02),(-q*.8,-.3,1),.12,.017,'Hand'+c_,'glass',4)
        h=f.J('Sh'+c_); f.spike(h+A(-q*.05,-.08,0),(q*.55,1,-.1),.34,.07,'Sh'+c_,'glass',5,.35); f.spike(h+A(q*.05,-.06,0),(q*1,.7,0),.18,.04,'Sh'+c_,'glass',4)
    for i,(b,l,r) in enumerate((('Low0',.20,.085),('Low1',.14,.05),('Low2',.13,.04))): f.spike(f.J(b)+A(0,l*.5,0),(.1*(i-1),-1,0),l,r,b,'glass',5,.35)
    for i in range(7): a=(i-3)*.40; f.spike(f.J('Crown')+A(S(a)*.09,Cs(a)*.05-.03,0),(S(a),Cs(a),-.25),.26-.035*abs(i-3),.026,'Crown','glass',4,.35)
glassling.m=dict(glass=V('ice',c0='#2a7098',c1='#9ad4ee',glow=('#2a90d0',.35,0)),mask=V('ice',c0='#9cc8d8',c1='#ecfaff',c2=None,bump=.2),eye=V('eye',c0='#80e0ff',c1='#d0f8ff',glow=('#90e8ff',3,0)))
@foe(1.6,float=.45,tris=3000,**FS)
def lichenseer(f):
    floater(f,.85); c=f.J('Body'); f.ell(c,(.24,.22,.23),'Body','flesh',.05); f.ell(c+A(0,.02,.13),(.135,.125,.12),'Body','eyeball',.006); f.ell(c+A(0,.02,.235),(.060,.066,.03),'Body','iris',.003); f.ell(c+A(0,.02,.262),(.018,.050,.012),'Body','dark',.001)
    f.tube([c+A(.15,.02,.13),c+A(.08,.125,.20),c+A(-.08,.125,.20),c+A(-.15,.02,.13)],.036,.036,'Body','flesh',.02,9); f.tube([c+A(.15,.02,.13),c+A(.08,-.085,.19),c+A(-.08,-.085,.19),c+A(-.15,.02,.13)],.030,.030,'Body','flesh',.02,9)
    f.ell(c+A(0,.20,-.03),(.36,.15,.33),'Body','cap',.02,cut=((0,-1,0),.0)); f.ell(c+A(0,.18,-.03),(.30,.04,.27),'Body','gill',.01)
    rn=np.random.default_rng(4)
    for i in range(8): a=i*2.4; r=.10+.20*(i%3)/2; f.ell(c+A(S(a)*r,.33-.10*(r/.3)**2,-.03+Cs(a)*r*.9),(.035+.015*(i%2),)*3,'Body','wart',.01)
    for i in range(4): a=.5+i*1.5; p=c+A(S(a)*.16,.30,-.03+Cs(a)*.15); f.cap(p,p+A(S(a)*.03,.10,0),.016,.012,'Body','gill',.006); f.ell(p+A(S(a)*.035,.115,0),(.05,.03,.05),'Body','wart',.004)
    for i in range(7):
        a=i/7*6.283+.3; p=c+A(S(a)*.13,-.14,Cs(a)*.12); ch=f.chain(f't{i}_','Body',[p,p+A(S(a)*.10,-.22,Cs(a)*.10),p+A(S(a)*.06,-.44,Cs(a)*.05-.03),p+A(S(a)*.14,-.60,Cs(a)*.12-.06)],4,amp=11,freq=1.5+.1*i,trail=.3,atk=16); f.horn([f.pos[x] for x in ch],.034,.005,ch,'root',5,7,.1)
lichenseer.m=dict(flesh=V('rot',c0='#4a4a34',c1='#9a9468',c2='#6a3a3c'),eyeball=V('bone',c0='#a89a78',c1='#efe6c8',c2='#b0584a',pt=.56,bump=.2,rough=.2,edge=None),iris=V('eye',c0='#60c020',c1='#c0ff60',glow=('#a0ff40',2.2,0)),cap=V('rot',c0='#4c3a24',c1='#a08450',c2='#62783a',bump=1,spot=('#d8d0a0',16)),gill=V('cloth',c0='#5a4a34',c1='#b8a478'),wart=V('eye',c0='#70a030',c1='#c8e870',glow=('#90d040',1.1,0),cav=1),root=V('bark',c0='#2e2a1a',c1='#7c7448'))
lichenseer.d=dict(flesh=D['rot'](.008,9),cap=D['rot'](.010,7))
