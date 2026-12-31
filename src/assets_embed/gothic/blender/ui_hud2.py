import sys; sys.path.insert(0,'/tmp/work')
from lib import *
# v137: the small altar for phones: two vessels, the belt, the skull and the window buttons. 1 unit = 10 css px.
# The box is 62.6 x 12, origin bottom-left. The picture shows x -2..64.6 and y 0..15
P=float(sys.argv[1]) if len(sys.argv)>1 else 24
sc=reset(66.6,15,P,40,31.3,7.5); I=IRON(scale=.9); B=BRONZE(scale=1.3); S=STONE(scale=1); D=DARK(); R=BLOOD()
poly([(10.8,-1),(51.8,-1),(51.8,6.5),(51.4,6.9),(38,6.9),(36.4,7.5),(34.6,7.7),(33.8,8.5),(33,7.7),(31.2,7.5),(29.6,6.9),(11.2,6.9),(10.8,6.5)],-1.2,.4,S,.25)
box(10.9,6.15,30.6,6.85,.2,1.0,I,.16); box(37,6.15,51.7,6.85,.2,1.0,I,.16); box(10.9,-.6,51.7,.35,.2,.9,I,.18)
def well(x0,x1,y0=.55,y1=6.0,m=None):
    poly([(x0-.28,y0-.25),(x1+.28,y0-.25),(x1+.28,y1+.15),(x0-.28,y1+.15)],.1,.85,m or I,.14,[[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]]); box(x0-.2,y0-.2,x1+.2,y1+.2,-.2,.5,D,.02)
well(12.2,31.1); well(36.6,50.7)
for x in (12.9,30.4,37.3,50.0): ball(x,6.5,1.0,.18,B,.7)
poly([(31.4,6.6),(31.6,2.3),(33.85,-.3),(36.1,2.3),(36.3,6.6),(33.85,8.2)],.2,1.0,I,.22); poly([(32.1,6.1),(32.3,2.6),(33.85,.7),(35.4,2.6),(35.6,6.1),(33.85,7.2)],.9,1.25,R,.1)
figure('regent',(lambda tex=None: mat('bone',(.42,.36,.28),(.75,.66,.5),metal=.1,rough=.55,tex=tex,scale=1.5)),33.85,1.3,1.6,6.3,(.80,1.0),half=.06)
G=.78
for cx,s in ((5.9,1),(56.7,-1)):
    cy=5.9; q=lambda *a:[(r*G,z) for r,z in a]
    ring(cx,cy,q((5.75,-.6),(5.75,.7),(6.0,1.05),(6.25,1.05),(6.45,.65),(6.95,.65),(7.15,1.1),(7.45,1.1),(7.6,.6),(7.6,-1)),I)
    ring(cx,cy,q((6.42,.5),(6.45,.95),(6.7,1.15),(6.95,.95),(6.98,.5)),B)
    for k in range(20):
        a=k/20*math.tau; ball(cx+6.7*G*math.cos(a),cy+6.7*G*math.sin(a),1.05,.15,B)
    for a in (205,250,290,335):
        t=math.radians(a); w=lambda r,z,d=0:(cx+r*G*math.cos(t+d),cy+r*G*math.sin(t+d),z)
        tube([w(7.7,-.3),w(7.8,1.3),w(7.0,2.3,.05),w(5.6,2.0,.12),w(4.6,1.2,.2)],.46,I,[1.15,1.05,.95,.6,.05])
    for a,l in ((90,1.7),(70,1.2),(110,1.2),(50,.9),(130,.9)): t=math.radians(a); spike(cx+7.3*G*math.cos(t),cy+7.3*G*math.sin(t),t,l,.9,.5,I)
    top=cy+6.6*G; poly([(cx-.9,top),(cx,top-.75),(cx+.9,top),(cx,top+1.6)],.9,1.6,B,.12); ball(cx,top+.25,1.6,.34,R)
light(5.9,5.9,5,95,(1,.12,.05)); light(56.7,5.9,5,95,(.15,.3,1))
render('/tmp/work/ui/hud2.png')
