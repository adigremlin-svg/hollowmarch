"""v145: portal light, warning strips, shield, altar ring, lava cracks, coal trail, loot light, what drifts in the air, bag cells and sliders
python veil.py NAME -> /tmp/work/liv/v_NAME.png ; veil_pack.py OUT writes the game files"""
import os, sys
_H=os.path.dirname(os.path.abspath(__file__)); exec(open(_H+'/living.py').read().split("\nif __name__")[0].split("\nfor a in sys.argv")[0],globals())
def white(m): w=m.nt.nodes.new('ShaderNodeRGB'); w.outputs[0].default_value=(1,1,1,1); return w.outputs[0]
class Ink:  # flat shapes of light
    def __init__(s): s.V=[];s.F=[]
    def P(s,q,z=0): b=len(s.V); s.V.extend((x,y,z) for x,y in q); s.F.append(tuple(range(b,b+len(q))))
    def ln(s,a,b,t): d=math.atan2(b[1]-a[1],b[0]-a[0]); nx,ny=-math.sin(d)*t/2,math.cos(d)*t/2; s.P([(a[0]-nx,a[1]-ny),(b[0]-nx,b[1]-ny),(b[0]+nx,b[1]+ny),(a[0]+nx,a[1]+ny)])
    def path(s,pts,t): [s.ln(a,b,t) for a,b in zip(pts,pts[1:])]
    def arc(s,c,R,t,a0=0,a1=tau,n=48,sy=1): s.path([(c[0]+R*math.cos(a0+(a1-a0)*i/n),c[1]+R*sy*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)],t)
    def done(s,k=.95): m=NT(); solid(s.V,s.F,m.add(white(m),k))
RUNES=[[(0,-1,0,1),(0,1,.6,.4),(0,.1,.6,-.4)],[(-.5,-1,-.5,1),(.5,-1,.5,1),(-.5,.3,.5,-.3)],[(0,-1,0,1),(-.6,.4,0,1),(.6,.4,0,1)],[(-.5,-1,0,1),(.5,-1,0,1),(-.25,0,.25,0)],[(-.4,1,.4,.3),(.4,.3,-.4,-.3),(-.4,-.3,.4,-1)],[(0,-1,0,1),(-.5,-.4,.5,.4)]]
def rune(I,c,h,a,i,t):
    co,si=math.cos(a),math.sin(a); T=lambda p,q:(c[0]+h*(p*co-q*si),c[1]+h*(p*si+q*co)); [I.ln(T(x,y),T(u,v),t) for x,y,u,v in RUNES[i%6]]
def vortex():  # one square: across = round the eye, up = into the deep; threads run on the slant; seamless both ways
    sc=scene(2,2,256,10,rgb=True,clear=False)
    for q in range(4):
        m=NT(); u=m.x*pi; v=m.y*pi; a=u+v; b=u*2-v; r1=(.45,.55,.30,.5)[q]; r2=(.55,.40,1.2,.25)[q]
        w=m.noise(m.vec(u.cos()*.6+q*5,u.sin()*.6,v.cos()*.6),v.sin()*.6,1.3,3); n=m.noise(m.vec(a.cos()*r1+q*9+w*.5,a.sin()*r1,b.cos()*r2),b.sin()*r2,1.9,5,.55)
        rid=(1-(n-.5).abs()*(9,6,13,4)[q]).max(0); sheet(-1,-1,1,1,q*.1,m.add(white(m),rid**(3,2,4,1.6)[q]*(.70,.40,.55,.14)[q]*w.map(.40,.62,.02,1.35)))
    save('v_vortex')
def shards():  # torn stone that hangs round a scroll's portal, seen as the game's camera sees it
    sc=scene(2,2.9,200,40,ws=.10,world=(.6,.7,1),denoise=True); r=random.Random(4); M_=NT(); n=M_.noise(M_.vec(M_.x,M_.y,M_.z),0,5,6,.65); m=M_.bsdf(n.ramp((.3,(.035,.032,.034)),(.7,(.20,.18,.17))),Roughness=.85); M_.bump(n,.8,.06)
    sun((-.5,.9,1.0),1.5,(1,.95,.9)); l=bpy.data.lights.new('p','POINT'); l.energy=60; l.color=(.75,.85,1); l.shadow_soft_size=.3; o=bpy.data.objects.new('p',l); o.location=(0,0,.15); bpy.context.collection.objects.link(o)
    for i in range(34):
        a=i/34*tau+r.uniform(-.05,.05); k=r.choice((1,1,.6)); rr=r.uniform(.96,1.06); L=r.uniform(.07,.17)*k; W=r.uniform(.05,.09)*k; c=Vector((.84*rr*math.cos(a),1.28*rr*math.sin(a),r.uniform(-.06,.06))); ta=math.atan2(1.28*math.cos(a),-.84*math.sin(a))+r.uniform(-.3,.3)
        V=[Vector((sx*L*r.uniform(.6,1.1),sy*W*r.uniform(.6,1.1),sz*W*r.uniform(.5,1))) for sx in (-1,1) for sy in (-1,1) for sz in (-1,1)]+[Vector((-L*1.5,0,0)),Vector((L*1.5,0,0))]
        import bmesh; B=bmesh.new(); co,si=math.cos(ta),math.sin(ta); [B.verts.new((c.x+v.x*co-v.y*si,c.y+v.x*si+v.y*co,c.z+v.z)) for v in V]; bmesh.ops.convex_hull(B,input=B.verts); me=bpy.data.meshes.new('k'); B.to_mesh(me); me.materials.append(m); ob=bpy.data.objects.new('k',me); bpy.context.collection.objects.link(ob); b=ob.modifiers.new('b','BEVEL'); b.width=.008
    save('v_shards')
def line():  # a strip of danger, one step long: iron rails, thorns that point in, barbed heads that say which way it comes
    sc=scene(2,2,192,16,rgb=True,clear=False,denoise=False); I=Ink()
    for s in (-1,1):
        I.P([(-1,s*.965),(1,s*.965),(1,s*.915),(-1,s*.915)]); I.P([(-1,s*.875),(1,s*.875),(1,s*.86),(-1,s*.86)])
        for i in range(8): x=-1+i*.25; l=.26 if i%2==0 else .13; w=.075 if i%2==0 else .05; I.P([(x+.02,s*.92),(x+.02+w*2,s*.92),(x+.02+w*2+.10,s*(.92-l))])
    for x0,k in ((-.62,1),(.38,1)):  # the heads
        I.P([(x0+.40,0),(x0-.06,.46),(x0+.06,.30),(x0+.20,0),(x0+.06,-.30),(x0-.06,-.46)]); I.ln((x0-.22,.30),(x0-.02,0),.018); I.ln((x0-.22,-.30),(x0-.02,0),.018)
    I.done(); save('v_line')
def char():  # the floor inside that strip: cracked and smouldering, seamless along it
    sc=scene(2,2,160,12,rgb=True,clear=False,denoise=False); m=NT(); u=m.x*pi; w=m.noise(m.vec(u.cos()*.8,u.sin()*.8,m.y*2.4),0,1.5,4); v=m.nt.nodes.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=2.6; m.L(m.vec(u.cos()*.9+w*.3,u.sin()*.9+w*.3,m.y*2.2),v.inputs['Vector']); d=E(m.nt,v.outputs['Distance']); s=m.noise(m.vec(u.cos()*.8+5,u.sin()*.8,m.y*2.4),0,1.7,6,.62); sheet(-1,-1,1,1,0,m.add(white(m),d.map(0,.045,1,0)**1.4*.62+d.map(0,.2,1,0)**2*.16+s.map(.42,.74)*.24+m.y.abs().map(.45,1)**2*.25+.03)); save('v_char')
def shield():  # the ward: woven pointed arches from pole to pole and a belt of runes; wraps round a ball
    sc=scene(4,2,256,12,rgb=True,clear=False,denoise=False); I=Ink(); n=10; p=4/n
    def arch(x,y0,w,h,t,k=12):
        L=[(x-w*(1-(i/k)**1.9),y0+h*i/k) for i in range(k+1)]; I.path(L,t); I.path([(2*x-a,b) for a,b in L],t)
    for s in range(n+1):
        x=-2+p*s
        for sg in (1,-1):
            f=lambda y:y*sg; V0=len(I.V); arch(x,.13,p/2,.50,.020); arch(x+p/2,.13,p/2,.50,.020); arch(x+p/2,.34,p/2,.52,.014); arch(x,.16,p*.30,.34,.009); I.arc((x,.30),.045,.009,n=12); I.ln((x+p/2,.66),(x+p/2,.98),.008); I.ln((x,.66),(x,.98),.008)
            if sg<0: I.V[V0:]=[(a,-b,c) for a,b,c in I.V[V0:]]
    for s in (1,-1): I.P([(-2,s*.118),(2,s*.118),(2,s*.134),(-2,s*.134)]); I.P([(-2,s*.155),(2,s*.155),(2,s*.161),(-2,s*.161)])
    for i in range(20): rune(I,(-2+.1+i*.2,0),.072,0,i*7+i//3,.014)
    I.done(.9); save('v_shield')
def oath():  # two rings that hold one another
    sc=scene(2,2,256,16,rgb=True,clear=False,denoise=False); I=Ink(); n=240
    for ph in (0,pi):
        for t,o in ((.030,0),(.008,.050),(.008,-.050)): I.path([((.865+o+.055*math.sin(6*a+ph))*math.cos(a),(.865+o+.055*math.sin(6*a+ph))*math.sin(a)) for a in (i/n*tau for i in range(n+1))],t)
    I.arc((0,0),.70,.010,n=96); I.arc((0,0),.52,.007,n=96)
    for i in range(12): a=i/12*tau; rune(I,(.61*math.cos(a),.61*math.sin(a)),.058,a-pi/2,i*5,.013); b=a+pi/12; I.ln((.535*math.cos(b),.535*math.sin(b)),(.685*math.cos(b),.685*math.sin(b)),.007)
    for s in (-1,1): I.arc((s*.15,0),.24,.016,n=60)
    I.done(); save('v_oath')
def crack(k=0):  # the ground torn open over fire: lips of stone, black burnt edge, light from below
    k=int(k); r=random.Random(k*3+2); sc=scene(4,1.4,160,32,ws=.25,world=(.7,.6,.6),denoise=True); sun((-.6,.7,.9),2.2,(1,.85,.7)); I=[]
    def run(x,y,a,L,w,d):
        q=max(5,int(L/.085)); P=[(x,y)]
        for i in range(q): a+=r.uniform(-.75,.75)-(a*.45+y*.9)*(d==2); x+=math.cos(a)*L/q; y+=math.sin(a)*L/q; P.append((x,y)); (d and i>1 and r.random()<.16) and run(x,y,a+r.choice((-1,1))*r.uniform(.6,1.1),min(.62-abs(y),r.uniform(.25,.6)),w*.5,d-1)
        I.append((P,w))
    run(-1.75,0,0,3.5,.085,2)
    def ribbon(P,w,z,m,j,e=.0):
        V=[];F=[]; n=len(P)
        for i,(x,y) in enumerate(P):
            a=P[max(0,i-1)]; b=P[min(n-1,i+1)]; d=math.atan2(b[1]-a[1],b[0]-a[0]); t=i/(n-1); h=(w*(math.sin(pi*min(1,t*.96+.04))**.6)+e)*r.uniform(1-j,1+j); g=(w*(math.sin(pi*min(1,t*.96+.04))**.6)+e)*r.uniform(1-j,1+j); V+=[(x-math.sin(d)*h,y+math.cos(d)*h,z),(x+math.sin(d)*g,y-math.cos(d)*g,z)]
            if i: F.append((2*i-2,2*i-1,2*i+1,2*i))
        solid(V,F,m)
    ch=NT().bsdf((.006,.004,.004),Roughness=1)
    hot=NT(); n=hot.noise(hot.vec(hot.x,hot.y,k),0,5,5,.6); hm=hot.add(n.ramp((.30,(.55,.045,.002)),(.48,(1,.16,.01)),(.62,(1,.42,.05)),(.8,(1,.80,.35))),1.25)
    st=NT(); sn=st.noise(st.vec(st.x,st.y,0),0,7,5,.6); sm=st.bsdf(sn.ramp((.3,(.018,.014,.013)),(.7,(.085,.066,.058))),Roughness=.95)
    # emission needs something dark behind it to stand on
    for P,w in I: ribbon(P,w,0,ch,.35,.045)
    for P,w in I: ribbon(P,w,.02,hm,.30)
    for P,w in I:
        for x,y in P:
            for _ in range(3): a=r.uniform(0,tau); q=w*1.25+r.uniform(.0,.07); solid(*rock(r,(x+math.cos(a)*.05,y+math.copysign(q,math.sin(a))),r.uniform(.016,.042)),sm)
    save(f'v_crack{k}')
def coals():  # what a burning step leaves: a bed of embers
    r=random.Random(9); sc=scene(2,2,160,32,ws=.2,world=(.7,.6,.6),denoise=True); sun((-.6,.7,.9),1.6,(1,.85,.7)); hot=NT(); n=hot.noise(hot.vec(hot.x,hot.y,2),0,3.2,5,.6); hm=hot.add(n.ramp((.34,(.16,.008,.0)),(.50,(.95,.11,.006)),(.64,(1,.36,.03)),(.8,(1,.78,.3))),1.1); P=[]
    for i in range(28): a=i/28*tau; q=.66*r.uniform(.72,1.16); P.append((q*math.cos(a),q*math.sin(a),0))
    solid(P,[tuple(range(28))],NT().bsdf((.006,.004,.004),Roughness=1)); solid([(x*.86,y*.86,.01) for x,y,z in P],[tuple(range(28))],hm); st=NT(); sn=st.noise(st.vec(st.x,st.y,0),0,6,5,.6); sm=st.bsdf(sn.ramp((.3,(.010,.008,.008)),(.7,(.07,.05,.045))),Roughness=.95)
    for i in range(260): a=r.uniform(0,tau); q=.80*math.sqrt(r.random()); solid(*rock(r,(q*math.cos(a),q*math.sin(a)),r.uniform(.03,.12)*(1.15-q*.7)),sm)
    save('v_coals')
def pool():  # light that lies on the ground round a find: fine spokes, woven veils, a quiet middle
    sc=scene(2,2,192,10,rgb=True,clear=False); m=NT(); R=(m.x*m.x+m.y*m.y).sqrt(); i=R.max(.02); c,s=m.x/i,m.y/i; sp=m.noise(m.vec(c*3.4,s*3.4,R*.35),0,1.6,5,.65); sp2=m.noise(m.vec(c*9,s*9,R*.5+4),0,1.5,2); v=m.noise(m.vec(m.x,m.y,3),0,2.6,5,.6,.8); f=(1-R).max(0)
    sheet(-1,-1,1,1,0,m.add(white(m),f**1.5*(.34+sp.map(.42,.72)**1.4*.85+sp2.map(.5,.75)*.35*f)*(v.map(.3,.65,.62,1.1))+(1-(R-.60).abs()*26).max(0)**2*.16*sp.map(.4,.6)+f**7*.35)); save('v_pool')
def motes():  # flake, drop, leaf, ash, ember, salt, spore, wisp : one row
    K=8; sc=scene(2*K,2,96,40,ws=.55,world=(.8,.86,1),denoise=True); sun((-.6,.8,1),2.4); r=random.Random(3); L=lambda c,**k:NT().bsdf(c,**k); X=lambda i:-K+1+2*i
    ice=L((.82,.90,.97),Roughness=.3,Emission_Color=(.8,.9,1,1),Emission_Strength=.45)
    def bar(a,b,t,m,z=0): d=math.atan2(b[1]-a[1],b[0]-a[0]); nx,ny=-math.sin(d)*t,math.cos(d)*t; solid([(a[0]-nx,a[1]-ny,z),(b[0]-nx*.5,b[1]-ny*.5,z),(b[0]+nx*.5,b[1]+ny*.5,z),(a[0]+nx,a[1]+ny,z),(a[0],a[1],z+t),(b[0],b[1],z+t*.5)],[(0,1,5,4),(4,5,2,3)],m)
    x=X(0)
    for i in range(6):
        a=i/6*tau; D=lambda q,da=0:(x+q*math.cos(a+da),q*math.sin(a+da)); bar(D(0),D(.84),.055,ice)
        for q,l in ((.30,.24),(.50,.26),(.68,.15)):
            for s in (-1,1): p=D(q); bar(p,(p[0]+l*math.cos(a+s*1.05),p[1]+l*math.sin(a+s*1.05)),.038,ice)
    def ball(i,y,R,m,sx=1,sy=1): bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=R,location=(X(i),y,0)); o=bpy.context.object; o.scale=(sx,sy,.6); o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
    w=L((.55,.72,.80),Roughness=.05,Coat_Weight=1,Emission_Color=(.5,.7,.8,1),Emission_Strength=.3); ball(1,-.18,.42,w); x=X(1); solid([(x-.36,-.02,0),(x+.36,-.02,0),(x+.02,.78,0),(x,.05,.3)],[(0,1,3),(1,2,3),(2,0,3)],w,True)
    def leaf(i,c0,c1,n,jag):  # a curled leaf with ribs
        m=NT(); t=m.noise(m.vec(m.x,m.y,1),0,3,4); M_=m.bsdf(t.ramp((.3,c0),(.7,c1)),Roughness=.7); V=[];F=[]; x=X(i); tl=.5
        for j in range(n+1):
            q=j/n; w=.40*math.sin(pi*q**.8)**.85*(1+(jag if j%2 else -jag)*.35); y=-.80+1.6*q; z=.25*math.sin(q*3); R=lambda a,b:(x+a*math.cos(tl)-b*math.sin(tl),a*math.sin(tl)+b*math.cos(tl)); V+=[(*R(-w,y+.10*(j%2)),z+.16),(*R(0,y),z),(*R(w,y+.10*(j%2)),z+.16)]
            if j: F+=[(3*j-3,3*j-2,3*j+1,3*j),(3*j-2,3*j-1,3*j+2,3*j+1)]
        solid(V,F,M_)
    leaf(2,(.22,.20,.05),(.62,.50,.16),14,.5)
    a=NT(); an=a.noise(a.vec(a.x,a.y,4),0,5,5); am=a.bsdf(an.ramp((.3,(.10,.095,.095)),(.7,(.46,.43,.41))),Roughness=1); P=[(X(3)+.62*r.uniform(.5,1.1)*math.cos(i/15*tau),.52*r.uniform(.5,1.1)*math.sin(i/15*tau),r.uniform(0,.15)) for i in range(15)]; solid(P+[(X(3),0,.2)],[(i,(i+1)%15,15) for i in range(15)],am)
    h=NT(); hn=h.noise(h.vec(h.x,h.y,4),0,4,4); hm=h.bsdf((.01,.005,.004),Emission_Color=hn.ramp((.30,(.5,.03,.0)),(.5,(1,.22,.02)),(.7,(1,.72,.25))),Emission_Strength=1.3); solid([(X(4)+p[0],p[1],p[2]) for p in [(.5*r.uniform(.7,1.1)*math.cos(i/7*tau),.42*r.uniform(.7,1.1)*math.sin(i/7*tau),0) for i in range(7)]+[(0,0,.35)]],[(i,(i+1)%7,7) for i in range(7)],hm)
    s=L((.92,.94,.95),Roughness=.1,Emission_Color=(.9,.95,1,1),Emission_Strength=.3)
    for dx,dy,q,t in ((0,0,.44,.3),(.36,.30,.24,.9),(-.38,-.28,.22,.1)):  # cubes of salt seen on a corner
        bpy.ops.mesh.primitive_cube_add(size=q*1.3,location=(X(5)+dx,dy,0),rotation=(.7,.6,t)); bpy.context.object.data.materials.append(s)
    g=L((.55,.80,.42),Roughness=.5,Emission_Color=(.5,.9,.35,1),Emission_Strength=.5); ball(6,0,.30,g)
    for i in range(18): a=i/18*tau; bar((X(6)+.26*math.cos(a),.26*math.sin(a)),(X(6)+(.70+.10*(i%2))*math.cos(a+.15),(.70+.10*(i%2))*math.sin(a+.15)),.020,g)
    e=L((1,1,1),Emission_Color=(1,1,1,1),Emission_Strength=1); ball(7,0,.20,e)
    for i in range(3): a=i/3*tau; [bar((X(7)+(.18+.09*j)*math.cos(a+j*.28),(.18+.09*j)*math.sin(a+j*.28)),(X(7)+(.27+.09*j)*math.cos(a+j*.28+.28),(.27+.09*j)*math.sin(a+j*.28+.28)),.06*(1-j/8),e) for j in range(7)]
    save('v_motes')
def metal(c,r=.38,k=.9): m=NT(); n=m.noise(m.vec(m.x,m.y,m.z),0,9,5,.6); M_=m.bsdf(n.ramp((.3,tuple(x*.55 for x in c)),(.7,c)),Metallic=k,Roughness=r); m.bump(n,.35,.02); return M_
def slab(P,z0,z1,m,bv=.03):
    k=len(P); A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1])); P=P if A>0 else P[::-1]; V=[(x,y,z) for z in (z0,z1) for x,y in P]; o=solid(V,[tuple(range(k,2*k)),tuple(range(k-1,-1,-1))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)],m); b=o.modifiers.new('b','BEVEL'); b.width=bv; b.segments=2; return o
def cell():  # one pocket of the bag: worn hide sunk between iron strips, a nail where they cross; seamless
    sc=scene(2,2,128,48,rgb=True,clear=False,ws=.30,world=(.75,.8,.95),denoise=True); sun((-.7,.9,1.0),2.2,(1,.92,.80),.4); m=NT(); u=m.x*pi; v=m.y*pi; n=m.noise(m.vec(u.cos(),u.sin(),v.cos()),v.sin(),2.3,7,.62); M_=m.bsdf(n.ramp((.3,(.009,.0075,.0065)),(.7,(.030,.023,.018))),Roughness=.8); m.bump(n,.7,.10); sheet(-1.2,-1.2,1.2,1.2,-.22,M_); ir=metal((.11,.10,.095),.5)
    for s in (-1,1): slab([(-1.3,s-.055),(1.3,s-.055),(1.3,s+.055),(-1.3,s+.055)],-.3,.0,ir,.035); slab([(s-.055,-1.3),(s+.055,-1.3),(s+.055,1.3),(s-.055,1.3)],-.3,.0,ir,.035)
    for a in (-1,1):
        for b in (-1,1): bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.095,location=(a,b,.01)); o=bpy.context.object; o.scale=(1,1,.55); o.data.materials.append(metal((.34,.26,.15),.4)); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    save('v_cell')
def thumb():  # the stud one slides: blood garnet in a gilt thorn setting
    sc=scene(2,2,128,48,ws=.5,world=(.75,.8,.95),denoise=True); sun((-.7,.9,1.0),3,(1,.92,.80)); g=metal((.72,.47,.17),.34); slab([((.96 if i%2==0 else .70)*math.cos(i/16*tau+pi/16*0),(.96 if i%2==0 else .70)*math.sin(i/16*tau)) for i in range(16)],0,.14,g); bpy.ops.mesh.primitive_torus_add(major_radius=.56,minor_radius=.10,major_segments=40,minor_segments=10,location=(0,0,.16)); bpy.context.object.data.materials.append(g)
    V=[];n=10
    for R,z in ((.52,.16),(.40,.40),(.22,.48)): V+=[(R*math.cos((i+(z>.3)*.5)/n*tau),R*math.sin((i+(z>.3)*.5)/n*tau),z) for i in range(n)]
    solid(V,[(k*n+i,k*n+(i+1)%n,k*n+n+(i+1)%n,k*n+n+i) for k in range(2) for i in range(n)]+[tuple(range(2*n,3*n))],NT().bsdf((.26,.003,.006),Roughness=.12,Coat_Weight=1,Emission_Color=(.6,.01,.01,1),Emission_Strength=.06)); save('v_thumb')
def track():  # the groove, capped with thorns; stretched in the middle
    sc=scene(8,1,64,48,ws=.45,world=(.75,.8,.95),denoise=True); sun((-.5,.9,1.0),2.8,(1,.92,.80)); g=metal((.58,.39,.16),.4); ir=metal((.16,.14,.13),.5)
    slab([(-3.5,-.30),(3.5,-.30),(3.5,.30),(-3.5,.30)],-.2,-.05,NT().bsdf((.012,.008,.007),Roughness=.7),.01); [slab([(-3.5,s*.24),(3.5,s*.24),(3.5,s*.36),(-3.5,s*.36)],-.1,.08,ir,.03) for s in (-1,1)]
    for s in (-1,1): slab([(s*3.35,.44),(s*3.62,.40),(s*3.94,0),(s*3.62,-.40),(s*3.35,-.44),(s*3.50,0)],-.1,.2,g,.04)
    save('v_track')
def arrow():  # opens a list
    sc=scene(2,2,96,48,ws=.5,world=(.75,.8,.95),denoise=True); sun((-.7,.9,1.0),3,(1,.92,.80)); g=metal((.72,.47,.17),.34); slab([(-.86,.44),(-.50,.50),(0,.06),(.50,.50),(.86,.44),(.10,-.66),(0,-.90),(-.10,-.66)],0,.2,g,.05); save('v_arrow')
if __name__=='__main__':
    a=sys.argv[1:]; globals()[a[0]](*a[1:])
