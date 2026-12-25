import sys; sys.path.insert(0,'/tmp/work')
from lib import *
which=sys.argv[1]; pal=lambda:(IRON(),BRONZE(scale=1.5),STONE(),BLOOD(),DARK())
BONE=lambda tex=None: mat('bone',(.36,.31,.24),(.75,.66,.5),metal=.1,rough=.55,tex=tex,scale=1.5)
if which=='frame':   # 30x30 units = 300 css px, nine-slice of 9 units (corner ornaments), thin rails between
    reset(30,30,20,36,15,15); I,B,S,R,D=pal(); a,b=1.5,28.5
    def sq(o,i,z0,z1,m,bw): poly([(o,o),(30-o,o),(30-o,30-o),(o,30-o)],z0,z1,m,bw,[[(i,i),(30-i,i),(30-i,30-i),(i,30-i)]])
    sq(1.2,2.6,-.5,.5,I,.2); sq(2.85,3.15,-.3,.35,B,.08); sq(1.65,2.1,.4,.75,I,.12)
    for sx,sy in ((0,0),(1,0),(1,1),(0,1)):
        fx=lambda x:30-x if sx else x; fy=lambda y:30-y if sy else y; P=lambda L:[(fx(x),fy(y)) for x,y in L]
        def pl(L,*k): 
            q=P(L); area=sum(q[i][0]*q[(i+1)%len(q)][1]-q[(i+1)%len(q)][0]*q[i][1] for i in range(len(q))); poly(q if area>0 else q[::-1],*k)
        pl([(.35,.35),(5.2,.9),(8.4,1.9),(5.4,2.9),(3.9,3.9),(2.9,5.4),(1.9,8.4),(.9,5.2)],.3,1.1,I,.25)
        pl([(1.3,1.3),(3.9,1.75),(3.0,3.0),(1.75,3.9)],1.1,1.6,B,.18)
        ball(fx(2.35),fy(2.35),1.6,.55,R)
        for (x,y) in ((5.6,1.9),(1.9,5.6)): ball(fx(x),fy(y),1.15,.24,B)
        tube([(fx(4.0),fy(4.0),.8),(fx(5.6),fy(4.3),1),(fx(6.4),fy(5.6),1),(fx(5.4),fy(6.2),.9),(fx(5.0),fy(5.3),.8)],.2,I,[1.2,1,.8,.5,.2])
elif which in('btn','btnr'):  # 20x6 : nine-slice buttons
    reset(20,6,24,36,10,3); I,B,S,R,D=pal(); pts=lambda o:[(1.1+o,.5+o),(18.9-o,.5+o),(19.6-o*1.3,3),(18.9-o,5.5-o),(1.1+o,5.5-o),(.4+o*1.3,3)]
    poly(pts(0),-.4,.5,I,.2,[pts(.55)]); poly(pts(.4),-.6,.1,mat('face',(.020,.018,.018) if which=='btn' else (.085,.006,.005),(.10,.09,.08) if which=='btn' else (.4,.06,.03),metal=.5,rough=.5,bump=.35),.15); poly(pts(.62),0,.32,B,.07,[pts(.8)])
    for x in (1.35,18.65): poly([(x-.55,3),(x,2.2),(x+.55,3),(x,3.8)],.4,1.0,B,.12)
elif which=='slot':  # 12x12 square slot frame, transparent centre
    reset(12,12,16,36,6,6); I,B,S,R,D=pal(); q=lambda o:[(o,o),(12-o,o),(12-o,12-o),(o,12-o)]
    poly(q(.3),-.4,.5,I,.2,[q(1.35)]); poly(q(1.2),0,.35,B,.08,[q(1.5)])
    for x,y in ((1,1),(11,1),(11,11),(1,11)): poly([(x-.85,y),(x,y-.85),(x+.85,y),(x,y+.85)],.4,1,I,.16); ball(x,y,.95,.24,B)
elif which=='round':  # 14x14 round skill button frame
    reset(14,14,16,36,7,7); I,B,S,R,D=pal()
    ring(7,7,[(5.0,-.5),(5.0,.4),(5.25,.75),(5.55,.75),(5.75,.35),(6.1,.3),(6.25,-.6)],I); ring(7,7,[(4.95,.2),(5.0,.55),(5.2,.6),(5.25,.3)],B)
    for k in range(4): 
        t=k/4*math.tau+math.pi/4; x,y=7+5.7*math.cos(t),7+5.7*math.sin(t); spike(x,y,t,1.15,1.3,.4,I); ball(x,y,.75,.34,B)
elif which=='bar':  # 60x9 target bar: frame round a 42x3.2 trough, skull in the middle top
    reset(60,11,16,36,30,5.5); I,B,S,R,D=pal(); q=lambda o:[(8+o*1.2,2.2+o),(52-o*1.2,2.2+o),(54.5-o*2.4,4.4),(52-o*1.2,6.6-o),(8+o*1.2,6.6-o),(5.5+o*2.4,4.4)]
    H=[(9,3),(51,3),(51,5.8),(9,5.8)]
    poly(q(0),-.4,.5,I,.2,[H]); poly([(8.7,2.75),(51.3,2.75),(51.3,6.05),(8.7,6.05)],.2,.7,B,.08,[H])
    for s in (-1,1):
        X=lambda x:30+s*x
        tube([(X(23),4.4,.5),(X(26),5.4,.9),(X(28),7.6,.8),(X(27),9.8,.5)],.55,I,[1.2,1,.6,.05]); tube([(X(23),4.4,.5),(X(26),3.4,.9),(X(27.5),1.9,.8),(X(26.4),.5,.5)],.5,I,[1.1,.9,.5,.05]); ball(X(23),4.4,.8,.7,R)
        tube([(X(1.5),6.6,.8),(X(5),7.5,1),(X(8),7.0,.8),(X(10),7.8,.6)],.32,I,[1.3,1,.6,.1])
    figure('regent',BONE,30,5.7,1.2,5.0,(.80,1.0),half=.06)
elif which=='head':  # 60x5 divider that sits under window titles
    reset(60,6,16,36,30,3); I,B,S,R,D=pal()
    for s in (-1,1):
        X=lambda x:30+s*x
        tube([(X(3),3,0),(X(14),3,0),(X(29),3,0)],.22,B,[1.3,1,.1]); tube([(X(2.5),3,.2),(X(5),4.6,.4),(X(8),4.2,.3),(X(11),3.1,.1)],.24,I,[1.3,1,.7,.1]); tube([(X(2.5),3,.2),(X(5),1.4,.4),(X(8),1.8,.3),(X(11),2.9,.1)],.24,I,[1.3,1,.7,.1])
    poly([(27.2,3),(30,.5),(32.8,3),(30,5.5)],0,.7,I,.22); poly([(28.4,3),(30,1.6),(31.6,3),(30,4.4)],.6,1.1,R,.18)
elif which=='logo':
    import bpy
    reset(104,20,14,48,52,10); I,B,S,R,D=pal(); f=bpy.data.fonts.load('/tmp/work/fonts/CinzelDeco.ttf')
    def txt(t,size,y,ex,bev,m,off=0,z=0):
        c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=f; c.size=size; c.align_x='CENTER'; c.extrude=ex; c.bevel_depth=bev; c.bevel_resolution=2; c.offset=off; c.space_character=1.02; return link('t',c,m,(52,y,z))
    m=mat('steel',(.20,.17,.15),(.95,.70,.42),metal=.95,rough=.30,scale=.35,bump=.55,radius=.35,fine=.06); txt('Hollowmarch',15,5.2,.6,.22,m); txt('Hollowmarch',15,5.2,.25,.1,mat('back',(.09,.006,.004),(.5,.05,.02),metal=.4,rough=.5),.42,-1.1)
    for s in (-1,1):
        X=lambda x:52+s*x; tube([(X(4),2.6,0),(X(20),2.6,0),(X(46),3.0,0)],.22,B,[1.3,1,.05])
    poly([(48.4,2.6),(52,.6),(55.6,2.6),(52,4.6)],0,.8,I,.25); poly([(50,2.6),(52,1.4),(54,2.6),(52,3.8)],.7,1.2,R,.2)
    light(52,-6,14,2600,(1,.22,.05),6)
render(f'/tmp/work/ui/{which}.png')
