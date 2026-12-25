"""Original gothic scenery for Hollowmarch: modelled in code, ambient occlusion baked to vertex colours, packed small.
Z is up here; metres. Output: props.json {name:{n,tri,bb,...}} + props.bin"""
import sys; sys.path.insert(0,'/tmp/work')
import bpy, bmesh, math, random, json, struct
import numpy as np
from mathutils import Vector, Matrix, noise
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=32; w0=bpy.data.worlds.new('w0'); sc.world=w0; w0.light_settings.distance=1.6
P={}
def new(bm,name):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
def join(objs,name):
    dg=bpy.context.evaluated_depsgraph_get(); bm=bmesh.new()
    for o in objs:
        dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bm.from_mesh(me)
    for o in objs: bpy.data.objects.remove(o)
    return new(bm,name)
def box(x,y,z,sx,sy,sz,bev=.03,rz=0,taper=1,rx=0,ry=0):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts:
        if v.co.z>0: v.co.x*=taper; v.co.y*=taper
        v.co=Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz+sz/2))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=1,affect='EDGES')
    bm.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')); return new(bm,'b')
def lathe(prof,seg=10,x=0,y=0,z=0,star=0):
    bm=bmesh.new(); R=[]
    for r,h in prof:
        R.append([bm.verts.new((x+(r*(1+(star if i%2 else 0)))*math.cos(i/seg*math.tau),y+(r*(1+(star if i%2 else 0)))*math.sin(i/seg*math.tau),z+h)) for i in range(seg)])
    for a,b in zip(R,R[1:]):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    if prof[-1][0]>.02: bm.faces.new(R[-1])
    if prof[0][0]>.02: bm.faces.new(R[0][::-1])
    return new(bm,'l')
def tube(pts,rad,seg=6):
    bm=bmesh.new(); R=[]; pts=[Vector(p) for p in pts]; up=Vector((0,0,1)); N=None
    for i,p in enumerate(pts):
        d=((pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)])).normalized()
        if N is None: N=d.orthogonal().normalized()
        N=(N-d*N.dot(d)).normalized(); B=d.cross(N); r=rad[i] if isinstance(rad,(list,tuple)) else rad
        R.append([bm.verts.new(p+(N*math.cos(k/seg*math.tau)+B*math.sin(k/seg*math.tau))*r) for k in range(seg)])
    for a,b in zip(R,R[1:]):
        for k in range(seg): bm.faces.new((a[k],a[(k+1)%seg],b[(k+1)%seg],b[k]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1]); return new(bm,'t')
def outline(pts,depth,y=0,bev=.03):
    """pts in XZ, extruded along Y"""
    bm=bmesh.new(); a=[bm.verts.new((x,y-depth/2,z)) for x,z in pts]; b=[bm.verts.new((x,y+depth/2,z)) for x,z in pts]; n=len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i],b[i],b[(i+1)%n],a[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bev: 
        es=[e for e in bm.edges if abs(e.verts[0].co.y-e.verts[1].co.y)<1e-6]; bmesh.ops.bevel(bm,geom=es,offset=bev,segments=1,affect='EDGES')
    return new(bm,'o')
def rough(o,amt,scale=1.6,seed=0,cuts=0):
    bm=bmesh.new(); bm.from_mesh(o.data)
    if cuts: bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.35],cuts=cuts,use_grid_fill=True)
    for v in bm.verts: n=noise.noise_vector(v.co*scale+Vector((seed,seed*2,0))); v.co+=n*amt*(1 if v.co.z>.04 else .3)
    bm.to_mesh(o.data); bm.free(); return o
def dec(o,tris):
    n=sum(len(p.vertices)-2 for p in o.data.polygons)
    if n>tris: m=o.modifiers.new('d','DECIMATE'); m.ratio=tris/n; return join([o],o.name)
    return o
def chip(o,seed,k=6,size=.25):
    """breaks lumps off the edges with cutting planes"""
    r=random.Random(seed); bm=bmesh.new(); bm.from_mesh(o.data); vs=[v.co.copy() for v in bm.verts]
    for _ in range(k):
        c=r.choice(vs); mid=sum(vs,Vector())/len(vs); n=(c-mid+Vector((r.uniform(-.4,.4),r.uniform(-.4,.4),r.uniform(-.2,.5)))).normalized(); d=max(v.dot(n) for v in vs)-r.uniform(.2,1)*size*.35
        g=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=n*d,plane_no=n,clear_outer=True); ed=[e for e in g['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
        try: bmesh.ops.holes_fill(bm,edges=ed)
        except Exception: pass
    bm.to_mesh(o.data); bm.free(); return o
def arch_pts(w,h,spring,n=7):  # pointed arch inner line, left foot to right foot
    L=[(-w/2,0),(-w/2,spring)]; R=w*1.0; cx=-w/2+R; am=math.acos((R-w/2)/R)
    for i in range(1,n+1): a=i/n*am; L.append((cx-R*math.cos(a),spring+R*math.sin(a)))
    return L+[(-x,z) for x,z in L[:-1][::-1]]
def figure(name,h,tris,act='Idle',yaw=0):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/work/raw/{name}.glb'); nw=[o for o in bpy.data.objects if o not in before]
    for o in nw:
        if o.type=='ARMATURE' and o.animation_data:
            A=[a for a in bpy.data.actions if a.name.split('.')[0]==act]; o.animation_data.action=A[-1] if A else None
            for t in o.animation_data.nla_tracks: t.mute=True
    sc.frame_set(1); dg=bpy.context.evaluated_depsgraph_get(); ob=max([o for o in nw if o.type=='MESH'],key=lambda o:len(o.data.vertices)); e=ob.evaluated_get(dg); me=bpy.data.meshes.new_from_object(e); me.transform(e.matrix_world)
    for o in nw: bpy.data.objects.remove(o)
    lo=min(v.co.z for v in me.vertices); hi=max(v.co.z for v in me.vertices); s=h/(hi-lo); me.transform(Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation((0,0,-lo))); me.materials.clear()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); m=o.modifiers.new('v','REMESH'); m.mode='VOXEL'; m.voxel_size=.028; o=join([o],name); return dec(o,tris)
def done(name,o,mat,uv=.5,smooth=50,tint=None,ao=.75,dirt=True):
    P[name]=dict(o=o,mat=mat,uv=uv,smooth=smooth,tint=tint,ao=ao,dirt=dirt); o.location=(len(P)*12,0,0)
# ------------------------------------------------ trees
def tree(seed,h,depth,seg,far=False):
    # far: the same skeleton with fewer rings and sides, for the hundreds of trees past the map edge
    r=random.Random(seed); parts=[]
    def grow(p,d,l,rad,lev):
        n=5 if lev==0 else 4; pts=[p]; q=Vector(p); D=Vector(d).normalized(); rr=[rad*(1.55 if lev==0 else 1)]
        for i in range(n):
            D=(D+Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-.35,.5)))*(.26 if lev==0 else .42)).normalized(); q=q+D*l/n; pts.append(q.copy()); rr.append(rad*(1-(i+1)/n*(.55 if lev<depth else .9)))
        if far: j=[0,2,n]; parts.append(tube([pts[x] for x in j],[rr[x] for x in j],4 if lev==0 else 3))
        else: parts.append(tube(pts,rr,max(3,seg-lev*2)))
        if lev<depth:
            for k in range(5 if lev==0 else 2):
                i=r.randint(2,n) if lev==0 else r.randint(1,n); a=r.uniform(0,math.tau); nd=(D*.55+Vector((math.cos(a),math.sin(a),r.uniform(.0,.7)))).normalized(); grow(pts[i],nd,l*r.uniform(.5,.8),rr[i]*.6,lev+1)
    grow((0,0,-.1),(0,0,1),h*.62,.17,0)
    for k in range(0 if far else 4): a=k/4*math.tau+r.uniform(-.4,.4); parts.append(tube([(0,0,.45),(math.cos(a)*.3,math.sin(a)*.3,.12),(math.cos(a)*.75,math.sin(a)*.75,-.06)],[.13,.09,.02],4))
    return join(parts,'tree')
for i,(s,h) in enumerate(((3,4.6),(11,5.2),(29,4.2))): done(f'tree{i}',tree(s,h,2,6),'wood',.8,70); done(f'treeF{i}',tree(s,h,2,6,True),'wood',.8,70)
# ------------------------------------------------ rocks
for i in range(3):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); o=new(bm,'r'); 
    for v in o.data.vertices: v.co=Vector((v.co.x*(1.0+.2*i),v.co.y*.85,v.co.z*(.72+.3*(i==1))+.32))
    rough(o,.55,1.3,i*7+1); chip(o,i+4,12,1.1); done(f'rock{i}',dec(o,150),'rock',.45,28)
# ------------------------------------------------ columns
col=[box(0,0,0,1.15,1.15,.22,.04),box(0,0,.22,.98,.98,.16,.05),lathe([(.46,0),(.5,.07),(.42,.16),(.36,.2)],12,z=.38),lathe([(.36,0),(.33,1.3),(.34,2.35)],12,z=.56,star=.14),lathe([(.36,0),(.46,.1),(.40,.16),(.56,.5)],12,z=2.9),box(0,0,3.4,1.12,1.12,.22,.05)]
done('pillar',join(col,'pillar'),'stone',.45,40)
bp=[box(0,0,0,1.15,1.15,.22,.04),box(0,0,.22,.98,.98,.16,.05),lathe([(.46,0),(.5,.07),(.42,.16),(.36,.2)],12,z=.38),chip(lathe([(.36,0),(.33,.6),(.34,1.25)],12,z=.56,star=.14),5,5,1.0)]
f=chip(lathe([(.33,0),(.34,1.3)],12,star=.14),9,5,.8); f.data.transform(Matrix.Translation((.8,.35,.33))@Matrix.Rotation(.6,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')); bp.append(f)
for k in range(4): a=k*1.9; q=box(math.cos(a)*(.8+.1*k),math.sin(a)*.9,0,.24,.2,.16,.04,a); bp.append(q)
done('brokenpillar',join(bp,'bp'),'stone',.45,40)
# ------------------------------------------------ graves
g=[outline([(-.36,0),(.36,0),(.36,.85),(.27,1.08),(0,1.34),(-.27,1.08),(-.36,.85)],.18,bev=.04),outline([(-.24,.3),(.24,.3),(.24,.82),(0,1.12),(-.24,.82)],.22,bev=.03),box(0,0,-.05,.95,.42,.2,.04)]; done('grave0',rough(join(g,'g'),.02,3,1),'stone',.7,35)
cr=[(-.09,0),(.09,0),(.08,.78),(.34,.75),(.38,.84),(.34,.93),(.08,.92),(.07,1.3),(0,1.4),(-.07,1.3),(-.08,.92),(-.34,.93),(-.38,.84),(-.34,.75),(-.08,.78)]
bm=[outline([(x,z+.25) for x,z in cr],.14,bev=.025),box(0,0,-.05,.7,.45,.2,.04),box(0,0,.13,.5,.32,.16,.04)]; done('grave1',join(bm,'g1'),'stone',.7,35)
g=[chip(outline([(-.34,0),(.34,0),(.34,.7),(.1,.95),(-.34,.62)],.16,bev=.03),3,3,.3),box(0,0,-.05,.9,.4,.16,.04),box(.55,.4,0,.34,.3,.13,.03,.8,ry=.2)]; done('grave2',join(g,'g2'),'stone',.7,35)
# sarcophagus with a carved lid
s=[box(0,0,0,1.0,2.15,.18,.04),box(0,0,.18,.82,1.95,.55,.04,taper=1.08),box(0,0,.73,1.02,2.15,.14,.05),box(0,0,.87,.8,1.9,.12,.06,taper=.8)]
s+=[outline([(-.06,-.75),(.06,-.75),(.06,.2),(.24,.2),(.24,.32),(.06,.32),(.06,.6),(-.06,.6),(-.06,.32),(-.24,.32),(-.24,.2),(-.06,.2)],.08,bev=.015)]; s[-1].data.transform(Matrix.Translation((0,0,1.01))@Matrix.Rotation(-math.pi/2,4,'X'))
for y in (-.62,0,.62):
    for x in (-.43,.43): s.append(outline([(y-.18,.24),(y+.18,.24),(y+.18,.5),(y,.68),(y-.18,.5)],.05,bev=.012)); s[-1].data.transform(Matrix.Translation((x,0,0))@Matrix.Rotation(math.pi/2,4,'Z'))
done('sarcophagus',join(s,'s'),'stone',.55,35)
# ------------------------------------------------ statues on plinths
for n,src,act,t in (('statue0','maelis','Idle',1500),('statue1','morrow','Idle',1500)):
    pl=[box(0,0,0,1.0,1.0,.24,.04),box(0,0,.24,.8,.8,.6,.04,taper=.92),box(0,0,.84,.92,.92,.12,.04)]; fi=figure(src,2.1,t,act); fi.data.transform(Matrix.Translation((0,0,.94))); done(n,join(pl+[fi],n),'stone',.55,55)
# ------------------------------------------------ ruined window wall and pointed gate
def arch(w,spring,th,depth,bev=.05):
    I=arch_pts(w,0,spring); O=arch_pts(w+2*th,0,spring); 
    bm=bmesh.new(); n=len(I); F=[[bm.verts.new((x,y,z)) for x,z in Q] for y in (-depth/2,depth/2) for Q in (I,O)]
    for i in range(n-1): bm.faces.new((F[0][i],F[0][i+1],F[1][i+1],F[1][i])); bm.faces.new((F[2][i],F[3][i],F[3][i+1],F[2][i+1])); bm.faces.new((F[0][i],F[2][i],F[2][i+1],F[0][i+1])); bm.faces.new((F[1][i],F[1][i+1],F[3][i+1],F[3][i]))
    for i in (0,n-1): bm.faces.new((F[0][i],F[1][i],F[3][i],F[2][i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return new(bm,'arch')
W=[arch(2.5,2.0,.42,.62),arch(2.3,2.0,.12,.8)]
for x in (-1.62,1.62):
    W+=[box(x,0,0,.86,1.05,.4,.05),box(x,0,.4,.66,.85,2.0,.05,taper=.94),box(x,0,2.4,.8,.98,.18,.05),box(x,0,2.58,.44,.5,.8,.04,taper=.5),lathe([(.12,0),(.16,.1),(.0,.55)],6,x=x,z=3.36)]
W+=[box(0,0,4.42,.34,.6,.3,.04),lathe([(.1,0),(.15,.1),(.0,.6)],6,z=4.7)]
for s in (-1,1):
    for k in range(3): a=.35+k*.25; W.append(lathe([(.09,0),(.0,.34)],5,x=s*(1.45-k*.42),z=3.05+k*.5))
done('waygate',rough(join(W,'wg'),.03,1.5,2),'stone',.42,35)
R=[arch(1.7,1.7,.32,.5)]; o=R[0]; bm=bmesh.new(); bm.from_mesh(o.data); gg=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(.35,0,2.6),plane_no=(.8,0,.6),clear_outer=True); bmesh.ops.holes_fill(bm,edges=[e for e in gg['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]); bm.to_mesh(o.data); bm.free()
R+=[box(-1.45,0,0,1.0,.55,1.2,.05),chip(box(-1.6,0,1.2,.75,.5,1.0,.05),7,4,.9),chip(box(1.35,0,0,1.0,.55,1.1,.05),2,4,.8),box(-1.02,0,0,.5,.7,.3,.04),box(1.02,0,0,.5,.7,.3,.04)]
r=random.Random(4)
for k in range(7): R.append(box(r.uniform(-1.6,2.1),r.uniform(-1.1,1.1),0,r.uniform(.2,.5),r.uniform(.2,.4),r.uniform(.14,.3),.04,r.uniform(0,6),rx=r.uniform(-.2,.2)))
done('ruin',rough(join(R,'ruin'),.035,1.4,3),'stone',.42,35)
R=[box(-.6,0,0,1.2,.5,.8,.05),chip(box(-.8,0,.8,.8,.46,.7,.05),4,4,.7),chip(box(.55,.05,0,1.0,.5,.5,.05),6,4,.6)]
for k in range(8): R.append(box(r.uniform(-1.3,1.4),r.uniform(-.9,.9),0,r.uniform(.18,.42),r.uniform(.16,.34),r.uniform(.12,.26),.04,r.uniform(0,6),rx=r.uniform(-.25,.25)))
done('rubble',rough(join(R,'rub'),.035,1.4,3),'stone',.42,35)
# ------------------------------------------------ iron
F=[box(x,0,0,.055,.055,1.5,0) for x in np.linspace(-.95,.95,7)]+[lathe([(.02,0),(.07,.08),(.0,.26)],4,x=x,z=1.48) for x in np.linspace(-.95,.95,7)]+[box(0,0,z,2.1,.05,.07,0) for z in (.25,1.2)]
F+=[box(x,0,0,.13,.13,1.75,.0) for x in (-1.08,1.08)]+[lathe([(.1,0),(.13,.08),(.0,.3)],4,x=x,z=1.75) for x in (-1.08,1.08)]; done('fence',join(F,'fence'),'iron',1,30)
T=[tube([(0,0,0),(.02,0,1.1),(0,0,2.02)],[.06,.045,.05],6),lathe([(.05,0),(.2,.12),(.24,.34),(.2,.34),(.14,.16)],8,z=1.98)]
for k in range(4): a=k/4*math.tau; c,s=math.cos(a),math.sin(a); T+=[tube([(c*.05,s*.05,1.75),(c*.26,s*.26,1.98),(c*.3,s*.3,2.3),(c*.18,s*.18,2.62)],[.022,.028,.024,.006],4),tube([(0,0,.2),(c*.22,s*.22,.1),(c*.34,s*.34,0)],[.03,.03,.02],4)]
done('torchpole',join(T,'tp'),'iron',1,45)
B=[lathe([(.10,0),(.34,.12),(.44,.34),(.47,.36),(.40,.38),(.3,.26)],10,z=.78),lathe([(.24,0),(.26,.05),(.08,.12),(.07,.66),(.13,.7)],8)]
for k in range(4): a=k/4*math.tau; c,s=math.cos(a),math.sin(a); B+=[tube([(c*.1,s*.1,.5),(c*.36,s*.36,.74),(c*.5,s*.5,1.1),(c*.42,s*.42,1.42)],[.03,.045,.04,.006],4),tube([(c*.08,s*.08,.2),(c*.3,s*.3,.12),(c*.42,s*.42,0)],[.04,.045,.03],4)]
done('brazier',join(B,'br'),'iron',1,45)
G=[tube([(-.7,0,0),(-.66,0,1.6),(-.6,.0,3.3)],[.12,.1,.08],6),box(0,0,3.05,1.7,.12,.12,.02),tube([(-.62,0,2.4),(-.2,0,3.05)],[.05,.05],4),tube([(.55,0,3.05),(.55,0,2.45)],.025,3)]
for k in range(6): a=k/6*math.tau; c,s=math.cos(a)*.3,math.sin(a)*.3; G.append(tube([(.55,0,2.5),(.55+c,s,2.2),(.55+c*1.05,s*1.05,1.5),(.55+c*.6,s*.6,.98)],[.02]*4,3))
for z in (2.2,1.55): G.append(lathe([(.31,0),(.335,.03),(.31,.06)],8,x=.55,z=z))
G+=[lathe([(.03,0),(.11,.06),(.13,.16),(.07,.28)],7,x=.55,z=1.15),tube([(.55,0,1.0),(.52,.02,1.18)],.05,4)]; done('gibbet',join(G,'gib'),'iron',1,45)
# ------------------------------------------------ bones, candles
def skull(x,y,z,s,rz):
    o=lathe([(.04,.0),(.10,.02),(.115,.10),(.135,.17),(.10,.255),(.03,.28)],8); o.data.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(.25,4,'X')@Matrix.Scale(s,4)@Matrix.Diagonal((.92,1.18,1,1))); return o
r=random.Random(8); K=[skull(r.uniform(-.35,.35),r.uniform(-.3,.3),0,r.uniform(.85,1.1),r.uniform(0,6)) for _ in range(4)]+[skull(0,.02,.2,1,1)]
for k in range(9): a=r.uniform(0,6.3); x,y=r.uniform(-.5,.5),r.uniform(-.45,.45); d=Vector((math.cos(a),math.sin(a),0))*.24; c=Vector((x,y,.05+r.random()*.06)); K.append(tube([c-d*1.05,c-d*.8,c+d*.8,c+d*1.05],[.045,.022,.022,.045],4))
for k in range(5): z=.1; K.append(tube([(.55,-.35+k*.16,.02),(.62,-.35+k*.16,.36),(.9,-.33+k*.16,.46),(1.12,-.3+k*.16,.2)],[.03,.028,.024,.008],4))
K.append(tube([(.56,-.45,.03),(.55,0,.06),(.56,.45,.03)],[.05,.055,.03],5)); done('bones',join(K,'bones'),'bone',1,60)
C=[]
for k,(x,y,h) in enumerate(((0,0,.42),(.17,.06,.28),(-.14,.12,.2),(.05,-.17,.16),(-.12,-.1,.32),(.2,-.12,.12))): C.append(lathe([(.075,0),(.06,.03),(.052,h*.8),(.058,h),(.03,h-.02)],7,x=x,y=y)); C.append(lathe([(.13,0),(.1,.02),(.0,.035)],7,x=x,y=y))
done('candles',join(C,'cd'),'wax',1,60)
# thorn briar
r=random.Random(31); K=[]
for k in range(7):
    a=r.uniform(0,6.3); L=r.uniform(.7,1.5); p=[Vector((0,0,-.05))]; 
    for i in range(1,6): t=i/5; p.append(Vector((math.cos(a+t*.9)*L*t,math.sin(a+t*.9)*L*t,math.sin(t*2.6)*L*.85*(1-.2*t)))) 
    K.append(tube(p,[.09,.08,.065,.05,.03,.004],4))
    for i in (1,2,3,4): d=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(.1,1))).normalized(); K.append(tube([p[i],p[i]+d*.2],[.03,.002],3))
done('thorns',join(K,'th'),'wood',.9,60)
# ------------------------------------------------ bake and pack
TINT={'wood':(1,1,1),'rock':(1,1,1),'stone':(1,1,1),'iron':(1,1,1),'bone':(1,1,1),'wax':(1,1,1)}
def pack():
    man={}; blob=b''
    for n,d in P.items():
        o=d['o']; me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005); bm.to_mesh(me); bm.free()
        me.shade_smooth_by_angle(angle=math.radians(d['smooth'])) if hasattr(me,'shade_smooth_by_angle') else None
        ca=me.color_attributes.new('ao','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=ca
        fl=box(0,0,-.5,40,40,.5,0) if 0 else None
        for x in sc.collection.objects: x.select_set(False)
        o.select_set(True); bpy.context.view_layer.objects.active=o
        if not me.materials: me.materials.append(bpy.data.materials.get('m') or bpy.data.materials.new('m'))
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        ca=me.color_attributes['ao']; ao=np.array([c.color[0] for c in ca.data]); print(n,'ao',ao.min().round(2),ao.mean().round(2),end=' '); co=np.array([v.co[:] for v in me.vertices]); no=np.array([c.vector[:] for c in me.corner_normals]); fn=np.array([p.normal[:] for p in me.polygons]); lv=np.array([l.vertex_index for l in me.loops])
        # average the bake over each vertex so triangles do not flicker, then darken toward the ground
        s=np.zeros(len(co)); c=np.zeros(len(co)); np.add.at(s,lv,ao); np.add.at(c,lv,1); av=(s/np.maximum(c,1))[lv]*.6+ao*.4
        h=co[lv][:,2]; gr=np.clip(h/.5,0,1)*.35+.65; up=np.clip(no[:,2],0,1)
        v=np.clip((.22+.9*av**1.3)*(gr if d['dirt'] else 1)*(.86+.22*up),0,1)
        fa=np.repeat(np.abs(fn).argmax(1),3); p=co[lv]*d['uv']; uv=np.where(fa[:,None]==2,p[:,[0,1]],np.where(fa[:,None]==0,p[:,[1,2]],p[:,[0,2]]))
        # to three.js axes: x, z, -y
        pos=np.stack([co[lv][:,0],co[lv][:,2],-co[lv][:,1]],1); nr=np.stack([no[:,0],no[:,2],-no[:,1]],1); m=float(np.abs(pos).max())
        rec=np.concatenate([np.round(pos/m*32767),np.round(uv*1024),np.round(nr*127),np.round(v*255)[:,None]],1).astype(np.int32); u,inv=np.unique(rec,axis=0,return_inverse=True); inv=inv.reshape(-1)
        b=u[:,:3].astype('<i2').tobytes()+u[:,3:5].astype('<i2').tobytes()+u[:,5:8].astype('i1').tobytes()+u[:,8].astype('u1').tobytes(); b+=b'\0'*(-len(b)%4); ib=inv.astype('<u2').tobytes(); ib+=b'\0'*(-len(ib)%4)
        man[n]=dict(o=len(blob),n=len(u),i=len(inv),s=round(m,5),m=d['mat']); blob+=b+ib; print(n,'tris',len(inv)//3,'verts',len(u))
    head=json.dumps(man,separators=(',',':')).encode(); head+=b' '*(-(len(head)+4)%4); open('/tmp/work/ui/props.bin','wb').write(struct.pack('<I',len(head))+head+blob); print('bytes',len(blob))
pack()
# a contact sheet to look at
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=30; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,-60,46); co.rotation_euler=(math.radians(55),0,0); sc.camera=co
m=bpy.data.materials['m']; m.use_nodes=True; nt=m.node_tree; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='ao'; nt.links.new(vc.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color'])
for i,(n,d) in enumerate(P.items()): d['o'].location=((i%7)*4.3-13,-(i//7)*7+10,0)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.35
l=bpy.data.lights.new('l','SUN'); l.energy=3; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(.7,-.6,0); sc.collection.objects.link(lo)
sc.render.resolution_x=1500; sc.render.resolution_y=1050; sc.cycles.samples=16; sc.cycles.use_denoising=True; sc.render.filepath='/tmp/work/props.png'; bpy.ops.render.render(write_still=True)
