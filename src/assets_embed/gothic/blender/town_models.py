"""v138: the buildings of the five towns. Names: a_ Cinderwatch (dark fen timber), b_ Saltreach (white harbour stone, blue slate),
c_ Stillhold (gothic monastery), d_ Emberfall (black iron war camp), e_ Lastlight (Norse halls under snow), p_ small props."""
from town_kit import *
pi=math.pi
def walls(b,w,d,z,h,mat,sh=.5,base=.5,bmat='masonry',bsh=.4):
    """a storey standing on a stone footing"""
    if base: b.box(0,0,0,w+.24,d+.24,base,bmat,bsh,tp=.985)
    b.box(0,0,z,w,d,h,mat,sh,off=False)
# =============================================================== a: Cinderwatch
def frames(b,w,d,z0,z1,n=3,m=3,sides='fblr',**k):
    for q in sides:
        with b.on(q,w,d): b.frame(w if q in 'fb' else d,z0,z1,n if q in 'fb' else m,**k)
def a_home_a():
    w,d=4.8,4.4; b=B('a_home_a',(w+.4,d+.4)); walls(b,w,d,.45,2.3,'plaster',.42,.5); frames(b,w,d,.5,2.75,3,2)
    b.gable(w,d,2.7,3.0,'thatch',6,.5,.55,.5,end='planks',endsh=.35,th=.22,jag=.16,flip=True,cross=True)
    with b.on('f',w,d): b.door(-.9,.5,1.05,2.0,flat=True,fr='planks',fsh=.2); b.win(1.2,1.25,.75,.8,flat=True,fr='planks',fsh=.2,shut=.3,lit=.85)
    with b.on('l',w,d): b.win(0,1.25,.7,.8,flat=True,fr='planks',fsh=.2,lit=.6); b.win(0,3.45,.55,.7,flat=True,fr='planks',fsh=.2,lit=.9)
    with b.on('r',w,d): b.skull(0,-.12,3.9,1.2,1)
    b.chimney(1.3,.75,0,6.2,.95,.85); b.box(-1.9,-2.75,0,.9,.6,.55,'planks',.3); b.lean(.02,.015,.22,4.8,2.6,.05); return b
def a_home_b():
    w,d=4.6,5.0; b=B('a_home_b',(w+.8,d+.3)); walls(b,w,d,.4,2.5,'planks',.4,.45); frames(b,w,d,.45,2.9,2,3,brace=False)
    b.gable(w,d,2.85,3.3,'shingle',7,.45,.5,.36,end='planks',endsh=.3,cross=True)
    with b.at(w/2+.55,.7,0): b.box(0,0,.2,1.5,2.8,1.6,'planks',.3)
    with b.push(TR(w/2+1.5,.7,1.55)@RZ(pi/2)@RX(-1.12)): b.slope(1.9,3.1,'shingle',3,.09,.32)
    with b.on('f',w,d): b.door(.7,.45,1.1,2.05,flat=True,fr='planks',fsh=.18); b.win(-1.15,1.2,.8,.8,flat=True,fr='planks',fsh=.2,lit=.8,shut=.25); b.win(0,3.5,.7,.95,flat=True,fr='planks',fsh=.2,lit=.95); b.beam((0,.1,5.35),(0,-1.1,5.35),.16); b.beam((0,-1.0,5.3),(0,-1.0,4.5),.04,None,'iron',.3); b.box(0,-1.0,4.2,.35,.35,.35,'iron',.3)
    with b.on('l',w,d): b.win(-1,1.2,.7,.8,flat=True,fr='planks',fsh=.2,lit=.55); b.win(1.1,1.2,.7,.8,flat=True,fr='planks',fsh=.2,lit=.8)
    b.chimney(-.9,1.5,0,6.6,.8,.8); b.lean(-.02,.0,.18,5,2.6,.05); return b
def a_tavern():
    w,d=6.4,5.2; b=B('a_tavern',(w+.5,d+.6)); walls(b,w,d,0,2.6,'masonry',.42,.35); W,D=w+.7,d+.7
    for i in range(6): b.box(-W/2+.3+i*(W-.6)/5,-D/2+.1,2.35,.2,.5,.25,'planks',.2)
    b.box(0,0,2.55,W,D,2.2,'plaster',.4,off=False); frames(b,W,D,2.55,4.75,4,3)
    b.gable(W,D,4.7,3.2,'shingle',7,.45,.45,.34,end='planks',endsh=.3,flip=True,cross=True)
    with b.at(0,-D/2+1.0,4.7): b.box(0,0,0,1.7,2.2,1.3,'plaster',.4); b.gable(1.7,2.0,1.2,1.1,'shingle',3,.3,.3,.34,end='planks',endsh=.3); b.on('f',1.7,2.2); b.win(0,.25,.9,.9,flat=True,fr='planks',fsh=.2,lit=1); b.X.pop()
    with b.on('f',w,d): b.door(0,.2,1.3,2.1,k=.6,fsh=.6,double=True); b.win(-2,.95,1.0,1.1,k=.6,fsh=.6,lit=1); b.win(2,.95,1.0,1.1,k=.6,fsh=.6,lit=.9)
    with b.on('f',W,D):
        for x in (-2.3,0,2.3): b.win(x,3.25,.8,.9,flat=True,fr='planks',fsh=.2,lit=.85 if x else .5)
    for q in 'lr':
        with b.on(q,W,D): b.win(-1,3.25,.7,.9,flat=True,fr='planks',fsh=.2,lit=.8); b.win(1.2,3.25,.7,.9,flat=True,fr='planks',fsh=.2,lit=.45); b.win(0,5.6,.7,.9,flat=True,fr='planks',fsh=.2,lit=.9)
    b.beam((-W/2+.4,-D/2,3.9),(-W/2+.4,-D/2-1.4,3.9),.13,None,'iron',.3); b.box(-W/2+.4,-D/2-.9,2.95,.08,.85,.7,'planks',.6); b.skull(-W/2+.4,-D/2-.9,3.95,.8,1)
    b.chimney(2.4,1.1,0,8.7,1.1,.9); b.box(2.6,-3.4,0,.7,.7,.9,'planks',.35); b.lean(.012,.012,.2,7,4.6,.05); return b
def a_church():
    # a stave chapel: three tiers of roofs, dragon tongues on the gables
    w,d=4.8,6.4; b=B('a_church',(w+.6,d+.6)); b.box(0,0,0,w+.4,d+.4,.5,'masonry',.4); b.box(0,0,.45,w,d,1.9,'planks',.32,off=False); frames(b,w,d,.5,2.35,4,5,brace=False,mid=False)
    b.hip(w,d,2.3,1.25,'shingle',3,.4,.34,None); b.box(0,.2,3.0,w-1.9,d-1.9,1.5,'planks',.36,off=False); W,D=w-1.9,d-1.9
    with b.at(0,.2,0):
        b.gable(W,D,4.4,2.5,'shingle',6,.5,.4,.32,end='planks',endsh=.32)
        for q in (-1,1): b.beam((0,q*(D/2+.5),6.75),(0,q*(D/2+1.15),7.35),.16); b.beam((0,q*(D/2+1.15),7.35),(0,q*(D/2+1.0),7.75),.10)
        for q in 'lr':
            with b.on(q,W,D):
                for x in (-1.3,0,1.3): b.win(x,3.45,.4,.75,fr='planks',fsh=.2,lit=.8,mull=False)
        b.box(0,.3,6.3,1.1,1.1,1.3,'planks',.3); b.cone(1.0,3.0,4,'shingle',.3,0,.3,7.5,4,ph=pi/4); b.spike(0,.3,10.4,.9,.08); b.box(0,.3,10.75,.5,.07,.07,'iron',.35)
    with b.at(0,-d/2-.35,0): b.box(0,0,0,1.9,1.1,.45,'masonry',.45); [b.box(q*.75,-.35,.4,.18,.18,1.9,'planks',.2) for q in (-1,1)]; b.gable(1.8,1.1,2.2,1.5,'shingle',4,.25,.25,.33,end='planks',endsh=.3,cross=True)
    with b.on('f',w,d+.5): b.door(0,.45,1.1,2.0,fr='planks',fsh=.2,step=False,lamp=False)
    for q in 'lr':
        with b.on(q,w,d): [b.win(x,1.0,.5,.9,fr='planks',fsh=.2,lit=.7) for x in (-1.8,0,1.8)]
    b.lean(.004,.008,.1,6,4,.035); return b
def a_barracks():
    # the longhouse of the Wardens
    w,d=9.0,5.0; b=B('a_barracks',(w+.2,d+.6)); walls(b,w,d,.5,2.0,'planks',.36,.6)
    for i in range(7):
        x=-w/2+.4+i*(w-.8)/6
        for q in (-1,1): b.box(x,q*(d/2+.1),0,.34,.34,2.7,'planks',.25); b.beam((x,q*(d/2+1.0),0),(x,q*(d/2+.1),2.3),.2,None,'planks',.22)
    b.gable(w,d,2.45,3.6,'thatch',7,.7,.8,.46,end='planks',endsh=.32,th=.26,jag=.2,flip=True,cross=True)
    with b.on('f',w,d): b.door(0,.5,1.6,2.1,flat=True,fr='planks',fsh=.18,double=True); [b.win(x,1.2,.8,.65,flat=True,fr='planks',fsh=.2,lit=.8) for x in (-3,-1.8,1.8,3)]
    with b.at(0,-d/2-.5,2.25): b.gable(2.6,1.9,.35,1.7,'thatch',4,.25,.3,.44,end='planks',endsh=.3,th=.2,cross=True); b.skull(0,-1.35,1.05,1.5,1)
    for q in (-1,1):
        for x in (2.6,3.5): b.lathe([(.36,0),(.38,.05),(.1,.12),(.0,.16)],10,'planks',.55) if 0 else None
    for q in 'lr':
        with b.on(q,w,d): b.win(0,3.3,.8,.9,flat=True,fr='planks',fsh=.2,lit=.9); b.banner(0,-.15,2.9,.9,1.9,.5)
    with b.at(-2.2,.0,5.45): b.box(0,0,0,1.0,.8,.35,'planks',.25); b.gable(1.0,.8,.55,.45,'thatch',2,.15,.2,.4,th=.12)
    b.smoke=[(-2.2,0,6.6)]; b.lean(0,0,.0,6,2,.06); return b
def smithy(b,w,d,wall,roof,frsh=.25,rise=2.2,wsh=.4,rsh=.4,stone='masonry',chim=6.2,th=.1,flip=True):
    b.box(0,0,0,w+.2,d+.2,.25,'masonry',.4); b.box(-w/2+1.25,.3,.2,2.5,d-.8,2.6,wall,wsh,off=False)
    for x in (.15,w/2-.15): b.box(x,-d/2+.2,.2,.3,.3,2.65,'planks',frsh); b.beam((x,-d/2+.2,2.0),(x-.75,-d/2+.2,2.75),.16); b.beam((x,-d/2+.2,2.0),(x+.6 if x<1 else x-.75,-d/2+.2,2.75),.16)
    b.box(w/2-.15,d/2-.2,.2,.3,.3,2.65,'planks',frsh); b.box(.9,d/2-.2,.2,w/2+.6,.2,2.6,wall,wsh,off=False)
    b.gable(w,d,2.75,rise,roof,6,.4,.45,rsh,end='planks',endsh=.3,flip=flip,th=th)
    b.box(1.0,1.1,.2,1.9,1.5,.85,stone,.45); b.box(1.0,.95,1.02,1.3,.9,.08,'window',1); b.box(1.0,1.35,1.0,1.9,1.0,1.9,stone,.42,tp=.6); b.chimney(1.0,1.35,2.4,chim,1.1,1.0,stone,.4,1)
    b.prism([(.5,1.05),(.5,1.5),(1.0,1.9),(1.5,1.5),(1.5,1.05)],.80,.9,'window',1)
    b.box(.2,-.9,.2,.55,.55,.5,'planks',.25); b.box(.2,-.9,.7,.7,.26,.22,'iron',.45); b.box(2.2,-1.1,.2,.7,.7,.75,'planks',.3); b.box(2.2,-1.1,.9,.55,.55,.06,'iron',.2)
    with b.at(-w/2+1.25,.3,0): 
        with b.on('f',2.5,d-.8): b.door(0,.25,1.0,2.0,flat=True,fr='planks',fsh=.2,lamp=False); [b.beam((x,-.12,2.2),(x+s_*.1,-.12,1.5),.05,None,'iron',.55) for x,s_ in ((-.95,1),(-.75,-1),(.8,1),(1.0,0))]
        with b.on('l',2.5,d-.8): b.win(0,1.2,.8,.8,flat=True,fr='planks',fsh=.2,lit=.8)
    return b
def a_smithy(): b=B('a_smithy',(6.2,5.0)); smithy(b,6,4.6,'planks','shingle',rsh=.33); b.lean(.01,.01,.12,6,2.6,.04); return b
def a_range():
    w,d=7.0,3.0; b=B('a_range',(w,d)); b.box(0,0,0,w,d,.28,'planks',.4)
    for x in (-3.3,-1.1,1.1,3.3): b.box(x,-1.3,.2,.22,.22,2.6,'planks',.25); b.box(x,1.3,.2,.22,.22,3.6,'planks',.25); b.beam((x,-1.3,2.1),(x+.55,-1.3,2.75),.13)
    with b.push(TR(0,-1.75,2.55)@RX(-1.2)): b.slope(3.75,w+.7,'shingle',5,.1,.34)
    b.box(0,1.35,.25,w,.14,1.9,'planks',.35); b.beam((-3.4,-1.35,1.1),(3.4,-1.35,1.1),.14)
    for i,x in enumerate((-2.4,-1.6,.4,1.2,2.4)): b.beam((x,1.15,.7),(x+.05,1.2,2.1),.045,None,'planks',.7); b.beam((x+.02,1.12,.75),(x+.07,1.17,2.05),.015,None,'cloth',.9)
    b.box(-3,.5,.28,.6,.6,.7,'planks',.35); [b.beam((-3+a*.1,.5+c*.1,.6),(-3+a*.18,.5+c*.18,1.4),.04,None,'planks',.7) for a,c in ((-1,-1),(1,0),(0,1),(1,-1))]
    b.banner(2.3,-1.45,2.6,.7,1.1,.5); b.lean(0,.01,0,6,9,.04); return b
def a_lumber():
    w,d=6.6,4.6; b=B('a_lumber',(w,d)); b.box(0,0,0,w,d,.12,'planks',.3)
    for x in (-3,0,3):
        for y in (-2,2): b.box(x,y,0,.28,.28,2.8,'planks',.25); b.beam((x,y,2.1),(x,y-.7*(1 if y>0 else -1),2.85),.15)
    b.gable(w,d,2.8,2.2,'thatch',5,.4,.5,.45,flip=True,th=.2,jag=.18,cross=True); b.box(0,2.05,.1,w-.3,.12,2.0,'planks',.36)
    b.box(0,-.2,.55,4.6,.75,.14,'planks',.5); [b.box(x,-.2,.1,.18,.7,.5,'planks',.25) for x in (-1.9,1.9)]
    with b.at(.3,-.2,.75,rx=pi/2): b.lathe([(.86,-.025),(.86,.025),(.0,.05)],18,'iron',.8,ph=0)
    with b.at(-1.4,-.2,.92,rz=0,ry=pi/2): b.lathe([(.23,-1.0),(.23,1.0)],8,'planks',.55)
    for j in range(3):
        for i in range(4-j):
            with b.at(2.3,-1.7+.0,0): b.beam((-1.2,1.9+i*.42+j*.21-.3,.33+j*.36),(1.0,1.9+i*.42+j*.21-.3,.33+j*.36),.38,None,'planks',.3+.1*(i%2),roll=pi/4)
    b.lean(.0,.012,.15,6,2.6,.05); return b
def watch(name,wall,roof,leg='planks',h=5.4,lsh=.25,wsh=.38,rsh=.35,spk=False,th=.1):
    b=B(name,(3.4,3.4)); s0,s1=1.55,1.15
    for X in (-1,1):
        for Y in (-1,1): b.box(X*s0,Y*s0,0,.6,.6,.45,'masonry',.45,bev=.06); b.beam((X*s0,Y*s0,.2),(X*s1,Y*s1,h),.3,None,leg,lsh)
    for q in 'fblr':
        with b.on(q,0,0):
            for a,c in ((.5,.40),(.40+.1,.78)): 
                f=lambda t:s0+(s1-s0)*t; b.beam((-f(a),-f(a),h*a),(f(c),-f(c),h*c),.15,None,leg,lsh); b.beam((f(a),-f(a),h*a),(-f(c),-f(c),h*c),.15,None,leg,lsh)
            b.beam((-1.35,-1.35,h*.5),(1.35,-1.35,h*.5),.2,None,leg,lsh); b.box(0,-1.62,h,3.35,.12,1.0,wall,wsh); b.box(-1.55,-1.55,h,.2,.2,2.5,leg,lsh)
            if spk: [b.beam((x,-1.65,h+.3),(x,-2.25,h+.75),.09,None,'iron',.3) for x in (-1.2,-.4,.4,1.2)]
    b.box(0,0,h-.18,3.5,3.5,.2,'planks',.35); b.hip(3.2,3.2,h+2.45,1.9,roof,4,.45,rsh); b.spike(0,0,h+4.2,.9)
    for i in range(int(h/.36)): b.box(.2,-1.75+.0*i,.3+i*.36,.7,.07,.07,leg,.3)
    for q in (-.18,.58): b.box(q,-1.75,0,.08,.08,h+.6,leg,.22)
    b.box(.6,.5,h,.5,.5,.55,'iron',.25); b.box(.6,.5,h+.5,.4,.4,.14,'window',1); b.lamp(1.2,-1.75,h+1.7); return b
def a_watch(): b=watch('a_watch','planks','thatch',th=.2); b.lean(.008,.006,0,6,9,.04); return b
# =============================================================== b: Saltreach
def stepped(b,w,d,z,rise,mat='masonry',sh=.8,n=4,th=.35):
    """crow-stepped gable ends"""
    for q in (-1,1):
        for i in range(n): b.box(0,q*(d/2-.02),z+i*rise/n-.02,w*(1-i/n)+.18,th,rise/n+.05,mat if i%2 else mat,sh); 
        for i in range(n):
            for e in (-1,1): b.box(e*(w/2*(1-i/n)-.02),q*(d/2-.02),z+(i+1)*rise/n,.42,th+.12,.13,'masonry',.95)
        b.box(0,q*(d/2-.02),z+rise,.5,th+.1,.5,mat,sh); b.box(0,q*(d/2-.02),z+rise+.5,.62,th+.2,.12,'masonry',.95)
def b_home_a():
    w,d=4.4,5.0; b=B('b_home_a',(w+.4,d+.4)); walls(b,w,d,0,4.9,'plaster',.8,.7,bsh=.62); b.quoins(w,d,.7,4.8); b.box(0,0,2.55,w+.14,d+.14,.16,'masonry',.85)
    b.gable(w,d-.3,4.85,2.6,'shingle',6,-.05,.3,.5,barge=None,ridge='masonry'); stepped(b,w,d,4.85,2.75)
    with b.on('f',w,d): b.door(-.95,.1,1.1,2.1,k=.55,fsh=.9,sh=.5); b.win(1.05,.95,.85,1.1,k=.55,fsh=.9,lit=.8); [b.win(x,3.2,.7,1.15,k=.55,fsh=.9,lit=l,shut=.45) for x,l in ((-1.05,.3),(1.05,.9))]; b.win(0,5.35,.6,.9,k=.55,fsh=.9,lit=.85); b.beam((0,0,7.0),(0,-1.2,7.0),.14); b.beam((0,-1.05,7),(0,-1.05,5.9),.035,None,'iron',.4); b.box(0,-1.05,5.55,.45,.45,.4,'planks',.5)
    for q in 'lr':
        with b.on(q,w,d): b.win(-1.1,3.2,.65,1.0,k=.55,fsh=.9,lit=.7); b.win(1.2,3.2,.65,1.0,k=.55,fsh=.9,lit=.2); b.win(.2,.95,.65,1.0,k=.55,fsh=.9,lit=.6)
    b.chimney(1.2,1.2,4.8,8.3,.75,.75,'masonry',.7); b.lean(.004,0,.05,5,6,.025); return b
def b_home_b():
    w,d=5.0,4.4; b=B('b_home_b',(w+.6,d+1.2)); 
    with b.at(0,.35,0):
        walls(b,w,d,0,4.5,'plaster',.75,.6,bsh=.6); b.quoins(w,d,.6,4.4); b.gable(w,d,4.45,2.3,'shingle',6,.3,.4,.46,end='plaster',endsh=.75,flip=True)
        with b.on('f',w,d): 
            b.win(1.4,1.0,.85,1.05,k=.55,fsh=.9,lit=.9); b.door(1.3,2.62,1.0,1.75,k=.55,fsh=.9,sh=.5,step=False); b.win(-1.35,3.0,.75,1.0,k=.55,fsh=.9,lit=.75,shut=.45); b.box(1.35,-.6,2.45,1.9,1.15,.14,'planks',.45); [b.box(x,-1.1,0,.16,.16,3.4,'planks',.3) for x in (.5,2.2)]; b.beam((.5,-1.1,3.4),(2.2,-1.1,3.4),.09)
            b.stairs(-2.5,-.62,0,.95,10,'planks',.45,.245,.29)
        for q in 'lr':
            with b.on(q,w,d): b.win(0,3.0,.7,1.0,k=.55,fsh=.9,lit=.75); b.win(.2,1.0,.7,1.0,k=.55,fsh=.9,lit=.5); b.win(0,5.1,.5,.7,k=.55,fsh=.9,lit=.9)
        b.chimney(-1.5,.7,4,7.9,.8,.7,'masonry',.7)
    b.lean(.006,.004,.08,5,4,.03); return b
def b_tavern():
    w,d=7.0,5.4; b=B('b_tavern',(w+.4,d+1.0)); 
    with b.at(0,.3,0):
        walls(b,w,d,0,3.0,'masonry',.82,.5,bsh=.6); b.box(0,0,2.9,w+.1,d+.1,2.4,'plaster',.8,off=False); b.box(0,0,2.88,w+.3,d+.3,.18,'planks',.3)
        # gambrel roof
        for q in (-1,1):
            with b.push(TR(0,q*(d/2+.35),5.0)@(RZ(pi) if q>0 else Matrix.Identity(4))@RX(-.28)): b.slope(2.0,w+.7,'shingle',4,.09,.5)
            with b.push(TR(0,q*(d/2-.25),6.85)@(RZ(pi) if q>0 else Matrix.Identity(4))@RX(-1.02)): b.slope(2.9,w+.7,'shingle',5,.09,.46)
        P=[(-d/2,5.2),(d/2,5.2),(d/2-.4,6.85),(0,8.35),(-d/2+.4,6.85)]
        for q in (-1,1):
            with b.push(TR(q*(w/2-.1),0,0)@RZ(pi/2)): b.prism(P,-.1,.1,'plaster',.75)
        b.box(0,0,8.28,w+.8,.28,.2,'planks',.3)
        with b.on('f',w,d):
            b.door(0,.1,1.4,2.2,k=.55,fsh=.9,sh=.5,double=True); [b.win(x,.85,1.15,1.2,k=.55,fsh=.9,lit=.95) for x in (-2.2,2.2)]; [b.win(x,3.55,.8,1.1,k=.55,fsh=.9,lit=l,shut=.45) for x,l in ((-2.4,.9),(-.8,.35),(.8,.9),(2.4,.7))]
            b.box(0,-.55,2.75,w*.96,1.05,.13,'planks',.42); [b.box(-w*.47+i*w*.94/6,-1.0,2.85,.1,.1,.85,'planks',.35) for i in range(7)]; b.beam((-w*.47,-1.0,3.7),(w*.47,-1.0,3.7),.11); [b.beam((x,-.05,1.9),(x,-1.0,2.75),.15) for x in (-3.2,-1.1,1.1,3.2)]
        for x in (-1.7,1.7):
            with b.at(x,-d/2+.45,5.35): b.box(0,0,0,1.2,1.0,1.25,'plaster',.8); b.gable(1.2,1.4,1.2,.75,'shingle',3,.15,.2,.45,end='plaster',endsh=.8); b.on('f',1.2,1.0); b.win(0,.25,.6,.8,k=.55,fsh=.9,lit=.85); b.X.pop()
        for q in 'lr':
            with b.on(q,w,d): b.win(0,3.55,.8,1.1,k=.55,fsh=.9,lit=.8); b.win(0,5.9,.7,1.0,k=.55,fsh=.9,lit=.9); b.win(-1.2,.9,.8,1.1,k=.55,fsh=.9,lit=.8)
        b.beam((3.0,-d/2,4.7),(3.0,-d/2-1.5,4.7),.12,None,'iron',.4); b.box(3.0,-d/2-1.05,3.85,.08,.85,.7,'planks',.65)
        b.chimney(-2.6,1.0,5,9.5,1.0,.9,'masonry',.72); b.chimney(2.7,1.3,5,8.9,.8,.8,'masonry',.72)
    b.lean(.003,.0,.07,7,6,.025); return b
def b_church():
    w,d=5.2,8.0; b=B('b_church',(w+1.2,d+.6)); walls(b,w,d,0,4.6,'masonry',.85,.6,bsh=.65); b.gable(w,d-.4,4.55,2.9,'shingle',7,.0,.35,.5,barge=None,ridge='masonry')
    for q in (-1,1): b.prism([(-w/2-.1,4.5),(w/2+.1,4.5),(0,7.75)],q*(d/2-.15)-.2,q*(d/2-.15)+.2,'masonry',.88)
    for q in 'lr':
        with b.on(q,w,d): [b.butt(x,4.6,.5,.6,sh=.8) for x in (-2.9,-1,.9,2.8)]; [b.win(x,1.6,.8,2.2,k=.55,fsh=.95,lit=.8) for x in (-1.95,-.05,1.85)]
    with b.on('f',w,d): b.door(0,.1,1.5,2.7,k=.55,fsh=.95,sh=.5,double=True); b.lathe if 0 else None
    with b.push(TR(0,-d/2-.02,4.7)@RX(pi/2)): b.lathe([(.85,0),(.85,.10),(.62,.12),(.62,.02),(.0,.03)],12,'masonry',.95); b.lathe([(.62,.0),(.62,.05),(0,.06)],12,'window',.9)
    # a round lantern with a copper dome over the crossing
    b.lathe([(1.45,0),(1.45,2.4),(1.6,2.45),(1.6,2.65)],8,'masonry',.88,0,.9,6.1); 
    for k in range(8):
        with b.push(TR(0,.9,0)@RZ(k*pi/4)): b.at(0,-1.34,6.9); b.win(0,0,.5,1.1,k=.55,fsh=.95,lit=.95,mull=False,sill=False,th=.08); b.X.pop()
    b.lathe([(1.62,0),(1.55,.5),(1.25,1.05),(.75,1.45),(.25,1.65),(.22,2.2),(.3,2.25),(.0,3.1)],12,'iron',.65,0,.9,8.7); b.spike(0,.9,11.6,.9); b.box(0,.9,12.0,.5,.06,.06,'iron',.5); b.lean(0,0,0,6,9,.02); return b
def b_barracks():
    # customs house: open arcade below, offices above, hipped slate
    w,d=8.0,5.4; b=B('b_barracks',(w+.2,d+.2)); b.box(0,0,0,w+.2,d+.2,.3,'masonry',.6); b.box(0,.7,.2,w-.1,d-1.5,3.0,'masonry',.8,off=False)
    with b.at(0,-d/2+.3,.25):
        n=5; q=(w-.1)/n
        for i in range(n+1): b.box(-w/2+.05+i*q+(.18 if i==0 else -.18 if i==n else 0),0,0,.42,.55,2.0,'masonry',.88)
        for i in range(n):
            x=-w/2+.05+(i+.5)*q; I=arch_pts(q-.4,1.6,4,.55); T=[(-q/2,0),(-q/2,2.95)]+[(-q/2+q*k/(len(I)-5),2.95) for k in range(len(I)-4)]+[(q/2,2.95),(q/2,0)]; T=T[:len(I)]; T[-1]=(q/2,0); T[-2]=(q/2,2.95)
            with b.at(x,0,0): b.ring(I,T,-.25,.25,'masonry',.85)
    b.box(0,0,3.2,w+.1,d,2.5,'plaster',.82,off=False); b.box(0,0,3.12,w+.3,d+.2,.18,'masonry',.95); b.quoins(w+.1,d,3.3,5.6); b.hip(w+.1,d,5.65,2.3,'shingle',6,.45,.48); [b.spike(x,0,7.95,.9) for x in (-1.3,1.3)]
    with b.on('f',w+.1,d): [b.win(x,3.75,.75,1.25,k=.55,fsh=.95,lit=l) for x,l in ((-3,.9),(-1.5,.8),(0,.95),(1.5,.3),(3,.9))]; b.banner(-2.25,-.1,5.4,.7,1.9,.5); b.banner(2.25,-.1,5.4,.7,1.9,.5)
    for q in 'lr':
        with b.on(q,w+.1,d): [b.win(x,3.75,.7,1.2,k=.55,fsh=.95,lit=.75) for x in (-1.3,1.3)]; b.win(-.7,1.1,.7,1.2,k=.55,fsh=.95,lit=.7)
    with b.at(0,-d/2+1.45,0): b.door(0,.25,1.3,2.2,k=.55,fsh=.95,sh=.5,step=False,double=True)
    b.chimney(-2.5,1.2,6,8.9,.8,.7,'masonry',.75); b.lean(0,0,0,6,9,.02); return b
def b_smithy(): b=B('b_smithy',(6.2,5.0)); smithy(b,6,4.6,'plaster','shingle',wsh=.75,rsh=.48,chim=6.4); b.quoins(2.5,3.8,.3,2.6) if 0 else None; b.lean(.0,.0,.08,6,2.6,.03); return b
def b_market():
    w,d=5.0,3.4; b=B('b_market',(w,d)); 
    for x in (-2.3,0,2.3):
        for y in (-1.4,1.4): b.box(x,y,0,.16,.16,2.5 if y<0 else 3.1,'planks',.35)
    with b.push(TR(0,-2.0,2.25)@RX(-1.27)):
        n=8; c=(w+.6)/n
        for i in range(n):
            x=-w/2-.3+(i+.5)*c; sg=.13*math.sin((i%3+1)*1.1); V=[(x-c/2,-.04,0),(x+c/2,-.04,0),(x+c/2,.12+sg*.4,1.8),(x-c/2,.12+sg*.4,1.8),(x+c/2,-.04,3.7),(x-c/2,-.04,3.7)]; b.raw(V,[(0,1,2,3),(3,2,4,5),(3,2,1,0),(5,4,2,3)],'cloth',.95 if i%2 else .25); b.raw([(x-c/2,-.04,0),(x+c/2,-.04,0),(x+c/2,-.14,-.30),(x,-.15,-.42),(x-c/2,-.14,-.30)],[(0,4,3,2,1),(1,2,3,4,0)],'cloth',.95 if i%2 else .25)
    b.box(0,-1.15,.75,w-.3,1.0,.12,'planks',.5); [b.box(x,-1.15,0,.14,.9,.75,'planks',.3) for x in (-2.2,0,2.2)]; b.box(0,1.35,0,w-.2,.1,2.2,'planks',.42)
    for i in range(4):
        x=-1.75+i*1.17; b.box(x,-1.15,.86,1.0,.75,.24,'planks',.6); [b.box(x+b.r.uniform(-.33,.33),-1.15+b.r.uniform(-.22,.22),1.02,.24,.2,.18,('plaster','cloth','iron','thatch')[i],b.r.uniform(.4,.9),rz=b.r.uniform(0,3)) for _ in range(6)]
    [b.beam((x,-1.6,2.3),(x+.03,-1.6,1.75),.10,.04,'iron',.7) for x in (-1.5,-1.2,-.9,.9,1.2)]; b.box(1.7,.6,0,.8,.8,.8,'planks',.4); b.lathe([(.33,0),(.4,.4),(.33,.85)],9,'planks',.4,-1.7,.6); b.lamp(2.3,-1.7,1.7); b.lean(.0,.0,0,6,9,.03); return b
def b_gate():
    w=3.8; b=B('b_gate',(w,w)); b.box(0,0,0,w+.4,w+.4,.9,'masonry',.65,tp=.95); b.box(0,0,.8,w,w,5.8,'masonry',.82,off=False); b.box(0,0,6.4,w+.5,w+.5,.35,'masonry',.92); b.quoins(w,w,.9,6.3,sh=.95)
    for q in 'fblr':
        with b.on(q,w+.5,w+.5): b.crenels(w+.5,6.75,.6,.75,.35,.5,sh=.85); [b.box(-1.8+i*.72,.1,6.05,.25,.45,.4,'masonry',.8) for i in range(6)]
        with b.on(q,w,w): b.win(0,4.2,.35,1.2,k=.55,fsh=.95,lit=.7,mull=False); b.win(0,1.9,.3,1.1,k=.55,fsh=.95,lit=.25,mull=False)
    b.cone(1.9,3.2,4,'shingle',.48,0,0,6.8,5,ph=pi/4); b.spike(0,0,9.9,1.0)
    with b.on('f',w,w): b.banner(-1.2,-.1,5.7,.75,2.6,.5); b.banner(1.2,-.1,5.7,.75,2.6,.5)
    b.lean(0,0,0,6,9,.02); return b
def rtower(name,r,h,mat,sh,roof,rsh,rh,seg=12,lit=.7,foot=None):
    b=B(name,foot or (2*r,2*r)); b.lathe([(r*1.22,0),(r*1.14,.7),(r*1.02,1.0),(r*.95,h-.9),(r*1.12,h-.35),(r*1.16,h)],seg,mat,sh,cap=True); b.lathe([(r*1.02,0),(r*1.05,.09),(r*1.02,.18)],seg,'masonry',min(1,sh+.12),0,0,h*.5,cap=False)
    for k in range(seg//2 if seg%2==0 else seg):
        with b.push(RZ(k*4*pi/seg)): b.box(0,-r*1.02,h-.02,r*.62,.36,.75,mat,min(1,sh+.05),bev=.05)
    if roof: b.cone(r*1.0,rh,seg,roof,rsh,0,0,h+.15,6); b.spike(0,0,h+rh+.0,1.0)
    for k,z in ((0,h*.62),(1,h*.3),(2,h*.62),(3,h*.3)):
        with b.push(RZ(k*pi/2)): b.at(0,-r*.99,z); b.win(0,0,.42,1.1,k=.6,fsh=min(1,sh+.12),lit=lit if k!=1 else .2,mull=False,th=.1); b.X.pop()
    return b
def b_tower(): b=rtower('b_tower',1.8,6.8,'masonry',.84,'shingle',.48,3.2); b.lean(0,0,0,6,9,.02); return b
def b_beacon():
    b=rtower('b_beacon',1.7,8.6,'masonry',.84,None,0,0); b.box(0,0,8.6,1.4,1.4,.4,'iron',.3); b.box(0,0,9.0,1.1,1.1,.25,'window',1)
    for k in range(4): a=k*pi/2+pi/4; b.beam((1.0*math.cos(a),1.0*math.sin(a),8.6),(.95*math.cos(a),.95*math.sin(a),10.4),.12,None,'iron',.35)
    b.cone(1.5,1.6,8,'iron',.5,0,0,10.35,3); b.spike(0,0,11.8,.8)
    with b.at(0,-1.65,0): b.door(0,.05,1.0,2.0,k=.55,fsh=.95,sh=.5)
    b.mark=9.2; b.lean(0,0,0,6,9,.02); return b
def mill(name,wall,wsh,roof,rsh,r=2.1,h=6.2,seg=10,snow=0):
    b=B(name,(2*r,2*r)); b.lathe([(r*1.12,0),(r*1.05,.9),(r*.98,.95),(r*.68,h)],seg,wall,wsh); b.cone(r*.86,2.2,seg,roof,rsh,0,0,h-.05,4); b.spike(0,0,h+2.05,.7); b.lathe([(r*1.13,0),(r*1.13,.9)],seg,'masonry',.55,cap=False)
    with b.at(0,-r*1.0,0): b.door(0,.05,1.05,2.05,k=.6,fsh=.75,sh=.4)
    for k in (1,2,3):
        with b.push(RZ(k*pi/2)): b.at(0,-r*.80,h*.55); b.win(0,0,.5,.8,k=.6,fsh=.75,lit=.8,mull=False); b.X.pop()
    b.beam((0,0,h+.35),(0,-r-.75,h+.35),.34,None,'planks',.25)
    with b.push(TR(0,-r-.6,h+.35)@RY(.42)):
        for k in range(4):
            with b.push(RY(k*pi/2)):
                b.beam((0,0,0),(0,0,4.0),.15,None,'planks',.3); [b.box(.42,-.02,.8+i*.52,1.0,.05,.06,'planks',.4) for i in range(7)]; b.box(.92,-.02,.8,.06,.05,3.15,'planks',.4)
                Z=[(.9,2.0),(2.2,3.1)] if k%2 else [(.8,2.5),(2.6,3.8)]
                for a,c in Z: b.raw([(.08,.03,a),(.9,.03,a+b.r.uniform(-.1,.2)),(.9,.05,c-b.r.uniform(0,.3)),(.08,.03,c)],[(0,1,2,3),(3,2,1,0)],'cloth',.6)
    return b
def b_mill(): b=mill('b_mill','plaster',.8,'shingle',.48); b.lean(0,0,0,6,9,.03); return b
def b_boathouse():
    w,d=5.4,6.0; b=B('b_boathouse',(w,d)); b.box(0,0,0,w,d,.35,'planks',.4)
    for x in (-2.5,2.5):
        for y in (-2.8,0,2.8): b.box(x,y,0,.26,.26,2.7,'planks',.3)
    for q in (-1,1): b.box(q*2.5,.4,.3,.12,d-1.2,2.2,'planks',.5)
    b.box(0,2.85,.3,w-.3,.12,2.4,'planks',.5); b.gable(w,d,2.65,2.6,'shingle',6,.4,.4,.46,end='planks',endsh=.5)
    # a hull on the trestles
    for k in range(6):
        for q in (-1,1):
            t=k/5; pts=[(q*(.12+.95*t**.6)*math.sin(max(.06,s_)*pi)**.55,-2.3+4.4*s_,.7+t*.95+.35*abs(s_-.5)**2*4*t) for s_ in (0,.18,.4,.65,.85,1)]
            for a,c in zip(pts,pts[1:]): b.beam(a,c,.06,.24,'planks',.45+.1*(k%2))
    [b.box(0,y,.35,1.6,.2,.45,'planks',.3) for y in (-1.3,1.2)]; b.lean(.0,.0,.12,6,2.6,.04); return b
def wallseg(name,mat,sh,h=3.6,t=1.0,cap=.92,L=6.8,cren=True,butt=True,arc=False,spk=False):
    b=B(name,(L,t)); b.box(0,0,0,L+.05,t+.35,.7,mat,sh-.12,tp=.85,tx=1,off=False); b.box(0,0,.65,L+.02,t,h-.65,mat,sh,off=False); b.box(0,0,h-.02,L+.02,t+.3,.24,mat,cap)
    if cren:
        for q in (-1,1):
            with b.at(0,q*(t/2),0): b.crenels(L-.5,h+.2,.8,.72,.32,.62,mat,sh+.06,y=0)
    if butt:
        for q in 'fb':
            with b.on(q,L,t): b.butt(-L/2+.02,h-.4,.75,.62,mat,sh); 
    if arc:
        for q in 'fb':
            with b.on(q,L,t): [b.win(x,1.0,.75,1.7,lit=0,fsh=min(1,cap),mull=False,k=1) for x in (-2,-.2,1.6)]
    if spk: [b.spike(-L/2+.45+i*.98,0,h+.2,1.25,.12,'iron',.3,False) for i in range(7)]
    return b
def b_wall(): b=wallseg('b_wall','masonry',.82); return b
# =============================================================== c: Stillhold
def pinn(b,x,y,z,h=1.6,w=.42,mat='masonry',sh=.7):
    b.box(x,y,z,w,w,h*.4,mat,sh); b.lathe([(w*.72,0),(w*.5,h*.1),(0,h*.7)],4,mat,sh+.05,x,y,z+h*.38,ph=pi/4); b.lathe([(.05,0),(.11,.08),(0,.22)],5,mat,sh+.1,x,y,z+h*1.02)
def rose(b,r,y,z,lit=.95,n=8):
    with b.push(TR(0,y,z)@RX(pi/2)):
        b.lathe([(r*1.25,0),(r*1.25,.16),(r,.22),(r,.02),(0,.03)],16,'masonry',.85); b.lathe([(r,.04),(0,.05)],16,'window',lit)
        for k in range(n): a=k*pi/n*2; b.beam((.15*r*math.cos(a),.15*r*math.sin(a),.09),(r*math.cos(a),r*math.sin(a),.09),.08,None,'masonry',.7)
        b.lathe([(r*.30,.03),(r*.30,.13),(r*.18,.13),(r*.18,.03)],10,'masonry',.8,cap=False)
def c_church():
    # the abbey: nave and aisles, flying buttresses, two west towers, a rose window
    w,d=5.0,11.0; b=B('c_church',(9.6,12.2),cut=2.8); W=8.6; b.box(0,.2,0,W+.5,d+.6,.6,'masonry',.45); b.box(0,.4,.5,W,d-.6,3.4,'masonry',.55,off=False); b.box(0,.4,3.4,w,d-.4,4.4,'masonry',.58,off=False)
    for q in (-1,1):
        with b.push(TR(q*(W/2+.35),.4,3.6)@RZ(q*pi/2)@RX(-1.05)): b.slope(2.55,d-.5,'shingle',4,.1,.42)
    b.gable(w,d-.7,7.7,3.9,'shingle',8,.0,.3,.4,barge=None,ridge='masonry'); b.prism([(-w/2-.1,7.6),(w/2+.1,7.6),(0,11.7)],d/2-.1,d/2+.25,'masonry',.62); b.prism([(-w/2-.1,7.6),(w/2+.1,7.6),(0,11.9)],-d/2+.2,-d/2+.6,'masonry',.62)
    for q in 'lr':
        with b.on(q,W,d):
            for x in (-3.4,-1.2,1.0,3.2):
                b.butt(x,3.5,.55,.8,sh=.6); pinn(b,x,-.35,3.7,2.0,.45); b.beam((x,-.2,4.3),(x,1.8,6.9),.32,.4,'masonry',.62); 
            [b.win(x,1.3,.85,1.9,lit=.7) for x in (-2.3,-.1,2.1)]
        with b.on(q,w,d): [b.win(x,4.9,.95,2.3,lit=.85) for x in (-2.3,-.1,2.1)]
    with b.at(0,-d/2+.25,0):
        b.box(0,0,0,w,.9,8.0,'masonry',.6,off=False); b.door(0,.15,1.7,3.3,fsh=.85,double=True,step=False,th=.3) if 0 else None
        with b.at(0,-.45,0): b.door(0,.5,1.7,3.2,fsh=.8,double=True,step=True,th=.32); I=arch_pts(2.5,2.3,4); O=arch_pts(3.1,2.3,4); b.at(0,0,.4); b.ring(I,O,-.42,.0,'masonry',.7); b.X.pop()
        rose(b,1.35,-.46,6.1); b.box(0,-.5,4.25,w-1.0,.25,.16,'masonry',.85)
    for q in (-1,1): # west towers
        with b.at(q*3.55,-d/2+.6,0):
            t=2.5; b.box(0,0,0,t+.4,t+.4,.9,'masonry',.48,tp=.93); b.box(0,0,.8,t,t,8.6,'masonry',.6,off=False); b.box(0,0,4.3,t+.2,t+.2,.2,'masonry',.8); b.box(0,0,9.3,t+.35,t+.35,.3,'masonry',.82)
            for s_ in 'fblr':
                with b.on(s_,t,t): b.win(0,5.6,.75,2.7,lit=.15,fsh=.8,mull=False); b.win(0,1.6,.6,1.8,lit=.6,fsh=.8) if s_=='f' else None
            for X in (-1,1):
                for Y in (-1,1): pinn(b,X*t/2,Y*t/2,9.5,2.1,.42); b.box(X*(t/2-.02),Y*(t/2-.02),0,.5,.5,9.4,'masonry',.66)
            b.cone(1.75,4.6,4,'shingle',.38,0,0,9.55,6,ph=pi/4); b.spike(0,0,14.0,1.1)
    with b.at(0,1.4,0): b.box(0,0,10.6,1.2,1.2,1.6,'masonry',.6); b.cone(1.05,3.4,4,'shingle',.38,0,0,12.1,5,ph=pi/4); b.spike(0,0,15.3,1.0)
    [pinn(b,q*w/2,d/2,7.6,2.2) for q in (-1,1)]; return b
def c_belltower():
    t=3.4; b=B('c_belltower',(t+1.0,t+1.0)); b.box(0,0,0,t+.7,t+.7,1.0,'masonry',.46,tp=.9); b.box(0,0,.9,t,t,6.4,'masonry',.58,off=False); b.box(0,0,7.2,t+.35,t+.35,.25,'masonry',.8)
    for X in (-1,1):
        for Y in (-1,1): b.box(X*(t/2-.3),Y*(t/2-.3),7.4,.75,.75,3.0,'masonry',.62); pinn(b,X*(t/2-.1),Y*(t/2-.1),10.7,2.2,.5)
    for q in 'fblr':
        with b.on(q,t,t): b.butt(-t/2+.1,6.6,.55,.6,sh=.62); b.butt(t/2-.1,6.6,.55,.6,sh=.62); b.at(0,.35,7.4); b.ring(arch_pts(1.5,1.5,4),arch_pts(2.1,1.5,4),-.3,.3,'masonry',.75); b.X.pop()
        with b.on(q,t,t): b.win(0,4.2,.6,1.7,lit=.5,mull=False); q!='f' and b.win(0,1.6,.6,1.6,lit=.6)
    with b.on('f',t,t): b.door(0,.1,1.1,2.2,fsh=.8)
    b.box(0,0,10.3,t+.2,t+.2,.35,'masonry',.75); b.lathe([(.75,0),(.68,.12),(.5,.5),(.42,.95),(.2,1.15),(0,1.2)],12,'iron',.6,0,0,8.3); b.beam((-1.4,0,9.7),(1.4,0,9.7),.22); b.cone(2.35,5.0,4,'shingle',.38,0,0,10.6,7,ph=pi/4); b.spike(0,0,15.4,1.2); b.box(0,0,16.0,.7,.08,.08,'iron',.4); return b
def c_tavern():
    # refectory and infirmary: a cloister arcade under a lean-to
    w,d=6.6,4.6; b=B('c_tavern',(w+.4,d+1.8)); 
    with b.at(0,.7,0):
        walls(b,w,d,0,4.4,'masonry',.56,.6); b.gable(w,d,4.35,3.4,'shingle',7,.05,.35,.4,flip=True,barge=None,ridge='masonry'); 
        for q in (-1,1):
            with b.push(TR(q*(w/2-.05),0,0)@RZ(pi/2)): b.prism([(-d/2-.1,4.3),(d/2+.1,4.3),(0,8.05)],-.2,.2,'masonry',.62)
            pinn(b,q*(w/2-.05),0,7.9,1.6,.4)
        with b.on('f',w,d): [b.win(x,3.05,.55,1.1,lit=l) for x,l in ((-2.4,.9),(-.8,.8),(.8,.3),(2.4,.9))]; b.door(0,.1,1.2,2.2,fsh=.8,step=False,lamp=False); [b.win(x,.9,.8,1.4,lit=.85) for x in (-2.2,2.2)]
        with b.on('b',w,d): [b.butt(x,4.2,.5,.6,sh=.6) for x in (-2.4,0,2.4)]
        for q in 'lr':
            with b.on(q,w,d): b.win(0,1.2,1.2,2.8,lit=.9); b.butt(-d/2+.3,4.2,.5,.6,sh=.6); b.butt(d/2-.3,4.2,.5,.6,sh=.6)
        with b.push(TR(0,-d/2-1.6,2.55)@RX(-.98)): b.slope(2.1,w+.3,'shingle',3,.09,.42)
    n=5; q=w/n
    with b.at(0,-d/2-.65+.0,0):
        b.box(0,.1,0,w+.1,.6,.35,'masonry',.5)
        for i in range(n+1): b.lathe([(.22,0),(.24,.1),(.13,.2),(.12,1.15),(.22,1.35),(.24,1.45)],8,'masonry',.75,-w/2+i*q+(.12 if i==0 else -.12 if i==n else 0),.1,.35)
        for i in range(n):
            with b.at(-w/2+(i+.5)*q,.1,1.75): I=arch_pts(q-.36,.02,3); O=[(-q/2,0),(-q/2,.92),(-q/4,.92),(-q/8,.92),(0,.92),(q/8,.92),(q/4,.92),(q/2,.92),(q/2,0)]; b.ring(I,O[:len(I)] if len(I)==9 else [(-q/2,0)]+[(-q/2+q*k/(len(I)-3),.92) for k in range(len(I)-2)]+[(q/2,0)],-.18,.18,'masonry',.68)
    b.chimney(1.8,1.6,5,9.4,.9,.8,'masonry',.5); b.lean(0,0,0,6,9,.03); return b
def c_home_a():
    # a monk's cell of rough stone under stone slabs
    w,d=3.8,4.2; b=B('c_home_a',(w+.4,d+.4)); walls(b,w,d,0,2.3,'masonry',.5,.4); b.gable(w,d-.2,2.25,2.7,'shingle',6,.0,.35,.42,barge=None,ridge='masonry',th=.13)
    for q in (-1,1): b.prism([(-w/2-.05,2.2),(w/2+.05,2.2),(0,5.2)],q*(d/2-.12)-.18,q*(d/2-.12)+.18,'masonry',.58)
    with b.on('f',w,d): b.door(0,.05,1.0,2.0,fsh=.75); b.win(0,3.0,.4,.9,lit=.9,mull=False)
    with b.at(0,-d/2+.12,5.1): b.box(0,0,0,.16,.16,.95,'masonry',.75); b.box(0,0,.5,.6,.15,.16,'masonry',.75)
    for q in 'lr':
        with b.on(q,w,d): b.win(0,.95,.5,1.1,lit=.7); b.butt(-1.6,2.2,.4,.45,sh=.55); b.butt(1.6,2.2,.4,.45,sh=.55)
    b.chimney(-.9,1.3,0,5.2,.6,.6,pots=1); b.lean(.0,.0,.08,5,2.2,.05); return b
def c_home_b():
    w,d=5.0,4.6; b=B('c_home_b',(w+.5,d+.5)); walls(b,w,d,0,3.4,'masonry',.52,.5); b.gable(w,d,3.35,3.1,'shingle',7,.0,.35,.4,barge=None,ridge='masonry',flip=True)
    for q in (-1,1):
        with b.push(TR(q*(w/2-.1),0,0)@RZ(pi/2)): b.prism([(-d/2-.1,3.3),(d/2+.1,3.3),(0,6.75)],-.2,.2,'masonry',.6)
    with b.at(-1.2,-d/2-.2,0): b.box(0,0,0,1.9,1.3,2.6,'masonry',.56); b.gable(1.9,1.3,2.55,1.6,'shingle',4,.1,.2,.42,end='masonry',endsh=.6,barge=None,ridge='masonry'); b.on('f',1.9,1.3); b.door(0,.05,1.05,2.1,fsh=.78); b.X.pop()
    with b.on('f',w,d): b.win(1.2,1.0,.9,1.7,lit=.9)
    for q in 'lr':
        with b.on(q,w,d): b.win(0,1.1,.8,1.9,lit=.75); b.win(0,4.2,.45,.9,lit=.85,mull=False); b.butt(-1.9,3.2,.45,.55,sh=.58); b.butt(1.9,3.2,.45,.55,sh=.58)
    b.chimney(1.5,1.0,0,7.2,.8,.7,pots=1); b.lean(0,0,.05,5,3.2,.04); return b
def c_barracks():
    # the wardens' hall
    w,d=8.0,5.0; b=B('c_barracks',(w+1.0,d+1.0)); walls(b,w,d,0,4.0,'masonry',.55,.7); b.gable(w,d,3.95,3.9,'shingle',8,.0,.35,.38,barge=None,ridge='masonry',flip=True)
    for q in (-1,1):
        with b.push(TR(q*(w/2-.1),0,0)@RZ(pi/2)): b.prism([(-d/2-.1,3.9),(d/2+.1,3.9),(0,8.2)],-.22,.22,'masonry',.62)
        pinn(b,q*(w/2-.1),0,8.0,1.7); [pinn(b,q*(w/2-.05),s_*(d/2+.05),4.0,2.0,.5) for s_ in (-1,1)]
    with b.on('f',w,d): b.door(0,.1,1.6,2.8,fsh=.8,double=True); [b.butt(x,3.9,.5,.65,sh=.6) for x in (-3.8,-1.6,1.6,3.8)]; [b.win(x,1.0,1.0,2.4,lit=.9) for x in (-2.7,2.7)]; b.banner(-1.6+.0,-.75,3.6,.6,1.9,.5) if 0 else None
    with b.at(0,-d/2+.5,3.9): b.box(0,0,0,1.8,1.4,1.4,'masonry',.58); b.gable(1.8,1.6,1.35,1.6,'shingle',4,.0,.15,.38,end='masonry',endsh=.62,barge=None,ridge='masonry'); b.on('f',1.8,1.6); b.win(0,.2,.8,1.6,lit=.95); b.X.pop()
    with b.on('b',w,d): [b.butt(x,3.9,.5,.65,sh=.6) for x in (-2.7,0,2.7)]
    for q in 'lr':
        with b.on(q,w,d): b.win(0,1.2,1.3,3.0,lit=.85)
    b.chimney(-2.4,1.2,5,9.2,.9,.8,'masonry',.5); return b
def c_smithy(): b=B('c_smithy',(6.2,5.0)); smithy(b,6,4.6,'masonry','shingle',wsh=.52,rsh=.4,rise=2.7,chim=6.8); b.lean(0,0,.08,6,2.6,.04); return b
def c_tower(): # corner tower of the wall, eight-sided, with a steep hat
    b=rtower('c_tower',1.75,6.6,'masonry',.58,'shingle',.38,4.4,8,.6); return b
def c_gate():
    w=3.2; b=B('c_gate',(w,w)); b.box(0,0,0,w+.5,w+.5,.9,'masonry',.46,tp=.92); b.box(0,0,.8,w,w,5.4,'masonry',.58,off=False); b.box(0,0,6.1,w+.35,w+.35,.3,'masonry',.8)
    for q in 'fblr':
        with b.on(q,w,w): b.win(0,3.3,.6,2.0,lit=.6,fsh=.8); b.butt(-w/2+.1,5.6,.45,.5,sh=.62); b.butt(w/2-.1,5.6,.45,.5,sh=.62)
        with b.on(q,w+.2,w+.2): b.crenels(w-.5,6.4,.45,.6,.3,.4,sh=.65,y=.15)
    [pinn(b,X*w/2,Y*w/2,6.3,2.2,.5) for X in (-1,1) for Y in (-1,1)]; b.cone(1.8,3.8,4,'shingle',.38,0,0,6.35,6,ph=pi/4); b.spike(0,0,10.0,1.0); return b
def c_wall(): return wallseg('c_wall','masonry',.56,3.4,.9,.8,cren=False,arc=True)
def c_watch(): b=rtower('c_watch',1.45,6.4,'masonry',.58,'shingle',.38,3.6,6,.85); b.at(0,-1.4,0); b.door(0,.05,.9,1.9,fsh=.8); b.X.pop(); return b
# =============================================================== d: Emberfall
def plates(b,w,d,z,h,sh=.35):
    b.box(0,0,z,w,d,h,'iron',sh,off=False)
def thorn(b,x,y,z,dx,dy,h=1.6,w=.22,mat='iron',sh=.3):
    """a bent horn rising outward from a corner"""
    p=[(x,y,z),(x+dx*.55,y+dy*.55,z+h*.4),(x+dx*.75,y+dy*.75,z+h*.75),(x+dx*.55,y+dy*.55,z+h*1.05)]; b.beam(p[0],p[1],w,None,mat,sh); b.beam(p[1],p[2],w*.7,None,mat,sh)
    v=Vector(p[3])-Vector(p[2]); 
    with b.push(TR(*p[2])@v.to_track_quat('Z','Y').to_matrix().to_4x4()): b.box(0,0,-.05,w*.55,w*.55,v.length+.2,mat,sh,tp=.05)
def d_castle():
    # the Marshal's keep: a leaning block of black stone with iron teeth
    b=B('d_castle',(8.6,8.2),cut=2.8); b.box(0,0,0,8.8,8.4,1.4,'masonry',.22,tp=.92); b.box(0,.2,1.2,7.2,6.8,6.0,'masonry',.28,tp=.90,off=False); b.box(0,.2,7.1,7.2,6.8,.4,'iron',.35)
    for q in 'fblr':
        W,D=6.9,6.5
        with b.at(0,.2,0):
            with b.on(q,W,D): b.crenels(W,7.5,.7,.9,.45,.5,sh=.3); [b.spike(-2.6+i*1.3,.15,8.2,1.3,.12,'iron',.3,False) for i in range(5)]; [b.win(x,4.4,.5,1.7,lit=1,fr='iron',fsh=.4,mull=False) for x in (-1.6,0,1.6)]
    for X in (-1,1):
        for Y in (-1,1):
            with b.at(X*3.5,Y*3.3+.1,0): b.lathe([(1.45,0),(1.3,1.2),(1.12,1.4),(1.0,8.2),(1.35,8.9),(1.35,9.2)],8,'masonry',.26); b.cone(1.2,3.4,8,'iron',.30,0,0,9.2,5); b.spike(0,0,12.4,1.3,.1); b.lathe([(1.12,0),(1.18,.12),(1.12,.24)],8,'iron',.4,0,0,5.2,cap=False); [thorn(b,.8*X*a,.8*Y*c,8.6,.7*X*a,.7*Y*c,1.9) for a,c in ((1,0),(0,1))]
    with b.at(0,-3.3,0):
        b.box(0,-.1,0,3.6,1.5,4.6,'masonry',.3); b.box(0,-.1,4.5,3.8,1.7,.3,'iron',.4)
        with b.at(0,-.86,0): b.door(0,.1,1.9,3.3,fr='iron',fsh=.45,sh=.15,double=True,th=.3); b.skull(0,-.3,3.5,2.0,1); [b.spike(x,.7,4.7,1.2,.12,'iron',.3,False) for x in (-1.5,-.5,.5,1.5)]
    b.box(0,.6,7.3,3.4,3.2,2.6,'masonry',.3,tp=.9); b.box(0,.6,9.8,3.5,3.3,.3,'iron',.4); b.cone(2.3,3.8,4,'iron',.28,0,.6,10.1,5,ph=pi/4); b.spike(0,.6,13.7,1.6,.13)
    for q in 'flr':
        with b.at(0,.6,0):
            with b.on(q,3.3,3.1): b.win(0,8.0,.8,1.5,lit=1,fr='iron',fsh=.4)
    with b.on('f',7,6.6): b.banner(-2.0,-.1,6.4,1.0,3.4,.5); b.banner(2.0,-.1,6.4,1.0,3.4,.5)
    b.lean(0,0,0,6,9,.03); return b
def d_barracks():
    w,d=8.0,4.8; b=B('d_barracks',(w+.8,d+.8)); b.box(0,0,0,w+.6,d+.6,1.1,'masonry',.24,tp=.94); b.box(0,0,1.0,w,d,2.0,'iron',.3,off=False)
    b.gable(w,d,2.95,2.6,'iron',5,.35,.5,.34,end='iron',endsh=.28,flip=True,barge='iron',ridge='iron',jag=.05)
    for i in range(5): x=-w/2+i*w/4; [b.beam((x,q*(d/2+.45),.0),(x,q*(d/2+.05),3.0),.3,None,'iron',.25) for q in (-1,1)]; b.spike(x,0,5.5,1.3,.11,'iron',.3,False)
    with b.on('f',w,d): b.door(0,.6,1.5,2.2,flat=True,fr='iron',fsh=.45,sh=.2,double=True,step=False); b.box(0,-.6,0,2.4,1.2,.6,'masonry',.3); [b.win(x,1.6,1.1,.6,flat=True,fr='iron',fsh=.4,lit=1) for x in (-2.9,-1.6+.0,2.9)]; b.skull(0,-.35,3.2,1.6,1); b.banner(1.8,-.2,2.9,.7,1.7,.5)
    for q in 'lr':
        with b.on(q,w,d): b.win(0,3.3,.9,1.0,lit=1,fr='iron',fsh=.4); [thorn(b,x,-.1,2.6,x*.25,-.9,1.5) for x in (-1.6,1.6)]
    b.chimney(-2.6,.9,2,6.9,.9,.8,'iron',.28,1); b.lean(0,0,.05,6,3,.03); return b
def d_catapult():
    b=B('d_catapult',(4.2,4.6)); b.box(0,0,0,4.4,4.8,1.0,'masonry',.22,tp=.92); b.box(0,0,.9,3.7,4.0,3.4,'masonry',.28,tp=.94,off=False); b.box(0,0,4.2,4.2,4.5,.35,'iron',.35)
    for q in 'fblr':
        with b.on(q,4.1,4.4): b.crenels(4.1,4.5,.55,.55,.3,.6,sh=.3); q in 'lr' and [thorn(b,x,-.05,3.9,0,-.8,1.5) for x in (-1.6,1.6)]
    with b.on('f',3.7,4.0): b.door(0,.05,1.1,2.2,fr='iron',fsh=.4,sh=.2)
    with b.at(0,.1,4.55):
        for q in (-1,1): b.beam((q*.75,-1.5,.15),(q*.75,1.6,.15),.26,None,'planks',.25); b.beam((q*.75,-1.0,.2),(q*.75,-.1,2.1),.2,None,'planks',.25); b.beam((q*.75,1.0,.2),(q*.75,-.1,2.1),.2,None,'planks',.25)
        b.beam((-.95,-.1,2.05),(.95,-.1,2.05),.24,None,'iron',.35); b.beam((0,1.7,.6),(0,-.9,3.6),.2,None,'planks',.35); b.beam((-.9,.9,.45),(.9,.9,.45),.3,None,'planks',.3); b.lathe([(.12,0),(.42,.12),(.5,.35),(.42,.35)],8,'iron',.3,0,1.75,.55); b.box(0,-.85,3.0,.7,.6,.8,'iron',.25); b.lathe([(.05,0),(.28,.12),(.33,.3),(.2,.52),(0,.6)],7,'masonry',.15,0,1.75,.7)
    for k in range(4): b.lathe([(.05,0),(.28,.12),(.33,.3),(.2,.52),(0,.6)],7,'masonry',.2,1.4-(k%2)*.1,-1.4+k*.5 if k<3 else -1.1,4.5 if k<3 else 4.9)
    b.lean(0,0,0,6,9,.03); return b
def d_smithy():
    b=B('d_smithy',(6.2,5.0)); smithy(b,6,4.6,'iron','iron',wsh=.3,rsh=.33,rise=1.9,chim=7.0); b.lathe([(.8,0),(.72,.3),(.55,4.6),(.72,4.9),(.72,5.1),(.5,5.1)],8,'iron',.28,-1.6,1.2,2.2); b.lathe([(.5,0),(0,.02)],8,'window',1,-1.6,1.2,7.18); b.smoke.append((-1.6,1.2,7.6)); [b.lathe([(.60+.02*i,0),(.70,.08),(.60,.16)],8,'iron',.45,-1.6,1.2,3.6+i*1.3,cap=False) for i in range(3)]; b.lean(0,0,.05,6,2.6,.03); return b
def d_home_a():
    # soldiers' bunk: hides over a frame of ribs on a stone kerb
    w,d=4.8,4.4; b=B('d_home_a',(w,d)); b.box(0,0,0,w+.2,d+.2,.7,'masonry',.25,tp=.95); b.box(0,0,.6,w-.4,d-.3,1.2,'masonry',.3,off=False)
    b.gable(w-.2,d-.1,1.7,3.0,'cloth',5,.3,.45,.28,end='cloth',endsh=.22,barge='planks',ridge='planks',jag=.22,th=.05,cross=True)
    for y in (-2.0,-.7,.7,2.0): [b.beam((q*2.65,y,.9),(0,y,4.75),.13,None,'planks',.3) for q in (-1,1)]
    with b.on('f',w-.2,d-.1): b.door(0,.1,1.1,2.1,flat=True,fr='planks',fsh=.2,sh=.2); b.skull(0,-.45,3.0,1.2,1)
    [b.spike(q*2.3,-2.2,.6,1.2,.1,'iron',.3,False) for q in (-1,1)]; b.chimney(1.2,1.0,0,4.9,.7,.7,'iron',.25,1)
    with b.on('l',w-.4,d-.3): b.win(0,.85,.8,.55,flat=True,fr='iron',fsh=.4,lit=1)
    b.lean(0,0,.15,4.5,1.8,.06); return b
def d_home_b():
    w,d=4.8,4.6; b=B('d_home_b',(w+.5,d+.5)); b.box(0,0,0,w+.5,d+.5,1.0,'masonry',.22,tp=.92); b.box(0,0,.9,w,d,2.3,'masonry',.28,tp=.95,off=False); b.hip(w-.2,d-.2,3.15,1.9,'iron',4,.45,.34,'iron')
    for X in (-1,1):
        for Y in (-1,1): thorn(b,X*2.2,Y*2.1,2.9,X*.6,Y*.6,1.7)
    with b.on('f',w,d): b.door(-.7,.1,1.1,2.1,flat=True,fr='iron',fsh=.45,sh=.2); b.win(1.3,1.5,.9,.7,flat=True,fr='iron',fsh=.4,lit=1)
    for q in 'lr':
        with b.on(q,w,d): b.win(0,1.5,.8,.8,flat=True,fr='iron',fsh=.4,lit=.9)
    b.chimney(1.1,1.1,2,6.3,.8,.8,'iron',.28,1); b.spike(0,0,5.0,1.2); b.lean(0,0,0,6,9,.03); return b
def d_tavern():
    # canteen in an upturned war wagon hull: great ribs and patched iron
    w,d=6.0,5.2; b=B('d_tavern',(w+.4,d+.4)); b.box(0,0,0,w+.4,d+.4,.8,'masonry',.24,tp=.95); n=7; R=w/2; P=[(-R,.7),(-R*1.02,1.9),(-R*.86,3.1),(-R*.5,4.2),(0,5.3),(R*.5,4.2),(R*.86,3.1),(R*1.02,1.9),(R,.7)]
    b.prism(P[::-1],-d/2+.2,d/2-.2,'planks',.2)
    for k in range(len(P)-1): 
        (x0,z0),(x1,z1)=P[k],P[k+1]; L=math.hypot(x1-x0,z1-z0); m=((x0+x1)/2,(z0+z1)/2); a=math.atan2(z1-z0,x1-x0)
        with b.push(TR(m[0],0,m[1])@RY(-a)): b.box(0,0,.0,L+.12,d+.1+b.r.uniform(-.2,.2),.1,'iron',.3+b.r.uniform(-.08,.08))
    for y in (-d/2,-d/6,d/6,d/2):
        for k in range(len(P)-1): (x0,z0),(x1,z1)=[(p[0]*1.05,.7+(p[1]-.7)*1.05) for p in (P[k],P[k+1])]; b.beam((x0,y,z0),(x1,y,z1),.26,None,'planks',.28)
        b.spike(0,y,5.3,1.2,.11,'iron',.3,False)
    with b.on('f',w,d): b.door(0,.1,1.4,2.3,k=.6,fr='iron',fsh=.45,sh=.22,double=True); [b.win(x,1.5,.8,.9,k=.6,fr='iron',fsh=.4,lit=1) for x in (-1.8,1.8)]; b.skull(0,-.35,3.4,1.7,1)
    b.beam((-2.9,-d/2,3.2),(-2.9,-d/2-1.3,3.2),.12,None,'iron',.35); b.box(-2.9,-d/2-.9,2.4,.07,.8,.65,'planks',.5); b.chimney(1.6,1.2,3,6.6,.8,.8,'iron',.28,1); b.lean(0,0,0,6,9,.04); return b
def d_church():
    # the fire chapel: open ribs around an iron cauldron
    b=B('d_church',(5.6,6.2)); b.box(0,0,0,5.8,6.4,.5,'masonry',.24); b.box(0,.1,.45,5.0,5.5,.35,'masonry',.32)
    for y in (-2.3,-.8,.8,2.3):
        for q in (-1,1):
            p=[(q*2.35,y,.7),(q*2.5,y,3.0),(q*1.9,y,5.0),(q*.75,y,6.6),(0,y,7.5)]; [b.beam(a,c,.42-.05*i,None,'masonry',.3) for i,(a,c) in enumerate(zip(p,p[1:]))]; thorn(b,q*2.4,y,3.3,q*.7,0,1.5)
        b.spike(0,y,7.3,1.4,.12,'iron',.3,False)
    b.beam((0,-2.6,7.4),(0,2.6,7.4),.35,None,'masonry',.3); b.box(0,2.5,.6,4.4,.5,4.0,'masonry',.28); b.prism([(-2.0,4.5),(2.0,4.5),(0,7.2)],2.3,2.7,'masonry',.28)
    with b.push(TR(0,2.22,4.2)@RX(pi/2)): b.lathe([(1.1,0),(1.1,.2),(.85,.25),(.85,.05),(0,.06)],12,'iron',.4); b.lathe([(.85,.06),(0,.08)],12,'window',1)
    for q in (-1,1): b.box(q*2.35,.8,.7,.28,3.0,2.0,'iron',.3); b.box(q*2.35,.8,2.7,.36,3.1,.15,'iron',.42)
    b.lathe([(.35,0),(.5,.15),(.3,.5),(.95,1.0),(1.15,1.4),(1.0,1.42)],10,'iron',.35,0,-.2,.75,cap=False); b.lathe([(1.0,0),(0,.12)],10,'window',1,0,-.2,2.05); b.stairs(0,0,0,0,0) if 0 else None; b.box(0,-3.2,0,2.6,.7,.28,'masonry',.35); b.mark=2.4; b.lean(0,0,0,6,9,.04); return b
def d_ruin():
    w,d=5.0,4.4; b=B('d_ruin',(w+.2,d+.2)); b.box(0,0,0,w+.2,d+.2,.3,'masonry',.2)
    H=[2.9,2.4,1.5,.8,1.3,2.0]
    for q,W in (('b',w),('l',d),('r',d),('f',w)):
        with b.on(q,w,d):
            for i in range(6): h={'b':H[i]+1.0,'l':H[5-i]+.4,'r':H[i]*.8,'f':[1.3,.7,0,0,.5,1.0][i]}[q]; h and b.box(-W/2+(i+.5)*W/6,.18,.2,W/6+.01,.42,h,'masonry',.22+b.r.uniform(-.05,.08),tp=.93)
    b.box(1.5,1.3,.2,1.2,1.0,4.9,'masonry',.2,tp=.8); [b.beam(p,q,.24,None,'planks',.05) for p,q in (((-2.2,1.9,3.6),(.8,-1.4,.4)),((-.9,2.0,3.4),(1.6,-.9,.5)),((-2.3,-.5,1.8),(-.2,1.2,.3)),((-2.4,1.9,3.4),(1.2,1.9,4.0)),((.2,-2.6,.15),(2.3,-1.2,1.2)))]
    b.rocks(16,2.2,1.9,.25,.6,'masonry',.2,.2); [b.box(b.r.uniform(-1.6,1.6),b.r.uniform(-1.3,1.3),.28,.5,.4,.06,'window',.55,rz=b.r.uniform(0,3)) for _ in range(5)]; b.lean(.0,.0,0,6,9,.06); return b
def d_scaffold():
    w,d=5.4,5.0; b=B('d_scaffold',(w,d)); b.box(0,.3,0,3.8,3.6,2.4,'masonry',.3,off=False); b.box(-.9,.3,2.3,2.0,3.6,1.5,'masonry',.3,off=False); b.crenels(1.6,2.4,.5,.4,.4,.5,sh=.3); 
    for x in (-2.5,0,2.5):
        for y in (-2.3,2.5): b.box(x,y,0,.17,.17,5.2+b.r.uniform(-.3,.5),'planks',.4)
    for z in (2.0,3.9):
        for y in (-2.3,2.5): b.beam((-2.7,y,z),(2.7,y,z+b.r.uniform(-.08,.08)),.14,None,'planks',.4)
        for x in (-2.5,2.5): b.beam((x,-2.5,z),(x,2.7,z),.14,None,'planks',.4)
        [b.box(-2.1+i*.85,-2.0,z+.1,.8,.55,.07,'planks',.5+.1*(i%2),rz=.03*i) for i in range(6)]; [b.box(-2.3,-1.4+i*.8,z+.1,.55,.76,.07,'planks',.5) for i in range(5)]
    b.beam((-2.5,-2.35,0),(0,-2.35,2),.11); b.beam((2.5,-2.35,0),(0,-2.35,2),.11); b.beam((1.6,-2.7,0),(1.2,-2.35,4.6),.09); b.beam((2.0,-2.7,0),(1.6,-2.35,4.6),.09); [b.beam((1.6-.09*i*.45,-2.68+.035*i,.3+i*.45),(2.0-.09*i*.45,-2.68+.035*i,.3+i*.45),.06) for i in range(9)]
    b.beam((0,2.5,5.0),(0,-2.9,5.6),.2,None,'planks',.3); b.beam((0,-2.75,5.5),(0,-2.75,3.4),.035,None,'iron',.4); b.box(0,-2.75,2.8,.6,.5,.5,'masonry',.4); b.rocks(7,.9,.5,.3,.5,'masonry',.35); b.lean(0,0,0,6,9,.03); return b
def d_watch(): b=watch('d_watch','iron','iron','planks',5.0,.2,.3,.33,True); b.lean(0,0,0,6,9,.03); return b
# =============================================================== e: Lastlight
def ice(b,L,z,y,n=9):
    for i in range(n): b.lathe([(.055,0),(0,-b.r.uniform(.25,.8))],4,'snow',.7,-L/2+(i+.5)*L/n+b.r.uniform(-.1,.1),y,z) if 0 else b.raw([(X-.05,y,z),(X+.05,y,z),(X,y+.05,z),(X,y,z-b.r.uniform(.25,.75))] if (X:=-L/2+(i+.5)*L/n+b.r.uniform(-.12,.12)) is not None else 0,[(0,3,1),(1,3,2),(2,3,0)],'snow',.75)
def snowcap(b,w,d,z,rise,eave=.4,over=.4,flip=False,seed=0,cover=.72,th=.17):
    """drifts lying on the upper part of a pitched roof, ragged along the lower edge"""
    with b.at(rz=pi/2 if flip else 0):
        if flip: w,d=d,w
        a=math.atan2(rise,w/2); L=math.hypot(w/2,rise)+eave; D=d+2*over; n=max(8,int(D/.55)); f0=b.r.uniform(0,6)
        for q in (-1,1):
            with b.push(TR(q*(w/2+eave*math.cos(a)),0,z-eave*math.sin(a))@RZ(q*pi/2)@RX(-(pi/2-a))):
                V=[];F=[]
                for i in range(n+1):
                    x=-D/2-.06+i*(D+.12)/n; lo=L*(1-cover)*(.8+.45*math.sin(x*1.3+f0+q)+.30*math.sin(x*2.9+f0*2+q*2))+b.r.uniform(-.07,.07); lo=max(.02,lo); V+=[(x,-.06,lo),(x,-.12-th,lo+.16),(x,-.10-th*1.15,L*.72),(x,-.05-th*.8,L+.10)]
                for i in range(n): 
                    for k in range(3): a_=i*4+k; F.append((a_,a_+4,a_+5,a_+1))
                F+=[(0,1,2,3),(n*4+3,n*4+2,n*4+1,n*4)]; b.raw(V,F,'snow',.8)
def prow(b,x,y,z,q,h=1.0):
    """a carved beast head at the end of a ridge"""
    p=[(x,y,z),(x,y+q*.55,z+h*.45),(x,y+q*.75,z+h*.95),(x,y+q*1.25,z+h*1.05)]; [b.beam(a,c,.24-.04*i,None,'planks',.25) for i,(a,c) in enumerate(zip(p,p[1:]))]; b.beam((x,y+q*.8,z+h*1.05),(x,y+q*.45,z+h*1.45),.08,None,'planks',.3)
def hall(b,w,d,h,rise,flip=False,rows=6,over=.55,logs=True,cover=.7):
    b.box(0,0,0,w+.5,d+.5,.55,'masonry',.5,tp=.95); 
    if logs:
        n=int(round((h-.5)/.34))
        for i in range(n):
            z=.5+i*(h-.5)/n+.17
            for q in (-1,1): b.beam((-w/2-.3,q*(d/2-.12),z),(w/2+.3,q*(d/2-.12),z),.30,None,'planks',.3+.07*(i%2),roll=pi/4) if 0 else b.box(0,q*(d/2-.13),z-.17,w+.5,.3,(h-.5)/n-.035,'planks',.32+.08*(i%2)+b.r.uniform(-.04,.04),bev=.07); b.box(q*(w/2-.13),0,z-.05,.3,d+.5,(h-.5)/n-.035,'planks',.32+.08*(i%2)+b.r.uniform(-.04,.04),bev=.07)
        b.box(0,0,.4,w-.3,d-.3,h-.4,'planks',.1)
    else: b.box(0,0,.45,w,d,h-.4,'planks',.35,off=False)
    b.gable(w,d,h,rise,'shingle',rows,over,.55,.34,end='planks',endsh=.3,flip=flip,cross=False); snowcap(b,w,d,h,rise,.5,over,flip,cover=cover); top=h+rise
    E=(w if flip else d)/2+over
    for q in (-1,1):
        with b.at(rz=-pi/2 if flip else 0): prow(b,0,q*(E-.1),top-.05,q,1.0)
def e_home_a():
    w,d=4.4,4.8; b=B('e_home_a',(w+.5,d+.5)); hall(b,w,d,2.5,3.6)
    with b.on('f',w,d): b.door(0,.5,1.05,2.0,flat=True,fr='planks',fsh=.2); b.win(0,3.3,.7,.8,flat=True,fr='planks',fsh=.2,lit=1)
    for q in 'lr':
        with b.on(q,w,d): b.win(0,1.2,.75,.75,flat=True,fr='planks',fsh=.2,lit=.95,shut=.3); ice(b,d,2.15,-.62)
    b.chimney(-1.1,1.2,0,6.4,.9,.8,sh=.5); b.lean(.0,.0,.12,5,2.4,.05); return b
def e_home_b():
    # a turf house: roof to the ground, a glowing gable
    w,d=5.0,4.6; b=B('e_home_b',(w,d)); b.box(0,0,0,w-.6,d-.3,1.0,'masonry',.45); b.gable(w-.2,d,.35,4.6,'shingle',8,.25,.3,.3,end='planks',endsh=.36); snowcap(b,w-.2,d,.35,4.6,.25,.25,cover=.85,th=.24)
    with b.on('f',w,d): b.door(0,.15,1.1,2.1,flat=True,fr='planks',fsh=.2); b.win(-1.15,.95,.55,.7,flat=True,fr='planks',fsh=.2,lit=1); b.win(1.15,.95,.55,.7,flat=True,fr='planks',fsh=.2,lit=.8); b.win(0,2.9,.8,.8,flat=True,fr='planks',fsh=.2,lit=1)
    [prow(b,0,q*(d/2+.1),4.85,q,1.0) for q in (-1,1)]; b.chimney(.9,.9,1,5.9,.8,.75,sh=.5); [b.box(-2.5+i*.0,-1.6+i*.4,.0,.5,.34,.3+.25*(i%3),'planks',.45) for i in range(5)]; b.lean(0,0,.10,5,1,.05); return b
def e_tavern():
    w,d=6.8,5.2; b=B('e_tavern',(w+.5,d+1.2)); 
    with b.at(0,.35,0):
        hall(b,w,d,3.0,4.0,True,7,.6)
        with b.at(0,-d/2-.2,0): [b.box(x,-.6,0,.28,.28,2.6,'planks',.25) for x in (-1.3,1.3)]; b.box(0,-.2,0,3.2,1.6,.5,'planks',.4); b.gable(2.9,2.0,2.55,2.3,'shingle',5,.3,.35,.34,end='planks',endsh=.32,cross=False); snowcap(b,2.9,2.0,2.55,2.3,.3,.3,cover=.7); prow(b,0,-1.3,4.8,-1,.9); b.on('f',2.9,2.0); b.win(0,2.95,.8,.9,flat=True,fr='planks',fsh=.2,lit=1); b.X.pop()
        with b.on('f',w,d): b.door(0,.5,1.4,2.1,flat=True,fr='planks',fsh=.2,double=True,step=False); [b.win(x,1.25,.9,.9,flat=True,fr='planks',fsh=.2,lit=1,shut=.3) for x in (-2.4,2.4)]; ice(b,w,2.65,-.62)
        for q in 'lr':
            with b.on(q,w,d): b.win(0,1.3,.8,.9,flat=True,fr='planks',fsh=.2,lit=.9); b.win(0,3.9,.8,1.0,flat=True,fr='planks',fsh=.2,lit=1)
        b.chimney(2.2,1.0,0,8.1,1.2,1.0,sh=.5); b.lamp(-1.6,-d/2-1.0,2.0)
    b.lean(0,0,.0,6,3,.05); return b
def e_church():
    w,d=4.6,6.4; b=B('e_church',(w+.8,d+.8)); hall(b,w,d,2.9,4.6,False,8,.5,False,.62); frames(b,w,d,.5,2.9,3,4,brace=True,mid=False)
    with b.at(0,1.0,0): b.box(0,0,6.6,1.5,1.5,2.2,'planks',.3); b.cone(1.35,3.6,4,'shingle',.32,0,0,8.7,5,ph=pi/4); b.lathe([(.95,0),(.55,.9),(.0,2.0)],4,'snow',.8,0,0,10.35,ph=pi/4); b.spike(0,0,12.2,1.0); [ (b.on(q,1.5,1.5),b.win(0,7.2,.6,1.2,fr='planks',fsh=.2,lit=.9,mull=False),b.X.pop()) for q in 'fblr']
    with b.on('f',w,d): b.door(0,.5,1.3,2.2,fr='planks',fsh=.2,double=True); b.win(0,3.6,.9,1.6,fr='planks',fsh=.2,lit=1)
    for q in 'lr':
        with b.on(q,w,d): [b.win(x,1.05,.6,1.2,fr='planks',fsh=.2,lit=.9) for x in (-1.9,0,1.9)]; ice(b,d,2.55,-.62,11)
    b.lean(0,0,.06,7,3,.04); return b
def e_barracks():
    w,d=8.4,5.0; b=B('e_barracks',(w+.6,d+.6)); hall(b,w,d,2.7,4.0,True,7,.7)
    with b.on('f',w,d): b.door(0,.5,1.5,2.1,flat=True,fr='planks',fsh=.2,double=True); [b.win(x,1.2,.8,.8,flat=True,fr='planks',fsh=.2,lit=1) for x in (-3,-1.8,1.8,3)]; ice(b,w,2.35,-.62,14)
    for i,x in enumerate((-2.4,2.4)): 
        with b.push(TR(x,-d/2-.32,2.25)@RX(pi/2)): b.lathe([(.42,0),(.44,.05),(.14,.12),(.12,.2),(0,.22)],10,'planks',.5) if 0 else None
    for q in 'lr':
        with b.on(q,w,d): b.win(0,3.5,.8,1.0,flat=True,fr='planks',fsh=.2,lit=1); b.banner(0,-.3,3.1,.9,1.9,.5)
    b.chimney(-2.6,.8,0,7.6,1.1,.9,sh=.5); b.lean(0,0,0,6,3,.05); return b
def e_smithy(): b=B('e_smithy',(6.2,5.0)); smithy(b,6,4.6,'planks','shingle',wsh=.34,rsh=.34,rise=2.5,chim=6.8); snowcap(b,6,4.6,2.75,2.5,.4,.4,True,cover=.7); b.lean(0,0,.08,6,2.6,.04); return b
def e_mill(): b=mill('e_mill','planks',.36,'shingle',.34); b.lathe([(1.35,0),(1.0,.7),(.0,1.75)],10,'snow',.8,0,0,6.75); b.lean(0,0,0,6,9,.04); return b
def e_fishhouse():
    # smoke house on staddles beside the ice
    w,d=4.4,3.6; b=B('e_fishhouse',(w,d)); [b.box(X*1.8,Y*1.4,0,.45,.45,.9,'masonry',.5,bev=.06) for X in (-1,1) for Y in (-1,1)]; b.box(0,0,.8,w,d,.2,'planks',.35); b.box(0,0,.95,w-.3,d-.3,2.2,'planks',.34,off=False); b.gable(w-.2,d,3.1,2.4,'shingle',5,.35,.4,.32,end='planks',endsh=.3,flip=True); snowcap(b,w-.2,d,3.1,2.4,.35,.35,True)
    with b.on('f',w-.3,d-.3): b.door(.8,1.0,1.0,1.8,flat=True,fr='planks',fsh=.2,step=False); b.stairs(.8,-.6,0,.9,0) if 0 else None; b.box(.8,-.45,0,1.1,.5,.5,'planks',.4); [b.beam((-1.6+i*.35,-.3,2.6),(-1.6+i*.35+.03,-.3,2.0),.14,.05,'iron',.75) for i in range(5)]; b.beam((-1.8,-.3,2.62),(0,-.3,2.62),.06)
    b.chimney(-1.0,.4,3.5,6.2,.6,.6,pots=1,sh=.5); b.lean(0,0,.05,5,3,.05); return b
def e_tower():
    b=rtower('e_tower',1.75,6.4,'masonry',.56,'shingle',.34,3.0,10,.9); b.lathe([(1.15,0),(.75,.75),(0,1.75)],10,'snow',.8,0,0,7.85); b.at(0,-1.7,0); b.door(0,.05,1.0,2.0,k=.7,fsh=.75); b.X.pop(); return b
def e_watch():
    b=watch('e_watch','planks','shingle',rsh=.34); b.lathe([(2.35,0),(1.2,.75),(0,1.55)],4,'snow',.8,0,0,8.35,ph=pi/4); b.lean(0,0,0,6,9,.04); return b
def e_lighthouse():
    # the light at the end of the world
    b=B('e_lighthouse',(6.4,6.4),cut=2.8); r=2.7; b.lathe([(3.5,0),(3.35,.8),(2.95,.9),(2.9,1.6)],12,'masonry',.45); b.lathe([(r,0),(r*.82,5.2),(r*.70,10.2),(r*.94,11.0),(r*.98,11.4)],12,'masonry',.62,0,0,1.5)
    for z in (4.2,8.2): b.lathe([(r*(.96-.028*z)+.1,0),(r*(.96-.028*z)+.2,.14),(r*(.955-.028*z)+.08,.3)],12,'masonry',.85,0,0,1.5+z-.6,cap=False)
    b.lathe([(r*1.0,0),(r*1.0,.12)],12,'iron',.4,0,0,12.9)
    for k in range(12):
        a=k/12*math.tau; c,s_=math.cos(a),math.sin(a); b.beam((c*r*.95,s_*r*.95,13.0),(c*r*.95,s_*r*.95,13.95),.07,None,'iron',.35); a2=(k+1)/12*math.tau; b.beam((c*r*.95,s_*r*.95,13.95),(math.cos(a2)*r*.95,math.sin(a2)*r*.95,13.95),.07,None,'iron',.35)
    b.lathe([(1.35,0),(1.35,.6)],8,'masonry',.7,0,0,13.0); b.lathe([(1.22,0),(1.22,2.0)],8,'window',1,0,0,13.6)
    for k in range(8): a=(k+.5)/8*math.tau; b.beam((1.27*math.cos(a),1.27*math.sin(a),13.5),(1.27*math.cos(a),1.27*math.sin(a),15.7),.13,None,'iron',.3)
    b.cone(1.75,2.1,8,'iron',.35,0,0,15.6,4); b.lathe([(1.0,0),(.6,.6),(0,1.3)],8,'snow',.8,0,0,16.55); b.spike(0,0,17.6,1.5,.1)
    for k,z in ((0,4.6),(1,7.2),(2,4.9),(3,9.0),(0,9.4)):
        with b.push(RZ(k*pi/2+(.0 if z<9.3 else .0))): b.at(0,-r*(1-.0295*(z-1.5)),z); b.win(0,0,.55,1.3,k=.7,fsh=.85,lit=.9,mull=False); b.X.pop()
    b.at(0,-2.92,0); b.door(0,.1,1.3,2.4,k=.7,fsh=.8,double=True); b.X.pop(); [b.butt(0,0,0,0) if 0 else None]
    for k in range(6):
        if k==0: continue
        with b.push(RZ(k*pi/3)): b.at(0,-2.85,0); b.butt(0,3.6,.8,.9,sh=.58); b.X.pop()
    b.mark=14.6; b.lean(0,0,0,6,99,.03); return b
# =============================================================== p: small things
def p_banner():
    b=B('p_banner',(.5,.5)); b.box(0,0,0,.6,.6,.2,'masonry',.5,bev=.05); b.beam((0,0,.1),(0,0,4.2),.12,None,'planks',.25); b.spike(0,0,4.15,.5,.06); b.banner(0,-.10,3.9,.95,2.5,.5); return b
def p_rack():
    b=B('p_rack',(1.8,.7)); 
    for q in (-.8,.8): b.beam((q,-.3,0),(q,.1,1.6),.1); b.beam((q,.35,0),(q,.1,1.6),.1)
    b.beam((-.95,.05,1.45),(.95,.05,1.45),.1); b.beam((-.95,-.15,.6),(.95,-.15,.6),.08)
    for i,x in enumerate((-.6,-.3,0,.3,.6)):
        b.beam((x,-.22,.1),(x,.0,2.0),.045,None,'planks',.45)
        if i%2: b.box(x,.0,1.85,.34,.04,.3,'iron',.75,rx=-.1); 
        else: b.box(x,.0,1.95,.12,.03,.45,'iron',.75,rx=-.1,tp=.1)
    return b
def p_target():
    b=B('p_target',(1.0,.7)); [b.beam((q*.55,.35,0),(q*.12,-.05,1.75),.08) for q in (-1,1)]; b.beam((0,.7,0),(0,0,1.6),.08)
    with b.push(TR(0,-.12,1.05)@RX(pi/2-.18)): b.lathe([(.58,-.1),(.58,.08),(0,.1)],14,'thatch',.6); b.lathe([(.4,.09),(.4,.11),(.28,.115)],14,'cloth',.2,cap=False); b.lathe([(.14,.105),(0,.12)],10,'cloth',.15)
    for x,z in ((.1,1.2),(-.15,.95)): b.beam((x,-.2,z),(x+.03,-.85,z+.1),.03,None,'planks',.7)
    return b
def p_arrows(): b=B('p_arrows',(.6,.6)); b.lathe([(.26,0),(.32,.35),(.3,.7)],9,'planks',.4,cap=False); b.lathe([(.29,0),(0,.02)],9,'planks',.05,0,0,.6); [b.beam((.1*math.cos(k*1.7),.1*math.sin(k*1.7),.3),(.24*math.cos(k*1.7),.24*math.sin(k*1.7),1.15),.03,None,'planks',.7) for k in range(9)]; return b
def p_barrow(): b=B('p_barrow',(1.0,1.8)); b.box(0,.1,.45,.8,1.0,.42,'planks',.4,tp=1.25); [b.beam((q*.3,.9,.35),(q*.36,-1.0,.62),.08) for q in (-1,1)]; [b.beam((q*.33,-.35,.5),(q*.36,-.35,0),.07) for q in (-1,1)]; b.push(TR(0,1.0,.3)@RY(pi/2)); b.lathe([(.3,-.05),(.3,.05),(0,.06)],10,'planks',.25); b.X.pop(); b.rocks(5,.25,.35,.2,.35,'masonry',.5,.75); return b
def sack(b,x,y,z=0,k=1,lay=0,rz=0): 
    with b.at(x,y,z,rz,lay): b.lathe([(.24*k,0),(.33*k,.12*k),(.32*k,.42*k),(.2*k,.62*k),(.09*k,.70*k),(.15*k,.82*k)],8,'cloth',.55+b.r.uniform(-.1,.1))
def p_sacks(): b=B('p_sacks',(1.1,1.0)); sack(b,-.3,.1); sack(b,.32,.0,0,.95); sack(b,.0,-.45,.24,.9,1.4,.6); return b
def p_bucket(): b=B('p_bucket',(.6,.6)); b.lathe([(.22,0),(.3,.5),(.27,.5),(.24,.4)],10,'planks',.45,cap=False); b.lathe([(.26,0),(0,.01)],10,'iron',.15,0,0,.4); b.lathe([(.245,0),(.255,.07)],10,'iron',.35,0,0,.08,cap=False); b.beam((-.28,0,.5),(0,0,.82),.025,None,'iron',.4); b.beam((.28,0,.5),(0,0,.82),.025,None,'iron',.4); return b
def p_pallet(): b=B('p_pallet',(1.4,1.2)); [b.box(0,y,0,1.3,.12,.14,'planks',.3) for y in (-.5,0,.5)]; [b.box(-.56+i*.28,0,.14,.22,1.2,.05,'planks',.5,rz=b.r.uniform(-.04,.04)) for i in range(5)]; sack(b,-.2,.1,.19,.9); sack(b,.3,-.15,.19,.85); return b
def p_stones(): b=B('p_stones',(1.5,1.3)); [b.box(-.5+i*.5+j*.25,-.35+k*.5+.1*j,j*.36,.46,.42,.35,'masonry',.55+b.r.uniform(-.15,.15),rz=b.r.uniform(-.15,.15),bev=.05) for j in range(2) for i in range(3-j) for k in range(2)]; b.rocks(4,.7,.6,.15,.3,'masonry',.5); return b
def p_tent():
    b=B('p_tent',(3.2,3.6)); w,d,h=2.9,3.3,2.4; n=5; V=[];F=[]
    for q in (-1,1):
        V=[];F=[]
        for i in range(n+1):
            y=-d/2+i*d/n; sg=.12*math.sin(i/n*pi)
            for t in (0,.33,.66,1): V.append((q*(w/2*(1-t)-.14*math.sin(t*pi)),y,h*t-sg*t+.0))
        for i in range(n):
            for k in range(3): a=i*4+k; f=(a,a+1,a+5,a+4); F.append(f if q>0 else f[::-1]); F.append(f[::-1] if q>0 else f)
        b.raw(V,F,'cloth',.45)
    b.raw([(w/2-.1,d/2,0),(-w/2+.1,d/2,0),(0,d/2,h)],[(0,1,2),(2,1,0)],'cloth',.35)
    for q in (-1,1): b.raw([(q*(w/2-.05),-d/2,0),(q*.42,-d/2-.25,0),(q*.05,-d/2,h-.12)],[(0,1,2),(2,1,0)],'cloth',.4)
    b.raw([(-.5,-d/2+.3,0),(.5,-d/2+.3,0),(0,-d/2+.3,h-.3)],[(0,1,2)],'planks',.02); [b.beam((q*.12,y,0),(-q*.12,y,h+.3),.08) for y in (-d/2-.02,d/2+.02) for q in (-1,1)]; b.beam((0,-d/2-.1,h),(0,d/2+.1,h),.08)
    for q in (-1,1): [b.beam((q*w/2*.75,y,h*.3),(q*(w/2+.45),y,0),.025,None,'cloth',.7) for y in (-1.2,1.2)]
    sack(b,1.5,-1.75,0,.7); return b
def a_palisade():
    b=B('a_palisade',(2.3,.6))
    for i in range(6): h=b.r.uniform(2.6,3.3); r=b.r.uniform(.18,.22); b.lathe([(r*1.05,0),(r,h),(.0,h+.5)],6,'planks',.35+b.r.uniform(-.1,.12),-.95+i*.38,b.r.uniform(-.06,.06),0,ph=b.r.uniform(0,1))
    for z in (.8,2.2): b.beam((-1.2,.18,z),(1.2,.18,z+.06),.13,None,'planks',.25)
    b.lean(0,0,0,6,9,.05); return b
def d_spikes():
    b=B('d_spikes',(2.1,1.2)); b.beam((-1.1,.15,.55),(1.1,.15,.6),.16,None,'planks',.25); [b.beam((q*.95,.7,0),(q*.95,.1,.75),.13,None,'planks',.25) for q in (-1,1)]
    for i in range(5):
        x=-.85+i*.42+b.r.uniform(-.05,.05); l=b.r.uniform(.85,1.1); p,q=(x,.75,.0),(x+b.r.uniform(-.1,.1),-.35*l,1.25*l); b.beam(p,q,.14,None,'planks',.3); d=(Vector(q)-Vector(p)).normalized()
        with b.push(TR(*q)@d.to_track_quat('Z','Y').to_matrix().to_4x4()): b.box(0,0,-.05,.15,.15,.55,'iron',.45,tp=.05)
    return b
TOWN={k:[f for f in list(globals()) if f.startswith(k+'_')] for k in 'abcdep'}
