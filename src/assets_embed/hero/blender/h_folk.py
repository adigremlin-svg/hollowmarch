"""the travelling peddler: an old stooped man under a pack as big as himself"""
from h_kit import *
from h_body import SK,HK
def old(f): f.human(H=1.72,leg=.455,sh=.215,hip=.098,arm=(.275,.262),foot=.155); f.sex='m'; return f
PM=dict(SK,skin=V('skin',c0='#8a5c44',c1='#c49474',c2='#a4584a',bump=.45),iris=V('eye',c0='#4a5a3a',c1='#7a8a58',glow=None),lip=V('skin',c0='#7a4038',c1='#9a5c50',bump=.2),hair=V('fur',c0='#8a8478',c1='#d8d2c4',edge='#f0ece0'),coat=V('cloth',c0='#2a3a34',c1='#546a58',c2='#3a4a3e',edge='#8aa088'),shirt=V('cloth',c0='#6a5a44',c1='#a89878'),vest=V('leather',c0='#4a2018',c1='#8a4630',edge='#c08060'),hose=V('cloth',c0='#2c241c',c1='#5c4c3c'),boot=V('leather',c0='#2a1a10',c1='#6a482e'),strap=V('leather',c0='#2c1c12',c1='#6e4e32',edge='#a88458'),scarf=V('cloth',c0='#6a4a14',c1='#c0903c',edge='#e0b868'),gold=V('gold'),patch=V('cloth',c0='#5a2a24',c1='#9a5040'),
 canvas=V('cloth',c0='#4a3c28',c1='#94805a',edge='#c0aa80'),rug=V('cloth',c0='#5a1c18',c1='#a04434',edge='#d8a060',st=(1,.1,1)),rug2=V('cloth',c0='#1c3444',c1='#40687c',edge='#a8c0c0',st=(1,.1,1)),wood=V('wood'),iron=V('iron'),copper=V('gold',c0='#4a2414',c1='#b0643c'),lamp=V('eye',c0='#ffb040',c1='#ffe0a0',glow=('#ffb050',2.6,0)),potion=V('eye',c0='#c03040',c1='#ff7080',glow=('#ff4050',.9,0)),potion2=V('eye',c0='#3070c0',c1='#70b0ff',glow=('#4090ff',.9,0)),bone=V('bone'),felt=V('cloth',c0='#3a2c1e',c1='#7a6040',edge='#a88a60'),feather=V('cloth',c0='#7a2018',c1='#d05030'))
@fig(tris=5200,tex=1024,vox=.0060)
def peddler_body(f):
    old(f); J=f.J; f.layer('body',.03); torso(f,'shirt',ch=.175,wa=.172,hp=.155,pec=0,dz=.84,belly=.05)
    for q,c in LR:
        arm(f,'coat',c,q,.060,.044,bi=0); hand(f,'skin',c,q,'open' if c=='L' else 'fist',1.18,mc=None); e,h=J(c+'f'),J(c+'h'); f.tube([h+(e-h)*.12+A(0,S(a)*.052,Cs(a)*.050) for a in np.linspace(0,6.283,11)],.015,.015,c+'f','vest',.004,11); f.ell(e+A(0,0,-.03),(.045,.045,.030),c+'f','patch',.003)
    legs(f,'hose','hose',.096,.054)
    f.ell(J('S1')+A(0,-.03,.008),(.178,.165,.158),'S1','vest',.01,cut=((0,0,-1),.10)); [f.ball(J('S1')+A(0,.07-.055*i,.160+.006*i),(.011,.011,.007),'S1','gold') for i in range(4)]
    robe(f,'coat',J('H')[1]-.42,(.190,.170),(.285,.265),y0=J('S2')[1]+.02,mode='legs',hem=.07,folds=8,fd=.06,seed=5,name='coat')
    for q in (1,-1): f.rag(J('N')+A(q*.060,-.01,.075),J('H')+A(q*.120,-.38,.225),.050,.085,'S2' if 0 else 'H','coat',6+q,3,6,n=(q*.3,0,1),torn=.12,belly=.03)
    belt(f,'strap',r=.192,dz=.90,y=.060,w=.022,buckle='gold')
    f.ell(J('H')+A(.165,-.045,.105),(.052,.062,.046),'H','canvas',.006); f.tube(ring(J('H')+A(.165,-.002,.105),.030,9),.007,.007,'H','strap',.002,9)
    for i,(x,z,m) in enumerate(((-.185,.07,'potion'),(-.160,.115,'potion2'),(-.120,.148,'potion'))): f.ell(J('H')+A(x,-.03,z),(.021,.026,.021),'H',m,.002); f.cap(J('H')+A(x,-.008,z),J('H')+A(x,.022,z),.010,.010,'H','strap',.002)
    f.tube([J('N')+A(S(a)*.088,-.005+.012*Cs(a*2),Cs(a)*.085) for a in np.linspace(0,6.283,13)],.034,.034,'S2','scarf',.01,13); f.rag(J('N')+A(.03,-.02,.105),J('S1')+A(.05,-.05,.185),.040,.050,'S2','scarf',4,2,4,n=(0,0,1),torn=.35,belly=.02)
    for q in (1,-1): f.tube([J('S2')+A(q*.11,.175,-.05),J('S2')+A(q*.125,.15,.085),J('S1')+A(q*.13,.02,.145),J('S')+A(q*.17,-.02,.05),J('S')+A(q*.14,.0,-.12)],.018,.018,'S2','strap',.004,11)
peddler_body.m=PM
@fig(**{**HK,'tris':3000})
def peddler_head(f):
    old(f); f.layer('body',.02); K=f.H/1.9; f.cap(f.J('N')+A(0,-.05,0),f.J('HD')+A(0,.03,.005),.066*K,.058*K,'N','skin',.02); P=hface(f,sex='m',s=1.08,beard=.15,brow=1.9)
    f.ell(P(0,-.030,.120),(.021,.019,.021),'HD','skin',.010); [f.ell(P(q*.050,-.034,.078),(.022,.018,.018),'HD','skin',.012) for q in (1,-1)]; [f.horn([P(q*.006,-.048,.108),P(q*.040,-.058,.104),P(q*.078,-.046,.072)],.014,.003,'HD','hair',5,5,.1) for q in (1,-1)]
    for i in range(8): a=1.6+3.1*i/7; f.horn([P(S(a)*.074,.0,-.02+Cs(a)*.084),P(S(a)*.090,-.05,-.02+Cs(a)*.10),P(S(a)*.088,-.105,-.02+Cs(a)*.10)],.022,.004,'HD','hair',4,4,.1,.7)
    o=P(0,.082,-.014)
    def brim(Q):
        x=Q[...,0]; z=Q[...,2]-o[2]; r=np.hypot(x,z); a=np.arctan2(x,z); R=.235+.014*np.sin(a*4+1); y=o[1]-.050*np.clip((r-.09)/.15,0,1)*(.55-.45*np.cos(a*2))+.012*np.sin(a*3)*(r/.24); return np.maximum(np.abs(Q[...,1]-y)*.75-.0075,r-R)
    f._p(brim,(-.27,o[1]-.10,o[2]-.27),(.27,o[1]+.08,o[2]+.27),'HD','felt',.008,'+'); f.tube([o+A(0,-.005,0),o+A(0,.07,-.006),o+A(.008,.125,-.02)],.100,.070,'HD','felt',.025,9)
    f.tube(ring(o+A(0,.022,-.002),.104,15),.012,.012,'HD','vest',.003,15); f.blade(o+A(-.100,.02,-.02),(-.35,1,-.45),(0,.2,1),[(0,-.010),(.07,-.026),(.20,0),(.07,.026),(0,.010)],.004,'HD','feather')
peddler_head.m=PM
@fig(tris=4200,tex=1024,vox=.0066)
def peddler_pack(f):
    old(f); f.layer('body',.006); o=f.J('S2')+A(0,.02,-.285); B='S2'
    f.box(o+A(0,-.03,0),(.205,.260,.125),B,'canvas',.02,rd=.07); f.ell(o+A(0,-.16,-.02),(.215,.14,.150),B,'canvas',.05); f.box(o+A(0,.205,.0),(.215,.040,.140),B,'strap',.01,rd=.03)
    for q in (1,-1): f.cap(o+A(q*.195,-.33,.12),o+A(q*.195,.52,.10),.014,.013,B,'wood',.004); f.tube([o+A(q*.11,.235,.135),o+A(q*.11,.235,-.14),o+A(q*.11,.02,-.155),o+A(q*.11,-.24,-.165)],.014,.014,B,'strap',.003,9); f.box(o+A(q*.11,.02,-.165),(.022,.026,.010),B,'gold',.003)
    for y,x in ((.50,.20),(.30,.20)): f.cap(o+A(-x,y,.105),o+A(x,y,.105),.012,.012,B,'wood',.004)
    f.box(o+A(0,-.09,-.155),(.125,.085,.050),B,'vest',.01,rd=.03); f.box(o+A(0,-.045,-.175),(.130,.040,.045),B,'strap',.006,rd=.02); f.ell(o+A(0,-.085,-.222),(.016,.016,.010),B,'gold',.002)
    # rolled rugs across the top, a kettle, a crate of bottles
    for i,(y,z,r,m,w) in enumerate(((.300,-.02,.072,'rug',.34),(.335,.085,.052,'rug2',.29),(.405,.005,.050,'canvas',.26))):
        f.cap(o+A(-w,y,z),o+A(w,y,z),r,r,B,m,.006); [f.tube([o+A(q*w*.55,y+S(a)*(r+.004),z+Cs(a)*(r+.004)) for a in np.linspace(0,6.283,11)],.010,.010,B,'strap',.002,11) for q in (1,-1)]; [f.ell(o+A(q*(w+r*.9),y,z),(r*.5,r*.42,r*.42),B,'dark',.004,'-') for q in (1,-1)]
    k=o+A(.285,-.06,-.03); f.ell(k,(.062,.058,.062),B,'copper',.004); f.ell(k+A(0,.052,0),(.036,.014,.036),B,'copper',.004); f.ball(k+A(0,.072,0),(.010,.010,.010),B,'wood'); f.tube([k+A(.05,.0,.03),k+A(.095,.03,.05),k+A(.105,.065,.055)],.014,.009,B,'copper',.004,7); f.tube([k+A(0,.045,.055),k+A(0,.115,.03),k+A(0,.115,-.03),k+A(0,.045,-.055)],.006,.006,B,'iron',.002,9); f.cap(k+A(0,.11,0),o+A(.20,.16,.03),.005,.005,B,'strap',.002)
    k=o+A(-.275,-.02,-.02); f.cap(k+A(0,-.07,0),k+A(0,.07,0),.055,.055,B,'iron',.004); f.cap(k+A(0,.10,0),k+A(0,.075,0),.030,.058,B,'iron',.004); f.cap(k+A(0,-.19,0),k+A(0,-.06,0),.006,.006,B,'strap',.002); skull(f,'bone',s=.5,o=k+A(0,-.24,.0),bone=B,teeth=False,eye=None)
    # two lanterns on bent poles, each swings on its own chain
    for q,nm in ((1,'lanA'),(-1,'lanB')):
        t=o+A(q*.30,.62+.05*q,.12); f.tube([o+A(q*.195,.45,.10),o+A(q*.215,.60+.05*q,.10),t],.012,.010,B,'wood',.004,9); c=f.chain(nm,B,[t,t+A(0,-.09,0),t+A(0,-.24,0)],2,amp=7,freq=.9,trail=.25)[1]; L=t+A(0,-.16,0); f.cap(t,t+A(0,-.10,0),.004,.004,c,'iron',.001)
        f.ell(L,(.030,.042,.030),c,'lamp',.002); f.cap(L+A(0,.048,0),L+A(0,.072,0),.046,.018,c,'iron',.003); f.cap(L+A(0,-.052,0),L+A(0,-.062,0),.042,.044,c,'iron',.003); [f.cap(L+A(S(a)*.038,.046,Cs(a)*.038),L+A(S(a)*.038,-.05,Cs(a)*.038),.0055,.0055,c,'iron',.001) for a in (.8,2.37,3.94,5.5)]
    for i,(x,h,m) in enumerate(((-.10,.15,'wood'),(-.05,.20,'iron'),(.04,.17,'bone'),(.12,.22,'wood'))): f.cap(o+A(x,.40,.06),o+A(x*1.5,.44+h,.05),.012,.009,B,m,.003)
    f.ell(o+A(-.15,.60,.05),(.030,.030,.012),B,'iron',.004); f.horn([o+A(.18,.66,.05),o+A(.235,.72,.05),o+A(.300,.70,.06)],.018,.003,B,'bone',5,5,.1)
peddler_pack.m=PM
