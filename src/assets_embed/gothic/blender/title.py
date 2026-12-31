"""v137 start screen: the nave of the Sunken Crown's cathedral, seen by the same camera as the heroes in front of it
(three.js camera (0,1.55,8.4) looking at (0,1.3,0), 30 degrees). Run: python title.py WIDTH SAMPLES -> /tmp/work/title.png"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
import lib, random, math
exec(open(H+'/props.py').read().split('# ------------------------------------------------ trees')[0])
W=int(sys.argv[1]); S=int(sys.argv[2]); r=random.Random(5)
for w in list(bpy.data.worlds): bpy.data.worlds.remove(w)
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.012,.020,.045,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.55
stone=lib.mat('st',(.20,.19,.185),(.42,.39,.36),metal=0,rough=.8,bump=.55,fine=.5,scale=1.1,radius=.05,grime=.6,wear=.7); dark=lib.mat('dk',(.05,.045,.045),(.25,.22,.2),metal=.4,rough=.6,scale=2,radius=.02); wax=lib.mat('wx',(.55,.45,.30),(.8,.7,.5),metal=0,rough=.5,scale=3); red=lib.mat('rd',(.11,.008,.008),(.24,.03,.02),metal=0,rough=.9,scale=1.5)
def em(c,s): m=bpy.data.materials.new('e'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; return m
def put(o,m,x=0,y=0,z=0,rz=0,rx=0,ry=0,s=1):
    o.data.materials.clear(); o.data.materials.append(m); o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); o.scale=(s,)*3
    for p in o.data.polygons: p.use_smooth=len(o.data.polygons)>400
    return o
# floor: worn slabs, a sunken strip in the middle
for i in range(-9,10):
    for j in range(-6,34):
        if abs(i)<9: put(box(0,0,0,1.0,1.0,.3,.035),stone,i*1.02+(j%2)*.5,j*1.02,-.3+r.gauss(0,.012),r.gauss(0,.006),r.gauss(0,.008),r.gauss(0,.008))
# clustered piers and the arcades between them
def pier(h):
    L=[lathe([(.75,0),(.78,.12),(.62,.3),(.60,.5)],16),lathe([(.42,.4),(.40,h)],16)]
    for k in range(8): a=k/8*math.tau+.39; L.append(lathe([(.15,.4),(.13,h)],8,x=.46*math.cos(a),y=.46*math.sin(a)))
    return join(L+[lathe([(.6,h),(.74,h+.15),(.66,h+.3),(.86,h+.62)],16)],'pier')
def rib(p,q,h,rise,rad,m=stone,cut=1.0):
    P=[];n=18
    for i in range(int(n*cut)+1): t=i/n; u=abs(2*t-1); P.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,h+rise*(1-u**2.0)**.62 if u<1 else h))
    return put(tube(P,rad,8),m)
HP=7.2
for s in (-1,1):
    for k in range(7):
        y=2.6+k*4.4; broken=(s==1 and k==1); o=pier(3.1 if broken else HP); put(chip(o,3,7,2.0) if broken else o,stone,s*4.6,y)
        if k and not (s==1 and k in(1,2)): rib((s*4.6,y-4.4),(s*4.6,y),HP+.5,2.3,.20); rib((s*4.6,y-4.4),(s*4.6,y),HP+.8,2.55,.15); put(box(0,0,0,.7,4.6,4.5,.04),stone,s*4.95,y-2.2,HP+3.0)
        if k>=1: rib((-4.6,y),(4.6,y),HP+.5,4.6,.22,cut=1 if k!=2 else .42) if s==1 else None
        put(box(0,0,0,.5,4.2,2.2,.04),stone,s*9.3,y,0); put(box(0,0,0,.4,1.2,9,.05),stone,s*9.3,y-2.0)
        if k in(1,3,5) and not broken: put(outline([(-.62,0),(-.2,-.35),(0,-.05),(.25,-.5),(.62,-.1),(.62,3.4),(-.62,3.4)],.03,bev=0),red,s*3.98,y,3.6,rz=0); put(tube([(-.75,0,0),(.75,0,0)],.035,6),dark,s*3.98,y,7.0)
# end wall with the rose window
Y=31; RZ=6.9; RR=3.4
wall=box(0,0,0,20,1.0,17,.0); hole=lathe([(RR,-1),(RR,1)],48); hole.rotation_euler=(math.pi/2,0,0); hole.location=(0,Y,RZ); wall.location=(0,Y,0); b=wall.modifiers.new('b','BOOLEAN'); b.object=hole; b.operation='DIFFERENCE'; b.solver='EXACT'; hole.hide_render=True; wall.data.materials.append(stone)
for rad,t in ((RR,.26),(RR*.36,.15),(RR*.70,.07)): put(tube([(rad*math.cos(a),0,rad*math.sin(a)) for a in [i/64*math.tau for i in range(65)]],t,8),dark if t<.2 else stone,0,Y-.35,RZ)
for k in range(12): a=k/12*math.tau; put(tube([(RR*.36*math.cos(a),0,RR*.36*math.sin(a)),(RR*math.cos(a),0,RR*math.sin(a))],.085,6),dark,0,Y-.35,RZ); a+=math.pi/12; q=RR*.80; put(tube([(q*math.cos(a)+.42*math.cos(b_),0,q*math.sin(a)+.42*math.sin(b_)) for b_ in [i/16*math.tau for i in range(17)]],.06,5),dark,0,Y-.35,RZ)
# coloured glass, some of it gone
for k in range(12):
    for j,(a0,a1,c) in enumerate(((.0,.36,(.9,.55,.25)),(.36,.70,(.35,.55,1)),(.70,1,(.95,.30,.16)))):
        if r.random()<.16: continue
        A=[k/12*math.tau+.02,(k+1)/12*math.tau-.02]; P_=[(RR*a0*math.cos(A[0]),RR*a0*math.sin(A[0])),(RR*a1*math.cos(A[0]),RR*a1*math.sin(A[0])),(RR*a1*math.cos(sum(A)/2),RR*a1*math.sin(sum(A)/2)),(RR*a1*math.cos(A[1]),RR*a1*math.sin(A[1])),(RR*a0*math.cos(A[1])+.001,RR*a0*math.sin(A[1])+.001)]
        me=bpy.data.meshes.new('g'); me.from_pydata([(x,0,z) for x,z in P_],[],[tuple(range(5))]); o=bpy.data.objects.new('g',me); sc.collection.objects.link(o); o.location=(0,Y,RZ); me.materials.append(em(c,1.15 if j==1 else 1.0)); o.visible_shadow=False
put(arch_o:=join([outline([(x*1.0,z) for x,z in arch_pts(3.4,0,2.4)],.4,bev=.0)],'door'),dark,0,Y-.5,0)
# altar steps, two stone kings and candles at the sides of the nave
for k in range(4): put(box(0,0,0,8-k*.7,3.4-k*.7,.24,.04),stone,0,27.2+k*.35,k*.24)
for s,n in ((-1,'hollowking'),(1,'maelis')):
    f=figure(n,3.3,40000); put(box(0,0,0,1.7,1.7,1.5,.08),stone,s*3.05,11.6); put(f,stone,s*3.05,11.6,1.5,rz=s*-.35)
fl=em((1,.42,.10),26)
def candles(x,y,n,sp=.5,z=0):
    for k in range(n):
        h=r.uniform(.12,.5); a=x+r.gauss(0,sp*.5); b_=y+r.gauss(0,sp*.4); rr=r.uniform(.035,.06); put(lathe([(rr*1.5,0),(rr,.02),(rr,h),(rr*.6,h-.01)],8),wax,a,b_,z); put(lathe([(.0,0),(.016,.025),(.012,.05),(0,.10)],6),fl,a,b_,h+z+.01)
    l=bpy.data.lights.new('c','POINT'); l.energy=26+n*2.2; l.color=(1,.50,.20); l.shadow_soft_size=.15; o=bpy.data.objects.new('c',l); o.location=(x-(.4 if x>0 else -.4),y-.35,z+.8); sc.collection.objects.link(o)
for x,y,n in ((-3.7,1.9,15),(3.75,2.4,13),(-3.7,6.6,12),(3.7,10.4,11),(-3.8,15.2,10),(3.8,19.4,10),(-2.2,26,10),(2.3,26,10)): candles(x,y,n)
# rubble, broken beams, a fallen pier
for k in range(110): s=r.choice((-1,1)); x=s*r.uniform(2.7,6); y=r.uniform(-1,22); q=r.uniform(.12,.55)*(1 if abs(x)>3 else .5); put(chip(box(0,0,0,q,q*r.uniform(.5,1),q*r.uniform(.4,.8),.02),k,2,.4),stone,x,y,0,r.uniform(0,6),r.uniform(-.3,.3))
put(chip(pier(3.2),8,5,2),stone,5.6,3.6,.55,rz=.5,rx=math.pi/2-.05)
# air you can see the light in
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,13,8)); v=bpy.context.object; v.scale=(26,46,20); m=bpy.data.materials.new('air'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); a=nt.nodes.new('ShaderNodeOutputMaterial'); p=nt.nodes.new('ShaderNodeVolumeScatter'); p.inputs['Density'].default_value=.017; p.inputs['Anisotropy'].default_value=.45; nt.links.new(p.outputs[0],a.inputs['Volume']); v.data.materials.append(m)
l=bpy.data.lights.new('moon','SPOT'); l.energy=260000; l.color=(.62,.76,1); l.spot_size=.34; l.spot_blend=.2; l.shadow_soft_size=.5; o=bpy.data.objects.new('moon',l); o.location=(2.5,Y+26,RZ+19); o.rotation_euler=(Vector((0,Y,RZ))-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
l=bpy.data.lights.new('side','AREA'); l.energy=700; l.color=(.45,.6,1); l.size=7; o=bpy.data.objects.new('side',l); o.location=(8,9,15); o.rotation_euler=(Vector((-1,9,0))-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(30); cam.clip_end=300; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,-8.4,1.55); co.rotation_euler=(Vector((0,0,1.3))-co.location).to_track_quat('-Z','Y').to_euler(); sc.camera=co
sc.render.resolution_x=W; sc.render.resolution_y=round(W/2.2); sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.cycles.volume_bounces=0; sc.cycles.sample_clamp_indirect=3; sc.view_settings.view_transform='AgX'; sc.view_settings.exposure=.6
sc.render.image_settings.file_format='PNG'; sc.render.filepath='/tmp/work/title.png'
if S>40: bpy.ops.wm.save_as_mainfile(filepath='/tmp/work/title.blend')
bpy.ops.render.render(write_still=True)
