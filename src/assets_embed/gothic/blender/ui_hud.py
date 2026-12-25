import sys; sys.path.insert(0,'/tmp/work')
from lib import *
# units: 1 = 10 css px. HUD box is 86 x 15, origin bottom-left. The picture shows x -2..88, y 0..19
P=float(sys.argv[1]) if len(sys.argv)>1 else 24
sc=reset(90,19,P,40,43,9.5); I=IRON(scale=.8); B=BRONZE(scale=1.2); S=STONE(scale=.9); D=DARK(); R=BLOOD()
# ---- stone altar
def arc_top(x): return 7.7
poly([(9,-1),(77,-1),(77,6.7),(75,7.2),(52,7.2),(50,7.9),(46.6,8.1),(45.4,9.0),(44.6,8.1),(41,7.9),(39,7.2),(11,7.2),(9,6.7)],-1.2,.4,S,.25)
box(10,6.3,42.2,7.05,.2,1.0,I,.18); box(48.6,6.3,76,7.05,.2,1.0,I,.18) # rail that carries the xp bar
box(10,-.6,76,.45,.2,.9,I,.2)
# wells: skill, belt, buttons, skill
def well(x0,x1,y0=.7,y1=6.5,m=None):
    poly([(x0-.35,y0-.3),(x1+.35,y0-.3),(x1+.35,y1+.2),(x0-.35,y1+.2)],.1,.85,m or I,.16,[[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]]); box(x0-.2,y0-.2,x1+.2,y1+.2,-.2,.5,D,.02)
well(16.5,22.3,m=B); well(63.7,69.5,m=B); well(22.95,41.9); well(48.9,63.1)
for x in (11.6,14.6,71.4,74.4):
    for y in (1.6,5.2): ball(x,y,.5,.32,B,.7)
for x in (23.6,41.2,49.5,62.4): ball(x,6.68,1.0,.2,B,.7)
# centre emblem: the crowned skull of the drowned king on a pointed shield
poly([(42.3,6.9),(42.6,2.4),(45.4,-.4),(48.2,2.4),(48.5,6.9),(45.4,8.7)],.2,1.0,I,.25); poly([(43.1,6.4),(43.3,2.8),(45.4,.7),(47.5,2.8),(47.7,6.4),(45.4,7.7)],.9,1.25,R,.12)
figure('regent',BONE:=(lambda tex=None: mat('bone',(.42,.36,.28),(.75,.66,.5),metal=.1,rough=.55,tex=tex,scale=1.5)),45.4,1.5,1.6,6.9,(.80,1.0),half=.06)
for s in (-1,1): tube([(45.4+s*1.2,2.0,1.6),(45.4+s*3.4,1.2,1.8),(45.4+s*4.2,3.4,1.9),(45.4+s*3.6,5.2,1.8),(45.4+s*4.6,7.6,1.6)],.36,I,[1,1,.9,.6,.1])
# ---- globes
for cx,s in ((7.1,1),(78.9,-1)):
    cy=7.5
    ring(cx,cy,[(5.75,-.6),(5.75,.7),(6.0,1.05),(6.25,1.05),(6.45,.65),(6.95,.65),(7.15,1.1),(7.45,1.1),(7.6,.6),(7.6,-1)],I)
    ring(cx,cy,[(6.42,.5),(6.45,.95),(6.7,1.15),(6.95,.95),(6.98,.5)],B)
    for k in range(24):
        a=k/24*math.tau; ball(cx+6.7*math.cos(a),cy+6.7*math.sin(a),1.05,.17,B)
    # iron talons that hold the glass
    for a in ((205,250,290,335) if s>0 else (205,250,290,335)):
        t=math.radians(a); q=lambda r,z,d=0:(cx+r*math.cos(t+d),cy+r*math.sin(t+d),z)
        tube([q(7.9,-.3),q(8.0,1.3),q(7.0,2.3,.05),q(5.6,2.0,.12),q(4.5,1.2,.2)],.62,I,[1.15,1.05,.95,.6,.05]); ball(*q(7.7,1.25),.62,B)
    # crown of thorns
    for a,l in ((90,2.2),(72,1.6),(108,1.6),(54,1.15),(126,1.15),(150,.9),(30,.9)): t=math.radians(a); spike(cx+7.3*math.cos(t),cy+7.3*math.sin(t),t,l,1.1,.5,I)
    poly([(cx-1.1,cy+6.6),(cx,cy+5.7),(cx+1.1,cy+6.6),(cx,cy+8.6)],.9,1.6,B,.15); ball(cx,cy+6.9,1.6,.42,R)
    # broken stone foot
    poly([(cx-7.6,-1),(cx+7.6,-1),(cx+6.6,1.5),(cx+3.4,1.2),(cx,.6),(cx-3.4,1.2),(cx-6.6,1.5)],-1,.6,S,.25)
# ---- the two watchers, carved in stone
figure('sovereign',STONE,16.6,6.6,1.2,9.8,(.50,1.0),yaw=.45)
figure('maelis',STONE,69.6,6.6,1.2,10,(.52,1.0),yaw=-.45)
light(7,7.5,5,140,(1,.12,.05)); light(79,7.5,5,140,(.15,.3,1))
render('/tmp/work/ui/hud.png')
