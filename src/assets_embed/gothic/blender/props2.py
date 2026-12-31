"""v137: more gothic scenery for Hollowmarch. Same helpers, ambient occlusion bake and file format as props.py.
Run: python props2.py  ->  /tmp/work/ui/props2.bin + /tmp/work/props2.png + props2.blend"""
import os; H=os.path.dirname(os.path.abspath(__file__)); SRC=open(H+'/props.py').read()
A,B=SRC.split('# ------------------------------------------------ trees')[0],SRC[SRC.index("TINT={"):]
exec(A)
def arch(w,spring,th,depth,bev=.05):
    I=arch_pts(w,0,spring); O=arch_pts(w+2*th,0,spring); bm=bmesh.new(); n=len(I); F=[[bm.verts.new((x,y,z)) for x,z in Q] for y in (-depth/2,depth/2) for Q in (I,O)]
    for i in range(n-1): bm.faces.new((F[0][i],F[0][i+1],F[1][i+1],F[1][i])); bm.faces.new((F[2][i],F[3][i],F[3][i+1],F[2][i+1])); bm.faces.new((F[0][i],F[2][i],F[2][i+1],F[0][i+1])); bm.faces.new((F[1][i],F[1][i+1],F[3][i+1],F[3][i]))
    for i in (0,n-1): bm.faces.new((F[0][i],F[1][i],F[3][i],F[2][i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return new(bm,'arch')
def mv(o,x=0,y=0,z=0,rz=0,rx=0,ry=0,s=1): o.data.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Scale(s,4)); return o
def slicer(o,p,n):
    bm=bmesh.new(); bm.from_mesh(o.data); g=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=p,plane_no=n,clear_outer=True); bmesh.ops.holes_fill(bm,edges=[e for e in g['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]); bm.to_mesh(o.data); bm.free(); return o
def debris(r,n,x,y,lo=.18,hi=.5): return [box(r.uniform(-x,x),r.uniform(-y,y),0,r.uniform(lo,hi),r.uniform(lo,hi*.8),r.uniform(.12,.3),.04,r.uniform(0,6),rx=r.uniform(-.25,.25)) for _ in range(n)]
r=random.Random(77)
# ---- the standing end of a chapel: two lancet windows, a broken gable, buttresses
C=[]
for x in (-1.55,1.55): C+=[mv(arch(1.35,2.0,.22,.62),x,0,1.0),box(x,0,0,1.85,.55,1.0,.05),box(x,0,.95,2.0,.8,.16,.04),box(x,0,1.1,.09,.14,2.6,0),box(x,0,2.6,1.3,.14,.09,0)]
for x,h in ((-3.05,4.6),(0,5.3),(3.05,3.5)): C+=[box(x,0,0,1.15,.6,h,.05),box(x,-.5,0,.62,.7,h*.62,.05),mv(box(0,0,0,.62,.75,.5,.05,taper=.6),x,-.5,h*.62)]
C+=[chip(box(-1.55,0,4.1,2.1,.58,1.2,.05),3,6,1.0),chip(box(0,0,5.2,1.3,.58,1.1,.05),4,6,1.0),chip(box(1.6,0,4.0,2.0,.58,.6,.05),5,7,1.0),box(0,0,4.0,6.4,.72,.16,.04)]
C+=debris(r,9,3.4,1.5); done('chapel',rough(join(C,'chapel'),.035,1.2,5),'stone',.42,35)
# ---- broken round tower
T=[]; n=12
for k in range(n):
    a=k/n*math.tau; h=[5.2,5.6,5.0,4.2,3.0,2.2,1.5,1.9,2.6,3.6,4.4,4.8][k]; o=box(0,0,0,1.2,.5,h,.05); mv(o,2.1*math.cos(a),2.1*math.sin(a),0,a+math.pi/2); T.append(chip(o,k,3,.6))
T+=[lathe([(2.55,0),(2.55,.35),(2.4,.5)],14),lathe([(2.42,2.5),(2.5,2.58),(2.42,2.7)],14)]+[mv(lathe([(.0,0),(1.85,.02)],12),0,0,.4)]+debris(r,10,3.0,3.0)
done('tower',rough(join(T,'tower'),.04,1.3,9),'stone',.42,35)
# ---- crypt
K=[box(0,0,0,3.6,4.4,.25,.05),box(0,0,.25,3.2,4.0,.22,.05),box(0,.25,.47,2.6,3.2,2.3,.05),box(0,.05,2.77,3.1,3.9,.22,.05)]
K+=[mv(outline([(-1.6,0),(1.6,0),(0,1.35)],3.9,bev=.05),0,.05,2.95),mv(outline([(-.95,.16),(.95,.16),(0,.95)],.1,bev=.02),0,-1.95,2.95)]
for x in (-1.15,1.15): K+=[lathe([(.24,0),(.26,.1),(.19,.2),(.17,1.9),(.26,2.15),(.28,2.3)],9,x=x,y=-1.55,z=.47)]
K+=[mv(arch(1.05,1.0,.16,.24),0,-1.36,.47),box(0,-1.33,.47,.98,.1,1.75,.02),box(0,-1.42,1.1,.12,.08,.5,0),box(0,-1.42,1.35,.4,.08,.1,0),box(0,-2.35,0,1.7,.5,.16,.03)]
K+=[mv(outline([(-.09,0),(.09,0),(.08,.5),(.3,.5),(.3,.66),(.08,.66),(.07,1.0),(-.07,1.0),(-.08,.66),(-.3,.66),(-.3,.5),(-.08,.5)],.14,bev=.02),0,-1.8,4.25)]
for x in (-1.45,1.45): K+=[lathe([(.14,0),(.18,.1),(0,.6)],5,x=x,y=-1.75,z=2.99),lathe([(.14,0),(.18,.1),(0,.6)],5,x=x,y=1.85,z=2.99)]
done('crypt',rough(join(K,'crypt'),.02,1.4,2),'stone',.42,35)
# ---- obelisk, ringed cross, ledger tomb
O=[box(0,0,0,1.3,1.3,.3,.05),box(0,0,.3,1.05,1.05,.5,.05),box(0,0,.8,.72,.72,3.0,.04,taper=.7),box(0,0,3.8,.5,.5,.45,.0,taper=.05)]+[box(0,0,z,.80-.075*z*.9,.80-.075*z*.9,.1,.02) for z in (1.3,2.2,3.1)]
done('obelisk',rough(join(O,'ob'),.025,1.6,4),'stone',.5,35)
x=[outline([(-.13,0),(.13,0),(.11,1.15),(.5,1.1),(.5,1.42),(.11,1.37),(.11,1.95),(-.11,1.95),(-.11,1.37),(-.5,1.42),(-.5,1.1),(-.11,1.15)],.17,bev=.03),box(0,0,-.05,.95,.6,.25,.04),box(0,0,.18,.65,.42,.2,.04)]
q=lathe([(.30,-.05),(.41,-.05),(.41,.05),(.30,.05),(.30,-.05)],14); mv(q,0,0,1.26,rx=math.pi/2); x.append(q); done('grave3',rough(join(x,'g3'),.018,2,6),'stone',.7,35)
x=[box(0,0,0,.95,2.0,.28,.05),box(0,0,.28,1.1,2.15,.12,.04),mv(outline([(-.05,-.8),(.05,-.8),(.06,.35),(.26,.35),(.26,.45),(.06,.45),(.05,.75),(-.05,.75),(-.06,.45),(-.26,.45),(-.26,.35),(-.06,.35)],.07,bev=.012),0,0,.42,rx=-math.pi/2)]
done('grave4',rough(join(x,'g4'),.015,2,3),'stone',.6,35)
# ---- low walls
def wall(seed,L,h,gap): 
    rr=random.Random(seed); W=[]
    for row in range(4):
        X=-L/2+(row%2)*.3
        while X<L/2-.1:
            w=rr.uniform(.45,.75); t=(X+w/2)/L+.5
            if row*.3<h*(1-gap*max(0,t-.35)*1.5): W.append(box(X+w/2,rr.uniform(-.03,.03),row*.3,w-.03,.52,.31,.045,rr.uniform(-.03,.03)))
            X+=w
    return W
done('wall0',rough(join(wall(3,3.0,1.2,.25)+[box(-1.4,0,0,.6,.7,1.35,.05),mv(box(0,0,0,.75,.85,.16,.04),-1.4,0,1.35)],'w0'),.03,2,3),'stone',.42,35)
done('wall1',rough(join(wall(8,2.6,1.1,1.0)+debris(r,5,1.4,.8),'w1'),.03,2,5),'stone',.42,35)
# ---- colossus: a helmed head half sunk in the ground, a hand, two more watchers
f=figure('hollowking',9.0,5200); mv(slicer(f,(0,0,7.0),(0,0,-1)),0,0,-6.9); f=dec(f,1500); mv(f,0,0,0,rx=-.35,ry=.45); done('colossus',join([f]+debris(r,6,1.8,1.5),'colossus'),'stone',.4,45)
for n,src,t in (('statue2','hollowking',1500),('statue3','elder',1200)):
    pl=[box(0,0,0,1.15,1.15,.24,.04),box(0,0,.24,.92,.92,.75,.04,taper=.9),box(0,0,.99,1.02,1.02,.12,.04)]; fi=figure(src,2.35,t); mv(fi,0,0,1.09); done(n,join(pl+[fi],n),'stone',.55,55)
# ---- well with a crooked roof
W=[lathe([(1.05,0),(1.1,.12),(1.0,.2),(.98,.85),(1.1,.9),(1.08,1.05),(.8,1.05),(.78,.2)],12)]; done('wellstone',rough(join(W,'well'),.03,2,1),'stone',.5,40)
W=[box(s*1.0,0,.6,.16,.18,2.2,.02) for s in (-1,1)]+[tube([(-1.2,0,2.1),(1.25,0,2.1)],.07,6),tube([(0,0,2.1),(0,0,1.2)],.025,3),lathe([(.16,0),(.2,.3),(.17,.3)],7,z=.95),box(0,0,2.85,2.6,.12,.12,.02)]
for s in (-1,1):
    for k in range(7): W.append(mv(box(0,0,0,.34,1.15,.05,0),-1.13+k*.375,s*.42,2.62-(k%3)*.02,rx=-s*.72,rz=r.uniform(-.04,.04)))
done('wellwood',join(W,'wellw'),'wood',.9,40)
# ---- timber: broken cart, barrels, crates, paling, sign, wood pile, stump
def wheel(x,y,z,ry=0,rx=0,s=1):
    L=[lathe([(.50,-.05),(.6,-.05),(.6,.05),(.50,.05),(.50,-.05)],12),lathe([(.12,-.1),(.14,0),(.12,.1)],6)]+[mv(box(0,0,0,.05,1.1,.05,0),0,0,-.025,rz=k*math.pi/4) for k in range(4)]; o=join(L,'wh'); return mv(o,x,y,z,rx=rx,ry=ry,s=s)
W=[mv(rough(box(0,0,0,1.5,2.3,.09,.0),0,cuts=3),0,0,.62,ry=.24)]+[mv(box(0,0,0,.08,2.3,.42,.01),s*.72,0,.7-s*.18,ry=.24) for s in (-1,1)]+[mv(box(0,0,0,1.5,.08,.42,.01),0,-1.12,.66,ry=.24),wheel(-.95,-.5,.62,ry=math.pi/2),wheel(1.15,.6,.08,rx=.1),mv(box(0,0,0,.1,1.9,.1,.01),-.35,1.9,.5,rx=-.25),mv(box(0,0,0,.1,1.9,.1,.01),.4,1.9,.38,rx=-.2)]
done('cart',join(W,'cart'),'wood',.8,35)
def barrel(x,y,z=0,s=1,lay=0,rz=0):
    o=join([lathe([(.30,0),(.36,.2),(.39,.45),(.36,.7),(.30,.9)],11),lathe([(.365,.14),(.385,.15),(.39,.23),(.37,.24)],11),lathe([(.37,.66),(.39,.67),(.38,.75),(.365,.76)],11)],'b'); return mv(o,x,y,z+(.38*s if lay else 0),rz=rz,rx=math.pi/2 if lay else 0,s=s)
done('barrels',join([barrel(-.4,0),barrel(.42,.15,s=.92),barrel(.05,-.85,s=.95,lay=1,rz=.5)],'bs'),'wood',.9,45)
def crate(x,y,z,s,rz): return mv(join([rough(box(0,0,0,.8,.8,.8,0),0,cuts=3)]+[box(a*.38,b*.38,-.01,.12,.12,.84,.01) for a in (-1,1) for b in (-1,1)]+[mv(box(0,0,0,.82,.05,.1,0),0,b*.4,z_) for b in (-1,1) for z_ in (.0,.72)]+[mv(box(0,0,0,1.0,.05,.1,0),0,b*.4,.36,ry=.75) for b in (-1,1)],'cr'),x,y,z,rz,s=s)
done('crates',join([crate(-.45,0,0,1,.1),crate(.55,.1,0,.9,-.3),crate(-.1,.05,.8,.75,.6)],'cs'),'wood',.9,30)
W=[]
for k in range(8): h=r.uniform(.8,1.45); W.append(mv(box(0,0,0,.17,.06,h,.01,taper=.75),-1.25+k*.36,0,-.05,ry=r.uniform(-.12,.12),rx=r.uniform(-.1,.1)))
W+=[mv(box(0,0,0,2.9,.07,.12,.01),0,.06,z,ry=a) for z,a in ((.38,.03),(.92,-.05))]; done('paling',join(W,'pal'),'wood',.9,30)
W=[mv(box(0,0,0,.13,.13,2.3,.02,taper=.8),0,0,0,ry=.06),mv(outline([(-.1,0),(.95,.04),(1.2,.2),(.92,.36),(-.12,.33)],.07,bev=.015),.05,-.1,1.75,rz=.3),mv(outline([(.1,0),(-.85,.02),(-1.05,.16),(-.83,.32),(.12,.3)],.07,bev=.015),.1,-.1,1.3,rz=-.4)]; done('signpost',join(W,'sign'),'wood',.9,30)
W=[tube([(-1.0,-.42+i*.28+(j%2)*.14,.14+j*.24),(1.0+r.uniform(-.1,.1),-.42+i*.28+(j%2)*.14,.14+j*.24)],.135,6) for j in range(3) for i in range(4-j)]; done('woodpile',join(W,'wp'),'wood',.9,40)
W=[lathe([(.62,-.05),(.44,.2),(.38,.55),(.40,.72),(.30,.62),(0,.6)],9)]+[tube([(0,0,.3),(.45*math.cos(a),.45*math.sin(a),.14),(.95*math.cos(a+.2),.95*math.sin(a+.2),-.04)],[.17,.12,.02],4) for a in (0,1.3,2.4,3.6,5.0)]; done('stump',rough(join(W,'st'),.05,2.5,2),'wood',.9,50)
# ---- standing torch cage and an iron arch over a path
W=[tube([(s*1.25,0,0),(s*1.25,0,2.3),(s*.95,0,3.0),(0,0,3.35)],[.06,.055,.05,.045],5) for s in (-1,1)]+[tube([(s*1.25,0,2.0),(s*.8,0,2.5),(s*.35,0,2.55),(s*.5,0,2.25)],[.035,.03,.025,.01],4) for s in (-1,1)]+[lathe([(.02,0),(.09,.1),(0,.5)],5,z=3.35),tube([(0,0,3.35),(0,0,2.95)],.02,3),lathe([(.05,.45),(.2,.32),(.17,0),(.05,-.08)],6,z=2.5)]; done('ironarch',join(W,'ia'),'iron',1,45)
exec(B.replace('pack()\n# a contact','SAVE()\npack()\n# a contact').replace("props.bin","props2.bin").replace("/tmp/work/props.png","/tmp/work/props2.png").replace("def pack():","SAVE=lambda:None\ndef pack():").replace("(i%7)*4.3-13,-(i//7)*7+10","(i%6)*7-17,-(i//6)*8+14").replace('ortho_scale=30','ortho_scale=44'))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/work/props2.blend')
