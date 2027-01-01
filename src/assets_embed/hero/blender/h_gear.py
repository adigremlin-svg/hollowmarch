"""worn armour, one piece per item base: head, torso (cut for a man and for a woman), gloves, boots, belt"""
from h_kit import *
STEEL=V('steel',c0='#3a3e46',c1='#8a9098',c2='#5a4a40',edge='#f0f0ea'); GOLD=V('gold'); MAIL=V('iron',c0='#2a2c30',c1='#7a7e84',c2=None,vor=(52,.9),edge='#c8ccd0',s=30)
SALT=V('ice',c0='#8a98a0',c1='#e8f2f4',c2='#ffffff',s=9,vor=(8,.35),edge='#ffffff',glow=('#a8d8f0',.12,0)); DARK=V('dark')
COURT=V('iron',c0='#1c1a22',c1='#56505e',c2='#2c2434',edge='#d8c8a0',es=1); CROWN=V('gold',c0='#5a3c14',c1='#e0b050',edge='#fff0b8'); RUNE=V('eye',c0='#ff8a30',c1='#ffd080',glow=('#ff9838',1.9,0)); HIDE=V('leather',c0='#33200f',c1='#82583a',c2='#4a2c18',edge='#b88a5c'); CIN=V('iron',c0='#1a1416',c1='#4c4244',edge='#e0a070',glow=('#ff5a14',2.0,9,.05,.42))
M0=dict(steel=STEEL,gold=GOLD,mail=MAIL,salt=SALT,dark=DARK,court=COURT,crown=CROWN,rune=RUNE,hide=HIDE,cin=CIN,strap=V('leather',c0='#1a100a',c1='#4a3020',edge='#a88858'),lea=V('leather'),fur=V('fur',c0='#2a221c',c1='#8a7864',edge='#d8c8ac'),quilt=V('cloth',c0='#4a3820',c1='#947650',c2='#6a4c2c',vor=(15,.7),edge='#c0a070'),glass=V('ice',c0='#3a7a98',c1='#bfe8f4',glow=('#70c8f0',.8,0)),crim=V('cloth',c0='#3a0c10',c1='#8c2422',edge='#c85a48'),rust=V('rust'))
def piece(fn): fn.m=M0; return fn
def man_(f): man(f); f.layer('body',.006)
def sides(f): return [(q,c,f.J(c+'f'),f.J(c+'h'),f.J(c+'l'),f.J(c+'t')) for q,c in LR]
def head(f): man_(f); return hc(f,.105,.012)
# ---- head (open faced ones leave room for the face)
@fig(tris=1200,tex=512,vox=.0045)
def leathercap(f):
    o=head(f); f.ell(o+A(0,.042,-.016),(.103,.112,.122),'HD','hide',.006,cut=((0,-1,0),.008)); f.tube([o+A(0,.155,-.13+.0),o+A(0,.160,-.02),o+A(0,.115,.088),o+A(0,.045,.108)],.007,.007,'HD','strap',.003,9); f.tube(ring(o+A(0,.040,-.016),.104,17,.123),.010,.010,'HD','strap',.003,17)
    for q in (1,-1): f.ell(o+A(q*.094,-.020,-.014),(.016,.070,.055),'HD','hide',.01); f.cap(o+A(q*.092,-.07,.0),o+A(q*.060,-.105,.045),.007,.005,'HD','strap',.003); [f.ell(o+A(S(a)*.100*q,.055,-.016+Cs(a)*.119),(.007,.007,.007),'HD','steel',.001) for a in (.4,.9,1.5,2.1)]
@fig(tris=1400,tex=512,vox=.0045)
def ironhelm(f):
    o=head(f); f.ell(o+A(0,.040,-.012),(.106,.128,.126),'HD','steel',.004,cut=((0,-1,0),.010)); f.ell(o+A(0,-.02,-.040),(.102,.10,.095),'HD','steel',.01,cut=((0,0,1),.02)); f.tube(ring(o+A(0,.036,-.012),.109,19,.129),.012,.012,'HD','gold',.002,19); f.tube([o+A(0,.168,-.10),o+A(0,.175,-.01),o+A(0,.13,.090)],.009,.009,'HD','gold',.002,7)
    f.box(o+A(0,-.005,.126),(.011,.045,.007),'HD','steel',.004); [f.ell(o+A(q*.090,-.040,.030),(.014,.062,.045),'HD','steel',.006) for q in (1,-1)]; f.spike(o+A(0,.160,-.012),(0,1,0),.06,.016,'HD','steel',5)
@fig(tris=1700,tex=512,vox=.0045)
def visor(f):
    o=head(f); f.ell(o+A(0,.035,-.010),(.110,.130,.130),'HD','steel',.004); f.cap(o+A(0,-.01,-.01),o+A(0,-.110,.0),.108,.100,'HD','steel',.01,flat=(1,1,1.1)); f.cap(o+A(0,.035,.095),o+A(0,-.090,.088),.062,.050,'HD','steel',.02,flat=(1.25,1,1)); f.ell(o+A(0,-.15,.0),(.092,.035,.096),'HD','dark',.004,'-')
    for i in range(5): f.box(o+A(0,.030-.026*i,.158-.002*i),(.060-.004*i,.0065,.03),'HD','dark',.002,'-')
    for i in range(3): f.box(o+A((i-1)*.032,-.022,.160),(.0055,.068,.008),'HD','gold',.002)
    for q in (1,-1): f.ell(o+A(q*.108,.020,.030),(.014,.028,.028),'HD','gold',.003)
    f.tube(ring(o+A(0,-.118,.0),.106,17,.114),.012,.012,'HD','gold',.002,17); f.tube([o+A(0,.168,-.085),o+A(0,.190,-.01),o+A(0,.140,.095)],.013,.011,'HD','gold',.002,7)
    [f.blade(o+A(0,.165-.015*i,-.03-.035*i),(0,1,-.55-.25*i),(0,.5,1),[(0,-.02),(.06,-.03),(.15,-.01),(.10,.02),(0,.02)],.007,'HD','crim') for i in range(4)]
@fig(tris=1500,tex=512,vox=.0045)
def glasscrown(f):
    o=head(f); f.ell(o+A(0,.045,-.014),(.104,.108,.122),'HD','steel',.004,cut=((0,-1,0),.0)); f.tube(ring(o+A(0,.045,-.014),.108,19,.126),.014,.014,'HD','gold',.002,19)
    for i in range(11): a=i/11*6.2832; d=A(S(a),0,Cs(a)); L=.20-.07*(1-Cs(a))*.5-.05*(i%2); f.spike(o+A(d[0]*.106,.050,-.014+d[2]*.124),(d[0]*.32,1,d[2]*.32),L,.021,'HD','glass',5,.30)
    [f.ell(o+A(q*.096,-.035,.005),(.012,.058,.042),'HD','steel',.006) for q in (1,-1)]; gem(f,o+A(0,.048,.116),.022,'HD','glass')
@fig(tris=2000,tex=512,vox=.0045)
def hollowhelm(f):
    o=head(f); f.ell(o+A(0,.035,-.010),(.114,.134,.134),'HD','court',.004); f.cap(o+A(0,-.01,-.01),o+A(0,-.115,.006),.112,.100,'HD','court',.01,flat=(1,1,1.1)); f.cap(o+A(0,.04,.110),o+A(0,-.125,.118),.036,.022,'HD','court',.03); f.ell(o+A(0,-.155,.0),(.092,.035,.096),'HD','dark',.004,'-')
    for q in (1,-1):
        f.box(o+A(q*.046,.008,.126),(.034,.011,.04),'HD','dark',.002,'-',rot=(0,q*22,q*14)); f.ball(o+A(q*.046,.010,.108),(.026,.007,.010),'HD','rune'); B0=[o+A(q*.095,.075,-.01),o+A(q*.205,.105,-.01),o+A(q*.265,.215,.025),o+A(q*.235,.345,.075)]; f.horn(B0,.036,.003,'HD','crown',7,8,.13)
        f.tube([o+A(q*.012,.055,.140),o+A(q*.060,.046,.118),o+A(q*.100,.030,.060)],.009,.007,'HD','crown',.002,7)
    for i in range(7): a=(i-3)*.40; f.spike(o+A(S(a)*.092,.105,-.01+Cs(a)*.105),(S(a)*.3,1,Cs(a)*.25),.12-.018*abs(i-3),.017,'HD','crown',4,.25)
    f.tube(ring(o+A(0,.088,-.010),.106,19,.124),.012,.012,'HD','crown',.002,19); f.tube(ring(o+A(0,-.122,.006),.106,17,.116),.011,.011,'HD','crown',.002,17); f.cap(o+A(0,.15,.090),o+A(0,-.11,.150),.009,.007,'HD','crown',.002)
# ---- torso
def chestkw(sex): return (.190,.135,.150) if sex=='m' else (.158,.108,.132)
def t_jerkin(f,sex):
    body(f,sex); ch,wa,hp=chestkw(sex); J=f.J; f.layer('body',.012); H=f.H/1.9; torso(f,'quilt',ch=ch*.99,wa=wa*1.06,hp=hp*1.02,pec=.4 if sex=='m' else 0,dz=.78)
    if sex=='f': bust(f,'quilt',.058)
    f.cap(J('N')+A(0,.03,-.01),J('N')+A(0,.16,0),.064,.10,'N','dark',.004,'-'); f.cap(J('N')+A(0,.0,0),J('N')+A(0,.045,.005),.072,.064,'N','hide',.004,flat=(1,1,1)) if 0 else None
    for q,c in LR:
        a=J(c+'a'); f.cap(a+A(q*-.01,.005,0),a+A(q*.10,-.005,0),.076*H,.066*H,c+'a','quilt',.012); f.tube([a+A(q*.105,-.005+S(t)*.068*H,Cs(t)*.068*H) for t in np.linspace(0,6.283,11)],.008,.008,c+'a','strap',.002,11)
        f.cap(J('S2')+A(q*ch*.55,.13,.085),J('S')+A(q*wa*.55,.02,.095),.011,.011,'S1','strap',.003,flat=(1.3,1,.6))
    z=.80*ch+.012; [f.tube([J('S2')+A(-.03,.06-.055*i,z*(1 if i<2 else .88)),J('S2')+A(.03,.035-.055*i,z*(1 if i<2 else .88))],.005,.005,('S2','S2','S1','S1')[i],'strap',.001,3) for i in range(4)]
def t_ringmail(f,sex):
    body(f,sex); ch,wa,hp=chestkw(sex); J=f.J; f.layer('body',.012); H=f.H/1.9; torso(f,'mail',ch=ch*1.0,wa=wa*1.08,hp=hp*1.05,pec=.4 if sex=='m' else 0,dz=.78)
    if sex=='f': bust(f,'mail',.059)
    for q,c in LR: a,e=J(c+'a'),J(c+'f'); f.cap(a,a+(e-a)*.98,.073*H,.062*H,c+'a','mail',.02); f.cap(a+(e-a)*.92,a+(e-a)*1.0,.065*H,.065*H,c+'a','strap',.003); f.ell(a+A(q*.005,.035,0),A(.085,.050,.085)*H,c+'a','lea',.004,cut=((0,-1,0),.01))
    f.tube([J('N')+A(S(a)*.085,-.045+.015*Cs(a),Cs(a)*.080+.004)*H for a in np.linspace(0,6.283,13)],.026*H,.026*H,'S2','mail',.006,13)
    for q in (1,-1): f.cap(J('S2')+A(q*.10,.135,.05)*H,J('S1')+A(-q*.06,-.05,.135)*H*A(1,1,ch/.19),.014,.014,'S2','strap',.003,flat=(1.5,1,.6))
    f.ell(J('S2')+A(0,-.03,ch*.86),(.035,.035,.014),'S2','steel',.003); robe(f,'mail',J('H')[1]-.22*H,(.176,.148),(.222,.20),y0=J('H')[1]+.07*H,mode='legs',hem=.03,folds=5,fd=.03,seed=3,name='hem')
def t_plate(f,sex,m,t,pr,spk=0,ms=None,n=3):
    body(f,sex); ch,wa,hp=chestkw(sex); J=f.J; H=f.H/1.9; f.layer('body',.012); torso(f,'mail',ch=ch*.95,wa=wa*1.03,hp=hp,pec=0,dz=.76); plate_chest(f,m,ch*1.04,t,dz=.80,fauld=False)
    if sex=='f': bust(f,m,.062)
    for i in range(3): y=J('S')[1]+(.085-.060*i)*H; r=(wa*1.18+.006*i)*H; f.skirt(y+.045*H,y-.032*H,(r*.95,r*.80),(r*1.05,r*.90),'S' if i else 'S1',m,.004,z=J('S')[2]+.004,folds=3,fd=.01)
    f.tube([J('N')+A(S(a)*.088,-.040+.012*Cs(a),Cs(a)*.084+.004)*H for a in np.linspace(0,6.283,13)],.024*H,.024*H,'S2',m,.004,13)
    for q,c in LR:
        a,e=J(c+'a'),J(c+'f'); f.cap(a,a+(e-a)*.95,.062*H,.055*H,c+'a','mail',.02); pauldron(f,m,c,q,pr,n,t,spk,ms); f.cap(a+(e-a)*.52,a+(e-a)*.90,.064*H,.060*H,c+'a',m,.004); f.ell(e,A(.060,.058,.060)*H,c+'f',t,.004)
        for i in range(2): u=J(c+'u'); o=u+A(q*(.090+.014*i),-.005-.110*i,.025)*H; f.ell(o,A(.045,.085,.100)*H,c+'u',m,.004); f.tube([o+A(q*.028,-.055,-.080)*H,o+A(q*.042,-.070,0)*H,o+A(q*.028,-.055,.080)*H],.009*H,.009*H,c+'u',t,.003,6)
def t_cuirass(f,sex):
    t_plate(f,sex,'steel','gold',.118 if sex=='m' else .100); J=f.J; z=J('S2')[2]+.19*(1.02 if sex=='m' else .86); emblem(f,(0,J('S2')[1]-.02,z),[(-.035,.03,0),(0,-.045,.004),(.035,.03,0),(0,.010,.006),(-.035,.03,0)],'gold','S2',.005)
def t_saltplate(f,sex):
    t_plate(f,sex,'salt','steel',.122 if sex=='m' else .104); J=f.J; rn=np.random.default_rng(3)
    for q,c in LR: a=J(c+'a'); crystals(f,[(a+A(q*(.045*i-.01),.085-.014*i,z),(q*(.25+.3*i),1,z*4)) for i in range(3) for z in (-.045,.03)],'glass' if q>0 else 'salt',c+'a',.15,.024,q+3)
    crystals(f,[(J('S2')+A(x,.11,.13),(x*4,.6,.7)) for x in (-.07,0,.07)],'salt','S2',.075,.020,8); gem(f,J('S2')+A(0,.0,.185 if sex=='m' else .165),.030,'S2','glass')
def t_kingsplate(f,sex):
    t_plate(f,sex,'court','crown',.136 if sex=='m' else .116,3,'crown',3); J=f.J; zz=.20 if sex=='m' else .172
    gem(f,J('S2')+A(0,.005,zz),.030,'S2','rune'); [f.tube([J('S2')+A(q*.022,.01,zz),J('S2')+A(q*.085,.045,zz*.86),J('S2')+A(q*.125,.10,zz*.55)],.005,.004,'S2','rune',.001,7) for q in (1,-1)]; f.tube([J('S2')+A(0,-.03,zz*1.0),J('S1')+A(0,-.04,zz*.80)],.005,.004,'S1','rune',.001,5)
    for q,c in LR: a=J(c+'a'); f.blade(a+A(-q*.045,.10,-.01),(q*.15,1,-.1),(0,0,1),[(0,-.10),(.07,-.085),(.11,-.02),(.11,.04),(.05,.09),(0,.09)],.008,'S2','court')
for nm,fn,tr in (('jerkin',t_jerkin,2300),('ringmail',t_ringmail,2600),('cuirass',t_cuirass,3200),('saltplate',t_saltplate,3500),('kingsplate',t_kingsplate,3700)):
    for sx in 'mf': C[f'{nm}_{sx}']=((lambda fn,sx:(lambda f:fn(f,sx)))(fn,sx),dict(tris=tr,tex=512,vox=.0060)); C[f'{nm}_{sx}'][0].m=M0
# ---- gloves (both hands closed round a grip like the hands beneath)
def gl(f,m,cuffm,t=None,sc=1.26): 
    man_(f)
    for q,c,e,h,_,_ in sides(f): hand(f,m,c,q,'fist',sc); f.cap(e+(h-e)*.55,e+(h-e)*1.0,.060,.048,c+'f',cuffm,.006); f.tube([e+(h-e)*.55+A(0,S(a)*.060,Cs(a)*.060) for a in np.linspace(0,6.283,11)],.009,.009,c+'f',t or cuffm,.002,11)
@fig(tris=1900,tex=256)
def hidegloves(f):
    gl(f,'hide','lea','fur'); [[f.spike(e+(h-e)*.56+A(0,S(a)*.055,Cs(a)*.055),(-q*.9,S(a)*.6,Cs(a)*.6),.06,.022,c+'f','fur',4) for a in np.linspace(0,5.5,8)] for q,c,e,h,_,_ in sides(f)]
@fig(tris=2100,tex=512)
def chaingloves(f):
    gl(f,'mail','steel','gold',1.28)
    for q,c,e,h,_,_ in sides(f): f.ell(h+A(q*.050,.020,0),(.050,.018,.050),c+'h','steel',.003); [f.ell(h+A(q*.105,.012,(i-1.5)*.030),(.020,.014,.013),c+'h','steel',.002) for i in range(4)]; f.cap(e+(h-e)*.25,e+(h-e)*.60,.058,.056,c+'f','steel',.004)
@fig(tris=2600,tex=512)
def wargauntlets(f):
    gl(f,'cin','cin','crown',1.36)
    for q,c,e,h,_,_ in sides(f):
        f.cap(e+(h-e)*.15,e+(h-e)*.62,.070,.064,c+'f','cin',.004); [f.tube([e+(h-e)*t+A(0,S(a)*.073,Cs(a)*.073) for a in np.linspace(0,6.283,11)],.008,.008,c+'f','crown',.002,11) for t in (.16,.90)]; f.ell(h+A(q*.050,.028,0),(.056,.020,.056),c+'h','cin',.003)
        [f.horn([e+(h-e)*(.25+.22*i)+A(0,.055,-.02),e+(h-e)*(.20+.22*i)+A(0,.105,-.05),e+(h-e)*(.08+.22*i)+A(0,.135,-.085)],.020,.002,c+'f','crown',5,4) for i in range(3)]; [f.spike(h+A(q*.112,.018,(i-1.5)*.032),(q*.4,1,0),.030,.013,c+'h','crown',4) for i in range(4)]
# ---- boots
def bt(f,m,shin,t,top=.20,sc=1.16,r=.072):
    man_(f)
    for q,c,_,_,l,t_ in sides(f): foot(f,m,c,q,'boot',sc); f.cap(l+(t_-l)*top,l+(t_-l)*.98,r,r*.86,c+'l',shin,.008); f.tube(ring(l+(t_-l)*top,r+.002,13),.010,.010,c+'l',t,.002,13)
@fig(tris=1200,tex=256)
def wraps(f):
    bt(f,'hide','lea','strap',.34,1.13,.064)
    for q,c,_,_,l,t_ in sides(f): [f.tube([l+(t_-l)*(u+.05*i/8)+A(S(a)*.066,0,Cs(a)*.066) for i,a in enumerate(np.linspace(0,6.283,9))],.008,.008,c+'l','fur' if 0 else 'quilt',.002,9) for u in (.40,.50,.60,.70,.80)]
@fig(tris=1700,tex=512)
def greaves(f):
    bt(f,'steel','steel','gold',.16,1.20,.076)
    for q,c,_,_,l,t_ in sides(f): f.ell(l+A(0,.010,.026),(.070,.076,.064),c+'l','steel',.004); f.spike(l+A(0,.012,.080),(0,.3,1),.045,.022,c+'l','gold',4); f.cap(l*.85+t_*.15+A(0,0,.068),l*.15+t_*.85+A(0,0,.058),.016,.009,c+'l','gold',.006); f.tube(ring(l+(t_-l)*.90,.072,13),.010,.010,c+'l','gold',.002,13); [f.ell(t_+A(0,.018-.012*i,.040+.032*i),(.056,.040,.026),c+'t','steel',.003) for i in range(3)]
@fig(tris=2300,tex=512)
def marchboots(f):
    bt(f,'court','court','crown',.12,1.28,.082)
    for q,c,_,_,l,t_ in sides(f):
        f.ell(l+A(0,.012,.030),(.076,.084,.070),c+'l','court',.004); f.horn([l+A(0,.02,.085),l+A(0,.085,.125),l+A(0,.155,.105)],.026,.003,c+'l','crown',5,4); [f.blade(l+(t_-l)*(.25+.2*i)+A(q*.072,0,-.01),(q*.7,.65,-.55),(0,.3,1),[(0,-.022),(.05,-.018),(.10,0),(.05,.018),(0,.022)],.005,c+'l','crown') for i in range(3)]
        f.cap(l*.80+t_*.20+A(0,0,.076),l*.2+t_*.8+A(0,0,.064),.007,.005,c+'l','rune',.002); f.tube(ring(l+(t_-l)*.90,.078,13),.012,.012,c+'l','crown',.002,13); f.spike(t_+A(0,.0,-.055),(0,.25,-1),.07,.018,c+'t','crown',4); [f.ell(t_+A(0,.022-.012*i,.040+.034*i),(.062,.044,.028),c+'t','court',.003) for i in range(3)]
# ---- belts, worn over coat and robe
@fig(tris=700,tex=256)
def sash(f):
    man_(f); belt(f,'crim',r=.172,dz=.86,y=.055,w=.030); J=f.J; f.ell(J('H')+A(.105,.050,.118),(.030,.030,.024),'H','crim',.01); [f.rag(J('H')+A(.105+.02*i,.045,.130),J('H')+A(.135+.035*i,-.30+.06*i,.175),.026,.040,'Lu','crim',i+2,2,4,n=(.4,0,1),torn=.2) for i in range(2)]
@fig(tris=1100,tex=256)
def studded(f):
    man_(f); belt(f,'hide',r=.174,dz=.86,y=.055,w=.030,buckle='steel'); J=f.J; [f.ell(J('H')+A(S(a)*.203,.055,Cs(a)*.178),(.010,.010,.010),'H','steel',.001) for a in np.linspace(.35,5.93,15)]; f.box(J('H')+A(-.155,.0,.10),(.036,.045,.026),'H','hide',.006,rot=(0,-50,0),rd=.012)
@fig(tris=1900,tex=512)
def platebelt(f):
    man_(f); belt(f,'court',r=.176,dz=.87,y=.055,w=.034); J=f.J; f.ell(J('H')+A(0,.055,.180),(.058,.052,.024),'H','crown',.003); gem(f,J('H')+A(0,.055,.196),.024,'H','rune')
    for i in range(8): a=.55+i*(6.2832-1.1)/7; d=A(S(a),0,Cs(a)); o=J('H')+A(d[0]*.200,.030,d[2]*.175); b='Lu' if d[0]>.45 else 'Ru' if d[0]<-.45 else 'H'; f.blade(o,(d[0]*.28,-1,d[2]*.28),(Cs(a),0,-S(a)),[(0,-.052),(.13,-.056),(.20,0),(.13,.056),(0,.052)],.010,b,'court'); f.blade(o+d*.010,(d[0]*.28,-1,d[2]*.28),(Cs(a),0,-S(a)),[(.115,-.050),(.14,-.046),(.185,0),(.14,.046),(.115,.050),(.160,0)],.006,b,'crown')
def bust(f,m,r=.052): 
    H=f.H/1.9; [f.ell(f.J('S2')+A(q*.052,-.012,.082)*H,A(r,r,r*.85)*H,'S2',m,.035) for q in (1,-1)]
for k,(fn,kw) in C.items():
    if not hasattr(fn,'m'): fn.m=M0
