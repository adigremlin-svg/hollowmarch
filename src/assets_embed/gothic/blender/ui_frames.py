"""v141: the two frames round the monsters' life bars and the ring of the small map. python ui_frames.py gold|skull|ring"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import relic_models as TK
W=sys.argv[1]; os.makedirs('/tmp/work/ui',exist_ok=True)
def skull(x,y,z,k,m,yaw=0):
    b=TK.B('sk_%d'%len(bpy.data.objects),(1,1)); TK.skull(b,0,0,0,1) ; o=TK.build(b); me=o.data; zs=[v.co.z for v in me.vertices]; ys=[v.co.y for v in me.vertices]; h=max(zs)-min(zs); me.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(-math.pi/2,4,'X')@Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(k/h,4)@Matrix.Translation((0,-sum(ys)/len(ys),-(max(zs)+min(zs))/2))); mi=[0]*len(me.polygons); me.attributes['m'].data.foreach_get('value',mi); me.materials.clear(); me.materials.append(m); me.materials.append(DARK()); me.polygons.foreach_set('material_index',[int(v//16==TK.MAT['iron'] and v%16==0) for v in mi]); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1; [setattr(p,'use_smooth',True) for p in me.polygons]; return o
def mirror(P,ax,ay): return [(2*ax-x,y) for x,y in P][::-1] if ay is None else [(x,2*ay-y) for x,y in P][::-1]
if W=='gold':
    w,h=14.68,3.73; sc=reset(w,h,60,40,w/2,h/2); I=IRON(scale=1.3,radius=.05); B=BRONZE(scale=2,radius=.04); R=BLOOD(scale=2)
    x0,y0,x1,y1=1.59,h-2.43,13.08,h-1.28; c=.34; cy=(y0+y1)/2; cx=w/2
    hole=[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]; o=.40
    poly([(x0-.1,y0-o),(x1+.1,y0-o),(x1+o,y0-.05),(x1+o,y1+.05),(x1+.1,y1+o),(x0-.1,y1+o),(x0-o,y1+.05),(x0-o,y0-.05)],0,.42,I,.09,[hole])
    for P in (hole,): tube([(x,y,.40) for x,y in P],.055,B,cyc=True,smooth=False)
    tube([(x,y,.36) for x,y in [(x0-.05,y0-o+.04),(x1+.05,y0-o+.04),(x1+o-.04,y0-.02),(x1+o-.04,y1+.02),(x1+.05,y1+o-.04),(x0-.05,y1+o-.04),(x0-o+.04,y1+.02),(x0-o+.04,y0-.02)]],.05,B,cyc=True,smooth=False)
    for s,X in ((-1,x0-.35),(1,x1+.35)):
        a=0 if s>0 else math.pi; spike(X,cy,a,1.0,.62,.30,I); spike(X,cy,a,.72,.22,.52,B)
        for q in (-1,1):
            tube([(X-s*.1,cy+q*.5,.3),(X+s*.35,cy+q*.55,.35),(X+s*.50,cy+q*.95,.3),(X+s*.12,cy+q*1.15,.25),(X+s*.05,cy+q*1.62,.2)],.14,I,[1,1,.9,.7,.05]); tube([(X+s*.10,cy+q*.16,.42),(X+s*.36,cy+q*.30,.48),(X+s*.26,cy+q*.52,.44),(X+s*.06,cy+q*.42,.42)],.05,B,[1,.9,.7,.3]); spike(X-s*.25,cy+q*1.02,a+s*q*.95,.62,.30,.25,I)
        ball(X+s*.02,cy,.5,.15,R)
    for q in (-1,1):
        Y=cy+q*((y1-y0)/2+.22); spike(cx,Y,q*math.pi/2,.98,.50,.34,I); spike(cx,Y,q*math.pi/2,.60,.18,.52,B); poly([(cx-.26,Y),(cx,Y-.26),(cx+.26,Y),(cx,Y+.26)],.3,.58,B,.06); ball(cx,Y,.56,.10,R)
        for s in (-1,1): tube([(cx+s*.16,Y+q*.05,.35),(cx+s*.48,Y+q*.55,.4),(cx+s*.86,Y+q*.42,.35),(cx+s*.72,Y+q*.20,.35),(cx+s*1.3,Y+q*.12,.3)],.085,I,[1,1,.9,.8,.1])
        for X in (3.1,4.9,9.8,11.6): ball(X,Y,.42,.095,B,.7)
elif W=='skull':
    w,h=13.34,3.71; sc=reset(w,h,64,44,w/2,h/2); I=IRON(scale=1.2,radius=.05); B=BRONZE(scale=2,radius=.04); R=BLOOD(scale=2); N=mat('hb',(.30,.25,.19),(.78,.68,.52),metal=.1,rough=.5,scale=2.4,radius=.05)
    x0,y0,x1,y1=2.17,h-2.24,11.16,h-1.56; cy=(y0+y1)/2; cx=w/2; c=.28
    hole=[(x0+c,y0),(x1-c,y0),(x1,cy),(x1-c,y1),(x0+c,y1),(x0,cy)]
    O=[(x0-.95,cy),(x0-.15,y1+.50),(x0+.55,y1+.80),(x0+1.3,y1+.52),(cx-1.5,y1+.52),(cx-.95,y1+.80),(cx+.95,y1+.80),(cx+1.5,y1+.52),(x1-1.3,y1+.52),(x1-.55,y1+.80),(x1+.15,y1+.50),(x1+.95,cy)]; O=(O+[(x,2*cy-y) for x,y in O[1:-1]][::-1])[::-1]
    poly(O,0,.42,I,.10,[hole]); tube([(x,y,.40) for x,y in hole],.05,B,cyc=True,smooth=False); m=.90; tube([(cx+(x-cx)*.985,cy+(y-cy)*.90,.40) for x,y in O],.045,B,cyc=True,smooth=False)
    for s,X in ((-1,x0-.75),(1,x1+.75)):
        a=0 if s>0 else math.pi; spike(X,cy,a,1.35,.70,.35,I); spike(X,cy,a,.8,.24,.56,B); ball(X+s*.02,cy,.55,.17,R)
        for q in (-1,1): tube([(X+s*.05,cy+q*.35,.3),(X+s*.55,cy+q*.55,.4),(X+s*.50,cy+q*1.05,.35),(X+s*.02,cy+q*1.25,.3),(X-s*.35,cy+q*1.60,.2)],.20,I,[1,1.1,1,.7,.04]); spike(X-s*.55,cy+q*.95,q*math.pi/2+(-s*.5*q if 0 else 0),.52,.34,.3,I)
    for q,k in ((1,1.15),(-1,.95)):
        Y=cy+q*((y1-y0)/2+.50); poly([(cx-.62,Y+.25),(cx-.45,Y-.45),(cx,Y-.72 if q>0 else Y-.60),(cx+.45,Y-.45),(cx+.62,Y+.25),(cx,Y+.55)],.25,.55,I,.08); skull(cx,Y+.02,.95,k,N)
        for s in (-1,1):
            t=1 if q>0 else .78; tube([(cx+s*.30*t,Y+.25*t,.95),(cx+s*.72*t,Y+.52*t,1.0),(cx+s*1.10*t,Y+.22*t,1.0),(cx+s*.98*t,Y-.22*t,.9),(cx+s*.62*t,Y-.18*t,.95),(cx+s*.66*t,Y+.10*t,1.1)],.17*t,N,[1,1,.85,.65,.4,.08])
        for X in (4.0,5.0,8.35,9.35): tube([(X-.35,Y-.12*q,.42),(X-.1,Y+.10*q,.46),(X+.1,Y-.10*q,.46),(X+.35,Y+.10*q,.42)],.04,B,[.3,1,1,.3]); ball(X+.48,Y-.02,.42,.07,B,.7)
elif W=='ring':
    w=10; sc=reset(w,w,44,44,0,0); I=IRON(scale=1,radius=.07); B=BRONZE(scale=1.6,radius=.05); R=BLOOD(scale=2); N=mat('hb',(.30,.25,.19),(.78,.68,.52),metal=.1,rough=.5,scale=2.4,radius=.05); r0=3.92
    ring(0,0,[(r0,-.4),(r0,.30),(r0+.10,.42),(r0+.22,.36),(r0+.28,.16),(r0+.56,.16),(r0+.62,.38),(r0+.76,.38),(r0+.80,.1),(r0+.80,-.4)],I); ring(0,0,[(r0+.02,.28),(r0+.08,.46),(r0+.16,.28)],B)
    for k in range(32):
        a=k/32*math.tau+math.pi/32; ball((r0+.42)*math.cos(a),(r0+.42)*math.sin(a),.22,.085,B)
    for k in range(4):
        a=k*math.pi/2+math.pi/2; X,Y=(r0+.45)*math.cos(a),(r0+.45)*math.sin(a)
        if k: spike(X,Y,a,.62,.9,.45,I); spike(X,Y,a+math.pi,.62,.34,.6,B); ball(X,Y,.7,.2,R)
        for s in (-1,1): t=a+s*.19; tube([((r0+.5)*math.cos(t),(r0+.5)*math.sin(t),.3),((r0+.86)*math.cos(t+s*.03),(r0+.86)*math.sin(t+s*.03),.4),((r0+.82)*math.cos(t+s*.12),(r0+.82)*math.sin(t+s*.12),.35),((r0+.66)*math.cos(t+s*.20),(r0+.66)*math.sin(t+s*.20),.2)],.15,I,[1,1,.7,.05])
    poly([(-.55,r0+.1),(0,r0-.35),(.55,r0+.1),(.45,r0+.85),(-.45,r0+.85)],.3,.7,I,.1); skull(0,r0+.42,1.05,1.1,N)
elif W=='icon':  # the picture on the phone's home screen and the small loading medallion
    w=10; sc=reset(w,w,51.2,48,0,0); I=IRON(scale=1,radius=.07); B=BRONZE(scale=1.6,radius=.05); R=BLOOD(scale=2); N=mat('hb',(.30,.25,.19),(.78,.68,.52),metal=.1,rough=.5,scale=2.4,radius=.05); E=mat('bk',(.05,.008,.006),(.17,.022,.014),metal=0,rough=.8,scale=.8,radius=.05)
    poly([(-6,-6),(6,-6),(6,6),(-6,6)],-.6,-.3,E,.01)
    q=3.9; O=[(-4.75,-q),(-q,-4.75),(q,-4.75),(4.75,-q),(4.75,q),(q,4.75),(-q,4.75),(-4.75,q)]; H=[(x*.84,y*.84) for x,y in O]; poly([(-6,-6),(6,-6),(6,6),(-6,6)],-.3,.35,I,.1,[H]); tube([(x,y,.36) for x,y in H],.11,B,cyc=True,smooth=False)
    for a in range(4): X,Y=4.35*math.cos(a*math.pi/2+math.pi/4)*1.27,4.35*math.sin(a*math.pi/2+math.pi/4)*1.27; ball(X*.93,Y*.93,.35,.32,B)
sun((-.3,-.9),2.2,(1,.93,.82)); render(f'/tmp/work/ui/f_{W}.png')
