"""the four heroes: body in plain clothes + what always belongs to the class; class headgear; class shoulders"""
from h_kit import *
SK=dict(eyew=V('eye',c0='#b8b0a4',c1='#d8d0c4',glow=None,bump=0),lash=V('dark',c0='#0c0807',c1='#1a1210'))
# ---------------------------------------------------------------- Warden
@fig(tris=6000,tex=1024,vox=.0060)
def warden_body(f):
    man(f); J=f.J; f.layer('body',.03); torso(f,'gam',ch=.172,wa=.132,hp=.135,pec=.45)
    for q,c in LR:
        arm(f,'gam',c,q,.058,.040,mf='gam'); hand(f,'skin',c,q,'fist' if c=='R' else 'fist',1.18); f.cap(J(c+'f')*.45+J(c+'h')*.55,J(c+'h')*.96+J(c+'f')*.04,.044,.042,c+'f','boot',.004); [f.tube(ring(J(c+'f')+(J(c+'h')-J(c+'f'))*t,.046,9,ax='x') if 0 else [J(c+'f')+(J(c+'h')-J(c+'f'))*t+A(0,S(a)*.046,Cs(a)*.046) for a in np.linspace(0,6.283,9)],.005,.005,c+'f','strap',.002,9) for t in (.62,.80)]
    legs(f,'hose','hose',.092,.05)
    # quilted coat: skirt of four flaps, tabard, cloak with a fur collar
    robe(f,'gam',J('H')[1]-.30,(.172,.145),(.235,.215),y0=J('H')[1]+.06,mode='legs',hem=.03,folds=7,fd=.05,seed=3,name='coat')
    belt(f,'boot',r=.168,dz=.84,w=.020,buckle='gold')
    for q in (1,-1): f.box(J('H')+A(q*.160,.005,.065),(.032,.040,.026),'H','boot',.008,rot=(0,q*55,0),rd=.012); f.box(J('H')+A(q*.166,.018,.070),(.034,.020,.028),'H','strap',.004,rot=(0,q*55,0),rd=.01)
    a=J('S2')+A(0,.085,.165); ch=f.chain('tab','S2',[a,J('H')+A(0,.06,.172),J('H')+A(0,-.22,.205),J('H')+A(0,-.50,.235)],3,amp=3,freq=1.1,trail=-.12,ax='x'); ch=['S2',*ch[1:]]
    f.rag(a,J('H')+A(0,-.50,.225),.088,.118,ch,'red',5,4,9,n=(0,0,1),belly=.035,torn=.10); f.rag(a+A(0,-.005,.006),J('H')+A(0,-.47,.232),.014,.016,ch,'gold',6,1,8,n=(0,0,1),belly=.035,torn=0)
    for q in (1,-1): f.rag(J('H')+A(q*.10,.04,.13),J('H')+A(q*.15,-.34,.17),.045,.06,('L' if q>0 else 'R')+'u','red2',7+q,2,4,n=(q*.5,0,1),torn=.3)
    for i in range(19): a=-2.5+5.0*i/18; b=J('S2')+A(S(a+3.1416)*.175,.165-.02*Cs(a),Cs(a+3.1416)*.125-.015); f.spike(b,(S(a+3.1416)*.9,-.55,Cs(a+3.1416)*.8),.125,.050,'S2','fur',4,.3,.5)
    cape(f,'redc',1.22,.155,.36,5,at=(0,.13,-.135),amp=4,trail=.45,torn=.22,nm='cape'); f.tube([J('S2')+A(.13,.14,.09),J('S2')+A(.05,.105,.165),J('S2')+A(-.05,.105,.165),J('S2')+A(-.13,.14,.09)],.008,.008,'S2','gold',.002,9); [f.ell(J('S2')+A(q*.125,.145,.095),(.028,.028,.014),'S2','gold',.002) for q in (1,-1)]
warden_body.m=dict(SK,skin=V('skin',c0='#8a5a44',c1='#c8967a',c2='#9a5a48',bump=.25),iris=V('eye',c0='#3a5a78',c1='#5a86a8',glow=None),lip=V('skin',c0='#8a4a40',c1='#a8645a',bump=.2),hair=V('fur',c0='#2a1a10',c1='#6a4428',edge='#8a6040'),gam=V('cloth',c0='#343640',c1='#6c717e',c2='#444652',s=22,edge='#8a8c96',vor=(16,.45)),hose=V('leather',c0='#1e1a18',c1='#4a3e36'),boot=V('leather',c0='#2a180e',c1='#6e4628'),strap=V('leather',c0='#1a100a',c1='#4a3020',edge='#a88858'),red=V('cloth',c0='#4a0c0c',c1='#a42420',edge='#d8584a'),red2=V('cloth',c0='#300a0a',c1='#701a18',edge='#a04038'),redc=V('cloth',c0='#2c0a0c',c1='#7c1c1c',edge='#b04038',grad=('#140808',.1,.9)),gold=V('gold'),fur=V('fur',c0='#2a221c',c1='#8a7864',edge='#d8c8ac'))
@fig(tris=2300,tex=512,vox=.0050)
def warden_hat(f):
    man(f); f.layer('body',.006); o=hc(f,.105,.012); f.ell(o+A(0,.030,-.008),(.108,.128,.126),'HD','steel',.004); f.cap(o+A(0,-.02,.0),o+A(0,-.115,.012),.104,.098,'HD','steel',.02,flat=(1,1,1.1)); f.cap(o+A(0,.16,.030),o+A(0,-.10,.118),.016,.020,'HD','steel',.02)
    f.ell(o+A(0,-.155,.01),(.095,.04,.10),'HD','dark',.004,'-')
    for q in (1,-1): f.box(o+A(q*.046,.010,.122),(.036,.0075,.04),'HD','dark',.002,'-',rot=(0,q*22,q*-4)); [f.ell(o+A(q*(.030+.020*(i%2)),-.045-.018*i,.118),(.005,.005,.03),'HD','dark',.001,'-') for i in range(3)]
    f.tube(ring(o+A(0,.030,-.008),.111,19,.130),.010,.010,'HD','gold',.002,19); f.tube([o+A(0,.175,-.02),o+A(0,.14,.085),o+A(0,.03,.132),o+A(0,-.10,.138)],.011,.011,'HD','gold',.002,9); f.tube(ring(o+A(0,-.118,.012),.101,17,.112),.011,.011,'HD','gold',.002,17)
    for i in range(7): t=i/6; f.horn([o+A(0,.145-.03*abs(t-.3),.055-.15*t),o+A(0,.235-.02*t,.050-.20*t),o+A(0,.290-.07*t,.010-.26*t)],.020,.003,'HD','horn',5,4,.1,.5)
warden_hat.m=dict(steel=V('steel',c0='#3a3e46',c1='#8a9098',c2='#5a4a40',edge='#f0f0ea'),gold=V('gold'),horn=V('claw',c0='#3a2a1a',c1='#b89a64'))
@fig(tris=2200,tex=512,vox=.0050)
def warden_shd(f):
    man(f); f.layer('body',.006)
    for q,c in LR: pauldron(f,'steel',c,q,.118,3,'gold',2 if q>0 else 0,'horn'); f.ell(f.J(c+'a')+A(q*.02,.07,.06),(.035,.035,.02),c+'a','gold',.003)
warden_shd.m=warden_hat.m
# ---------------------------------------------------------------- Emberwitch
def rob(f,m,y1,r1,top=.10,r0=(.168,.142),seed=1,hem=.10,folds=9,fd=.085): robe(f,m,y1,r0,r1,y0=f.J('H')[1]+.055*f.H/1.9,mode='legs',hem=hem,folds=folds,fd=fd,seed=seed,z=(0,-.01),name='robe')
def bust(f,m,r=.052): 
    H=f.H/1.9; [f.ell(f.J('S2')+A(q*.052,-.012,.082)*H,A(r,r,r*.85)*H,'S2',m,.035) for q in (1,-1)]
@fig(tris=6000,tex=1024,vox=.0060)
def emberwitch_body(f):
    woman(f); J=f.J; f.layer('body',.03); torso(f,'robe',ch=.142,wa=.098,hp=.132,pec=0,dz=.74); bust(f,'robe')
    f.ell(J('S1')+A(0,-.035,.0),(.116,.105,.090),'S1','cors',.006); [f.cap(J('S1')+A(x,.04,.083-abs(x)*.25),J('S')+A(x*.8,-.02,.080-abs(x)*.25),.006,.006,'S1','strap',.002) for x in (-.06,-.02,.02,.06)]
    for q,c in LR:
        sleeve(f,'robe',c,q,.056,.080,.10,.52,.06); arm(f,'skin',c,q,.040,.029,bi=0,delt=1.1); hand(f,'glove',c,q,'fist' if c=='R' else 'open',1.05,mc=None); e,h=J(c+'f'),J(c+'h'); f.cap(e+(h-e)*.50,e+(h-e)*.98,.040,.034,c+'f','glove',.004)
    legs(f,'hose','hose',.082,.042); rob(f,'robe',.10,(.265,.255),seed=4,hem=.16)
    belt(f,'strap',r=.160,dz=.84,y=.065,w=.018,buckle='gold'); skull(f,'bone',s=.48,o=J('H')+A(.125,.0,.110),bone='H',teeth=False,eye='ember',er=.022)
    for i,(x,z) in enumerate(((-.140,.085),(-.165,.03),(-.110,.125))): f.cap(J('H')+A(x,.01,z),J('H')+A(x,-.055,z),.018,.021,'H','glass' if i%2 else 'ember',.002); f.cap(J('H')+A(x,.01,z),J('H')+A(x,.028,z),.011,.011,'H','strap',.002)
    a=J('H')+A(0,.05,.150); ch=f.chain('tab','H',[a,J('H')+A(0,-.24,.200),J('H')+A(0,-.55,.262)],3,amp=3,freq=1.1,trail=-.15,ax='x'); f.rag(a,J('H')+A(0,-.55,.262),.062,.105,ch,'panel',5,4,8,n=(0,0,1),belly=.01,torn=.16)
    for i in range(6): a=-2.2+4.4*i/5; d=A(S(a+3.1416),0,Cs(a+3.1416)); o=J('H')+A(d[0]*.168,.055,d[2]*.142); f.rag(o,o+A(d[0]*.15,-.50-.06*(i%2),d[2]*.17),.045,.060,'H' if abs(d[0])<.4 else ('Lu' if d[0]>0 else 'Ru'),'over',i+3,3,5,n=(d[0],0,d[2]),torn=.35,belly=.02)
    # high collar and a short shoulder cape of ash feathers
    f.skirt(J('N')[1]+.05,J('S2')[1]+.045,(.066,.070),(.165,.125),'S2','over',.01,z=J('S2')[2]-.01,folds=8,fd=.04,hem=.03)
    for i in range(7): a=(i-3)*.42+3.1416; d=A(S(a),0,Cs(a)); f.blade(J('N')+A(d[0]*.075,-.03,d[2]*.07),(d[0]*.45,1,d[2]*.55),(Cs(a),0,-S(a)),[(0,-.030),(.10,-.040),(.19-.02*abs(i-3),0),(.10,.040),(0,.030)],.005,'S2','over')
    gem(f,J('S2')+A(0,.065,.125),.024,'S2','ember'); f.tube([J('N')+A(.06,-.01,.05),J('S2')+A(0,.065,.125),J('N')+A(-.06,-.01,.05)],.005,.005,'S2','gold',.002,7)
    cape(f,'capem',.98,.10,.27,4,at=(0,.10,-.115),amp=5,trail=.5,torn=.42,nm='cape')
EMB=('#ff7a20',2.4,0)
emberwitch_body.m=dict(SK,skin=V('skin',c0='#6a3c28',c1='#a86c4c',c2='#7a4430',bump=.2),iris=V('eye',c0='#ff8a20',c1='#ffc060',glow=('#ff9a30',1.6,0)),lip=V('skin',c0='#6a2420',c1='#963a30',bump=.2),hair=V('fur',c0='#1c1618',c1='#5c4c50',edge='#8a7478',st=(1,.15,1)),robe=V('cloth',c0='#3c0e0c',c1='#8a2418',edge='#c04a30',grad=('#ff5a18',.02,.34,.55)),cors=V('leather',c0='#24140e',c1='#5c3624'),strap=V('leather',c0='#1a100a',c1='#4a3020',edge='#a88858'),glove=V('leather',c0='#2a1810',c1='#64402a'),boot=V('leather',c0='#1c1410',c1='#4c3628'),hose=V('cloth',c0='#181214',c1='#3a2c30'),gold=V('gold'),bone=V('bone'),glass=V('ice',c0='#402048',c1='#9050a0',glow=None),ember=V('eye',c0='#ff7a20',c1='#ffc060',glow=EMB),panel=V('cloth',c0='#4a100c',c1='#a82c18',edge='#ff8a40',glow=('#ff6a18',1.5,7,.05,.45)),over=V('cloth',c0='#1e181c',c1='#4c4046',edge='#8a7078',grad=('#ff6a20',.28,.50,.5)),capem=V('cloth',c0='#181216',c1='#40343a',edge='#7a6068',grad=('#ff5a18',.10,.55,.6)))
@fig(tris=1900,tex=512,vox=.0050)
def emberwitch_hat(f):
    woman(f); f.layer('body',.006); o=hc(f,.10,.012); K=f.H/1.9
    def brim(P):
        x=P[...,0]; z=P[...,2]-(o[2]-.01); r=np.hypot(x,z); a=np.arctan2(x,z); R=.255+.018*np.sin(a*5+1)+.012*np.sin(a*9); y=o[1]+.070-.10*np.clip((r-.09)/.18,0,1)**1.3*(.55+.45*np.cos(a*2+.3))+.02*np.sin(a*3)*(r/.25)
        return np.maximum(np.abs(P[...,1]-y)*.75-.0075,r-R)
    f._p(brim,(-.30,o[1]-.12,o[2]-.30),(.30,o[1]+.14,o[2]+.29),'HD','felt',.01,'+')
    f.tube([o+A(0,.07,-.012),o+A(0,.15,-.018),o+A(.015,.25,-.045),o+A(.045,.335,-.10),o+A(.085,.375,-.175)],.112,.018,'HD','felt',.02,15); f.ell(o+A(0,.0,-.008),(.090,.088,.100),'HD','dark',.004,'-')
    f.tube(ring(o+A(0,.095,-.014),.111,17),.014,.014,'HD','strap',.004,17); f.box(o+A(0,.097,.100),(.024,.022,.010),'HD','gold',.003)
    def edge(n=33): 
        q=[]
        for a in np.linspace(0,6.2832,n): R=.252+.018*S(a*5+1)+.012*S(a*9); y=o[1]+.070-.10*min(1,(R-.09)/.18)**1.3*(.55+.45*Cs(a*2+.3))+.02*S(a*3)*(R/.25); q.append(A(S(a)*R,y,o[2]-.01+Cs(a)*R))
        return q
    f.tube(edge(),.0085,.0085,'HD','ember',.002,33)
    for i in range(3): f.blade(o+A(-.095,.10,.02-.03*i),(-.5,1,-.25*i),(0,.2,1),[(0,-.010),(.06,-.026),(.17-.02*i,0),(.06,.026),(0,.010)],.004,'HD','ash')
    gem(f,o+A(.0,.097,.108),.016,'HD','ember')
emberwitch_hat.m=dict(felt=V('cloth',c0='#1e1822',c1='#54465c',c2='#2c2230',edge='#8a7494',st=(1,1,1)),strap=V('leather'),gold=V('gold'),ash=V('cloth',c0='#4a4650',c1='#8c8894'),ember=V('eye',c0='#ff7a20',c1='#ffc060',glow=EMB))
@fig(tris=1800,tex=512,vox=.0050)
def emberwitch_shd(f):
    woman(f); f.layer('body',.006)
    for q,c in LR:
        a=f.J(c+'a'); f.ell(a+A(q*.005,.018,0),(.078,.060,.080),c+'a','felt',.006,cut=((0,-1,0),.02)); f.tube([a+A(q*.02,.0,.078),a+A(q*.05,.055,.045),a+A(q*.055,.068,0),a+A(q*.05,.055,-.045),a+A(q*.02,.0,-.078)],.007,.007,c+'a','ember',.002,9)
        for r in range(2):
            for i in range(6): z=(i-2.5)*.033; f.blade(a+A(q*(.012+.045*r),.052-.018*r,z),(q*.95,-.55-.25*r,z*5),(0,.3,1),[(0,-.012),(.05,-.024),(.145,0),(.05,.024),(0,.012)],.004,c+'a','ash' if (i+r)%2 else 'felt')
emberwitch_shd.m=emberwitch_hat.m
# ---------------------------------------------------------------- Bonebinder
@fig(tris=6000,tex=1024,vox=.0060)
def bonebinder_body(f):
    man(f); J=f.J; f.layer('body',.03); torso(f,'cloth',ch=.160,wa=.118,hp=.128,pec=.3)
    for q,c in LR:
        arm(f,'wrap',c,q,.048,.034); hand(f,'skin',c,q,'fist' if c=='R' else 'open',1.18,cl=.035)
        e,h=J(c+'f'),J(c+'h'); [f.cap(e+(h-e)*.14+A(0,dy,dz),e+(h-e)*.86+A(0,dy*.85,dz*.85),.011,.009,c+'f','bone',.004) for dy,dz in ((.048,.0),(.028,.040),(.028,-.040))]; [f.tube([e+(h-e)*t+A(0,S(a)*.050,Cs(a)*.050) for a in np.linspace(0,6.283,9)],.006,.006,c+'f','strap',.002,9) for t in (.2,.8)]
    legs(f,'hose','wrap',.086,.044)
    # bare ribs over the chest, spine down the back
    cz=J('S2')[2]
    for i in range(5):
        y=J('S2')[1]+.085-.052*i; w=.145-.010*abs(i-1.5)
        for q in (1,-1): f.tube([(q*.020,y-.018,cz+.140-.010*abs(i-2)),(q*w*.60,y-.006,cz+.122),(q*w*1.03,y+.014,cz+.045),(q*w*1.0,y+.022,cz-.03)],.0125,.008,'S2' if i<3 else 'S1','bone',.003,8)
    f.cap(J('S2')+A(0,.085,.140),J('S1')+A(0,-.02,.128),.018,.011,'S2','bone',.006,flat=(1.3,1,.7)); [f.ell((0,J('H')[1]+.08+.062*i,cz-.125-.016*S(i*.5)),(.026,.022,.024),('S','S','S1','S1','S2','S2','S2')[i],'bone',.006) or f.spike((0,J('H')[1]+.08+.062*i,cz-.135-.016*S(i*.5)),(0,.35,-1),.065,.016,('S','S','S1','S1','S2','S2','S2')[i],'bone',4) for i in range(7)]
    belt(f,'strap',r=.162,dz=.84,y=.06,w=.020); skull(f,'bone',s=.66,o=J('H')+A(0,.05,.155),bone='H',teeth=True,eye='ghost',er=.022); [skull(f,'bone',s=.40,o=J('H')+A(q*.140,.0,.100),bone='H',teeth=False,eye=None) for q in (1,-1)]
    rn=np.random.default_rng(4)
    for i in range(13): a=i/13*6.2832+.2; d=A(S(a),0,Cs(a)); o=J('H')+A(d[0]*.165,.055,d[2]*.140); f.rag(o,o+A(d[0]*.085,-.50-.16*rn.random(),d[2]*.10),.046,.052,'H' if abs(d[0])<.38 else ('Lu' if d[0]>0 else 'Ru'),'cloth' if i%2 else 'moss',i+2,2,5,n=(d[0],0,d[2]),torn=.45,belly=.02)
    for i in range(3): x=.170+.01*i; f.horn([J('H')+A(-x,.03,.03*i),J('H')+A(-x-.03,-.08,.03*i+.01),J('H')+A(-x-.02,-.19,.03*i+.01)],.013,.008,'H','bone',5,3,.1); f.cap(J('H')+A(.15,.0,-.03),J('H')+A(.155,-.065,-.03),.017,.021,'H','ghostv',.003)
    f.skirt(J('N')[1]+.03,J('S2')[1]+.02,(.085,.085),(.200,.150),'S2','moss',.01,z=cz-.01,folds=8,fd=.05,hem=.06)
    cape(f,'cloth',1.18,.13,.29,5,at=(0,.12,-.155),amp=5,trail=.5,torn=.55,nm='cape')
GH=('#80ff70',2.2,0)
bonebinder_body.m=dict(SK,skin=V('skin',c0='#5c5a50',c1='#a8a492',c2='#6a5a5a',bump=.3),iris=V('eye',glow=None),eyew=V('eye',c0='#50c040',c1='#a0ff80',glow=('#70ff58',1.6,0)),ghost=V('eye',c0='#70ff60',c1='#c0ffa0',glow=GH),ghostv=V('eye',c0='#50d048',c1='#a0ff80',glow=('#70ff58',1.5,0)),lip=V('skin',c0='#4a3a3c',c1='#6a5450',bump=.2),hair=V('fur',c0='#5a5a58',c1='#b8b8b0',edge='#e8e8e0',st=(1,.15,1)),cloth=V('cloth',c0='#1c1f20',c1='#50564a',edge='#70785e'),moss=V('cloth',c0='#20280f',c1='#566030',edge='#8a9854'),wrap=V('cloth',c0='#3a3428',c1='#7a6e56',st=(.3,1,1)),hose=V('cloth',c0='#1a1814',c1='#443c30'),boot=V('leather',c0='#221a12',c1='#5a4630'),strap=V('leather',c0='#1a140c',c1='#4c3c28',edge='#948058'),bone=V('bone'))
@fig(tris=2100,tex=512,vox=.0050)
def bonebinder_hat(f):
    man(f); f.layer('body',.006); hood(f,'moss',s=1.04,deep=.48); o=hc(f,.10,0)
    f.tube(ring(o+A(0,.085,-.01),.128,17,.142),.014,.014,'HD','bone',.003,17); [f.spike(o+A(S(a)*.128,.09,-.01+Cs(a)*.142),(S(a)*.35,1,Cs(a)*.35),.085 if i%2 else .055,.014,'HD','bone',4,.3) for i,a in enumerate(np.linspace(-2.0,2.0,9))]
    for q in (1,-1):
        B0=[o+A(q*.115,.085,.0),o+A(q*.215,.130,.02),o+A(q*.245,.255,.05),o+A(q*.170,.385,.075)]; f.horn(B0,.034,.004,'HD','bone',7,9,.14); f.ball(o+A(q*.032,.0,.075),(.013,.010,.008),'HD','ghost')
bonebinder_hat.m=dict(moss=V('cloth',c0='#20260f',c1='#56602e',edge='#8a9854'),bone=V('bone'),ghost=V('eye',c0='#70ff60',c1='#c0ffa0',glow=GH))
@fig(tris=2200,tex=512,vox=.0050)
def bonebinder_shd(f):
    man(f); f.layer('body',.006)
    for q,c in LR:
        a=f.J(c+'a'); f.ell(a+A(q*.01,.02,0),(.088,.070,.095),c+'a','strap',.006,cut=((0,-1,0),.015)); f.layer('skull'+c,.006,1.2); skull(f,'bone',s=1.0,jaw=.0,o=a+A(q*.035,.060,.035),bone=c+'a',teeth=True,eye='ghost',er=.016); f.layer('body')
        for i in range(5): z=(i-2)*.036; f.horn([a+A(q*.015,.085,z-.035),a+A(q*.085,.170,z*1.6-.05),a+A(q*.165,.215+.02*(i%2),z*2.2-.07)],.015,.002,c+'a','bone',5,5,.08)
bonebinder_shd.m=dict(bonebinder_hat.m,strap=V('leather',c0='#1a140c',c1='#4c3c28',edge='#948058'))
# ---------------------------------------------------------------- Tidecaller
@fig(tris=6000,tex=1024,vox=.0060)
def tidecaller_body(f):
    woman(f); J=f.J; f.layer('body',.03); torso(f,'robe',ch=.145,wa=.102,hp=.135,pec=0,dz=.74); bust(f,'robe'); f.ell(J('S2')+A(0,.090,.075),(.052,.075,.05),'S2','skin',.006)
    for q,c in LR:
        arm(f,'skin',c,q,.042,.030,bi=0,delt=1.1); hand(f,'skin',c,q,'fist' if c=='R' else 'open',1.05,mc=None); sleeve(f,'robe',c,q,.058,.098,.0,.42,.10); e,h=J(c+'f'),J(c+'h'); f.cap(e+(h-e)*.72,e+(h-e)*.95,.037,.034,c+'f','gold',.003); f.tube([e+(h-e)*.43+A(0,S(a)*.100-.03,Cs(a)*.082) for a in np.linspace(0,6.283,13)],.006,.006,c+'f','tide',.002,13)
    for q,c in LR: leg(f,'skin',c,q,u=.082,w=.040); foot(f,'strap',c,q,'boot',.92); e,h=J(c+'l'),J(c+'t'); [f.tube(ring(e+(h-e)*t,.050,9),.008,.008,c+'l','strap',.002,9) for t in (.55,.70,.85)]
    rob(f,'robe',.06,(.275,.265),seed=6,hem=.10,folds=8,fd=.07); ix=f.bones.index
    belt(f,'kelp',r=.160,dz=.84,y=.065,w=.020); gem(f,J('H')+A(0,.065,.148),.042,'H','tide'); f.tube([J('H')+A(S(a)*.040,.065+Cs(a)*.040,.152) for a in np.linspace(0,6.283,11)],.007,.007,'H','gold',.002,11)
    a=J('H')+A(0,.045,.150); ch=f.chain('tab','H',[a,J('H')+A(0,-.26,.208),J('H')+A(0,-.60,.272)],3,amp=3,freq=1.0,trail=-.15,ax='x'); f.rag(a,J('H')+A(0,-.60,.272),.070,.115,ch,'panel',5,4,8,n=(0,0,1),belly=.01,torn=.06)
    o=J('H')+A(0,-.38,.222); f.rag(J('H')+A(0,.04,.157),J('H')+A(0,-.57,.278),.010,.012,ch,'tide',5,1,8,n=(0,0,1),belly=.01,torn=0)
    rn=np.random.default_rng(8)
    for i in range(11): a=-2.5+5*i/10; d=A(S(a+3.1416),0,Cs(a+3.1416)); o=J('H')+A(d[0]*.168,.055,d[2]*.142); f.rag(o,o+A(d[0]*.15,-.42-.22*rn.random(),d[2]*.16),.030,.036,'H' if abs(d[0])<.38 else ('Lu' if d[0]>0 else 'Ru'),'kelp' if i%2 else 'over',i+2,2,5,n=(d[0],0,d[2]),torn=.3,belly=.02)
    for i,(x,z) in enumerate(((-.155,.085),(-.172,.03),(.155,.085))): f.ell(J('H')+A(x,-.035-.02*i,z),(.021,.026,.013),'H',('coral','pearl','pearl')[i],.003); f.cap(J('H')+A(x,.05,z),J('H')+A(x,-.015,z),.0035,.0035,'H','gold',.001)
    f.tube([J('N')+A(.066,-.005,.045),J('S2')+A(.045,.075,.115),J('S2')+A(0,.035,.128),J('S2')+A(-.045,.075,.115),J('N')+A(-.066,-.005,.045)],.005,.005,'S2','gold',.002,11); [gem(f,J('S2')+A(x,y,.128-abs(x)*.25),r,'S2','tide') for x,y,r in ((0,.030,.022),(.040,.066,.013),(-.040,.066,.013))]
    f.tube([J('S2')+A(.055,.15,.055),J('S2')+A(.060,.05,.118),J('S1')+A(0,-.02,.100),J('S2')+A(-.060,.05,.118),J('S2')+A(-.055,.15,.055)],.0085,.0085,'S2','gold',.003,13)
    cape(f,'capem',1.10,.105,.26,5,at=(0,.10,-.12),amp=5,trail=.5,torn=.30,nm='cape')
TD=('#40d8ff',2.2,0)
tidecaller_body.m=dict(SK,skin=V('skin',c0='#7a4c38',c1='#bc8668',c2='#8a5444',bump=.18),iris=V('eye',c0='#40b8d8',c1='#90f0ff',glow=('#58d8ff',1.3,0)),lip=V('skin',c0='#7a3432',c1='#a8524c',bump=.2),hair=V('fur',c0='#10161e',c1='#38485c',edge='#6a8498',st=(1,.15,1)),robe=V('cloth',c0='#0c2c34',c1='#24646c',edge='#58a8ac',grad=('#06161e',.02,.45,.8)),over=V('cloth',c0='#102430',c1='#2c5060',edge='#5a94a0'),kelp=V('cloth',c0='#18301c',c1='#46683a',edge='#7c9c5c'),panel=V('cloth',c0='#0c3440',c1='#1e6c78',edge='#70dce8',glow=('#38d0f0',1.3,5,.045,.5)),capem=V('cloth',c0='#0a222c',c1='#1e505c',edge='#4c98a0',grad=('#06121a',.1,.8)),tide=V('eye',c0='#40d0ff',c1='#b0f4ff',glow=TD),gold=V('gold',c0='#6a4a1c',c1='#d8b060'),strap=V('leather',c0='#2c2016',c1='#705438'),coral=V('skin',c0='#a03020',c1='#e07050'),pearl=V('bone',c0='#b0a8a0',c1='#f0ece8'))
@fig(tris=1900,tex=512,vox=.0050)
def tidecaller_hat(f):
    woman(f); f.layer('body',.006); o=hc(f,.10,.012); f.tube(ring(o+A(0,.062,-.014),.094,19,.108),.011,.011,'HD','gold',.002,19); f.tube(ring(o+A(0,.084,-.014),.093,19,.107),.006,.006,'HD','gold',.002,19)
    for i in range(7): a=(i-3)*.42; d=A(S(a),0,Cs(a)); f.blade(o+A(d[0]*.094,.068,-.014+d[2]*.108),(d[0]*.28,1,d[2]*.25),(Cs(a),0,-S(a)),[(0,-.014),(.03,-.019),(.115-.018*abs(i-3),0),(.03,.019),(0,.014)],.006,'HD','gold')
    gem(f,o+A(0,.072,.096),.022,'HD','tide'); [gem(f,o+A(q*.052,.070,.078),.012,'HD','tide',(q*.5,0,1)) for q in (1,-1)]
    for q in (1,-1):
        for i in range(4): f.blade(o+A(q*.088,.045-.022*i,-.025),(q*.85,.62-.34*i,-.55),(0,.7,1),[(0,-.012),(.04,-.030),(.135-.014*abs(i-1),0),(.04,.030),(0,.012)],.004,'HD','fin')
tidecaller_hat.m=dict(gold=V('gold',c0='#6a4a1c',c1='#d8b060'),tide=V('eye',c0='#40d0ff',c1='#b0f4ff',glow=TD),fin=V('scale',c0='#0c3c44',c1='#3c98a0',edge='#a0f0f0'),coral=V('skin',c0='#a03020',c1='#e07050'))
@fig(tris=2200,tex=512,vox=.0050)
def tidecaller_shd(f):
    woman(f); f.layer('body',.006)
    for q,c in LR:
        a=f.J(c+'a'); f.ell(a+A(q*.005,.016,0),(.078,.060,.080),c+'a','fin',.006,cut=((0,-1,0),.018)); f.tube([a+A(-q*.03,.03,.080),a+A(-q*.01,.082,.04),a+A(-q*.01,.090,0),a+A(-q*.01,.082,-.04),a+A(-q*.03,.03,-.080)],.008,.008,c+'a','gold',.002,9)
        for r in range(3):
            for i in range(5): z=(i-2)*.036; f.blade(a+A(q*(-.005+.040*r),.066-.014*r,z),(q*.95,-.15-.28*r,z*4),(0,.3,1),[(0,-.016),(.04,-.027),(.115,0),(.04,.027),(0,.016)],.006,c+'a','fin')
        if q<0: [f.horn([a+A(-.01,.075,-.01+.02*i),a+A(-.03-.02*i,.15,-.03+.03*i),a+A(-.025-.045*i,.215-.02*i,-.04+.045*i)],.012,.003,c+'a','coral',5,4,.1) for i in range(3)]
tidecaller_shd.m=tidecaller_hat.m

# ---- heads: a separate finer piece, left out under closed helms
HK=dict(tris=2600,tex=512,vox=.0031)
def cover(f,K,m='hair'): f.ell(K(0,.050,-.026),A(.089,.092,.104),'HD',m,.005,cut=[((0,-1,0),.034),((0,0,1),.076)])
@fig(**HK)
def warden_head(f):
    man(f); f.layer('body',.02); f.cap(f.J('N')+A(0,-.05,0),f.J('HD')+A(0,.03,.005),.060*f.H/1.9,.052*f.H/1.9,'N','skin',.02)
    P=hface(f,sex='m',beard=.055); o=hc(f); f.ell(P(0,.052,-.026),(.090,.088,.104),'HD','hair',.006,cut=[((0,-1,0),.036),((0,0,1),.074)])
    for i in range(16): a=i*2.4; r=.03+.045*(i/16); f.spike(P(S(a)*r,.125-.5*r,-.03+Cs(a)*r),(S(a)*.8,.6,Cs(a)*.8-.35),.055,.020,'HD','hair',4,.3,.6)
warden_head.m=warden_body.m
@fig(**HK)
def emberwitch_head(f):
    woman(f); f.layer('body',.02); f.cap(f.J('N')+A(0,-.05,0),f.J('HD')+A(0,.03,.005),.060*f.H/1.9,.052*f.H/1.9,'N','skin',.02); P=hface(f,sex='f'); hairlong(f,P,L=.20)
emberwitch_head.m=emberwitch_body.m
@fig(**HK)
def bonebinder_head(f):
    man(f); f.layer('body',.02); f.cap(f.J('N')+A(0,-.05,0),f.J('HD')+A(0,.03,.005),.060*f.H/1.9,.052*f.H/1.9,'N','skin',.02)
    P=hface(f,'skin',sex='m',eye='ghost',brow=.9); f.ell(P(0,.052,-.026),(.088,.086,.102),'HD','hair',.006,cut=[((0,-1,0),.030),((0,0,1),.070)]); [f.horn([P(S(a)*.080,.05,-.02+Cs(a)*.085),P(S(a)*.098,-.05,-.02+Cs(a)*.098),P(S(a)*.105,-.17,-.01+Cs(a)*.095)],.018,.003,'HD','hair',4,4,.1,.6) for a in np.linspace(1.3,4.98,9)]
bonebinder_head.m=bonebinder_body.m
@fig(**HK)
def tidecaller_head(f):
    woman(f); f.layer('body',.02); f.cap(f.J('N')+A(0,-.05,0),f.J('HD')+A(0,.03,.005),.060*f.H/1.9,.052*f.H/1.9,'N','skin',.02); P=hface(f,sex='f',eye='iris'); hairlong(f,P,L=.42)
tidecaller_head.m=tidecaller_body.m
