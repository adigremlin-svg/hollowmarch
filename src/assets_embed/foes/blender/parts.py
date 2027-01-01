"""Body parts shared by the creatures: torsos, limbs, heads, armour, weapons. q=+1 left side, -1 right side."""
from foe_kit import *
LR=((1,'L'),(-1,'R'))
def torso(f,m,ch=.17,wa=.12,hp=.13,dz=.72,belly=0,pec=.5,k=.06,abs_=0,z=0):
    H=f.H/1.9; h,s,s1,s2,n=f.J('H'),f.J('S'),f.J('S1'),f.J('S2'),f.J('N')
    f.ell(h+A(0,-.02,0)*H,A(hp,.11,hp*dz)*H,'H',m,k); f.ell(s+A(0,.01,0)*H,A(wa,.11,wa*dz)*H,'S',m,k); f.ell(s1,A((wa+ch)/2,.12,(wa+ch)/2*dz)*H,'S1',m,k); f.ell(s2+A(0,.03,-.005)*H,A(ch,.15,ch*dz)*H,'S2',m,k)
    f.cap(f.J('La')+A(-.02,0,0)*H,f.J('Ra')+A(.02,0,0)*H,.062*H*(ch/.17),.062*H*(ch/.17),'S2',m,k)
    for q,c in LR:
        if pec: f.ell(s2+A(q*ch*.48,.04,ch*dz*.72)*H,A(ch*.50,.075,.045*pec*2)*H,'S2',m,.03*H)
        f.ell(s2+A(q*ch*.55,.03,-ch*dz*.7)*H,A(ch*.48,.12,.05)*H,'S2',m,.04*H)     # shoulder blades
        f.cap(f.J('N')+A(0,.01,-.02)*H,f.J(c+'a')+A(-q*.02,.02,-.01)*H,.05*H,.045*H,'S2',m,.04*H)   # trapezius
        if abs_:
            for i in range(3): f.ell(s+A(q*.035,.11-.07*i,wa*dz*.93)*H,A(.034,.036,.022)*H,'S' if i else 'S1',m,.012*H)
    if belly: f.ell(s+A(0,.02,belly*.55)*H,A(wa+belly*.7,.13+belly*.55,wa*dz+belly*.6)*H,'S',m,.06*H)
    f.cap(n+A(0,-.03,0)*H,f.J('HD')+A(0,.01,0)*H,.06*H,.052*H,'N',m,.03*H)
def arm(f,m,c,q,u=.055,w=.036,mf=None,k=.03,delt=1.25,bi=1):
    H=f.H/1.9; a,e,h=f.J(c+'a'),f.J(c+'f'),f.J(c+'h'); mf=mf or m
    f.ell(a+A(q*.02,.008,0)*H,A(.075,u*delt,u*delt)*H,c+'a',m,k*H); f.cap(a,e,u*H,u*.78*H,c+'a',m,k*H)
    if bi: f.ell((a+e)/2+A(0,0,.018)*H,A(.075,u*.85,u*.85)*H,c+'a',m,k*H); f.ell((a+e)/2+A(0,.004,-.022)*H,A(.085,u*.8,u*.8)*H,c+'a',m,k*H)
    f.cap(e,h,u*.74*H,w*H,c+'f',mf,k*H); f.ell(e+(h-e)*.28+A(0,.004,.004)*H,A(.085,u*.88,u*.84)*H,c+'f',mf,k*H)
def leg(f,m,c,q,u=.085,w=.045,ms=None,k=.035,calf=1):
    H=f.H/1.9; a,e,h=f.J(c+'u'),f.J(c+'l'),f.J(c+'t'); ms=ms or m
    f.cap(a+A(0,.02,0)*H,e,u*H,u*.66*H,c+'u',m,k*H); f.ell(a+(e-a)*.38+A(q*.01,0,.012)*H,A(u*.98,.15,u*.98)*H,c+'u',m,k*H); f.ell(e+A(0,.005,.02)*H,A(.05,.055,.045)*H*(u/.085),c+'l',ms,k*H)
    f.cap(e,h,u*.62*H,w*H,c+'l',ms,k*H); f.ell(e+(h-e)*.3+A(0,0,-.022)*H,A(u*.68,.12,u*.68*calf)*H,c+'l',ms,k*H)
def foot(f,m,c,q,kind='toes',s=1,mc='claw'):
    H=f.H/1.9*s; h,t=f.J(c+'t'),f.J(c+'o'); L=t[2]-h[2]
    if kind=='boot': f.cap(h+A(0,.01,0)*H,t+A(0,.012,0)*H,.052*H,.045*H,c+'t',m,.03*H); f.ell(t+A(0,.012,.03)*H,A(.05,.036,.07)*H,c+'o',m,.03*H); return
    f.cap(h+A(0,.012,-.02)*H,t+A(0,.006,0)*H,.046*H,.034*H,c+'t',m,.03*H)
    if kind=='hoof': f.cap(h+A(0,-.005,.03)*H,h+A(0,-.03,.075)*H,.05*H,.056*H,c+'t',mc,.01); return
    for i in range(3):
        d=A((i-1)*.032,-.004,.075-.012*abs(i-1))*H; f.cap(t,t+d,.026*H,.019*H,c+'o',m,.02*H)
        if kind=='claw': f.horn([t+d*.9+A(0,.008,0)*H,t+d*1.5+A(0,.012,0)*H,t+d*2.0+A(0,-.012,0)*H],.014*H,.002,c+'o',mc,4,3)
def hand(f,m,c,q,kind='open',s=1,mc='claw',cl=.07):
    """open: clawed fingers; fist: closed around a grip that runs along z under the palm"""
    H=f.H/1.9*s; h=f.J(c+'h'); f.ell(h+A(q*.045,0,0)*H,A(.055,.024,.043)*H,c+'h',m,.02*H)
    for i in range(4):
        z=(i-1.5)*.024*H; b=h+A(q*.085*H,.002*H,z)
        if kind=='fist': f.tube([b,b+A(q*.035,-.018,0)*H,b+A(q*.022,-.055,0)*H,b+A(-q*.012,-.055,0)*H],.0155*H,.013*H,c+'h',m,.006,7)
        else:
            j=b+A(q*.045*H,.012*H,z*.5); e=j+A(q*.04*H,-.02*H,z*.5); f.cap(b,j,.015*H,.013*H,c+'h',m,.008); f.cap(j,e,.013*H,.010*H,c+'h',m,.006)
            if mc: f.horn([e-A(q*.008,0,0)*H,e+A(q*cl*.5,-.008,0)*H,e+A(q*cl*.9,-cl*.5,0)*H],.0105*H,.0015,c+'h',mc,4,3)
    b=h+A(q*.025,-.01,.038)*H; f.tube([b,b+A(q*.03,-.02,.03)*H,b+A(q*.05,-.045 if kind=='fist' else -.03,.02 if kind=='fist' else .045)*H],.016*H,.012*H,c+'h',m,.008)
def grip(f,c='R'): q=1 if c=='L' else -1; H=f.H/1.9; return f.J(c+'h')+A(q*.092*H,-.030*H,0)
def eyes(f,c,r,m='eye',dx=.035,bone='HD'):
    for q in (1,-1): f.ball(np.array(c)+A(q*dx,0,0),r,bone,m)
# ---- heads. o: centre of the skull
def hc(f,y=.10,z=.02): H=f.H/1.9; return f.J('HD')+A(0,y,z)*H
def skull(f,m='bone',s=1,jaw=.03,teeth=True,dark='dark',eye='eye',o=None,bone='HD',er=.014):
    o=hc(f,.11,.015) if o is None else np.array(o); K=s*f.H/1.9; P=lambda *v:o+A(*v)*K
    f.ell(P(0,.03,-.015),A(.088,.088,.105)*K,bone,m,.03*K); f.ell(P(0,-.02,.045),A(.062,.062,.055)*K,bone,m,.03*K); f.box(P(0,-.062,.066),A(.036,.026,.032)*K,bone,m,.02*K,rd=.015*K)
    for q in (1,-1):
        f.cap(P(q*.062,-.018,.055),P(q*.078,-.012,-.02),.017*K,.013*K,bone,m,.014*K); f.cap(P(q*.02,.020,.088),P(q*.066,.024,.064),.016*K,.014*K,bone,m,.014*K)
        f.ell(P(q*.034,-.010,.092),A(.024,.021,.034)*K,bone,dark,.006*K,'-')
    f.ell(P(0,-.040,.100),A(.011,.018,.02)*K,bone,dark,.004*K,'-')
    f.tube([P(.062,-.05-jaw*.3,-.005),P(.052,-.095-jaw,.045),P(0,-.105-jaw,.088),P(-.052,-.095-jaw,.045),P(-.062,-.05-jaw*.3,-.005)],.017*K,.017*K,bone,m,.012*K,9)
    if teeth:
        for i in range(6): x=(i-2.5)*.0125; f.box(P(x,-.088,.092-abs(x)*.5),A(.0048,.011,.005)*K,bone,m,.001,rd=.002*K); f.box(P(x,-.089-jaw,.094-abs(x)*.7),A(.0048,.010,.005)*K,bone,m,.001,rd=.002*K)
    if eye: eyes(f,P(0,-.010,.078),er*K,eye,.034*K,bone)
def face(f,m,s=1,jaw=.0,brow=1,nose=1,eye='eye',dark='dark',er=.011,ears=0,snout=0,o=None,fang=0,mt='claw',mouth=.012,wide=1):
    """a fleshy head: zombies, demons, hags"""
    o=hc(f,.10,.015) if o is None else np.array(o); K=s*f.H/1.9; P=lambda x,y,z:o+A(x*wide,y,z)*K
    f.ell(P(0,.03,-.015),A(.085*wide,.092,.105)*K,'HD',m,.03*K); f.ell(P(0,-.035,.035),A(.066*wide,.075,.062)*K,'HD',m,.03*K); f.ell(P(0,-.088-jaw*.6,.055+snout*.4),A(.048*wide,.032,.045+snout*.4)*K,'HD',m,.025*K)
    if snout: f.cap(P(0,-.03,.06),P(0,-.045,.10+snout),.042*K,.03*K,'HD',m,.03*K)
    for q in (1,-1):
        f.cap(P(q*.012,.018,.096),P(q*.062,.030,.072),.0155*K*brow,.013*K*brow,'HD',m,.012*K); f.cap(P(q*.05,-.03,.07),P(q*.07,-.01,.01),.021*K,.016*K,'HD',m,.018*K); f.ell(P(q*.033,-.003,.098),A(.020,.014,.022)*K,'HD',dark,.008*K,'-')
        if ears: f.horn([P(q*.075,0,-.01),P(q*(.10+ears*.4),.03,-.03),P(q*(.10+ears),.05+ears*.4,-.06)],.030*K,.003*K,'HD',m,4,4,0,.4)
        if fang: f.horn([P(q*.026,-.085-jaw,.092+snout),P(q*.032,-.085+fang*.4,.108+snout),P(q*.030,-.075+fang,.104+snout)],.010*K,.0015,'HD',mt,4,3)
    if nose>0: f.cap(P(0,.01,.10),P(0,-.032,.112+.02*nose+snout),.010*K,.016*K*min(nose,1.4),'HD',m,.012*K)
    else: f.ell(P(0,-.028,.11+snout),A(.012,.012,.015)*K,'HD',dark,.004*K,'-')
    f.ell(P(0,-.066-jaw*.4,.098+snout),A(.036*wide,mouth+jaw*.5,.030)*K,'HD',dark,.008*K,'-')
    if jaw>.015:
        for i in range(5): x=(i-2)*.013; f.spike(P(x,-.050,.100+snout-abs(x)*.5),(0,-1,.05),.022*K,.005*K,'HD',mt,4); 
        for i in range(4): x=(i-1.5)*.014; f.spike(P(x,-.082-jaw*.9,.098+snout-abs(x)*.6),(0,1,.05),.018*K,.005*K,'HD',mt,4)
    if eye: eyes(f,P(0,-.002,.083),er*K,eye,.033*K)
def hood(f,m,s=1,dark='dark',tip=.05,o=None,deep=.5,bone='HD'):
    o=hc(f,.10,0) if o is None else np.array(o); K=s*f.H/1.9; P=lambda *v:o+A(*v)*K
    f.ell(P(0,.02,-.015),A(.125,.15,.145)*K,bone,m,.04*K); f.cap(P(0,.10,-.05),P(0,.13+tip*.3,-.10-tip),.07*K,.025*K,bone,m,.05*K); f.cap(P(0,-.10,-.02),P(0,-.16,-.01),.125*K,.165*K,bone,m,.05*K,flat=(1,1,.8))
    f.tube([P(.085,-.10,.085),P(.095,.03,.11),P(.05,.125,.115),P(0,.15,.11),P(-.05,.125,.115),P(-.095,.03,.11),P(-.085,-.10,.085)],.020*K,.020*K,bone,m,.018*K,11); f.ell(P(0,-.005,.10),A(.078,.115,.10*deep*2)*K,bone,dark,.012*K,'-')
def ribs(f,m,n=5,ch=.15,dz=.72,r=.012,k=.006,spine=True,pel=True):
    """bare ribcage, spine and pelvis"""
    H=f.H/1.9; s1,s2=f.J('S1'),f.J('S2'); top=f.J('N')[1]-.05*H; bot=s1[1]+.01*H; cz=s2[2]-.01*H
    for i in range(n):
        t=i/(n-1); y=top+(bot-top)*t; w=ch*(.72+.42*math.sin(min(1,t*1.15+.18)*2.2))*H; b='S2' if t<.7 else 'S1'
        for q in (1,-1): f.tube([(q*.012*H,y+.02*H,cz-w*dz*.85),(q*w*.75,y+.022*H,cz-w*dz*.62),(q*w,y,cz),(q*w*.78,y-.035*H,cz+w*dz*.72),(q*.024*H,y-.04*H*(1-t*.9),cz+w*dz*.92)],r*H,r*.82*H,b,m,k,8)
    f.cap((0,top-.0*H,cz+ch*.66*H),(0,(top+bot)/2-.03*H,cz+ch*.72*H),.02*H,.014*H,'S2',m,.01,flat=(1.3,1,.6))
    if spine:
        y0=f.J('H')[1]; N=11
        f.tube([(0,y0,cz-.03*H),(0,s1[1],cz-.065*H),(0,f.J('HD')[1]+.02*H,cz-.02*H)],.024*H,.020*H,['H','S','S','S1','S1','S2','S2','S2','N'],m,.006,10)
        for i in range(N): y=y0+(f.J('HD')[1]-y0)*i/(N-1); b=['H','S','S','S1','S1','S1','S2','S2','S2','N','N'][i]; z=cz-.06*H*(1 if 2<i<8 else .5); f.ell((0,y,z),A(.036,.027,.032)*H,b,m,.008); f.box((0,y-.005*H,z-.03*H),A(.007,.012,.018)*H,b,m,.006,rd=.004)
    for q,c in LR: f.cap((q*.01,top+.03*H,cz+.05*H),f.J(c+'a')+A(-q*.01,.01,.01)*H,.014*H,.014*H,'S2',m,.01); f.ell(s2+A(q*.085,.05,-.085)*H,A(.055,.075,.012)*H,'S2',m,.01,rot=(8,q*-18,0))
    if pel:
        h=f.J('H')
        for q,c in LR: f.ell(h+A(q*.06,-.01,-.01)*H,A(.062,.062,.03)*H,'H',m,.014,rot=(0,q*35,q*-20)); f.ell(h+A(q*.035,-.065,.02)*H,A(.03,.03,.025)*H,'H',m,.014)
def bones_arm(f,m,c,q,r=.021): 
    H=f.H/1.9;a,e,h=f.J(c+'a'),f.J(c+'f'),f.J(c+'h'); f.ell(a,.034*H,c+'a',m,.01); f.cap(a,e,r*H,r*.85*H,c+'a',m,.008); f.ell(e,A(.032,.03,.03)*H,c+'f',m,.01)
    for z in (-.013,.013): f.cap(e+A(0,0,z)*H,h+A(0,0,z*.8)*H,r*.62*H,r*.55*H,c+'f',m,.006)
    f.ell(h,A(.028,.02,.028)*H,c+'h',m,.01)
def bones_leg(f,m,c,q,r=.026):
    H=f.H/1.9;a,e,h=f.J(c+'u'),f.J(c+'l'),f.J(c+'t'); f.ell(a,.04*H,c+'u',m,.01); f.cap(a,e,r*H,r*.82*H,c+'u',m,.008); f.ell(e+A(0,0,.008)*H,A(.040,.036,.040)*H,c+'l',m,.012); f.ell(e+A(0,.005,.038)*H,A(.022,.026,.014)*H,c+'l',m,.006); f.cap(e,h,r*.86*H,r*.72*H,c+'l',m,.008); f.cap(e+A(q*.02,-.02,-.01)*H,h+A(q*.018,0,0)*H,r*.4*H,r*.4*H,c+'l',m,.006)
# ---- armour (solid plates laid over the body)
def plate_chest(f,m,ch=.19,trim=None,dz=.8,fauld=True,k=.012):
    H=f.H/1.9; s2,s1,h=f.J('S2'),f.J('S1'),f.J('H')
    f.ell(s2+A(0,.0,.0)*H,A(ch,.185,ch*dz)*H,'S2',m,k,cut=((0,1,0),.115*H)); f.ell(s2+A(0,.0,ch*dz*.5)*H,A(ch*.72,.15,ch*.52)*H,'S2',m,.03*H,cut=((0,1,0),.10*H)); f.ell(s1+A(0,-.03,.0)*H,A(ch*.80,.13,ch*dz*.84)*H,'S1',m,k)
    if trim: f.tube([s2+A(-ch*.62,.105,ch*.35)*H,s2+A(0,.05,ch*1.02)*H,s2+A(ch*.62,.105,ch*.35)*H],.014*H,.014*H,'S2',trim,.004,8); f.cap(s2+A(0,.05,ch*.99)*H,s1+A(0,-.04,ch*dz*.9)*H,.013*H,.010*H,'S2',trim,.004)
    if fauld:
        for i in range(3):
            y=h[1]+(.10-.065*i)*H; r=ch*(.80+.06*i); f.skirt(y+.03*H,y-.045*H,(r*.93*H,r*dz*.95*H),(r*1.04*H,r*dz*1.08*H),'H' if i else 'S',m,.004,z=h[2],folds=3,fd=.01)
def pauldron(f,m,c,q,r=.10,n=3,trim=None,spikes=0,ms=None,lift=.02):
    H=f.H/1.9; a=f.J(c+'a')
    for i in range(n): o=a+A(q*(.0+.042*i),lift-.012*i,0)*H; rr=r*(1-.10*i)*H; f.ell(o,A(rr*.78,rr,rr*1.02),c+'a',m,.004,cut=[((0,-1,0),.028*H),((-q,0,0),.03*H)] if i else ((0,-1,0),.02*H))
    if trim: f.tube([a+A(q*.02,-.01,r*1.0)*H,a+A(q*.03,lift+r*.72,r*.72)*H,a+A(q*.035,lift+r*1.0,0)*H,a+A(q*.03,lift+r*.72,-r*.72)*H,a+A(q*.02,-.01,-r*1.0)*H],.011*H,.011*H,c+'a',trim,.003,9)
    for i in range(spikes): an=(i-(spikes-1)/2)*.75; d=A(q*.45,math.cos(an),math.sin(an)); f.horn([a+A(q*.02,lift,0)*H+d*r*.85*H,a+A(q*.03,lift,0)*H+d*(r*1.35)*H,a+A(q*.0,lift+.03,0)*H+d*(r*1.9)*H],.022*H,.002,c+'a',ms or m,5,3)
def vambrace(f,m,c,q,r=.058,trim=None):
    H=f.H/1.9; e,h=f.J(c+'f'),f.J(c+'h'); f.cap(e+(h-e)*.22,e+(h-e)*.86,r*H,r*.86*H,c+'f',m,.004); f.ell(e+A(0,.0,0)*H,A(.058,.056,.058)*H*(r/.058),c+'f',trim or m,.004)
    if trim: f.cap(e+(h-e)*.84,e+(h-e)*.92,r*.98*H,r*1.0*H,c+'f',trim,.003)
def greave(f,m,c,q,r=.066,trim=None,knee=True):
    H=f.H/1.9; e,h=f.J(c+'l'),f.J(c+'t'); f.cap(e+(h-e)*.16,e+(h-e)*.90,r*H,r*.9*H,c+'l',m,.004)
    if knee: f.ell(e+A(0,.01,.025)*H,A(.062,.070,.058)*H*(r/.066),c+'l',trim or m,.004); f.spike(e+A(0,.01,.07)*H,(0,.25,1),.05*H,.022*H,c+'l',trim or m,4)
def cuisse(f,m,c,q,r=.10):
    H=f.H/1.9; a,e=f.J(c+'u'),f.J(c+'l'); f.cap(a+(e-a)*.08,a+(e-a)*.78,r*H,r*.82*H,c+'u',m,.006)
def belt(f,m,r=.15,dz=.75,y=.05,w=.022,buckle=None):
    H=f.H/1.9; h=f.J('H'); pts=[h+A(math.cos(a)*r,y,math.sin(a)*r*dz)*H for a in np.linspace(0,2*math.pi,13)]; f.tube(pts,w*H,w*H,'H',m,.003,13)
    if buckle: f.box(h+A(0,y,r*dz+.012)*H,A(.034,.030,.014)*H,'H',buckle,.003)
def skirtflaps(f,m,n=5,L=.34,r=.15,dz=.75,seed=1,w=.05,y=.03,zig=.3):
    """separate torn strips from the belt; each follows the thigh below it"""
    H=f.H/1.9; h=f.J('H')
    for i in range(n):
        a=2*math.pi*(i+.5)/n; d=A(math.cos(a),0,math.sin(a)); o=h+A(d[0]*r,y,d[2]*r*dz)*H; b='Lu' if d[0]>.35 else 'Ru' if d[0]<-.35 else 'H'; l=L*(.8+.35*((i*7+seed)%5)/5); f.rag(o,o+A(d[0]*.05,-l,d[2]*.06)*H,w*H,w*1.15*H,b,m,seed+i,3,3,n=(d[0],0,d[2]),belly=.01,torn=zig)
# ---- weapons: along +z from the fist
def sword(f,c='R',L=.95,w=.045,m='steel',mg='gold',mh='leather',notch=0,curve=0,at=None):
    g=grip(f,c) if at is None else at; b=c+'h'; e=.085; f.horn([g+A(0,0,-.10),g+A(0,0,e)],.015,.014,b,mh,6,1,0); f.ball(g+A(0,0,-.115),(.022,.022,.022),b,mg); f.blade(g+A(0,0,e),(0,0,1),(0,1,0),[(-.012,-.12),(.022,-.125),(.03,0),(.022,.125),(-.012,.12)],.016,b,mg)
    up=[];dn=[]; n=6
    for i in range(n+1):
        t=i/n; x=t*L*.86; ww=w*(1-.25*t); cy=curve*t*t; nt=(notch if i%2 and notch else 0); up.append((x,cy+ww-nt*.6)); dn.append((x,cy-ww+nt))
    prof=dn+[(L,curve)]+up[::-1]; f.blade(g+A(0,0,e+.015),(0,0,1),(0,1,0),prof,.0105,b,m)
def axe(f,c='R',L=.75,m='steel',mh='wood',s=1,double=False,back=.25,at=None):
    g=grip(f,c) if at is None else at; b=c+'h'; f.horn([g+A(0,0,-back),g+A(0,.01,L*.5),g+A(0,0,L)],.018,.017,b,mh,6,3,0); o=g+A(0,0,L*.86)
    for q in ((1,-1) if double else (-1,)):
        f.blade(o,(0,0,1),(0,q,0),[(-.045*s,0),(-.05*s,.06*s),(-.15*s,.17*s),(-.11*s,.215*s),(0,.245*s),(.13*s,.215*s),(.17*s,.16*s),(.06*s,.06*s),(.05*s,0)],.022,b,m)
    if not double: f.spike(o+A(0,.01,0),(0,1,0),.13*s,.026*s,b,m,4)
def pole(f,c='R',L=1.35,back=.65,r=.016,m='wood',at=None,bend=0): 
    g=grip(f,c) if at is None else at; f.horn([g+A(0,0,-back),g+A(0,bend,(L-back)*.3),g+A(0,0,L)],r,r*.9,c+'h',m,6,4,.06); return g
def shield_round(f,m='wood',rim='rust',r=.30,c='L',th=.018,boss=True):
    q=1 if c=='L' else -1; e,h=f.J(c+'f'),f.J(c+'h'); o=e+(h-e)*.55+A(0,.062,0)*f.H/1.9; b=c+'f'; f.ell(o+A(0,-.03,0),A(r,.065,r),b,m,.003,cut=((0,-1,0),-.005)); f.tube([o+A(math.cos(a)*r*.985,-.02,math.sin(a)*r*.985) for a in np.linspace(0,2*math.pi,17)],th,th,b,rim,.002,17)
    if boss: f.ell(o+A(0,.02,0),A(.075,.05,.075),b,rim,.004)
def shield_tower(f,m='iron',rim='gold',w=.25,l=.46,c='L'):
    e,h=f.J(c+'f'),f.J(c+'h'); o=e+(h-e)*.6+A(0,.075,0)*f.H/1.9; b=c+'f'; f.box(o,A(w,.022,l),b,m,.004,rd=.02); f.box(o+A(0,.015,0),A(w*.28,.02,l*.96),b,m,.02,rd=.015)
    f.tube([o+A(-w,.01,l),o+A(-w,.01,-l*.8),o+A(0,.01,-l*1.12),o+A(w,.01,-l*.8),o+A(w,.01,l),o+A(0,.012,l*1.03),o+A(-w,.01,l)],.017,.017,b,rim,.003,19); f.ell(o+A(0,.03,-l*.1),A(.07,.045,.09),b,rim,.006)
def cape(f,m,L=1.0,w0=.16,w1=.34,n=4,bone='S2',at=(0,.06,-.15),seed=3,amp=5,trail=.5,torn=.3,nm='cape'):
    H=f.H/1.9; o=f.J(bone)+A(*at)*H; ch=f.chain(nm,bone,[o,o+A(0,-L*.5,-.06)*H,o+A(0,-L,-.14)*H],n,amp=amp,freq=1.3,trail=trail,ax='x'); f.rag(o,o+A(0,-L,-.14)*H,w0*H,w1*H,ch,m,seed,6,n*2,n=(0,0,-1),belly=.05,torn=torn)

def robe(f,m,y1,r0,r1,y0=None,mode='legs',hem=.06,folds=9,fd=.07,z=(0,0),seed=1,n=4,trail=.25,name='robe',amp=4,soft=None):
    """a skirt that follows the thighs (mode legs) or hangs and sways by itself (mode chain)"""
    H=f.H/1.9; h=f.J('H'); y0=h[1]+.07*H if y0 is None else y0; f.layer(name); f.skirt(y0,y1,np.array(r0)*H,np.array(r1)*H,'H',m,.01,z=(h[2]+z[0]*H,h[2]+z[1]*H),hem=hem*H,seed=seed,folds=folds,fd=fd); ix=f.bones.index
    if mode=='legs':
        def w(V):
            W=np.zeros((len(V),len(f.bones))); t=np.clip((y0-V[:,1])/(y0-y1),0,1); sd=np.clip(V[:,0]/(.12*H)*.5+.5,0,1); k=.72*np.clip(t*1.6,0,1); kn=np.clip((t-.55)*1.2,0,.45)
            W[:,ix('Hips')]=1-k; W[:,ix('LeftUpLeg')]=k*sd*(1-kn); W[:,ix('RightUpLeg')]=k*(1-sd)*(1-kn); W[:,ix('LeftLeg')]=k*sd*kn; W[:,ix('RightLeg')]=k*(1-sd)*kn; return W
    else:
        ch=f.chain(name,'H',[(0,y0-.05*H,h[2]),(0,y1,h[2]+z[1]*H)],n,amp=amp,freq=1.4,trail=trail); ys=np.array([f.pos[c][1] for c in ch])
        def w(V):
            W=np.zeros((len(V),len(f.bones))); u=np.clip((ys[0]-V[:,1])/(ys[0]-ys[-1]),0,1)*n; i=np.minimum(u.astype(int),n-1); a=u-i; r=np.arange(len(V)); W[r,[ix(ch[j]) for j in i]]+=1-a; W[r,[ix(ch[j+1]) for j in i]]+=a; top=np.clip((V[:,1]-(y0-.12*H))/(.12*H),0,1); W*=(1-top)[:,None]; W[:,ix('Hips')]+=top; return W
    f.wfn[name]=w; f.layer('body')
def sleeve(f,m,c,q,r0=.06,r1=.11,a0=.5,a1=.95,drop=.10):
    H=f.H/1.9; e,h=f.J(c+'f'),f.J(c+'h'); p=e+(h-e)*a0; o=e+(h-e)*a1; f.cap(f.J(c+'a')+A(q*.05,0,0)*H,p,r0*1.15*H,r0*1.05*H,c+'a',m,.03*H); f.cap(p,o+A(0,-drop*.4,0)*H,r0*H,r1*H,c+'f',m,.02*H,flat=(1,1.1+drop,1)); f.ell(o+A(q*.07,-drop*.4,0)*H,A(.07,r1*.9,r1*.72)*H,c+'f','dark',.01,'-')
def wing(f,q,root,pts,fingers,mb,mm,par='S2',amp=7,atk=-28,seed=1,r=.03,drop=.0,torn=.25):
    """pts: arm joints out to the wrist; fingers: tips that stretch the skin, from the outermost inwards (last one near the body)"""
    nm='wing'+('L' if q>0 else 'R'); P=[np.array(root,float)]+[A(q*x,y,z) for x,y,z in pts]; ch=[]; p=f.b(par)
    for i,x in enumerate(P): p=f.bone(f'{nm}{i}',p,x); ch.append(p)
    f.meta['chains'].append(dict(n=nm,c=len(P)-1,amp=amp,freq=1.1,trail=0,atk=atk,ax='z',sgn=q)); wr=P[-1]
    for i in range(len(P)-1): f.horn([P[i],(P[i]+P[i+1])/2+A(0,.02,-.01),P[i+1]],r*(1-.2*i),r*(.8-.2*i),ch[i],mb,6,3,.05)
    f.horn([wr,wr+A(q*.02,.09,.04),wr+A(q*-.03,.17,.06)],r*.6,.002,ch[-1],'claw',5,4)
    T=[A(q*x,y,z) for x,y,z in fingers]; rn=np.random.default_rng(abs(int(seed)))
    for t in T[:-1]: f.horn([wr,(wr+t)/2+A(q*.05,.05,0),t],r*.5,.004,ch[-1],mb,4,5,.1)
    def g(nu,nv):
        V=[];F=[];k=0
        for a in range(len(T)-1):
            A0=[spline([wr,(wr+T[a])/2+A(q*.05,.05,0),T[a]],nv+1),spline([wr,(wr+T[a+1])/2+A(q*.05,.05,0),T[a+1]],nv+1) if a<len(T)-2 else spline([wr]+P[-2::-1]+[T[a+1]],nv+1)]
            for sd in (.003,-.003):
                for j in range(nv+1):
                    for i in range(nu+1):
                        u=i/nu; s=j/nv; cut=1-(.26+torn*(math.sin(a*5+seed+1)*.5+.5)*.6)*math.sin(u*math.pi)*s; x=A0[0][0]*(1-u)+A0[1][0]*u; e=(A0[0][j]*(1-u)+A0[1][j]*u); V.append(wr+(e-wr)*(cut if a<len(T)-2 or j else 1)+A(0,0,sd-.04*math.sin(u*math.pi)*s))
                o=k; k=len(V); ix=lambda i,j:o+j*(nu+1)+i
                for j in range(nv):
                    for i in range(nu): F.append((ix(i,j),ix(i,j+1),ix(i+1,j+1),ix(i+1,j)) if sd>0 else (ix(i,j),ix(i+1,j),ix(i+1,j+1),ix(i,j+1)))
        return V,F
    V,F=g(3,4); Vh,Fh=g(10,14); f.mesh(V,F,mm,ch,Vh,Fh,f.chainw(ch),two=True)
def crystals(f,pts,m,bone,L,r,seed=1,n=5):
    """pts: [(position, direction)]; clusters of pointed crystals"""
    rn=np.random.default_rng(abs(int(seed)))
    for p,d in pts: f.spike(np.array(p)-np.array(d)*.02,A(*d)+rn.normal(0,.12,3),L*rn.uniform(.6,1.15),r*rn.uniform(.7,1.2),bone,m,n,rn.uniform(.25,.5))
