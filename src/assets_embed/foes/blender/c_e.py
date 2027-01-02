"""Cinderkit, the hero's companion: a young ember fox that trots and runs on its own four legs (v144)."""
from rigs import *; from mats import V,D
import rigs
C={}
def cinderkit(f):
    hh=.45; quad(f,hh=hh,L=.45,w=.105,neck=(.15,.10)); c,h,sp=f.J('Chest'),f.J('Hips'),f.J('Spine')
    f.ell(c+A(0,-.02,.02),(.108,.135,.16),'Chest','fur',.07); f.ell(sp+A(0,-.005,-.02),(.098,.108,.19),'Spine','fur',.08); f.ell(h+A(0,-.01,0),(.108,.118,.13),'Hips','fur',.07); f.cap(c+A(0,.03,.05),f.J('Head')+A(0,-.01,-.01),.095,.072,'Neck','fur',.06)
    quad_legs(f,'fur',.060,.029,'sock',s=.92)
    o=f.J('Head'); f.ell(o+A(0,.03,.02),(.108,.096,.108),'Head','fur',.04); f.cap(o+A(0,-.005,.08),o+A(0,-.022,.20),.060,.026,'Head','fur',.04); f.ell(o+A(0,-.012,.222),(.021,.018,.018),'Head','dark',.006); f.cap(o+A(0,-.052,.05),o+A(0,-.056,.155),.036,.020,'Jaw','bib',.008)
    for q in (1,-1):
        f.ell(o+A(q*.075,-.02,.045),(.050,.048,.060),'Head','bib',.02); f.ball(o+A(q*.058,.030,.108),(.021,.024,.018),'Head','eye'); f.ell(o+A(q*.060,.056,.100),(.030,.010,.022),'Head','fur',.01,rot=(0,0,-q*14))
        # big ears, a hollow in front with a warm glow
        t=o+A(q*.135,.265,-.035); b=o+A(q*.068,.088,.0); d=t-b; M=look(d,(0,0,1)); X=np.cross(d/np.linalg.norm(d),A(0,0,1)); X/=np.linalg.norm(X); 
        for W_,z,m in ((.060,-.012,'fur'),(.036,.014,'ember')):
            P=[b-X*W_+A(0,0,z),b+X*W_+A(0,0,z),b+d*.55+X*W_*.72+A(0,0,z-.006),t*(.96 if m=='ember' else 1)+b*(.04 if m=='ember' else 0),b+d*.55-X*W_*.72+A(0,0,z-.006)]; back=[(p+b+d*.4)/2-A(0,0,.035 if m=='fur' else .006) for p in P]
            f.mesh(P+back,[(0,1,2,3,4),(9,8,7,6,5)]+[(i,(i+1)%5+0,(i+1)%5+5,i+5)[::-1] for i in range(5)],m,'Head')
        for i in range(3): f.spike(o+A(q*.100,-.005-.022*i,.01-.012*i),(q*.8,-.35-.2*i,-.75),.085,.022,'Head','bib',4,.3,.5)
    # chest ruff and the soft coat along the back
    rn=np.random.default_rng(4)
    for i in range(15): a=rn.uniform(-1,1); f.spike(c+A(S(a)*.085,-.005-.085*abs(Cs(a*1.2))+rn.uniform(-.02,.05),.115+.03*Cs(a)),(S(a)*.5,-1,.35),.105*rn.uniform(.8,1.2),.026,'Chest','bib',4,.3,.6)
    t=f.J('Hips')+A(0,.045,-.11); pts=[t,t+A(0,-.01,-.13),t+A(0,.05,-.28),t+A(0,.20,-.42),t+A(0,.38,-.46)]; ch=f.chain('tail','Hips',pts,5,amp=13,freq=1.5,trail=.12,ax='xz')
    q=[f.pos[x] for x in ch]; f.layer('tail',.05); f.cap(q[0],q[1],.040,.062,ch[0],'fur',.03); f.cap(q[1],q[2],.062,.088,ch[1],'fur',.04); f.cap(q[2],q[3],.088,.086,ch[2],'tailm',.04); f.cap(q[3],q[4],.086,.052,ch[3],'flame',.04); f.cap(q[4],q[5],.050,.014,ch[4],'flame',.03); f.layer('body')
    for i in range(26):
        u=rn.uniform(.25,1); k=min(4,int(u*5)); p=q[k]*(1-(u*5-k))+q[min(5,k+1)]*(u*5-k); a=rn.uniform(0,6.28); d=q[min(5,k+1)]-q[k]; d/=np.linalg.norm(d); N=look(d); n=N[:,0]*Cs(a)+N[:,1]*S(a); f.spike(p+n*.045,n*.55+d*1.1,.12*rn.uniform(.8,1.3),.027,ch[k],'flame' if u>.62 else 'tailm' if u>.45 else 'fur',4,.3,.6)
    mk=f.mk
    def both():
        B=bake_hold(mk); CL=dict(B)
        def sit(t,s,p):
            b=S(2*PI*t); p('Root',0,-.155+.004*b,-.05); s('Root',-34+b*.6)
            for q_,c_ in LR: s('F'+c_+'0',30,0,0); s('F'+c_+'1',2); s('F'+c_+'2',0); s('H'+c_+'0',-34,q_*10,q_*6); s('H'+c_+'1',100); s('H'+c_+'2',-90); s('H'+c_+'3',58)
            s('Spine',4); s('Chest',4); s('Neck',12-b*1.5,10*S(2*PI*t+.6)); s('Head',16+b,16*S(2*PI*t),7*S(2*PI*t*2+1)); s('Jaw',3)
        CL['Sit']=(3.6,sit); rigs.bake(f,CL)
    f.mk=both
def bake_hold(mk):
    """the clip table of a four-legged body, before it is written out"""
    old,got=rigs.bake,{}; rigs.bake=lambda f,c,fps=14: got.update(c)
    try: mk()
    finally: rigs.bake=old
    for k in ('Attack','Hit','Death'): got.pop(k,None)
    return got
cinderkit.m=dict(fur=V('fur',c0='#6a3218',c1='#d06a30',c2='#96401c',edge='#e89050',grad=('#241210',.0,.26)),sock=V('fur',c0='#1a1010',c1='#40261e',edge='#6a4030'),bib=V('fur',c0='#a88868',c1='#f2dcb8',edge='#fff4dc'),tailm=V('fur',c0='#8a3010',c1='#f08030',edge='#ffc060',glow=('#ff6a14',.9,0)),
    flame=V('lava',c0='#e05010',c1='#ffb040',glow=('#ff8a20',1.5,0)),ember=V('fur',c0='#c05020',c1='#ffa050',glow=('#ff7a20',1.3,0)),eye=V('eye',c0='#ffb030',c1='#ffe080',glow=('#ffc040',2.2,0)))
cinderkit.d=dict(fur=D['fur'](.005),bib=D['fur'](.005),tailm=D['fur'](.008))
C['cinderkit']=(cinderkit,dict(h=.62,run=4.6,tris=2300,tex=512,shots=[('Sit',.1,(.8,-1,.4)),('Sit',.1,(1,-.05,.1)),('Run',.3,(.7,.9,1))]))
