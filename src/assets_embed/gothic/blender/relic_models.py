"""v141: everything in the dungeons and everything one can touch. Same kit as the towns (town_kit.py): metres, Z up, front to -Y.
w?_ walls of five kinds of dungeon (wc crypt, wg glass vault, wm moss cloister, wf forge, wr rime), 4 m x 3.4 m, the face at y=0;
d_ furniture; q_ chests, shrines, gates and other objects one uses; l_ loot on the ground; j_ things that fly."""
from town_kit import *
pi=math.pi; H=3.4
def ball(b,x,y,z,r,mat,sh=.6,seg=8,k=1,rows=4): b.lathe([(r*math.sin(i/rows*pi)+(.0 if i else .001),r*k*(1-math.cos(i/rows*pi))) for i in range(rows)]+[(0,2*r*k)],seg,mat,sh,x,y,z-r*k)
def cyl(b,x,y,z,r,h,mat,sh=.5,seg=10,r2=None,cap=True): b.lathe([(r,0),(r if r2 is None else r2,h)],seg,mat,sh,x,y,z,cap=cap)
def hoop(b,x,y,z,r,w,mat='iron',sh=.4,seg=12,t=.025): b.lathe([(r+t,0),(r+t,w)],seg,mat,sh,x,y,z,cap=False)
def skull(b,x,y,z,k=.5,rz=0,rx=0,sh=.75):
    with b.at(x,y,z,rz=rz,rx=rx):
        ball(b,0,.03*k,.30*k,.25*k,'bone',sh,7,.92); b.box(0,-.13*k,.0,.26*k,.24*k,.17*k,'bone',sh-.1,tp=.9)
        for q in (-1,1): b.box(q*.095*k,-.215*k,.20*k,.11*k,.03,.10*k,'iron',0)
        b.box(0,-.255*k,.12*k,.05*k,.02,.07*k,'iron',0); b.box(0,-.26*k,.045*k,.2*k,.02,.03*k,'iron',.05)
def bonepile(b,n,w,d,z=0,sk=3,k=.45):
    for _ in range(n):
        a=b.r.uniform(0,pi); l=b.r.uniform(.16,.3); x,y=b.r.uniform(-w,w),b.r.uniform(-d,d); h=z+b.r.uniform(.02,.12); b.beam((x-math.cos(a)*l,y-math.sin(a)*l,h),(x+math.cos(a)*l,y+math.sin(a)*l,h+b.r.uniform(-.03,.06)),.05,None,'bone',b.r.uniform(.4,.8))
    for i in range(sk): skull(b,b.r.uniform(-w*.7,w*.7),b.r.uniform(-d*.7,d*.7),z+.02,k*b.r.uniform(.85,1.1),b.r.uniform(-1,1))
def candle(b,x,y,z,h=.18,r=.035): cyl(b,x,y,z,r,h,'bone',.95,6); b.lathe([(r*1.6,0),(r,.03)],6,'bone',.85,x,y,z)
def chain(b,x,y,z0,z1,k=.05):
    n=max(2,int((z1-z0)/(k*2.2)))
    for i in range(n): b.box(x,y,z0+(z1-z0)*i/n,k*1.3 if i%2 else k*.35,k*.35 if i%2 else k*1.3,(z1-z0)/n*1.05,'iron',.35)
def rubble(b,n,w,d,lo=.12,hi=.34,mat='ashlar',sh=.45,y=0):
    for _ in range(n): b.box(b.r.uniform(-w,w),y+b.r.uniform(-d,d),-.02,b.r.uniform(lo,hi),b.r.uniform(lo,hi*.8),b.r.uniform(lo*.6,hi*.6),mat,sh+b.r.uniform(-.15,.15),rz=b.r.uniform(0,6),rx=b.r.uniform(-.25,.25),bev=.04)
# =============================================================== walls
def panel(b,x0,x1,z0,z1,y=0,mat='ashlar',sh=.5): b.raw([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)],mat,sh)
def wbase(n,w=4,mat='ashlar',sh=.5,cop='ashlar',back=True,plinth=.34,cut=1.1):
    b=B(n,(w,.6),cut=cut)
    if back: panel(b,-w/2,w/2,0,H,0,mat,sh)
    if plinth: b.prism_side(0,w,[(0,0),(-.14,0),(-.14,plinth-.08),(-.05,plinth),(0,plinth)],mat,sh+.08)
    # coping: a lit edge over the dark top of the wall
    b.prism_side(0,w,[(.34,H-.10),(-.04,H-.20),(-.13,H-.08),(-.13,H+.04),(.34,H+.06)],cop,sh+.22); return b
def blocks(b,n,w=4,z0=.45,z1=3.0,mat='ashlar',sh=.5,d=.06):  # single stones that stand proud of the wall
    for _ in range(n): W=b.r.uniform(.45,.85); b.box(b.r.uniform(-w/2+.5,w/2-.5),-d/2,b.r.choice([z0+i*.48 for i in range(int((z1-z0)/.48))]),W,d+b.r.uniform(0,.06),.44,mat,sh+b.r.uniform(-.2,.2),bev=.035)
def pier(b,x,w=.5,d=.22,mat='ashlar',sh=.58,cap=True,top=H-.2):
    b.box(x,-d/2,0,w+.14,d+.12,.42,mat,sh,bev=.04); b.box(x,-d/2+.02,.42,w,d,top-.72,mat,sh)
    if cap: b.box(x,-d/2+.02,top-.32,w+.08,d+.06,.10,mat,sh+.1); b.box(x,-d/2+.02,top-.22,w+.18,d+.14,.22,mat,sh+.15,bev=.04)
def recess(b,x,z,w,h,k=1.0,mat='ashlar',sh=.6,inner='iron',insh=.05,th=.16,n=4,spring=.62,fill=None,out=.13,fillsh=.5):
    """a pointed niche: dark bed, moulded frame standing out"""
    with b.at(x,0,z):
        P=arch_pts(w,h*spring,n,k); O=arch_pts(w+2*th,h*spring,n,k); b.prism(P,-.012,.02,fill or inner,fillsh if fill else insh,caps=(1,0)); b.ring(P,O,-out,.02,mat,sh); return max(p[1] for p in P)
def wc_wall(): b=wbase('wc_wall'); pier(b,-1.98,.52,.2); pier(b,1.98,.52,.2); blocks(b,6); b.box(0,-.05,2.55,3.4,.11,.12,'ashlar',.7); return b
def wc_niche():
    # loculi: the dead lie in the wall
    b=wbase('wc_niche'); pier(b,-1.98,.52,.2); pier(b,1.98,.52,.2)
    for j in range(3):
        for i in (-1,1):
            z=.48+j*.84; b.box(i*.85,-.006,z,1.45,.03,.62,'iron',.03); b.box(i*.85,-.07,z-.10,1.62,.15,.10,'ashlar',.72); b.box(i*.85,-.05,z+.62,1.6,.10,.09,'ashlar',.6)
            if b.r.random()<.8:
                skull(b,i*.85+b.r.choice((-.5,.5)),-.05,z,.62,b.r.uniform(-.4,.4)); [b.beam((i*.85-.35+q*.12,-.06,z+.05+.05*(q%2)),(i*.85+.38,-.07-.02*q,z+.05+.05*(q%2)),.055,None,'bone',b.r.uniform(.45,.75)) for q in range(3)]
            elif b.r.random()<.7: b.box(i*.85,-.05,z,1.3,.1,.5,'ashlar',.45)
    b.box(0,-.07,.36,.2,.14,2.6,'ashlar',.6); return b
def wc_skulls():
    b=wbase('wc_skulls'); pier(b,-1.98,.52,.2); pier(b,1.98,.52,.2)
    for z in (1.1,2.0):
        b.box(0,-.07,z-.10,3.44,.16,.10,'ashlar',.68); b.box(0,-.01,z,3.44,.03,.42,'iron',.04); b.box(0,-.07,z+.40,3.44,.16,.10,'ashlar',.62)
        for i in range(8): skull(b,-1.5+i*.428+b.r.uniform(-.02,.02),-.05,z,.86,b.r.uniform(-.25,.25),sh=b.r.uniform(.55,.85))
    blocks(b,3,z0=.45,z1=.95); return b
def wc_arch():
    b=wbase('wc_arch'); pier(b,-1.98,.52,.2); pier(b,1.98,.52,.2); h=recess(b,0,.34,1.7,2.35,1,out=.2,th=.24,sh=.66)
    for i in range(5): b.beam((-.62+i*.31,-.07,.34),(-.62+i*.31,-.07,.34+h*(1-.42*abs(i-2)/2)),.06,None,'iron',.45)
    for z in (.9,1.7): b.box(0,-.08,z,1.66,.05,.08,'iron',.4)
    b.box(.25,-.12,1.25,.2,.08,.26,'gilt',.4); b.box(0,-.16,.0,2.3,.34,.34,'ashlar',.6,bev=.05); blocks(b,2); return b
def wc_crack():
    b=wbase('wc_crack'); pier(b,-1.98,.52,.2); pier(b,1.98,.52,.2); blocks(b,5)
    P=[(-.7,1.0),(-.35,.7),(.3,.75),(.75,1.2),(.6,1.75),(.15,2.2),(-.45,2.05),(-.85,1.5)]; b.prism(P,-.008,.02,'iron',.02,caps=(1,0))
    for i,(x,z) in enumerate(P): b.box(x*1.16,-.05,z-.16+(z-1.4)*.12,.44,.12,.30,'ashlar',b.r.uniform(.35,.7),ry=b.r.uniform(-.3,.3),bev=.04)
    rubble(b,9,1.1,.22,y=-.35); return b
def half(n,f): b=wbase(n,2); b.box(0,-.05,2.55,2,.11,.12,'ashlar',.7); f(b); return b
def wc_half(): return half('wc_half',lambda b:(blocks(b,2,2),skull(b,0,-.06,1.55,.9),b.box(0,-.07,1.45,.5,.16,.1,'ashlar',.7)))
# ---- glass vaults: tall tracery, cold light, organ pipes
def lancet(b,x,z,w,h,lit=.8,mull=True,out=.14,th=.11):
    k=recess(b,x,z,w,h,1.15,'plaster',.72,th=th,fill='window',out=out,fillsh=lit)
    if mull: b.box(x,-.05,z,.045,.06,k-.02,'iron',.25); [b.box(x,-.05,z+k*q,w,.06,.045,'iron',.25) for q in (.3,.62)]
    return k
def gbase(n,w=4): b=wbase(n,w,'plaster',.34,'plaster'); return b
def shaft(b,x,top=H-.2):  # a cluster of thin columns
    b.box(x,-.1,0,.5,.3,.4,'plaster',.5,bev=.05)
    for q in (-.13,0,.13): cyl(b,x+q,-.14-(0 if q else .07),.4,.065,top-.72,'plaster',.62 if q else .75,6)
    b.lathe([(.16,0),(.27,.22),(.27,.3)],8,'plaster',.72,x,-.10,top-.34)
def wg_wall():
    b=gbase('wg_wall'); shaft(b,-2); shaft(b,2)
    for x in (-.95,0,.95): recess(b,x,.55,.72,2.3,1.15,'plaster',.62,inner='plaster',insh=.18,th=.1)
    return b
def wg_win():
    b=gbase('wg_win'); shaft(b,-2); shaft(b,2)
    for x,h in ((-.95,2.1),(0,2.5),(.95,2.1)): lancet(b,x,.5,.74,h,.85 if x else 1)
    return b
def wg_pipes():
    b=gbase('wg_pipes'); shaft(b,-2); shaft(b,2); b.box(0,-.17,.0,3.1,.34,.62,'planks',.3,bev=.04); b.box(0,-.17,.62,3.2,.38,.1,'gilt',.5)
    for i in range(13): x=-1.38+i*.23; h=1.25+1.0*abs(i-6)/6 if i%13 else 2.2; r=.085; b.lathe([(.03,0),(r,.16),(r,h),(r*.8,h+.02)],8,'gilt' if i%4==0 else 'iron',.75 if i%4==0 else .9,x,-.17,.72); b.box(x,-.17-r*.9,.98,.09,.03,.09,'iron',0)
    return b
def wg_niche():
    b=gbase('wg_niche'); shaft(b,-2); shaft(b,2); recess(b,0,.5,1.3,2.4,1.15,'plaster',.7,inner='iron',insh=.08,th=.18,out=.2)
    with b.at(0,-.14,.5): saint(b,.82)
    for x in (-1.25,1.25): recess(b,x,.75,.5,1.8,1.15,'plaster',.6,inner='plaster',insh=.2,th=.09)
    return b
def saint(b,k=1,mat='plaster',sh=.8):  # a veiled choir figure
    b.box(0,0,0,.62*k,.42*k,.2*k,mat,sh-.2,bev=.03); b.lathe([(.27*k,0),(.2*k,.5*k),(.17*k,.95*k),(.24*k,1.22*k),(.1*k,1.36*k),(.09*k,1.42*k)],9,mat,sh,0,0,.2*k); ball(b,0,-.02*k,1.74*k,.125*k,mat,sh,8,1.15); b.lathe([(.2*k,0),(.16*k,.2*k),(0,.3*k)],8,mat,sh-.12,0,.03*k,1.62*k)
    for q in (-1,1): b.beam((q*.2*k,-.02*k,1.36*k),(q*.16*k,-.2*k,1.1*k),.1*k,None,mat,sh-.05); b.beam((q*.16*k,-.2*k,1.1*k),(0,-.24*k,1.32*k),.085*k,None,mat,sh+.05)
def wg_crack():
    b=gbase('wg_crack'); shaft(b,-2); shaft(b,2); lancet(b,-.95,.5,.74,2.1,.5); recess(b,.95,.5,.74,2.1,1.15,'plaster',.6,inner='iron',insh=.02,th=.1); recess(b,0,.5,.74,2.5,1.15,'plaster',.6,inner='iron',insh=.02,th=.1)
    for _ in range(14): x,y=b.r.uniform(-.5,1.5),b.r.uniform(-.65,-.2); b.lathe([(b.r.uniform(.05,.1),0),(0,b.r.uniform(.15,.5))],4,'ember',b.r.uniform(.5,1),x,y,0)
    return b
def wg_half(): b=gbase('wg_half',2); lancet(b,0,.5,.8,2.3,.7); return b
# ---- the moss cloister
def col(b,x,z0,h,r=.13,y=-.16,mat='masonry',sh=.6): b.box(x,y,z0,r*3,r*3,.14,mat,sh,bev=.03); b.lathe([(r*1.25,0),(r,.08),(r*.94,h-.42),(r*1.1,h-.38),(r*1.7,h-.2)],8,mat,sh,x,y,z0+.14); b.box(x,y,z0+h-.08,r*3.6,r*3.4,.12,mat,sh+.1)
def arcade(b,n,w=4,z=.34,h=1.55,mat='masonry',back=.14):
    s=w/n
    for i in range(n): x=-w/2+(i+.5)*s; recess(b,x,z+.0,s-.34,h+ (s-.34)*.9,.62,mat,.62,inner=mat,insh=back,th=.15,out=.26,spring=h/(h+(s-.34)*.9))
    for i in range(n+1): col(b,-w/2+i*s,z,h-.0)
def mbase(n,w=4): return wbase(n,w,'masonry',.42,'masonry')
def roots(b,n,w=1.7,z=H-.05):
    for _ in range(n):
        x=b.r.uniform(-w,w); zz=z; y=-.12; r=b.r.uniform(.06,.11); p=(x,y,zz); k=b.r.randint(4,6)
        for i in range(k): q=(p[0]+b.r.uniform(-.28,.28),-.10-b.r.uniform(0,.12),p[2]-b.r.uniform(.35,.65)); b.beam(p,q,r*(1-i/k*.75),None,'planks',b.r.uniform(.2,.45)); p=q
def moss(b,n,w=1.9):  # hanging ivy tufts
    for _ in range(n):
        x=b.r.uniform(-w,w); z=b.r.choice((H-.1,H-.15,2.5)); l=b.r.uniform(.4,1.2); V=[(x-.16,-.15,z),(x+.16,-.15,z),(x+.10,-.20,z-l*.6),(x+b.r.uniform(-.06,.06),-.17,z-l),(x-.10,-.20,z-l*.55)]; b.raw(V,[(0,4,3,2,1)],'thatch',b.r.uniform(.3,.7))
def wm_wall(): b=mbase('wm_wall'); arcade(b,3); moss(b,7); return b
def wm_roots(): b=mbase('wm_roots'); blocks(b,5,mat='masonry'); roots(b,8); moss(b,5); rubble(b,4,1.5,.15,mat='masonry',y=-.3); return b
def wm_niche():
    b=mbase('wm_niche'); arcade(b,2)
    for x in (-1,1): b.box(x,-.15,.34,.9,.22,.5,'masonry',.55,bev=.04)
    with b.at(-1,-.15,.84): saint(b,.66,'masonry',.72)
    b.lathe([(.14,0),(.2,.12),(.15,.3),(.08,.38),(.11,.44)],9,'cloth',.5,1,-.15,.84); [candle(b,1+q,-.2,.84,h) for q,h in ((-.3,.2),(-.22,.12),(.3,.16))]; moss(b,4); return b
def wm_door():
    b=mbase('wm_door'); b.on('f',4,0); b.door(0,.1,1.3,2.5,k=.7,fr='masonry',fsh=.66,sh=.3,lamp=False,th=.26); b.X.pop(); blocks(b,4,mat='masonry'); moss(b,7); return b
def wm_crack(): b=mbase('wm_crack'); arcade(b,3); rubble(b,10,1.5,.25,mat='masonry',y=-.38); roots(b,4); moss(b,4); return b
def wm_half(): b=mbase('wm_half',2); arcade(b,1,2); moss(b,3,.9); return b
# ---- the forge
def fbase(n,w=4): return wbase(n,w,'ashlar',.36,'iron')
def strap(b,z,w=4,sh=.5): b.box(0,-.05,z,w,.1,.2,'iron',sh); [b.box(-w/2+.25+i*.5,-.12,z+.06,.09,.05,.09,'iron',.85,bev=.02) for i in range(int(w/.5))]
def fpier(b,x): b.box(x,-.14,0,.62,.36,.5,'iron',.35,bev=.05); b.box(x,-.12,.5,.46,.28,H-1.1,'iron',.45); b.box(x,-.14,H-.62,.62,.36,.4,'iron',.55,bev=.05); [b.box(x,-.28,.9+i*.62,.3,.05,.1,'iron',.9) for i in range(4)]
def wf_wall(): b=fbase('wf_wall'); fpier(b,-2); fpier(b,2); strap(b,1.0); strap(b,2.4); blocks(b,5,z1=2.4); return b
def wf_furnace():
    b=fbase('wf_furnace'); fpier(b,-2); fpier(b,2); b.box(0,-.2,0,2.5,.4,.5,'ashlar',.5,bev=.06); h=recess(b,0,.5,1.5,1.7,.6,'iron',.5,fill='ember',fillsh=1,th=.24,out=.38,spring=.55)
    for i in range(5): b.beam((-.56+i*.28,-.18,.5),(-.56+i*.28,-.18,1.9-.25*abs(i-2)),.07,None,'iron',.15)
    b.box(0,-.2,.98,1.5,.06,.08,'iron',.15); b.prism([(-1.15,2.25),(1.15,2.25),(.6,H-.2),(-.6,H-.2)],-.42,0,'iron',.42); strap(b,2.4,4,.35); return b
def wf_chains():
    b=fbase('wf_chains'); fpier(b,-2); fpier(b,2); strap(b,2.6); blocks(b,4,z1=2.0)
    for x,z in ((-1.1,1.2),(-.45,.7),(.35,1.5),(1.05,1.0)):
        chain(b,x,-.2,z,2.7,.075); b.beam((x,-.2,z),(x+.12,-.24,z-.18),.05,None,'iron',.6); b.beam((x+.12,-.24,z-.18),(x-.06,-.26,z-.28),.05,None,'iron',.7)
    return b
def wf_pipes():
    b=fbase('wf_pipes'); fpier(b,-2); fpier(b,2)
    for z,r,s in ((2.6,.15,.55),(2.15,.11,.7),(.62,.17,.45)):
        with b.at(0,-.2,z,ry=pi/2): cyl(b,0,0,-1.75,r,3.5,'iron',s,8); [hoop(b,0,0,q,r,.12,'iron',s+.2,8,.04) for q in (-1.2,-.1,1.05)]
    for x in (-.9,.7): cyl(b,x,-.2,.62,.12,2.0,'iron',.6,8); b.lathe([(.22,0),(.22,.05)],8,'gilt',.5,x,-.38,1.5)
    with b.at(.0,-.2,1.3,rx=pi/2): cyl(b,0,0,0,.3,.16,'iron',.7,12); cyl(b,0,0,.16,.23,.02,'ember',.9,12)
    return b
def wf_crack():
    b=fbase('wf_crack'); fpier(b,-2); fpier(b,2); strap(b,2.6); P=[(-.25,.34),(.35,.34),(.15,.9),(.6,1.4),(.2,1.9),(.35,2.5),(-.02,1.95),(.22,1.42),(-.3,.95)]; b.prism(P,-.03,.02,'ember',1,caps=(1,0)); blocks(b,7,z1=2.5); rubble(b,7,.9,.2,y=-.35); return b
def wf_half(): b=fbase('wf_half',2); strap(b,1.0,2); strap(b,2.4,2); blocks(b,3,2,z1=2.4); return b
# ---- the rime halls
def rbase(n,w=4): return wbase(n,w,'ashlar',.46,'snow')
def rpier(b,x): b.box(x,-.13,0,.6,.34,.45,'ashlar',.5,bev=.05); b.box(x,-.11,.45,.44,.26,H-1.0,'ashlar',.6,tp=.9); b.box(x,-.14,H-.58,.66,.38,.36,'ashlar',.7,bev=.06); b.box(x,-.16,H-.22,.6,.36,.07,'snow',.8)
def icicles(b,n,w=1.9,z=H-.1,y=-.16):
    for i in range(n): x=b.r.uniform(-w,w); l=b.r.uniform(.25,.95); b.lathe([(0,0),(b.r.uniform(.035,.075),l)],5,'plaster',b.r.uniform(.7,1),x,y-b.r.uniform(0,.08),z-l)
def drift(b,w=1.9,h=.3,y=-.3): [b.lathe([(b.r.uniform(.35,.6),0),(b.r.uniform(.2,.3),h*b.r.uniform(.4,.7)),(0,h)],8,'snow',.75,b.r.uniform(-w,w),y*.8,-.03) for _ in range(5)]
def rune(b,x,z,k=1,i=0):
    S=[[(0,0,0,1),(0,1,.4,.7),(0,.6,.4,.3)],[(-.3,0,0,1),(0,1,.3,0),(-.18,.4,.18,.4)],[(-.25,0,-.25,1),(.25,0,.25,1),(-.25,.35,.25,.65)],[(0,0,0,1),(0,1,.35,.65),(0,1,-.35,.65)],[(-.2,0,.25,.5),(.25,.5,-.2,1)]][i%5]
    for x0,z0,x1,z1 in S: b.beam((x+x0*k,-.02,z+z0*k),(x+x1*k,-.02,z+z1*k),.07*k,.05,'ember',1)
def wr_wall(): b=rbase('wr_wall'); rpier(b,-2); rpier(b,2); blocks(b,6); icicles(b,10); drift(b); return b
def wr_runes():
    b=rbase('wr_runes'); rpier(b,-2); rpier(b,2)
    for i,x in enumerate((-1.1,0,1.1)): b.box(x,-.06,.5,.86,.14,2.1,'ashlar',.66,tp=.92,bev=.05); b.push(TR(0,-.135,0)); rune(b,x,1.05,.95,i+1); b.X.pop()
    icicles(b,7); drift(b,1.8,.2); return b
def wr_ice():
    b=rbase('wr_ice'); rpier(b,-2); rpier(b,2)
    for i in range(12): x=-1.5+i*.27; r=b.r.uniform(.13,.24); z=b.r.choice((0,0,b.r.uniform(.2,1.2))); b.lathe([(r*1.5 if z==0 else .01,0),(r*.8,.5),(r,1.4),(r*1.25,H-z-.15)],6,'plaster',b.r.uniform(.45,.95),x,-.1,z,cap=False)
    drift(b); return b
def wr_niche():
    b=rbase('wr_niche'); rpier(b,-2); rpier(b,2); recess(b,0,.4,1.5,2.3,1,'ashlar',.68,inner='plaster',insh=.1,th=.2,out=.2)
    with b.at(0,-.05,.45): b.lathe([(.26,0),(.2,.55),(.3,1.1),(.12,1.3)],8,'iron',.35); ball(b,0,-.02,1.48,.17,'iron',.5,8,1.1); [b.beam((q*.12,0,1.6),(q*.34,0,1.85),.06,None,'bone',.6) for q in (-1,1)]; b.beam((0,-.2,0),(0,-.2,1.5),.07,.03,'iron',.9); b.box(0,-.2,1.05,.36,.05,.06,'gilt',.5)
    icicles(b,6); drift(b); return b
def wr_crack(): b=rbase('wr_crack'); rpier(b,-2); rpier(b,2); blocks(b,5); [b.lathe([(b.r.uniform(.1,.2),0),(b.r.uniform(.12,.22),.3),(0,b.r.uniform(.7,1.7))],5,'plaster',b.r.uniform(.5,1),b.r.uniform(-1.4,1.4),b.r.uniform(-.5,-.15),0) for _ in range(9)]; drift(b); return b
def wr_half(): b=rbase('wr_half',2); blocks(b,3,2); icicles(b,6,.9); drift(b,.8); return b
# =============================================================== furniture of the dungeons
def crate(b,x,y,z,s=.8,rz=0,sh=.4):
    with b.at(x,y,z,rz=rz):
        b.box(0,0,.03,s*.92,s*.92,s*.94,'planks',sh); 
        for X in (-1,1):
            for Y in (-1,1): b.box(X*(s/2-.05),Y*(s/2-.05),0,.12,.12,s,'planks',sh+.2)
        for z_ in (0,s-.12):
            for q in (-1,1): b.box(0,q*(s/2-.04),z_,s,.10,.12,'planks',sh+.12); b.box(q*(s/2-.04),0,z_,.10,s,.12,'planks',sh+.12)
        for q in (-1,1): b.beam((-s/2+.1,q*(s/2-.03),.1),(s/2-.1,q*(s/2-.03),s-.1),.09,.04,'planks',sh+.1)
def barrel(b,x=0,y=0,z=0,k=1,sh=.42,seg=12,lie=False):
    with b.at(x,y,z+(.37*k if lie else 0),rx=pi/2 if lie else 0): 
        if lie: b.X[-1]=b.X[-1]@TR(0,0,-.45*k)
        b.lathe([(.29*k,0),(.355*k,.2*k),(.375*k,.45*k),(.355*k,.7*k),(.29*k,.9*k),(.265*k,.9*k),(.265*k,.85*k)],seg,'planks',sh)
        for h,r in ((.07,.315),(.24,.362),(.60,.366),(.77,.335)): hoop(b,0,0,h*k,r*k,.065*k,'iron',.5,seg,.022*k)
        if lie: cyl(b,0,0,.0,.28*k,.01,'planks',.3,seg)
def d_crates(): b=B('d_crates',(1.7,1.5)); crate(b,-.42,.1,0,.84,.08); crate(b,.5,.2,0,.72,-.2,.5); crate(b,-.3,.12,.84,.62,.5,.34); b.box(.5,-.45,0,.5,.36,.3,'planks',.5,rz=.4); return b
def d_barrel(): b=B('d_barrel',(.9,.9)); barrel(b,k=1.25); return b
def d_barrels(): b=B('d_barrels',(1.7,1.2)); barrel(b,-.45,.1); barrel(b,.38,.18,0,1.05,.5); barrel(b,-.05,-.42,0,.72,.34); return b
def d_keg():
    b=B('d_keg',(1.2,1.2)); [b.box(0,y,0,1.0,.14,.24,'planks',.28) for y in (-.3,.35)]; barrel(b,0,0,.2,1.25,.45,12,True); b.beam((0,-.62,.5),(0,-.76,.5),.07,None,'gilt',.5); b.lathe([(.11,0),(.13,.2)],8,'planks',.5,.45,-.5,0); return b
def d_books():
    b=B('d_books',(1.7,.6)); w,h=1.6,2.25; b.box(0,.22,0,w,.06,h,'planks',.2); [b.box(q*(w/2-.05),0,0,.1,.5,h+.06,'planks',.35) for q in (-1,1)]; b.box(0,-.02,h,w+.16,.6,.12,'planks',.5); b.prism([(-.6,h+.12),(.6,h+.12),(0,h+.42)],-.2,.1,'planks',.4)
    for j in range(5):
        z=.08+j*.44; b.box(0,0,z-.06,w-.1,.46,.06,'planks',.45); x=-w/2+.14
        while x<w/2-.18 and j<4:
            if b.r.random()<.12: x+=.2; continue
            t=b.r.uniform(.05,.11); hh=b.r.uniform(.22,.34); m=b.r.choice(['cloth','cloth','planks','bone','gilt']); b.box(x+t/2,-.05,z,t,.30,hh,m,b.r.uniform(.25,.75),ry=b.r.choice((0,0,0,.14))); x+=t+.008
    skull(b,.45,-.05,1.78,.55); candle(b,-.5,-.05,1.78,.2); return b
def d_table():
    b=B('d_table',(1.9,1.0)); b.box(0,0,.72,1.8,.85,.09,'planks',.5,ry=.03); [b.box(x,y,0,.13,.13,.74,'planks',.3) for x in (-.75,.72) for y in (-.3,.3)]; b.box(0,0,.25,1.5,.1,.1,'planks',.3)
    b.lathe([(.16,0),(.19,.03)],9,'iron',.7,-.4,.05,.80); b.lathe([(.06,0),(.09,.16),(.08,.17)],7,'gilt',.5,.1,-.15,.80); b.lathe([(.08,0),(.11,.14),(.04,.24),(.05,.3)],8,'masonry',.5,.45,.18,.80); candle(b,.62,-.1,.80,.2); skull(b,-.1,.2,.80,.5,.4); b.box(-.62,-.15,.81,.26,.34,.03,'bone',.8,rz=.3); b.box(-1.05,-.55,0,.5,.42,.07,'planks',.45,rz=.5,ry=.9); return b
def chest_body(b,w,d,h,wood='planks',sh=.35,iron='iron',ish=.5,trim=.07):
    """box below the hinge line"""
    b.box(0,0,.05,w-.05,d-.05,h-.05,wood,sh,off=False); b.box(0,0,0,w,d,.10,iron,ish-.1,bev=.02); b.box(0,0,h-.09,w+.01,d+.01,.09,iron,ish)
    for X in (-1,1):
        for Y in (-1,1): b.box(X*(w/2-trim*.7),Y*(d/2-trim*.7),0,trim*1.7,trim*1.7,h,iron,ish,bev=.02)
    for x in (-.24,.24): b.box(x*w,-d/2,.05,trim*1.1,.05,h-.05,iron,ish-.05)
    for X in (-1,1): b.beam((X*(w/2+.02),-.09,h*.62),(X*(w/2+.02),.09,h*.62),.045,None,iron,.8); [b.beam((X*(w/2),q*.09,h*.62),(X*(w/2+.06),q*.09,h*.5),.03,None,iron,.7) for q in (-1,1)]
def chest_lid(b,w,d,h,wood='planks',sh=.42,iron='iron',ish=.5,n=6,bands=(-.47,-.24,.24,.47),lock='gilt'):
    """barrel lid, hinge at the origin along X, body in front (-Y); the chest's back edge is y=0"""
    pr=lambda R,o=0:[(-d/2+(d/2+o)*math.cos(pi*(1-i/n)),h*1.0*math.sin(pi*i/n)*(1+o*2/d)) for i in range(n+1)]
    b.prism_side(0,w-.05,pr(0),wood,sh)
    for x in bands: b.prism_side(x*w*.98,.085 if abs(x)<.4 else .11,[(y,z) for y,z in pr(0,.025)],iron,ish)
    b.box(0,-d/2,-.01,w+.01,d+.02,.05,iron,ish)
    if lock: b.box(0,-d-.01,-.13,.20,.06,.24,lock,.55,bev=.02); b.box(0,-d-.045,-.06,.045,.02,.08,'iron',0)
def hinged(name,foot,f,w,d): b=B(name,foot); f(b); b.mark=None; return b
CH=dict(w=1.05,d=.68,h=.46)
def q_chest_b(): b=B('q_chest_b',(1.1,.7)); chest_body(b,**CH); b.box(0,0,.40,.9,.52,.03,'iron',0); return b
def q_chest_l(): b=B('q_chest_l',(1.1,.7)); chest_lid(b,1.05,.68,.30); return b
def q_lock():  # chains over a locked chest
    b=B('q_lock',(1.1,.7)); 
    for a in (-1,1):
        P=[(a*.50,-.36,.06),(a*.20,-.385,.34),(-a*.06,-.39,.5)]
        for p,q in zip(P,P[1:]):
            n=4
            for i in range(n): u=[p[k]+(q[k]-p[k])*i/n for k in range(3)]; v=[p[k]+(q[k]-p[k])*(i+1.1)/n for k in range(3)]; b.beam(u,v,.075 if i%2 else .03,.03 if i%2 else .075,'iron',.75)
    b.box(0,-.43,.24,.26,.11,.26,'iron',.6,bev=.03); b.box(0,-.49,.31,.05,.02,.1,'iron',0); b.ring([(-.05,.5),(-.05,.58),(0,.62),(.05,.58),(.05,.5)],[(-.09,.5),(-.09,.6),(0,.67),(.09,.6),(.09,.5)],-.45,-.40,'iron',.85); return b
def q_gold_b():
    b=B('q_gold_b',(1.3,.8)); chest_body(b,1.2,.74,.52,'cloth',.3,'gilt',.6,.08)
    for x in (-.35,0,.35): b.box(x,-.375,.16,.2,.03,.24,'gilt',.75,bev=.01); b.lathe([(.05,0),(.0,.04)],6,'window',1,x,-.0,0) if 0 else None
    for X in (-1,1):
        for Y in (-1,1): ball(b,X*.55,Y*.32,.02,.09,'gilt',.5,6)
    return b
def q_gold_l():
    b=B('q_gold_l',(1.3,.8)); chest_lid(b,1.2,.74,.36,'cloth',.36,'gilt',.6); skull(b,0,-.40,.30,.45,sh=.9); [b.spike(x,-.37,.36,.22,.03,'gilt',.7) for x in (-.4,.4)]; return b
def q_stash_b():
    b=B('q_stash_b',(1.6,1.0)); chest_body(b,1.45,.92,.62,'planks',.28,'iron',.55,.10); 
    for x in (-.45,.45): b.lathe([(.13,0),(.13,.05)],8,'gilt',.5,0,0,0) if 0 else b.box(x,-.475,.2,.24,.04,.24,'gilt',.55,ry=pi/4 if 0 else 0,bev=.01)
    b.box(0,0,.55,1.25,.72,.03,'iron',0); return b
def q_stash_l(): b=B('q_stash_l',(1.6,1.0)); chest_lid(b,1.45,.92,.42,'planks',.34,'iron',.55,8); [b.spike(x,-.46,.44,.16,.04,'iron',.8) for x in (-.5,0,.5)]; return b
def q_barrel(): b=B('q_barrel',(.8,.8)); barrel(b,k=1.05,sh=.48,seg=14); b.box(0,0,.90,.1,.5,.02,'planks',.6) if 0 else None; return b
def q_crate(): b=B('q_crate',(.9,.9)); crate(b,0,0,0,.82,0,.42); return b
def d_trunk(): b=B('d_trunk',(1.1,.7)); chest_body(b,1.0,.6,.42,sh=.45); b.push(TR(0,.3,.42)); chest_lid(b,1.0,.6,.16,sh=.5,n=4); b.X.pop(); return b
def d_tools():
    b=B('d_tools',(.9,.9)); b.lathe([(.24,0),(.32,.52),(.29,.52),(.26,.42)],11,'planks',.42,cap=False); hoop(b,0,0,.08,.26,.07,seg=11); hoop(b,0,0,.38,.30,.07,seg=11)
    for a,l,t in ((.3,1.35,0),(1.9,1.2,1),(3.6,1.4,0),(5.0,1.1,1)):
        x,y=math.cos(a),math.sin(a); p,q=(-.1*x,-.1*y,.1),(.34*x,.34*y,l); b.beam(p,q,.05,None,'planks',.55)
        if t: b.box(q[0],q[1],l-.03,.28,.06,.30,'iron',.7,rz=a,tp=.7)
        else: b.beam((q[0]-y*.28,q[1]+x*.28,l-.10),(q[0],q[1],l+.03),.06,None,'iron',.75); b.beam((q[0],q[1],l+.03),(q[0]+y*.28,q[1]-x*.28,l-.10),.06,None,'iron',.75)
    return b
def d_banner():
    b=B('d_banner',(1.2,.2)); b.beam((-.62,-.16,2.95),(.62,-.16,2.95),.07,None,'iron',.5); [ball(b,q*.66,-.16,2.95,.07,'gilt',.6,6) for q in (-1,1)]; V=[];F=[]; n=7
    for i in range(n+1):
        t=i/n; z=2.9-1.9*t; o=-.13-.06*math.sin(t*6); e=.0 if i<n else .22
        V+=[(-.48,o,z+(.0 if i<n else -.05)),(-.2,o-.05,z),(0,o-.02,z+e*.0-(.25 if i==n else 0)),(.2,o-.05,z),(.48,o,z-(.05 if i==n else 0))]
    for i in range(n):
        for j in range(4): a=i*5+j; F+=[(a,a+5,a+6,a+1),(a+1,a+6,a+5,a)]
    b.raw(V,F,'cloth',.5); b.box(0,-.23,1.9,.30,.02,.5,'gilt',.6); b.box(0,-.235,2.05,.62,.02,.14,'gilt',.6); b.box(0,-.25,2.2,.16,.02,.16,'gilt',.9,ry=pi/4); return b
def d_shelf():
    b=B('d_shelf',(1.2,.4)); b.box(0,-.2,0,1.15,.38,.07,'planks',.5); [b.beam((x,-.02,-.30),(x,-.32,-.01),.07,None,'iron',.5) for x in (-.42,.42)]; [candle(b,x,-.22,.07,h,.045) for x,h in ((-.28,.26),(.28,.26),(-.42,.14),(.14,.12))]; skull(b,0,-.2,.07,.6); return b
def d_arms():
    b=B('d_arms',(1.1,.3)); b.prism([(-.34,.42),(.34,.42),(.34,0),(.18,-.3),(0,-.45),(-.18,-.3),(-.34,0)],-.14,-.05,'cloth',.45); b.ring([(-.30,.38),(.30,.38),(.30,0),(.16,-.26),(0,-.40),(-.16,-.26),(-.30,0),(-.30,.38)],[(-.38,.46),(.38,.46),(.38,0),(.2,-.34),(0,-.5),(-.2,-.34),(-.38,0),(-.38,.46)],-.18,-.04,'iron',.7); ball(b,0,-.15,.05,.11,'gilt',.6,7)
    for q in (-1,1): b.beam((q*.62,-.06,-.62),(-q*.48,-.06,.52),.09,.03,'iron',.9); b.beam((-q*.48,-.06,.52),(-q*.66,-.06,.70),.05,None,'planks',.4); b.beam((-q*.60,-.07,.40),(-q*.36,-.07,.62),.05,None,'gilt',.5)
    return b
def d_candles(): b=B('d_candles',(.6,.6)); [candle(b,x,y,0,h,r) for x,y,h,r in ((0,0,.44,.07),(.17,.05,.28,.06),(-.14,.09,.2,.06),(.03,-.17,.14,.055),(-.13,-.1,.09,.05))]; b.lathe([(.28,0),(.2,.02)],9,'bone',.8); return b
def d_rocks(): b=B('d_rocks',(1.2,1.2)); rubble(b,9,.5,.5,.14,.42); return b
def d_urns():
    b=B('d_urns',(1.4,1.0))
    for x,y,k,s in ((-.38,.1,1,.5),(.32,.18,.85,.62),(0,-.32,.66,.4)): b.lathe([(.16*k,0),(.33*k,.28*k),(.34*k,.5*k),(.17*k,.78*k),(.15*k,.86*k),(.21*k,.94*k),(.17*k,.94*k)],11,'masonry',s,x,y); hoop(b,x,y,.44*k,.34*k,.07*k,'gilt',.35,11,.008)
    b.box(.55,-.35,0,.2,.16,.05,'masonry',.5,rz=.5); return b
def d_rack():
    b=B('d_rack',(1.7,.6)); [b.box(q*.75,0,0,.12,.4,1.35,'planks',.35) for q in (-1,1)]; [b.box(0,y,z,1.6,.1,.1,'planks',.45) for y,z in ((.0,1.2),(-.05,.35))]
    for i,x in enumerate((-.52,-.24,.04,.32,.56)):
        b.beam((x,-.22,.05),(x,.06,1.5+.1*(i%3)),.045,None,'planks',.5); z=1.5+.1*(i%3)
        if i%3==0: b.box(x,.07,z-.05,.34,.05,.32,'iron',.85,tp=.5)
        elif i%3==1: b.lathe([(.05,0),(.07,.08),(0,.42)],4,'iron',.9,x,.07,z)
        else: ball(b,x,.07,z+.08,.12,'iron',.7,7); [b.beam((x,.07,z+.08),(x+.2*math.cos(a),.07+.2*math.sin(a),z+.1),.035,None,'iron',.9) for a in (0,1.57,3.14,4.71)]
    return b
def d_cage():
    b=B('d_cage',(1.1,1.1)); cyl(b,0,0,.0,.5,.08,'iron',.4,10); b.lathe([(.5,0),(.36,.22),(.06,.38)],10,'iron',.5,0,0,1.9)
    for i in range(10): a=i/10*math.tau; b.beam((.46*math.cos(a),.46*math.sin(a),.05),(.46*math.cos(a),.46*math.sin(a),1.92),.045,None,'iron',.6)
    for z in (.7,1.3): hoop(b,0,0,z,.46,.07,'iron',.5,10)
    bonepile(b,7,.25,.25,.08,1,.55); b.ring([(-.06,2.28),(-.06,2.4),(0,2.45),(.06,2.4),(.06,2.28)],[(-.11,2.28),(-.11,2.43),(0,2.5),(.11,2.43),(.11,2.28)],-.03,.03,'iron',.7); return b
def d_coffin():
    b=B('d_coffin',(1.0,.6)); P=[(-.28,0),(.28,0),(.46,1.45),(.26,2.05),(-.26,2.05),(-.46,1.45)]
    with b.at(0,.08,0,rx=-.10): b.prism(P,-.14,.2,'planks',.32); b.ring([(x*.82,.1+z*.91) for x,z in P+P[:1]],[(x,z) for x,z in P+P[:1]],-.22,-.12,'planks',.5); b.box(0,-.17,.55,.09,.05,1.15,'gilt',.5); b.box(0,-.17,1.25,.42,.05,.09,'gilt',.5); [b.box(x*.9,-.2,z,.07,.04,.07,'iron',.8) for x,z in P]
    return b
def d_lectern():
    b=B('d_lectern',(.9,.9)); b.lathe([(.34,0),(.3,.1),(.12,.2),(.09,.9),(.16,1.0)],8,'planks',.4); b.push(TR(0,-.02,1.0)@RX(.5)); b.box(0,0,0,.72,.54,.05,'planks',.5); b.box(0,0,.05,.62,.44,.04,'cloth',.4); [b.box(q*.15,0,.09,.28,.40,.045,'bone',.9,ry=q*.10) for q in (-1,1)]; [b.box(q*.15,.12-i*.06,.145,.2,.012,.004,'iron',.1,ry=q*.1) for q in (-1,1) for i in range(5)]; b.X.pop(); candle(b,.40,.1,1.05,.2); candle(b,-.40,.1,1.05,.14); return b
def d_alch():
    b=B('d_alch',(1.9,.9)); b.box(0,0,.78,1.7,.75,.1,'masonry',.55); [b.box(q*.6,0,0,.24,.6,.78,'masonry',.42) for q in (-1,1)]
    for x,y,k,l in ((-.55,.05,1.2,1),(-.2,-.15,.8,.7),(.12,.12,1,.9),(.68,-.1,.9,.6)): b.lathe([(.05*k,0),(.13*k,.08*k),(.11*k,.19*k)],8,'ember',l,x,y,.88); b.lathe([(.105*k,0),(.035*k,.08*k),(.035*k,.2*k),(.05*k,.21*k)],8,'plaster',.8,x,y,.88+.19*k)
    b.box(.4,.1,.88,.28,.36,.06,'cloth',.4,rz=.3); skull(b,.35,.1,.94,.5); candle(b,-.78,.2,.88,.2); return b
def d_ingots(): b=B('d_ingots',(1.4,.9)); [b.box(-.4+i*.27+j*.13,(k-.5)*.5,j*.13,.22,.46,.12,'iron' if (i+j+k)%5 else 'gilt',b.r.uniform(.5,.95),tp=.8,rz=b.r.uniform(-.04,.04)) for j in range(3) for i in range(4-j) for k in range(2)]; b.box(.6,-.5,0,.4,.3,.16,'iron',.3,bev=.04); return b
def d_anvil(): b=B('d_anvil',(1.0,1.0)); cyl(b,0,0,0,.34,.52,'planks',.35,10,.3); hoop(b,0,0,.1,.335,.07,seg=10); anvil(b,0,0,.52); return b
def anvil(b,x,y,z):
    with b.at(x,y,z): b.box(0,0,0,.46,.30,.10,'iron',.5,bev=.03); b.box(0,0,.10,.26,.18,.12,'iron',.45); b.box(.02,0,.22,.66,.26,.15,'iron',.8,bev=.02); b.push(TR(-.3,0,.295)@RY(-pi/2)); b.lathe([(.07,0),(.055,.16),(0,.34)],7,'iron',.85); b.X.pop()
def d_ice(): b=B('d_ice',(1.4,1.2)); [b.push(TR(b.r.uniform(-.4,.4),b.r.uniform(-.3,.3),-.05)@RY(b.r.uniform(-.45,.45))@RX(b.r.uniform(-.4,.4))).lathe([(.10*k,0),(.17*k,.5*k),(0,1.05*k)],5,'plaster',b.r.uniform(.45,1)) and b.X.pop() for k in [b.r.uniform(.7,1.7) for _ in range(9)]]; return b
def d_fungus():
    b=B('d_fungus',(1.3,1.1))
    for _ in range(9): x,y,k=b.r.uniform(-.5,.5),b.r.uniform(-.4,.4),b.r.uniform(.5,1.5); b.lathe([(.05*k,0),(.04*k,.3*k)],6,'bone',.7,x,y); b.lathe([(.05*k,0),(.20*k,.02*k),(.15*k,.11*k),(0,.17*k)],9,b.r.choice(['cloth','cloth','plaster']),b.r.uniform(.4,.9),x,y,.28*k)
    rubble(b,4,.5,.4,mat='masonry'); return b
def d_bones(): b=B('d_bones',(1.3,1.1)); bonepile(b,22,.45,.38,0,6,.62); bonepile(b,8,.25,.2,.12,2,.6); return b
# =============================================================== things one uses
def q_shrine():
    b=B('q_shrine',(2.6,2.6)); b.lathe([(1.34,0),(1.28,.15)],8,'ashlar',.42); b.lathe([(1.02,0),(.96,.16)],8,'ashlar',.6,z=.15)
    b.lathe([(.44,0),(.34,.12),(.20,.28),(.17,.74),(.30,.94),(.42,1.02),(.42,1.1),(.30,1.12)],8,'masonry',.62,z=.3)
    for i in range(4): a=i/4*math.tau; b.push(RZ(a)); skull(b,0,-.37,.98,.42); b.box(0,-.30,.3,.16,.26,.5,'masonry',.5,tp=.3); b.X.pop()
    for i in range(4):  # the four rune stones, where the glowing strips of j52 stand
        a=i/4*math.tau+pi/4; b.push(TR(math.cos(a),math.sin(a),.28)@RZ(a+pi/2)); b.box(0,0,0,.34,.24,.14,'ashlar',.5,bev=.03); b.box(0,0,.12,.24,.15,1.0,'ashlar',.68,tp=.7,bev=.03); b.X.pop()
    for i in range(4): a=i/4*math.tau; P=[.42*math.cos(a),.42*math.sin(a)]; b.beam((P[0]*.9,P[1]*.9,1.40),(P[0]*.75,P[1]*.75,1.78),.07,None,'iron',.6); b.beam((P[0]*.75,P[1]*.75,1.78),(P[0]*.3,P[1]*.3,1.9),.05,None,'iron',.8)
    return b
def q_way():
    b=B('q_way',(3.8,3.8)); b.lathe([(1.82,0),(1.74,.13)],16,'ashlar',.42); b.lathe([(1.6,0),(1.56,.1)],16,'ashlar',.62,z=.12); b.lathe([(1.0,0),(.98,.02)],16,'ashlar',.45,z=.22); b.lathe([(.5,0),(.48,.03)],12,'gilt',.5,z=.22)
    for i in range(4):
        a=i/4*math.tau+pi/4
        with b.push(TR(1.52*math.cos(a),1.52*math.sin(a),0)@RZ(a+pi/2)):
            b.box(0,0,0,.56,.5,.34,'ashlar',.5,bev=.05); b.prism([(-.2,.3),(.2,.3),(.16,1.35),(0,1.72),(-.16,1.35)],-.13,.13,'ashlar',.66); b.box(0,0,.95,.44,.32,.09,'gilt',.55)
    for i in range(12): a=i/12*math.tau; b.push(TR(1.28*math.cos(a),1.28*math.sin(a),.225)@RZ(a+pi/2)); b.box(0,0,0,.16,.22,.015,'gilt',.45); b.X.pop()
    return b
def q_arch():  # the gate of the Hollow Rift: two bent horns of stone around the light
    b=B('q_arch',(4.2,1.4)); b.box(0,0,0,3.4,1.3,.16,'ashlar',.42,bev=.05); b.box(0,0,.16,2.8,1.0,.12,'ashlar',.55,bev=.04)
    for q in (-1,1):
        P=[(1.45,.1),(1.62,1.0),(1.62,1.9),(1.38,2.8),(.92,3.5),(.28,3.95)]
        for i,(u,v) in enumerate(zip(P,P[1:])): b.beam((q*u[0],0,u[1]),(q*v[0],0,v[1]),.62-i*.09,.66-i*.10,'masonry',.5+.05*(i%2)); ball(b,q*v[0],0,v[1],.30-i*.045,'masonry',.62,7)
        b.box(q*1.5,0,0,.95,1.0,.42,'ashlar',.5,bev=.06); skull(b,q*1.5,-.42,.42,.85,q*.2)
        for z,x in ((1.3,1.95),(2.2,1.9),(3.0,1.6)): b.lathe([(.11,0),(0,.5)],5,'bone',.6,0,0,0) if 0 else b.beam((q*(x-.25),0,z),(q*(x+.2),0,z+.35),.10,None,'bone',.6)
    skull(b,0,-.1,3.85,1.15); [b.beam((q*.14,0,4.2),(q*.5,0,4.55),.09,None,'bone',.7) for q in (-1,1)]; return b
def q_ring():  # stones round a town portal
    b=B('q_ring',(2.4,2.4)); 
    for i in range(9): a=i/9*math.tau+.2; r=1.02; b.push(TR(r*math.cos(a),r*math.sin(a),-.03)@RZ(a)@RY(b.r.uniform(-.2,.05))); b.box(0,0,0,.24,.36,b.r.uniform(.16,.42),'ashlar',b.r.uniform(.45,.75),tp=.75,bev=.04); b.X.pop()
    return b
def doorway(b,y,w=2.3,h=3.0,mat='ashlar',sh=.62,lamp=True):
    with b.at(0,y,0):
        for q in (-1,1): b.box(q*(w/2+.32),0,0,.78,.8,.45,mat,sh-.12,bev=.05); b.box(q*(w/2+.32),0,.45,.6,.6,h*.62-.45,mat,sh); b.box(q*(w/2+.32),0,h*.62-.02,.72,.72,.14,mat,sh+.15,bev=.03)
        P=arch_pts(w,h*.62+.1,5,.95); O=arch_pts(w+1.15,h*.62+.1,5,.95); b.ring([p for p in P if p[1]>.1],[p for p in O if p[1]>.1],-.28,.28,mat,sh+.05); t=max(p[1] for p in O); skull(b,0,-.30,t-.72,1.1); b.spike(0,0,t-.05,.6,.08,'iron',.5)
def q_down():
    b=B('q_down',(3.6,4.2)); n=6
    for i in range(n): b.box(0,.62-.0+i*.42-.9+.0,-.2-i*.22+.18,2.3,.46,.2,'ashlar',.62-i*.07)
    for q in (-1,1): b.box(q*1.32,.2,-.03,.36,2.9,.5,'ashlar',.5,bev=.05); b.lathe([(.15,0),(.2,.1),(.1,.25)],7,'iron',.5,q*1.32,-1.1,.47); candle(b,q*1.32,-1.1,.66,.14,.05)
    doorway(b,1.35); b.raw([(-1.2,1.5,0),(1.2,1.5,0),(1.2,1.5,2.6),(-1.2,1.5,2.6)],[(0,1,2,3)],'iron',0); b.raw([(-1.2,-.95,.005),(1.2,-.95,.005),(1.2,1.5,.005),(-1.2,1.5,.005)],[(0,1,2,3)],'iron',0); b.F=b.F; return b
def q_up():
    b=B('q_up',(3.4,3.2)); n=6
    for i in range(n): b.box(0,i*.40-.1,0,2.3,.44,.2+i*.22,'ashlar',.5+.05*(i%2),bev=.03)
    for q in (-1,1): b.box(q*1.34,.9,0,.36,2.5,1.0,'ashlar',.48,bev=.05); b.box(q*1.34,-.3,0,.5,.5,1.25,'ashlar',.62,bev=.05); ball(b,q*1.34,-.3,1.4,.2,'ashlar',.7,8)
    doorway(b,2.25,2.3,4.3); b.raw([(-1.2,2.4,0),(1.2,2.4,0),(1.2,2.4,3.9),(-1.2,2.4,3.9)],[(0,1,2,3)],'window',.42); return b
def q_crucible():
    b=B('q_crucible',(1.8,1.8)); b.lathe([(.86,0),(.8,.14)],8,'ashlar',.48); 
    for i in range(3): a=i/3*math.tau+.5; c,s=math.cos(a),math.sin(a); b.beam((c*.68,s*.68,.1),(c*.56,s*.56,.62),.13,None,'iron',.45); b.beam((c*.56,s*.56,.62),(c*.72,s*.72,1.12),.09,None,'iron',.6); b.push(RZ(a+pi/2)); skull(b,0,-.70,.55,.42); b.X.pop()
    b.lathe([(.12,0),(.42,.08),(.6,.34),(.58,.62),(.5,.70),(.60,.80),(.60,.86),(.50,.86),(.47,.76)],14,'iron',.5,z=.16,cap=False); b.lathe([(.615,0),(.615,.07)],14,'gilt',.5,z=.48,cap=False); return b
def q_anvil(): b=B('q_anvil',(1.0,1.0)); cyl(b,0,0,0,.34,.52,'planks',.35,10,.3); hoop(b,0,0,.1,.335,.07,seg=10); anvil(b,0,0,.52); b.beam((.3,-.2,.9),(.6,-.3,.95),.04,None,'planks',.6); b.box(.28,-.2,.89,.12,.2,.1,'iron',.9); return b
def q_forge():
    b=B('q_forge',(1.9,1.4)); b.box(0,0,0,1.6,1.15,.82,'masonry',.5,bev=.04); b.box(0,0,.80,1.7,1.25,.12,'masonry',.68,bev=.03); b.box(0,-.05,.9,1.2,.75,.05,'ember',1); [b.box(x,y,.88,.16,.9 if x else .16,.14,'masonry',.5) for x,y in ((-.68,0),(.68,0))]
    b.prism([(-.75,1.9),(.75,1.9),(.38,2.7),(-.38,2.7)],-.15,.55,'iron',.4); b.box(0,.38,.9,1.3,.4,1.05,'masonry',.42); b.box(0,.25,2.65,.62,.55,1.0,'masonry',.5,tp=.85); return b
def q_tent():
    b=B('q_tent',(3.6,3.2)); w,h,L=1.5,2.2,3.3; n=5; V=[];F=[]
    for s in (-1,1):
        o=len(V)
        for i in range(n+1):
            for j in range(6): t=i/n; x=-L/2+L*j/5; y=s*(w*t); z=h*(1-t)-.14*math.sin(t*pi)*(1+.5*math.sin(j*2.1)); V.append((x,y,max(.0,z)))
        for i in range(n):
            for j in range(5): a=o+i*6+j; F+=[(a,a+6,a+7,a+1),(a+1,a+7,a+6,a)]
    b.raw(V,F,'cloth',.55)
    for x in (-L/2+.04,L/2-.04): b.beam((x,-.12,0),(x,.02,h+.25),.08,None,'planks',.35); b.beam((x,.12,0),(x,-.02,h+.25),.08,None,'planks',.35)
    b.beam((-L/2-.15,0,h),(L/2+.15,0,h),.08,None,'planks',.35)
    for x in (-1.5,0,1.5):
        for s in (-1,1): b.beam((x,s*w,.05),(x*1.05,s*(w+.45),0),.025,None,'bone',.5); b.lathe([(.05,0),(.03,.22)],5,'planks',.4,x*1.05,s*(w+.45),-.02)
    b.box(.2,0,0,1.9,.9,.10,'thatch',.5,bev=.03); b.box(1.0,0,.1,.3,.6,.12,'cloth',.7,bev=.04); return b
def q_fire():
    b=B('q_fire',(1.9,1.9)); [b.push(TR(.78*math.cos(i/10*math.tau),.78*math.sin(i/10*math.tau),-.04)@RZ(i*1.3)).box(0,0,0,b.r.uniform(.26,.4),b.r.uniform(.22,.32),b.r.uniform(.18,.3),'masonry',b.r.uniform(.35,.6),bev=.05) and b.X.pop() for i in range(10)]
    for i in range(6): a=i/6*math.tau+.2; b.beam((.55*math.cos(a),.55*math.sin(a),.04),(-.05*math.cos(a),-.05*math.sin(a),.52),.13,None,'planks',b.r.uniform(.05,.25))
    b.lathe([(.5,0),(.3,.06),(0,.12)],9,'ember',.75); return b
def q_gate():
    b=B('q_gate',(5.6,1.2))
    for q in (-1,1): b.box(q*2.2,0,0,1.0,1.0,.6,'masonry',.5,bev=.06); b.box(q*2.2,0,.55,.46,.46,3.6,'planks',.35,tp=.9); [b.box(q*2.2,0,z,.56,.56,.14,'iron',.45) for z in (1.1,2.6)]; skull(b,q*2.2,-.3,3.0,1.0); b.spike(q*2.2,0,4.1,.6,.08)
    b.box(0,0,3.55,5.4,.34,.36,'planks',.42); b.box(0,0,3.9,4.6,.5,.10,'planks',.3); chain(b,-.9,0,3.0,3.6); chain(b,.9,0,3.0,3.6); b.box(0,0,2.5,2.1,.08,.55,'planks',.55); return b
def q_torch():  # a wall sconce: the flame stands at (0, 2.38, .25) in the game
    b=B('q_torch',(.5,.5)); b.box(0,.02,1.62,.2,.06,.55,'iron',.45,bev=.02); b.beam((0,0,1.75),(0,-.24,1.92),.06,None,'iron',.6); b.beam((0,-.0,2.08),(0,-.2,2.0),.04,None,'iron',.6); b.lathe([(.03,0),(.05,.12),(.05,.3),(.115,.4),(.13,.5),(.09,.5),(.08,.42)],8,'iron',.55,0,-.25,1.72,cap=False); [b.beam((.11*math.cos(a),-.25+.11*math.sin(a),2.14),(.13*math.cos(a),-.25+.13*math.sin(a),2.36),.025,None,'iron',.8) for a in (0,1.05,2.1,3.14,4.2,5.25)]; return b
def q_stand():  # a standing torch
    b=B('q_stand',(.6,.6)); [b.beam((.26*math.cos(a),.26*math.sin(a),0),(0,0,.35),.045,None,'iron',.5) for a in (.5,2.6,4.7)]; b.beam((0,0,.3),(0,0,1.25),.055,None,'iron',.5); b.lathe([(.04,0),(.13,.12),(.15,.26),(.11,.26)],8,'iron',.6,z=1.2,cap=False); ball(b,0,0,.75,.07,'gilt',.5,6); return b
def wheel(b,x,y,z,r=.45):
    with b.at(x,y,z,rx=pi/2): b.ring([(.8*r*math.cos(i/12*math.tau),.8*r*math.sin(i/12*math.tau)) for i in range(13)],[(r*math.cos(i/12*math.tau),r*math.sin(i/12*math.tau)) for i in range(13)],-.05,.05,'planks',.4) if 0 else None
    P=lambda q:[(x+q*math.cos(i/12*math.tau),z+q*math.sin(i/12*math.tau)) for i in range(13)]; b.ring(P(.8*r),P(r),y-.05,y+.05,'planks',.35); b.ring(P(r),P(r+.03),y-.045,y+.045,'iron',.5)
    for i in range(6): a=i/6*math.tau; b.beam((x,y,z),(x+.84*r*math.cos(a),y,z+.84*r*math.sin(a)),.05,None,'planks',.45)
    b.push(TR(x,y+.09,z)@RX(pi/2)); b.lathe([(.09,0),(.07,.18)],8,'iron',.5); b.X.pop()
def q_cart():
    b=B('q_cart',(2.6,1.5)); b.push(TR(0,0,.62)@RY(.10)); b.box(0,0,0,1.9,1.0,.08,'planks',.4); [b.box(0,q*.5,.08,1.9,.07,.16,'planks',.5) for q in (-1,1)]; [b.box(0,q*.52,.30,1.9,.06,.15,'planks',.42) for q in (-1,1)]; [b.box(x,q*.54,.0,.09,.06,.5,'planks',.3) for x in (-.8,0,.8) for q in (-1,1)]; b.box(-.95,0,.05,.07,1.0,.4,'planks',.45); [b.beam((.9,q*.35,.05),(2.0,q*.3,-.05),.08,None,'planks',.35) for q in (-1,1)]
    b.box(-.35,.1,.08,.7,.6,.42,'cloth',.5,bev=.12); b.box(.4,-.12,.08,.42,.42,.36,'planks',.55,rz=.3); b.X.pop(); wheel(b,-.25,-.62,.46); wheel(b,-.25,.62,.46); return b
def q_altar():
    b=B('q_altar',(2.4,1.6)); b.box(0,0,0,2.3,1.5,.16,'ashlar',.42,bev=.05); b.box(0,0,.16,1.5,.8,.66,'ashlar',.55); b.box(0,0,.80,2.0,1.15,.18,'ashlar',.68,bev=.05)
    for X in (-.62,.62): skull(b,X,-.40,.32,.75); [b.box(X,0,.16,.16,.9,.64,'ashlar',.45)]
    b.prism([(-.3,.2),(.3,.2),(.3,.5),(0,.74),(-.3,.5)],-.43,-.38,'iron',.1); b.box(0,0,.975,1.1,.6,.012,'cloth',.25); b.raw([(-.5,-.585,.98),(.5,-.585,.98),(.42,-.60,.42),(0,-.60,.28),(-.42,-.60,.42)],[(4,3,2,1,0),(0,1,2,3,4)],'cloth',.4); b.lathe([(.28,0),(.34,.1),(.3,.1)],9,'gilt',.45,0,0,.98,cap=False); [candle(b,x,y,.98,h,.05) for x,y,h in ((-.8,.3,.3),(-.66,.38,.18),(.8,.3,.24),(.7,-.35,.12),(-.82,-.32,.14))]; return b
def q_pillar():  # around the great pylons
    b=B('q_pillar',(.8,.8)); b.box(0,0,0,.68,.68,.3,'ashlar',.5,bev=.05); b.lathe([(.25,0),(.2,.1),(.18,1.45),(.25,1.55)],8,'masonry',.62,z=.3); b.box(0,0,1.85,.62,.62,.14,'ashlar',.7,bev=.04); [b.beam((.24*X,.24*Y,1.98),(.13*X,.13*Y,2.3),.05,None,'iron',.7) for X in (-1,1) for Y in (-1,1)]; hoop(b,0,0,1.0,.185,.1,'gilt',.5,8,.02); return b
# =============================================================== loot on the ground (lying flat, blade along X) and what flies (along -Y)
def blade(b,l,w,x0,mat='iron',sh=.9,t=.035): b.prism([(x0,-w/2),(x0+l*.86,-w/2*.8),(x0+l,0),(x0+l*.86,w/2*.8),(x0,w/2)],-t/2,t/2,mat,sh)
def flat(n,foot=(.9,.3)): b=B(n,foot); b.push(TR(0,0,.06)@RX(-pi/2+.0)); return b
def l_sword(): b=flat('l_sword'); blade(b,.72,.10,-.22); b.beam((-.22,0,-.15),(-.22,0,.15),.05,None,'gilt',.55); b.beam((-.42,0,0),(-.22,0,0),.045,None,'planks',.3); ball(b,-.45,0,0,.05,'gilt',.6,6); return b
def l_axe(): b=flat('l_axe'); b.beam((-.5,0,0),(.45,0,0),.05,None,'planks',.45); b.prism([(.18,.02),(.40,.02),(.50,.26),(.29,.34),(.10,.24)],-.03,.03,'iron',.85); b.prism([(.22,-.02),(.24,-.16),(.34,-.02)],-.02,.02,'iron',.8); return b
def l_mace(): b=flat('l_mace'); b.beam((-.5,0,0),(.3,0,0),.05,None,'planks',.4); b.beam((-.42,0,0),(-.2,0,0),.06,None,'cloth',.3); ball(b,.38,0,0,.11,'iron',.7,7); [b.beam((.38,0,0),(.38+.19*math.cos(a),0,.19*math.sin(a)),.06,.03,'iron',.95) for a in (0,1.05,2.1,4.2,5.25)]; return b
def l_spear(): b=flat('l_spear',(1.6,.3)); b.beam((-.85,0,0),(.55,0,0),.045,None,'planks',.45); blade(b,.38,.15,.52); b.beam((.52,0,-.12),(.52,0,.12),.04,None,'gilt',.5); return b
def l_bow():
    b=flat('l_bow',(1.2,.4)); P=[(-.55,.02),(-.42,.17),(-.18,.24),(0,.20),(.18,.24),(.42,.17),(.55,.02)]; [b.beam((u[0],0,u[1]),(v[0],0,v[1]),.05,None,'planks',.5) for u,v in zip(P,P[1:])]; b.beam((-.1,0,.22),(.1,0,.22),.07,None,'cloth',.35); b.beam((-.55,0,.02),(.55,0,.02),.012,None,'bone',.9); return b
def l_staff(): b=flat('l_staff',(1.6,.3)); b.beam((-.8,0,0),(.55,0,0),.05,None,'planks',.35); [b.beam((.5,0,0),(.66,0,q*.13),.04,None,'planks',.4) for q in (-1,1)]; [b.beam((.66,0,q*.13),(.84,0,q*.05),.03,None,'planks',.45) for q in (-1,1)]; ball(b,.70,0,0,.085,'ember',1,7); return b
def l_wand(): b=flat('l_wand',(.8,.2)); b.beam((-.3,0,0),(.22,0,0),.04,None,'bone',.6); skull(b,.30,.04,-.06,.32); b.beam((-.3,0,0),(-.14,0,0),.055,None,'cloth',.3); return b
def l_shield():
    b=B('l_shield',(.8,.9)); b.push(TR(0,0,.06)@RX(.18)@RX(-pi/2)); P=[(-.32,.36),(0,.42),(.32,.36),(.32,0),(.18,-.3),(0,-.46),(-.18,-.3),(-.32,0)]; b.prism(P,-.05,.0,'cloth',.45); b.ring([(x*.86,z*.86) for x,z in P+P[:1]],P+P[:1],-.09,.01,'iron',.75); b.box(0,-.07,-.4,.08,.04,.78,'iron',.7); b.box(0,-.07,.05,.6,.04,.08,'iron',.7); ball(b,0,-.08,.09,.10,'gilt',.6,7); return b
def l_helm(): b=B('l_helm',(.5,.5)); b.lathe([(.19,0),(.2,.14),(.17,.28),(.09,.37),(0,.40)],9,'iron',.7); b.box(0,-.18,.14,.30,.05,.045,'iron',0); b.box(0,-.2,.0,.05,.04,.3,'gilt',.5); b.box(0,0,.36,.04,.3,.09,'cloth',.5); hoop(b,0,0,.0,.19,.05,'gilt',.5,9,.015); return b
def l_armor():
    b=B('l_armor',(.7,.5)); b.push(RX(-.55)@TR(0,-.1,.06)); b.lathe([(.20,0),(.25,.2),(.29,.42),(.2,.56),(.1,.58)],9,'iron',.65); [ball(b,q*.30,0,.46,.13,'iron',.8,7,.8) for q in (-1,1)]; b.box(0,-.26,.12,.05,.05,.36,'gilt',.5); hoop(b,0,0,.02,.205,.07,'planks',.35,9,.02); return b
def l_gloves(): b=B('l_gloves',(.5,.4)); [b.push(TR(q*.13,0,.02)@RZ(q*.3)) and (b.box(0,.12,0,.14,.2,.10,'iron',.7,bev=.03),b.box(0,-.04,0,.13,.14,.09,'planks',.4,bev=.03),[b.box(-.045+i*.03,-.15,.01,.026,.12,.05,'planks',.5) for i in range(4)],b.X.pop()) for q in (-1,1)]; return b
def l_boots(): b=B('l_boots',(.5,.4)); [b.push(TR(q*.13,0,0)@RZ(q*.2)) and (b.lathe([(.075,.08),(.08,.28),(.1,.34)],8,'planks',.35),b.box(0,-.07,0,.13,.28,.11,'planks',.3,bev=.03),b.box(0,-.17,.02,.12,.1,.10,'iron',.7,bev=.03),b.X.pop()) for q in (-1,1)]; return b
def l_belt(): b=B('l_belt',(.6,.4)); b.lathe([(.25,0),(.25,.09)],12,'planks',.35,cap=False); b.lathe([(.24,.09),(.24,0)],12,'planks',.2,cap=False); b.box(0,-.255,.0,.15,.05,.12,'gilt',.6,bev=.02); [b.box(.25*math.cos(a),.25*math.sin(a),.03,.03,.03,.04,'gilt',.6) for a in (.3,1.2,2.0,2.9)]; return b
def l_ring(): b=B('l_ring',(.3,.3)); [b.lathe([(r,0),(r,.05)],12,'gilt',s,z=.01,cap=False) for r,s in ((.14,.7),)]; b.lathe([(.10,.05),(.10,0)],12,'gilt',.4,z=.01,cap=False); b.lathe([(.14,0),(.10,.001)],12,'gilt',.85,z=.06,cap=False); b.lathe([(.05,0),(.07,.05),(0,.10)],6,'ember',1,0,-.13,.03); return b
def l_amulet(): b=B('l_amulet',(.4,.4)); [b.box(.19*math.cos(a)*1.0,.06+.19*math.sin(a),0,.05,.025,.025,'gilt',.6,rz=a+pi/2) for a in [i/14*math.tau for i in range(14)]]; b.lathe([(.10,0),(.09,.03)],8,'gilt',.6,0,-.2); b.lathe([(.06,0),(0,.05)],8,'ember',1,0,-.2,.03); return b
def l_scroll(): b=B('l_scroll',(.5,.3)); b.push(TR(0,0,.06)@RZ(.4)@RY(pi/2)); b.lathe([(.055,-.2),(.055,.2)],8,'bone',.9); [b.lathe([(.03,z),(.035,z+.05)],6,'gilt',.5) for z in (-.26,.21)]; hoop(b,0,0,-.03,.056,.06,'cloth',.6,8,.008); return b
def l_key(): b=flat('l_key',(.5,.2)); b.beam((-.1,0,0),(.22,0,0),.035,None,'gilt',.6); b.ring([(-.17+.055*math.cos(i/8*math.tau),.055*math.sin(i/8*math.tau)) for i in range(9)],[(-.17+.095*math.cos(i/8*math.tau),.095*math.sin(i/8*math.tau)) for i in range(9)],-.02,.02,'gilt',.6); [b.box(x,0,-.1,.03,.03,.1,'gilt',.6) for x in (.14,.2)]; return b
def l_coins():
    b=B('l_coins',(.6,.6))
    for _ in range(18): a,r=b.r.uniform(0,6.3),b.r.uniform(0,.24)**1.0; b.push(TR(r*math.cos(a),r*math.sin(a),max(.0,.13-r*.5)*b.r.random())@RX(b.r.uniform(-.4,.4))@RY(b.r.uniform(-.4,.4))); b.lathe([(.06,0),(.06,.016)],8,'gilt',b.r.uniform(.5,1)); b.X.pop()
    return b
def l_gem(): b=B('l_gem',(.3,.3)); b.push(TR(0,0,.0)@RY(.25)); b.lathe([(0,0),(.13,.12),(.09,.19),(.0,.195)],8,'plaster',.9); b.X.pop(); return b
def l_rune(): b=B('l_rune',(.3,.3)); b.box(0,0,0,.28,.22,.11,'ashlar',.7,bev=.04,rz=.3); return b
def l_flask(): b=B('l_flask',(.3,.3)); b.lathe([(.07,0),(.13,.06),(.135,.13),(.06,.23)],9,'plaster',.9,cap=False); return b
def l_neck(): b=B('l_neck',(.3,.3)); b.lathe([(.06,.22),(.045,.25),(.045,.31),(.06,.33)],8,'plaster',.5,cap=False); b.lathe([(.042,.30),(.05,.39)],7,'planks',.5); hoop(b,0,0,.215,.055,.03,'gilt',.6,8,.012); return b
def j_arrow(): b=B('j_arrow',(.1,1)); b.beam((0,.42,0),(0,-.36,0),.028,None,'planks',.6); b.push(TR(0,-.36,0)@RX(pi/2)); b.lathe([(.045,0),(0,.16)],4,'iron',.95); b.X.pop(); [b.raw([(0,.26,0),(0,.44,0),(.07*math.cos(a),.46,.07*math.sin(a)),(.07*math.cos(a),.32,.07*math.sin(a))],[(0,1,2,3),(3,2,1,0)],'bone',.9) for a in (.5,2.6,4.7)]; return b
def fly(n): b=B(n,(.4,1.4)); b.push(RX(pi/2)); return b
def j_lance(): b=fly('j_lance'); b.lathe([(.05,-.62),(.09,-.56),(.055,-.45),(.07,.0),(.10,.28),(.13,.34),(.07,.45),(0,.85)],6,'bone',.9); [b.beam((0,0,z),(.16*math.cos(a),.16*math.sin(a),z-.18),.04,None,'bone',.75) for z,a in ((.3,0),(.3,2.1),(.3,4.2))]; return b
def j_spine(): b=fly('j_spine'); b.lathe([(.03,-.3),(.035,0),(0,.32)],5,'bone',.7); return b
def j_shard(): b=fly('j_shard'); b.lathe([(0,-.3),(.10,-.05),(.085,.1),(0,.46)],6,'plaster',1); [b.push(RZ(a)@RX(.28)).lathe([(0,-.3),(.045,-.12),(0,.2)],5,'plaster',.8,0,.08) and b.X.pop() for a in (0,2.1,4.2)]; return b
def j_ember():
    b=B('j_ember',(.4,.4)); ball(b,0,0,0,.14,'ashlar',.2,7)
    for _ in range(9): a,e=b.r.uniform(0,6.3),b.r.uniform(-1.2,1.2); d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); b.beam(d*.08,d*.20,.07,None,'ashlar',b.r.uniform(.1,.4))
    return b
def j_drop(): b=fly('j_drop'); b.lathe([(0,-.45),(.06,-.2),(.14,.06),(.13,.16),(.06,.24),(0,.26)],9,'plaster',.95); return b
# =============================================================== x_ what was left of the old blocks and cones
def x_brazier():
    b=B('x_brazier',(.9,.9)); [b.beam((.30*math.cos(a),.30*math.sin(a),0),(.16*math.cos(a+.5),.16*math.sin(a+.5),.92),.05,None,'iron',.45) for a in [i/3*math.tau for i in range(3)]]; hoop(b,0,0,.42,.16,.05,'iron',.5,9)
    b.lathe([(.10,.86),(.26,.94),(.34,1.10),(.37,1.14),(.30,1.13),(.0,1.06)],10,'iron',.5); [b.spike(.35*math.cos(a),.35*math.sin(a),1.08,.2,.03,'iron',.7,False) for a in [i/6*math.tau for i in range(6)]]; [b.box(b.r.uniform(-.16,.16),b.r.uniform(-.16,.16),1.06,.14,.12,.1,'ember',b.r.uniform(.5,1),rz=b.r.uniform(0,3)) for _ in range(7)]; return b
def x_pole():
    b=B('x_pole',(.5,.5)); b.beam((0,0,0),(.03,0,2.15),.10,None,'planks',.35); rubble(b,5,.2,.2,.12,.2); hoop(b,0,0,1.7,.05,.06,'iron',.4,7); b.lathe([(.06,2.06),(.14,2.24),(.16,2.36),(.0,2.30)],8,'iron',.5); [b.beam((.13*math.cos(a),.13*math.sin(a),2.2),(.19*math.cos(a),.19*math.sin(a),2.52),.03,None,'iron',.6) for a in [i/4*math.tau for i in range(4)]]; return b
def drum(b,z,h,r,sh,jag=0):
    n=12
    for i in range(n):  # a fluted drum: every other rib stands out
        a=i/n*math.tau; b.box(r*.86*math.cos(a),r*.86*math.sin(a),z,r*.30,r*.5,h+b.r.uniform(-jag,jag),'ashlar',sh+(.1 if i%2 else -.08),rz=a)
    cyl(b,0,0,z,r*.84,h-.03,'ashlar',sh-.1,12)
def x_broken():
    b=B('x_broken',(1.6,1.4)); b.box(0,0,0,1.06,1.06,.2,'ashlar',.5,bev=.04); cyl(b,0,0,.2,.48,.12,'ashlar',.65,12); drum(b,.32,.62,.39,.55); drum(b,.95,.5,.37,.6,.22)
    with b.at(.98,.34,.36,rz=.6,ry=pi/2): drum(b,-.5,1.0,.35,.5,.08)
    rubble(b,9,.9,.7,.12,.3); return b
def stone(b,w,h,t,top,sh=.55):
    P=[(-w/2,0),(w/2,0),(w/2,h*.72)]+([(w*.36,h*.9),(0,h),(-w*.36,h*.9)] if top==0 else [(w*.5,h*.8),(.0,h),(-w*.5,h*.8)] if top==1 else [(w*.44,h*.86),(w*.12,h*.90),(.02,h*.76),(-w*.2,h*.83)])+[(-w/2,h*.72)]; b.prism(P,-t/2,t/2,'ashlar',sh)
def x_grave():
    b=B('x_grave',(.9,1.6)); b.box(0,.05,0,.84,.34,.12,'ashlar',.45,bev=.03)
    with b.at(0,.05,.1,rx=.05,ry=.05): stone(b,.62,.98,.15,0); skull(b,0,-.09,.52,.42); b.box(0,-.085,.30,.4,.03,.035,'iron',.1); b.box(0,-.085,.22,.3,.03,.035,'iron',.1)
    [b.box(b.r.uniform(-.24,.24),-.28-i*.15,-.03,b.r.uniform(.3,.5),.22,.13-.012*i,'thatch',.15,rz=b.r.uniform(-.3,.3),bev=.05) for i in range(6)]; candle(b,.33,-.2,0,.16); candle(b,.26,-.3,0,.10); return b
def x_grave2():
    b=B('x_grave2',(.9,1.6)); b.box(0,.05,0,.7,.32,.10,'ashlar',.45,bev=.03)
    with b.at(0,.05,.08,ry=-.09): b.box(0,0,0,.17,.14,1.1,'ashlar',.6); b.box(0,0,.66,.66,.13,.16,'ashlar',.66); b.ring([(.17*math.cos(a),.74+.17*math.sin(a)) for a in [i/10*math.tau for i in range(10)]],[(.25*math.cos(a),.74+.25*math.sin(a)) for a in [i/10*math.tau for i in range(10)]],-.045,.045,'ashlar',.55)
    [b.box(b.r.uniform(-.24,.24),-.28-i*.15,-.03,b.r.uniform(.3,.5),.22,.13-.012*i,'thatch',.15,rz=b.r.uniform(-.3,.3),bev=.05) for i in range(6)]; return b
def x_bones(): b=B('x_bones',(1,1)); bonepile(b,9,.42,.42,0,2,.5); [b.beam((-.1+q*.1,-.2,.02),(-.04+q*.1,.02,.26),.035,None,'bone',.6) for q in range(3)]; return b
def x_gate():  # the gate that ends a road: two piers with watching skulls and a broken lintel
    b=B('x_gate',(4.6,1.3))
    for q in (-1,1):
        x=q*1.75; b.box(x,0,0,1.0,1.1,.36,'ashlar',.5,bev=.05)
        for i in range(6): b.box(x+b.r.uniform(-.03,.03),b.r.uniform(-.03,.03),.36+i*.52,.74-.02*i,.78-.02*i,.50,'ashlar',.5+b.r.uniform(-.12,.14),rz=b.r.uniform(-.04,.04),bev=.045)
        b.box(x,0,3.48,1.0,1.0,.2,'ashlar',.7,bev=.04); skull(b,x,-.42,2.2,.95); b.box(x,-.42,2.10,.5,.2,.1,'ashlar',.7); b.spike(x,0,4.15,.8,.12,'iron',.5); hoop(b,x,0,1.2,.53,.07,'iron',.3,8,.0)
        for k in range(3): chain(b,x-q*.42,-.3+k*.3,2.6-k*.2,3.4,.05)
    for i in range(7): b.box(-1.8+i*.6,0,3.68+.10*(1-abs(i-3)/3),.62,.8,.48,'ashlar',.55+b.r.uniform(-.1,.14),ry=(i-3)*.03,bev=.04)
    b.box(0,-.44,3.72,.9,.14,.5,'gilt',.45,bev=.04); skull(b,0,-.5,3.74,.8); rubble(b,8,2.0,.7,.14,.34); return b
def x_shard():  # a splinter thrown out of the ground, one unit wide and high; the spell sets size and colour
    b=B('x_shard',(2,2)); 
    for a,d,h,r,l in ((0,0,1,.46,0),(.4,.52,.62,.32,.3),(2.2,.55,.72,.34,.3),(3.9,.5,.5,.3,.35),(5.2,.58,.42,.26,.4)):
        with b.at(d*math.cos(a),d*math.sin(a),0,rz=a,ry=l): b.lathe([(r*.8,-.05),(r,h*.3),(r*.62,h*.68),(0,h)],5,'plaster',.75,ph=a)
    return b
def x_rib(): # one rib of the bone cage, bent inward to -Y at the top
    b=B('x_rib',(.3,.5)); P=[(0,.0,0),(0,.07,.25),(0,.09,.5),(0,.02,.75),(0,-.2,1.0)]; [b.beam(P[i],P[i+1],.13-.022*i,None,'bone',.6+.06*i) for i in range(4)]; ball(b,0,0,0,.10,'bone',.6,6); return b
def x_banner():
    b=B('x_banner',(1.2,.5)); b.beam((0,0,0),(0,0,3.05),.085,None,'planks',.35); b.beam((-.55,0,2.75),(.55,0,2.75),.06,None,'planks',.4); b.spike(0,0,3.0,.42,.09,'gilt',.8); b.banner(0,-.05,2.72,.95,1.55,.62); [ball(b,q*.57,0,2.75,.055,'gilt',.8,6) for q in(-1,1)]; rubble(b,6,.25,.25,.14,.26); skull(b,0,-.10,2.62,.46); return b
def x_boat():
    b=B('x_boat',(1.9,3.8)); S=[(-1.9,.03,.62),(-1.45,.42,.34),(-.8,.72,.26),(0,.82,.24),(.8,.76,.26),(1.4,.6,.30),(1.65,.5,.36)]
    for i in range(len(S)-1):
        (y0,w0,l0),(y1,w1,l1)=S[i],S[i+1]
        for q in (-1,1):
            for j in range(4):  # lapped planks, widening upward
                f=lambda w,l,t:(q*w*(.45+.55*t**.6),l*(1-t)*.25+t*(.55+.28*(abs(l-.24)*2)))
                a0,a1,c0,c1=f(w0,l0,j/4),f(w0,l0,(j+1)/4),f(w1,l1,j/4),f(w1,l1,(j+1)/4); o=.03*q
                V=[(a0[0]+o,y0,a0[1]),(c0[0]+o,y1,c0[1]),(c1[0],y1,c1[1]),(a1[0],y0,a1[1])]; b.raw(V,[(0,1,2,3)],'planks',.38+.07*(j%2)); b.raw([(x-.03*q,y,z) for x,y,z in V],[(3,2,1,0)],'planks',.22)
            b.beam((q*w0,y0,.56+.28*abs(l0-.24)*2),(q*w1,y1,.56+.28*abs(l1-.24)*2),.06,None,'planks',.6)
        b.raw([(-w0*.5,y0,.13),(w0*.5,y0,.13),(w1*.5,y1,.13),(-w1*.5,y1,.13)],[(0,1,2,3)],'planks',.3)
    b.box(0,1.66,.1,1.0,.06,.55,'planks',.35); [b.box(0,y,.36,1.45 if abs(y)<.5 else 1.2,.26,.05,'planks',.5) for y in (-.55,.55)]; b.beam((.5,-1.0,.5),(.35,1.3,.62),.045,None,'planks',.6); b.box(.49,-1.05,.46,.13,.42,.03,'planks',.6); b.lathe([(.16,.14),(.18,.2),(.07,.2)],9,'thatch',.6,-.2,1.1); b.beam((0,-1.85,.3),(0,-1.98,1.0),.09,None,'planks',.45); return b
def x_salt():
    b=B('x_salt',(3,1.6))
    for x,y,k in ((-.85,.1,.72),(0,-.05,1),(.85,.15,.7)): b.lathe([(1.0*k,0),(.72*k,.34*k),(.40*k,.74*k),(.14*k,1.0*k),(0,1.06*k)],9,'snow',.85,x,y,0,ph=x)
    [b.box(b.r.uniform(-1.4,1.4),b.r.uniform(-.8,-.4),0,.16,.14,.1,'snow',.8,rz=b.r.uniform(0,3),bev=.03) for _ in range(9)]; b.beam((.35,-.75,.0),(.15,-.25,1.25),.045,None,'planks',.45); b.box(.37,-.80,.0,.26,.05,.3,'iron',.5,rx=-.35); b.lathe([(.22,0),(.27,.34)],9,'planks',.4,-.55,-.75,cap=False); b.lathe([(.25,.24),(.0,.36)],9,'snow',.9,-.55,-.75); return b
def x_net():
    b=B('x_net',(2.6,.7)); 
    for q in(-1,1): b.beam((q*1.1,-.28,0),(q*1.1,.0,2.1),.08,None,'planks',.35); b.beam((q*1.1,.28,0),(q*1.1,0,2.1),.08,None,'planks',.3)
    b.beam((-1.3,0,2.02),(1.3,0,2.02),.08,None,'planks',.45); f=lambda u,v:(-1.05+2.1*u+.05*math.sin(v*5),-.10-.05*math.sin(u*9+v*3),2.0-v*(1.35+.3*math.sin(u*pi)))
    for i in range(9): 
        for j in range(6):
            p,q1,q2=f(i/9+.0,j/6),f((i+1)/9,(j+1)/6),f((i+1)/9,j/6); b.beam(p,q1,.018,None,'thatch',.6); b.beam(q2,f(i/9,(j+1)/6),.018,None,'thatch',.5)
    for i in range(6): p=f(.08+i*.168,1); ball(b,p[0],p[1],p[2],.06,'planks' if i%2 else 'cloth',.6,6)
    return b
def x_spikes():
    b=B('x_spikes',(2.2,1.4)); b.beam((-1.1,.15,.38),(1.1,.15,.38),.15,None,'planks',.3); b.beam((-1.0,.42,.10),(1.0,.42,.10),.14,None,'planks',.25)
    for i in range(6): x=-.9+i*.36; t=b.r.uniform(-.06,.06); b.beam((x,.5,0),(x+t,-.42,1.15),.12,None,'planks',.35+.08*(i%2)); b.push(TR(x+t,-.42,1.15)@RX(.68)); b.lathe([(.075,-.03),(0,.38)],5,'iron',.65); b.X.pop(); b.box(x,.15,.34,.2,.2,.16,'cloth',.25) if i%2 else None
    return b
def x_pier():  # 2.2 m of landing stage, 4 m wide, along Y
    b=B('x_pier',(4,2.2)); [b.box(b.r.uniform(-.03,.03),-1.1+.275*(i+.5),.05+b.r.uniform(-.012,.012),4.0+b.r.uniform(-.1,.06),.25,.08,'planks',.42+b.r.uniform(-.14,.16),rz=b.r.uniform(-.008,.008)) for i in range(8)]
    for q in(-1,1): b.beam((q*1.85,-1.1,-.04),(q*1.85,1.1,-.04),.16,None,'planks',.25); cyl(b,q*1.88,0,-.8,.13,1.75,'planks',.35,8,.115); b.lathe([(.15,.6),(.155,.72)],8,'thatch',.6,q*1.88,0,cap=False); b.lathe([(.145,.95),(0,1.0)],8,'iron',.5,q*1.88,0); [b.beam((q*1.88,s*0,.68),(q*1.88,s*1.1,.60),.035,None,'thatch',.55) for s in(-1,1)]
    return b
def x_bridge():  # 2 m of stone bridge, 6 m wide, along X
    b=B('x_bridge',(2,6)); [b.box(-1+.5*(i+.5),-2.5+1.0*(j+.5),.0,.49,.98,.2+b.r.uniform(-.015,.015),'ashlar',.42+b.r.uniform(-.14,.14),bev=.02) for i in range(4) for j in range(5)]
    for q in(-1,1): b.box(0,q*2.78,0,2.0,.46,.5,'ashlar',.45,bev=.03); b.box(0,q*2.78,.5,2.02,.56,.13,'ashlar',.65,bev=.03); b.box(-.72,q*2.78,0,.5,.62,.92,'ashlar',.55,bev=.04); b.spike(-.72,q*2.78,.9,.4,.09,'iron',.5)
    return b

# ---- v144: what the light of the shrines stands on, and the gulls of Saltreach
def shardy(b,x,y,z,h,r,rz=0,rx=0,ry=0,sh=.8,mat='plaster',seg=6,k=.34):
    """a grown crystal: an uneven six-sided prism with a cut point at both ends"""
    with b.push(TR(x,y,z)@RZ(rz)@RY(ry)@RX(rx)):
        V=[];F=[]; q=[b.r.uniform(.84,1.14) for _ in range(seg)]; L=[(-.5,.02,0),(-.5+k*.72,.86,.03),(.5-k*1.25,1,0),(.5,.03,.10)]
        for i,(u,t,o) in enumerate(L): V+=[(r*t*q[j]*math.cos(j/seg*math.tau)+o*r,r*t*q[j]*math.sin(j/seg*math.tau),h*(u+(b.r.uniform(-.045,.045) if i in(1,2) else 0))) for j in range(seg)]
        for i in range(3):
            for j in range(seg): F.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
        for f in F: b.raw([V[n] for n in f],[(0,1,2,3)],mat,max(.3,min(1,sh+b.r.uniform(-.28,.2))))
def y_cry():  # the crystal over a shrine: one great stone with splinters grown out of its waist, held by two gilded bands
    b=B('y_cry',(.9,.9)); shardy(b,0,0,0,1.06,.235,.2)
    for i in range(5): a=i/5*math.tau+.3; shardy(b,.19*math.cos(a),.19*math.sin(a),-.10+.05*(i%2),.50-.06*(i%3),.082,a,0,.50,.7,seg=5)
    for z,r in ((-.17,.262),(.07,.268)): b.lathe([(r,0),(r+.035,.022),(r,.05)],12,'gilt',.8,z=z,cap=False)
    [b.spike(.27*math.cos(a),.27*math.sin(a),.09,.13,.022,'gilt',.75) for a in [i/6*math.tau for i in range(6)]]; return b
def y_gem():  # the small light on each stone of a wayshrine: a cut gem in a claw
    b=B('y_gem',(.3,.3)); b.lathe([(.01,-.17),(.115,-.02),(.115,.03),(.07,.10),(.0,.115)],8,'plaster',.85); b.lathe([(.05,-.19),(.13,-.06),(.135,-.03)],8,'gilt',.7,cap=False)
    for i in range(4): a=i/4*math.tau+.39; b.beam((.10*math.cos(a),.10*math.sin(a),-.10),(.118*math.cos(a),.118*math.sin(a),.07),.022,None,'gilt',.85)
    return b
def y_gull():  # body of a gull, 62 cm from bill to tail, looking to -Y
    b=B('y_gull',(.4,.8)); P=[(-.34,.006,.0),(-.27,.046,.012),(-.20,.062,.018),(-.12,.070,.006),(0,.098,-.01),(.14,.082,-.006),(.24,.044,.004),(.30,.02,.01)]; n=8; V=[(r*math.cos(j/n*math.tau)*1.02,y,z+r*math.sin(j/n*math.tau)*.92) for y,r,z in P for j in range(n)]
    for i in range(len(P)-1):
        for j in range(n): f=[i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n]; up=math.sin((j+.5)/n*math.tau); b.raw([V[q] for q in f],[(0,1,2,3)],'snow' if up<.3 or i<3 else 'bone',.95 if up>-.4 else .6)
    b.raw([(.016,-.32,.012),(-.016,-.32,.012),(0,-.32,-.012),(0,-.42,-.008)],[(0,1,3),(1,2,3),(2,0,3)],'gilt',.95); [ball(b,q*.043,-.285,.030,.010,'iron',.1,5) for q in(-1,1)]
    for q in (-2,-1,0,1,2): b.raw([(q*.016-.02,.25,.012),(q*.016+.02,.25,.012),(q*.05+.028,.43-.018*abs(q),.006),(q*.05-.028,.43-.018*abs(q),.006)],[(0,1,2,3),(3,2,1,0)],'snow',.9)
    return b
def feathers(b,x0,x1,n,y0,l0,l1,sweep,mat,sh,z=0,dx=.0):
    for i in range(n):
        t=(i+.5)/n; w=(x1-x0)/n; x=x0+(x1-x0)*t; l=l0+(l1-l0)*t; e=x+dx*(t+.2); ya=y0+sweep*t; zz=z+.004*(i%2); c=[(x-w*.62,ya,zz+.012),(x+w*.62,ya,zz+.012),(e+w*.45,ya+l,zz-.012),(e,ya+l+w*.35,zz-.014),(e-w*.45,ya+l,zz-.012)]; b.raw(c,[(0,1,2,3,4),(4,3,2,1,0)],mat if not callable(mat) else mat(t),sh if not callable(sh) else sh(t))
def y_gulla():  # inner wing, from the shoulder out along +X
    b=B('y_gulla',(.6,.4)); b.raw([(0,-.13,.0),(.44,-.17,.0),(.44,-.05,.03),(0,-.02,.035),(.44,-.05,-.008),(0,-.02,-.012)],[(0,1,2,3),(5,4,1,0),(1,4,2)],'bone',.9); feathers(b,0,.45,6,-.05,.24,.25,-.03,'bone',.78); feathers(b,0,.45,6,-.07,.13,.13,-.03,'snow',.95,.014); return b
def y_gullb():  # outer wing, dark at the tip
    b=B('y_gullb',(.8,.4)); b.raw([(0,-.17,0),(.34,-.09,0),(.66,.10,0),(.34,-.01,.022),(0,-.05,.03),(0,-.05,-.008)],[(0,1,3,4),(1,2,3),(5,3,1,0),(3,2,1)],'bone',.92); feathers(b,0,.56,8,-.05,.25,.20,.11,lambda t:'bone' if t<.62 else 'iron',lambda t:.78 if t<.62 else .12,0,.20); feathers(b,0,.42,5,-.07,.12,.11,.07,'snow',.95,.014); return b
ORDER=[n for n in list(globals()) if n[:2] in('q_','d_','l_','j_','x_','y_') or n[:3] in('wc_','wg_','wm_','wf_','wr_')]
ORDER=[n for n in ORDER if callable(globals()[n])]
